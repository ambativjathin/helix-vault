import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import {
  X,
  Eye,
  FileCode2,
  FlaskConical,
  Download,
  RotateCcw,
  Maximize2,
  Minimize2,
  ShieldCheck,
  ShieldAlert,
  Upload,
  Lock,
  EyeOff,
} from 'lucide-react'
import {
  NUCLEOTIDE_STYLES,
  formatBytes,
  formatNumber,
  mutateSequence,
  downloadBufferFile,
} from '@/lib/dnaUtils'
import {
  decodeSequenceInWorker,
  decodePackedDnaInWorker,
  verifyStrandInWorker,
} from '@/lib/workerClient'
import MolecularDensityCard from '@/components/MolecularDensityCard'

gsap.registerPlugin(Flip)

const MAX_PREVIEW_BASES = 2000

export default function SequenceWorkbenchModal({
  isOpen,
  initialTab = 'inspect',
  strand,
  strands,
  onClose,
  onSelectStrand,
  onExportFasta,
  onDownloadPackedDna,
  onRestoreFile,
  onUpdateStrand,
}) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [isExpanded, setIsExpanded] = useState(false)
  const [rawFastaInput, setRawFastaInput] = useState('')
  const [decodePassword, setDecodePassword] = useState('')
  const [showDecodePass, setShowDecodePass] = useState(false)
  const [decodeStatus, setDecodeStatus] = useState(null)
  const [isDecoding, setIsDecoding] = useState(false)
  const [mutationCount, setMutationCount] = useState(3)
  const [mutationStatus, setMutationStatus] = useState(null)
  const [isVerifying, setIsVerifying] = useState(false)

  const streamBoxRef = useRef(null)
  const flipStateRef = useRef(null)
  const fastaFileRef = useRef(null)

  useEffect(() => {
    setActiveTab(initialTab)
  }, [initialTab, isOpen])

  useEffect(() => {
    setMutationStatus(null)
  }, [strand?.id])

  useLayoutEffect(() => {
    if (!flipStateRef.current || !streamBoxRef.current) return
    Flip.from(flipStateRef.current, {
      duration: 0.35,
      ease: 'power2.inOut',
      absolute: false,
    })
    flipStateRef.current = null
  }, [isExpanded])

  if (!isOpen) return null

  const activeStrand = strand || strands[0] || null

  const handleToggleExpand = () => {
    if (streamBoxRef.current) {
      flipStateRef.current = Flip.getState(streamBoxRef.current)
    }
    setIsExpanded((prev) => !prev)
  }

  const handleDecodeSubmit = async (e) => {
    e.preventDefault()
    if (!rawFastaInput.trim()) return
    setIsDecoding(true)
    setDecodeStatus(null)
    try {
      const result = await decodeSequenceInWorker(rawFastaInput, decodePassword)
      setDecodeStatus({ ok: true, ...result })
    } catch (err) {
      setDecodeStatus({ ok: false, error: err.message })
    } finally {
      setIsDecoding(false)
    }
  }

  const handleFastaUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.name.toLowerCase().endsWith('.dna')) {
      setIsDecoding(true)
      setDecodeStatus(null)
      try {
        const result = await decodePackedDnaInWorker(file, decodePassword)
        setDecodeStatus({ ok: true, ...result })
      } catch (err) {
        setDecodeStatus({ ok: false, error: err.message })
      } finally {
        setIsDecoding(false)
      }
    } else {
      const text = await file.text()
      setRawFastaInput(text)
    }
    e.target.value = ''
  }

  const handleInjectMutations = async () => {
    if (!activeStrand) return
    setIsVerifying(true)
    try {
      const baseSeq = activeStrand.pristineSequence || activeStrand.sequence
      const mutatedSeq = mutateSequence(
        baseSeq,
        activeStrand.headerLengthBases,
        mutationCount
      )
      const verification = await verifyStrandInWorker({
        ...activeStrand,
        sequence: mutatedSeq,
      })
      const updated = {
        ...activeStrand,
        pristineSequence: baseSeq,
        sequence: mutatedSeq,
        verified: verification.verified,
        gcPercent: verification.gcPercent,
        molecularWeight: verification.molecularWeight,
        meltingTemp: verification.meltingTemp,
        counts: verification.counts,
      }
      await onUpdateStrand(updated)
      setMutationStatus({
        verified: verification.verified,
        computedSha256: verification.computedSha256,
        expectedSha256: activeStrand.sha256,
        decodeError: verification.decodeError,
        injected: mutationCount,
      })
    } finally {
      setIsVerifying(false)
    }
  }

  const handleRepairStrand = async () => {
    if (!activeStrand || !activeStrand.pristineSequence) return
    setIsVerifying(true)
    try {
      const verification = await verifyStrandInWorker({
        ...activeStrand,
        sequence: activeStrand.pristineSequence,
      })
      const restored = {
        ...activeStrand,
        sequence: activeStrand.pristineSequence,
        verified: verification.verified,
        gcPercent: verification.gcPercent,
        molecularWeight: verification.molecularWeight,
        meltingTemp: verification.meltingTemp,
        counts: verification.counts,
      }
      await onUpdateStrand(restored)
      setMutationStatus({
        verified: verification.verified,
        computedSha256: verification.computedSha256,
        expectedSha256: activeStrand.sha256,
        decodeError: verification.decodeError,
        injected: 0,
      })
    } finally {
      setIsVerifying(false)
    }
  }

  const previewBases = activeStrand
    ? activeStrand.sequence.slice(0, MAX_PREVIEW_BASES).split('')
    : []

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111111]/75 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="HELIX//VAULT Sequence Workbench"
    >
      <div
        className={`w-full ${
          isExpanded ? 'max-w-6xl' : 'max-w-4xl'
        } bg-[#FAFAFA] border-[3px] border-[#111111] rounded-[24px] overflow-hidden flex flex-col max-h-[90vh] transition-all duration-200`}
        style={{ boxShadow: '8px 8px 0px 0px #111111' }}
      >
        <div className="bg-[#111111] text-[#FAFAFA] px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111]">
          <div className="flex items-center gap-3">
            <span className="w-3.5 h-3.5 bg-[#D9381E] border border-[#FAFAFA] inline-block" />
            <h2 className="font-display text-lg sm:text-xl tracking-tight">
              SEQUENCE WORKBENCH
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {[
              { id: 'inspect', label: 'INSPECT', icon: Eye },
              { id: 'decode', label: 'DECODE / RESTORE', icon: FileCode2 },
              { id: 'mutation', label: 'MUTATION LAB', icon: FlaskConical },
            ].map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-[8px] border-2 font-mono-tabular text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#D9381E] text-[#FAFAFA] border-[#FAFAFA]'
                      : 'bg-[#111111] text-[#FAFAFA] border-[#FAFAFA]/40 hover:border-[#FAFAFA]'
                  }`}
                >
                  <Icon size={13} strokeWidth={2.5} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              )
            })}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close workbench"
              className="ml-2 p-1.5 bg-[#FAFAFA] text-[#111111] border-2 border-[#111111] rounded-[8px] hover:bg-[#D9381E] hover:text-[#FAFAFA] cursor-pointer"
            >
              <X size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {activeTab === 'inspect' && (
            <>
              {!activeStrand ? (
                <div className="p-10 border-2 border-[#111111] rounded-[16px] bg-[#E5E5E5] text-center font-mono-tabular text-xs uppercase">
                  NO STRANDS AVAILABLE. UPLOAD A FILE FIRST.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-2 border-[#111111]/15">
                    <div>
                      <div className="font-mono-tabular text-[11px] font-bold uppercase text-[#3D5A80] flex items-center gap-2">
                        <span>ARTIFACT // {activeStrand.mimeType}</span>
                        {activeStrand.encrypted && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#111111] text-[#FAFAFA] rounded-[4px] text-[10px]">
                            <Lock size={10} strokeWidth={2.5} />
                            AES-256 LOCKED
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-2xl text-[#111111] break-all">
                        {activeStrand.filename}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleToggleExpand}
                        className="neo-btn bg-[#E5E5E5] text-[#111111] px-3 py-2 rounded-[8px] font-mono-tabular text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                      >
                        {isExpanded ? (
                          <Minimize2 size={14} strokeWidth={2.5} />
                        ) : (
                          <Maximize2 size={14} strokeWidth={2.5} />
                        )}
                        {isExpanded ? 'COMPACT' : 'EXPAND'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onExportFasta(activeStrand)}
                        className="neo-btn bg-[#3D5A80] text-[#FAFAFA] px-3 py-2 rounded-[8px] font-mono-tabular text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download size={14} strokeWidth={2.5} />
                        EXPORT .FASTA
                      </button>
                      <button
                        type="button"
                        onClick={() => onRestoreFile(activeStrand)}
                        className="neo-btn bg-[#D9381E] text-[#FAFAFA] px-3 py-2 rounded-[8px] font-mono-tabular text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw size={14} strokeWidth={2.5} />
                        RESTORE FILE
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-tabular">
                    <div className="p-3 bg-[#E5E5E5] border-2 border-[#111111] rounded-[12px]">
                      <div className="text-[10px] text-[#111111]/70 uppercase">MOLECULAR WEIGHT</div>
                      <div className="text-base font-bold mt-0.5">
                        {formatNumber(activeStrand.molecularWeight)} Da
                      </div>
                    </div>
                    <div className="p-3 bg-[#E5E5E5] border-2 border-[#111111] rounded-[12px]">
                      <div className="text-[10px] text-[#111111]/70 uppercase">MELTING TEMP (Tm)</div>
                      <div className="text-base font-bold mt-0.5">{activeStrand.meltingTemp} °C</div>
                    </div>
                    <div className="p-3 bg-[#E5E5E5] border-2 border-[#111111] rounded-[12px]">
                      <div className="text-[10px] text-[#111111]/70 uppercase">GC-CONTENT</div>
                      <div className="text-base font-bold mt-0.5">{activeStrand.gcPercent}%</div>
                    </div>
                    <div className="p-3 bg-[#E5E5E5] border-2 border-[#111111] rounded-[12px]">
                      <div className="text-[10px] text-[#111111]/70 uppercase">FILE SIZE</div>
                      <div className="text-base font-bold mt-0.5">
                        {formatBytes(activeStrand.byteSize)}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-[#111111] text-[#FAFAFA] border-2 border-[#111111] rounded-[12px] font-mono-tabular text-xs flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate">SHA-256: {activeStrand.sha256}</span>
                    <span
                      className={`px-2 py-0.5 rounded-[4px] font-bold uppercase ${
                        activeStrand.verified === false
                          ? 'bg-[#D9381E] text-[#FAFAFA]'
                          : 'bg-[#3D5A80] text-[#FAFAFA]'
                      }`}
                    >
                      {activeStrand.verified === false ? 'CORRUPTED' : 'VERIFIED'}
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono-tabular text-xs">
                      <span className="font-bold uppercase">
                        NUCLEOTIDE STREAM (SHOWING {previewBases.length} OF{' '}
                        {formatNumber(activeStrand.totalBases)} BP)
                      </span>
                      <div className="flex items-center gap-2">
                        {['A', 'T', 'C', 'G'].map((b) => (
                          <span
                            key={b}
                            style={{
                              backgroundColor: NUCLEOTIDE_STYLES[b].bg,
                              color: NUCLEOTIDE_STYLES[b].text,
                            }}
                            className="px-2 py-0.5 border-2 border-[#111111] rounded-[4px] text-[10px] font-bold"
                          >
                            {b}: {formatNumber(activeStrand.counts?.[b] || 0)}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div
                      ref={streamBoxRef}
                      className={`p-4 bg-[#FAFAFA] radial-dots-gray border-2 border-[#111111] rounded-[16px] overflow-y-auto flex flex-wrap gap-1 ${
                        isExpanded ? 'max-h-[420px]' : 'max-h-[240px]'
                      }`}
                    >
                      {previewBases.map((base, i) => {
                        const style = NUCLEOTIDE_STYLES[base] || NUCLEOTIDE_STYLES.A
                        return (
                          <span
                            key={i}
                            style={{ backgroundColor: style.bg, color: style.text }}
                            className="w-6 h-6 inline-flex items-center justify-center border-2 border-[#111111] rounded-[4px] font-mono-tabular text-[11px] font-bold select-none"
                          >
                            {base}
                          </span>
                        )
                      })}
                    </div>
                  </div>

                  <MolecularDensityCard
                    strand={activeStrand}
                    onDownloadPackedDna={onDownloadPackedDna}
                    compact
                  />
                </>
              )}
            </>
          )}

          {activeTab === 'decode' && (
            <form onSubmit={handleDecodeSubmit} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl text-[#111111]">
                    FASTA / DNA RESTORATION
                  </h3>
                  <p className="font-mono-tabular text-xs text-[#111111]/75 uppercase">
                    PASTE RAW A/T/C/G NUCLEOTIDES OR LOAD A .FASTA FILE TO RECONSTRUCT THE ORIGINAL BINARY.
                  </p>
                </div>

                <input
                  ref={fastaFileRef}
                  type="file"
                  accept=".fasta,.fa,.fna,.txt,.dna"
                  onChange={handleFastaUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fastaFileRef.current?.click()}
                  className="neo-btn bg-[#E5E5E5] text-[#111111] px-4 py-2 rounded-[10px] font-mono-tabular text-xs font-bold uppercase flex items-center gap-2 cursor-pointer"
                >
                  <Upload size={14} strokeWidth={2.5} />
                  LOAD .FASTA / .DNA
                </button>
              </div>

              <textarea
                value={rawFastaInput}
                onChange={(e) => setRawFastaInput(e.target.value)}
                rows={8}
                placeholder=">HELIX_VAULT|...&#10;ATCGATCGATCG..."
                className="w-full p-4 bg-[#FAFAFA] border-2 border-[#111111] rounded-[16px] font-mono-tabular text-xs focus:outline-none focus:border-[#D9381E]"
                style={{ boxShadow: '4px 4px 0px 0px #111111' }}
              />

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Lock
                    size={14}
                    strokeWidth={2.5}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#111111]/70"
                  />
                  <input
                    type={showDecodePass ? 'text' : 'password'}
                    value={decodePassword}
                    onChange={(e) => setDecodePassword(e.target.value)}
                    placeholder="DECRYPTION PASSPHRASE (IF STRAND IS LOCKED)..."
                    aria-label="Decryption passphrase"
                    className="w-full bg-[#FAFAFA] text-[#111111] border-2 border-[#111111] rounded-[10px] pl-9 pr-9 py-2.5 font-mono-tabular text-xs focus:outline-none focus:border-[#D9381E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowDecodePass((p) => !p)}
                    aria-label={showDecodePass ? 'Hide passphrase' : 'Show passphrase'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#111111]/70 hover:text-[#111111] cursor-pointer"
                  >
                    {showDecodePass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isDecoding || !rawFastaInput.trim()}
                  className="neo-btn bg-[#D9381E] text-[#FAFAFA] px-6 py-2.5 rounded-[10px] font-display text-base uppercase cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {isDecoding ? 'DECODING...' : 'DECODE & VERIFY'}
                </button>
              </div>

              {decodeStatus && (
                <div
                  className={`p-4 border-2 border-[#111111] rounded-[16px] font-mono-tabular text-xs ${
                    decodeStatus.ok && decodeStatus.verified
                      ? 'bg-[#3D5A80] text-[#FAFAFA]'
                      : 'bg-[#D9381E] text-[#FAFAFA]'
                  }`}
                  style={{ boxShadow: '4px 4px 0px 0px #111111' }}
                >
                  {decodeStatus.ok ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold uppercase flex items-center gap-2">
                          {decodeStatus.verified ? (
                            <ShieldCheck size={16} strokeWidth={2.5} />
                          ) : (
                            <ShieldAlert size={16} strokeWidth={2.5} />
                          )}
                          {decodeStatus.verified
                            ? 'SHA-256 MATCH // LOSSLESS RESTORATION READY'
                            : `INTEGRITY MISMATCH // ${decodeStatus.decodeError || 'CHECKSUM FAILED'}`}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                        <div>FILE: {decodeStatus.filename}</div>
                        <div>TYPE: {decodeStatus.mimeType}</div>
                        <div>SIZE: {formatBytes(decodeStatus.byteSize)}</div>
                      </div>
                      {decodeStatus.buffer.byteLength > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            downloadBufferFile(
                              decodeStatus.buffer,
                              decodeStatus.filename,
                              decodeStatus.mimeType
                            )
                          }
                          className="neo-btn bg-[#FAFAFA] text-[#111111] px-4 py-2 rounded-[8px] font-bold uppercase inline-flex items-center gap-2 cursor-pointer"
                        >
                          <Download size={14} strokeWidth={2.5} />
                          DOWNLOAD {decodeStatus.filename}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="font-bold uppercase">DECODE ERROR: {decodeStatus.error}</div>
                  )}
                </div>
              )}
            </form>
          )}

          {activeTab === 'mutation' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-2xl text-[#111111]">
                  BASE-PAIR MUTATION & INTEGRITY LAB
                </h3>
                <p className="font-mono-tabular text-xs text-[#111111]/75 uppercase">
                  INJECT SYNTHETIC POINT MUTATIONS TO TEST SHA-256 CHECKSUM DETECTION.
                </p>
              </div>

              {strands.length === 0 ? (
                <div className="p-8 border-2 border-[#111111] rounded-[16px] bg-[#E5E5E5] text-center font-mono-tabular text-xs uppercase">
                  NO STORED STRANDS TO MUTATE. UPLOAD A FILE FIRST.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono-tabular text-xs font-bold uppercase mb-2">
                        TARGET STRAND
                      </label>
                      <select
                        value={activeStrand?.id || ''}
                        onChange={(e) => {
                          const found = strands.find((s) => s.id === e.target.value)
                          if (found) onSelectStrand(found)
                        }}
                        className="w-full p-3 bg-[#FAFAFA] border-2 border-[#111111] rounded-[10px] font-mono-tabular text-xs font-bold"
                      >
                        {strands.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.filename} ({formatNumber(s.totalBases)} bp)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono-tabular text-xs font-bold uppercase mb-2">
                        POINT MUTATIONS TO INJECT: {mutationCount} BP
                      </label>
                      <input
                        type="range"
                        min={1}
                        max={25}
                        value={mutationCount}
                        onChange={(e) => setMutationCount(Number(e.target.value))}
                        className="w-full accent-[#D9381E] cursor-pointer mt-2"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={isVerifying}
                      onClick={handleInjectMutations}
                      className="neo-btn bg-[#D9381E] text-[#FAFAFA] px-5 py-2.5 rounded-[10px] font-mono-tabular text-xs font-bold uppercase cursor-pointer"
                    >
                      {isVerifying ? 'VERIFYING...' : `INJECT ${mutationCount} MUTATIONS & TEST SHA-256`}
                    </button>

                    {activeStrand?.pristineSequence && activeStrand.verified === false && (
                      <button
                        type="button"
                        disabled={isVerifying}
                        onClick={handleRepairStrand}
                        className="neo-btn bg-[#3D5A80] text-[#FAFAFA] px-5 py-2.5 rounded-[10px] font-mono-tabular text-xs font-bold uppercase flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw size={14} strokeWidth={2.5} />
                        REVERT TO PRISTINE STRAND
                      </button>
                    )}
                  </div>

                  {mutationStatus && (
                    <div
                      className={`p-4 border-2 border-[#111111] rounded-[16px] font-mono-tabular text-xs space-y-2 ${
                        mutationStatus.verified
                          ? 'bg-[#3D5A80] text-[#FAFAFA]'
                          : 'bg-[#111111] text-[#FAFAFA]'
                      }`}
                      style={{ boxShadow: '4px 4px 0px 0px #D9381E' }}
                    >
                      <div className="font-bold uppercase flex items-center gap-2">
                        {mutationStatus.verified ? (
                          <ShieldCheck size={16} strokeWidth={2.5} />
                        ) : (
                          <ShieldAlert size={16} strokeWidth={2.5} className="text-[#D9381E]" />
                        )}
                        {mutationStatus.verified
                          ? 'STRAND INTEGRITY VERIFIED (0 CORRUPTED BYTES)'
                          : `CORRUPTION DETECTED AFTER ${mutationStatus.injected} POINT MUTATIONS`}
                      </div>
                      <div className="text-[11px] break-all opacity-85">
                        EXPECTED: {mutationStatus.expectedSha256}
                      </div>
                      <div className="text-[11px] break-all text-[#D9381E]">
                        COMPUTED: {mutationStatus.computedSha256}
                      </div>
                      {mutationStatus.decodeError && (
                        <div className="text-[11px] text-[#FAFAFA]/80">
                          DETAIL: {mutationStatus.decodeError}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
