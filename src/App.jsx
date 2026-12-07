import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { Lock, X } from 'lucide-react'
import SwissCursor from '@/components/SwissCursor'
import SwissNavbar from '@/components/SwissNavbar'
import HeroDropzone from '@/components/HeroDropzone'
import SwissTicker from '@/components/SwissTicker'
import BentoTelemetry from '@/components/BentoTelemetry'
import StoredStrandsVault from '@/components/StoredStrandsVault'
import SwissFooter from '@/components/SwissFooter'
import HelixCommandDock from '@/components/HelixCommandDock'
import SequenceWorkbenchModal from '@/components/SequenceWorkbenchModal'
import LegalModal from '@/components/LegalModal'
import { getAllStrands, saveStrand, deleteStrand } from '@/lib/db'
import { encodeFileInWorker, decodeSequenceInWorker } from '@/lib/workerClient'
import {
  downloadBufferFile,
  downloadTextFile,
  strandToFasta,
  strandToPackedDna,
} from '@/lib/dnaUtils'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

export default function App() {
  const [strands, setStrands] = useState([])
  const [isEncoding, setIsEncoding] = useState(false)
  const [lastEncoded, setLastEncoded] = useState(null)
  const [homopolymerAvoidance, setHomopolymerAvoidance] = useState(false)
  const [enableGzip, setEnableGzip] = useState(true)
  const [encodePassword, setEncodePassword] = useState('')
  const [unlockTarget, setUnlockTarget] = useState(null)
  const [unlockPassword, setUnlockPassword] = useState('')
  const [unlockError, setUnlockError] = useState('')
  const [workbenchOpen, setWorkbenchOpen] = useState(false)
  const [legalOpen, setLegalOpen] = useState(false)
  const [workbenchTab, setWorkbenchTab] = useState('inspect')
  const [selectedStrand, setSelectedStrand] = useState(null)
  const [toast, setToast] = useState(null)

  const dropzoneInputRef = useRef(null)
  const appRef = useRef(null)

  const showToast = useCallback((message, variant = 'ink') => {
    setToast({ message, variant, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    let active = true
    getAllStrands()
      .then((items) => {
        if (!active) return
        setStrands(items)
        if (items.length > 0) {
          setLastEncoded(items[0])
        }
      })
      .catch(() => {
        showToast('INDEXEDDB UNAVAILABLE', 'vermilion')
      })
    return () => {
      active = false
    }
  }, [showToast])

  const handleFileSelected = async (file) => {
    setIsEncoding(true)
    try {
      const encoded = await encodeFileInWorker(
        file,
        homopolymerAvoidance,
        encodePassword,
        enableGzip
      )
      const strandRecord = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        createdAt: Date.now(),
        verified: true,
        pristineSequence: encoded.sequence,
        ...encoded,
      }
      await saveStrand(strandRecord)
      setStrands((prev) => [strandRecord, ...prev])
      setLastEncoded(strandRecord)
      showToast(
        `${encoded.encrypted ? 'LOCKED & ' : ''}SYNTHESIZED ${file.name} (${encoded.totalBases} BP)`,
        'navy'
      )
    } catch (err) {
      showToast(err.message || 'ENCODING FAILED', 'vermilion')
    } finally {
      setIsEncoding(false)
    }
  }

  const handleEncodeClick = () => {
    const ctx = gsap.context(() => {
      gsap.to(window, {
        duration: 0.6,
        scrollTo: { y: 0 },
        ease: 'power3.out',
        onComplete: () => {
          dropzoneInputRef.current?.click()
        },
      })
    }, appRef)
    return () => ctx.revert()
  }

  const handleVaultScroll = () => {
    const ctx = gsap.context(() => {
      gsap.to(window, {
        duration: 0.75,
        scrollTo: { y: '#stored-strands', offsetY: 96 },
        ease: 'power3.out',
      })
    }, appRef)
    return () => ctx.revert()
  }

  const handleOpenDecode = () => {
    setWorkbenchTab('decode')
    setWorkbenchOpen(true)
  }

  const handleOpenMutation = () => {
    setWorkbenchTab('mutation')
    if (!selectedStrand && strands.length > 0) {
      setSelectedStrand(strands[0])
    }
    setWorkbenchOpen(true)
  }

  const handleInspectStrand = (strand) => {
    setSelectedStrand(strand)
    setWorkbenchTab('inspect')
    setWorkbenchOpen(true)
  }

  const handleExportFasta = (strand) => {
    const fasta = strandToFasta(strand)
    downloadTextFile(fasta, `${strand.filename}.fasta`, 'text/plain;charset=utf-8')
    showToast(`EXPORTED ${strand.filename}.FASTA`, 'navy')
  }

  const handleDownloadPackedDna = (strand) => {
    const packed = strandToPackedDna(strand.sequence)
    downloadBufferFile(packed.buffer, `${strand.filename}.dna`, 'application/octet-stream')
    showToast(`EXPORTED PACKED ${strand.filename}.DNA (${packed.length} B)`, 'navy')
  }

  const handleExportBatchFasta = (archiveName = 'HELIX-VAULT-ARCHIVE') => {
    if (strands.length === 0) {
      showToast('NO STRANDS TO EXPORT', 'vermilion')
      return
    }
    const combined = strands.map((s) => strandToFasta(s)).join('\n\n')
    const safeName = archiveName.endsWith('.fasta') ? archiveName : `${archiveName}.fasta`
    downloadTextFile(combined, safeName, 'text/plain;charset=utf-8')
    showToast(`EXPORTED ${strands.length} STRANDS TO ${safeName}`, 'navy')
  }

  const handleRestoreFile = async (strand, password = '') => {
    if (strand.encrypted && !password) {
      setUnlockTarget(strand)
      setUnlockPassword('')
      setUnlockError('')
      return
    }
    try {
      const result = await decodeSequenceInWorker(strand.sequence, password)
      if (result.needsPassword || !result.verified) {
        if (strand.encrypted) {
          setUnlockError(result.decodeError || 'INCORRECT PASSPHRASE')
          return
        }
        showToast('CHECKSUM MISMATCH: STRAND IS CORRUPTED', 'vermilion')
        return
      }
      downloadBufferFile(result.buffer, result.filename, result.mimeType)
      setUnlockTarget(null)
      setUnlockPassword('')
      setUnlockError('')
      showToast(`RESTORED ${result.filename} (SHA-256 VERIFIED)`, 'navy')
    } catch (err) {
      showToast(err.message || 'RESTORATION FAILED', 'vermilion')
    }
  }

  const handleDeleteStrand = async (id) => {
    await deleteStrand(id)
    setStrands((prev) => prev.filter((s) => s.id !== id))
    if (selectedStrand?.id === id) {
      setSelectedStrand(null)
    }
    showToast('STRAND PURGED FROM VAULT', 'ink')
  }

  const handleUpdateStrand = async (updated) => {
    await saveStrand(updated)
    setStrands((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
    setSelectedStrand(updated)
  }

  return (
    <div ref={appRef} className="min-h-screen bg-[#FAFAFA] text-[#111111] relative">
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none z-50 opacity-[0.03]"
        aria-hidden="true"
      >
        <filter id="swiss-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#swiss-noise)" />
      </svg>

      <SwissCursor />

      <SwissNavbar
        onEncodeClick={handleEncodeClick}
        onDecodeClick={handleOpenDecode}
        onMutationClick={handleOpenMutation}
      />

      <main>
        <HeroDropzone
          onFileSelected={handleFileSelected}
          isEncoding={isEncoding}
          lastEncoded={lastEncoded}
          homopolymerAvoidance={homopolymerAvoidance}
          onToggleHomopolymer={() => setHomopolymerAvoidance((p) => !p)}
          enableGzip={enableGzip}
          onToggleGzip={() => setEnableGzip((p) => !p)}
          encodePassword={encodePassword}
          onEncodePasswordChange={setEncodePassword}
          dropzoneInputRef={dropzoneInputRef}
        />

        <SwissTicker />

        <BentoTelemetry
          strands={strands}
          onDownloadPackedDna={handleDownloadPackedDna}
        />

        <StoredStrandsVault
          strands={strands}
          onInspect={handleInspectStrand}
          onExportFasta={handleExportFasta}
          onRestoreFile={handleRestoreFile}
          onDeleteStrand={handleDeleteStrand}
        />
      </main>

      <SwissFooter
        onEncodeClick={handleEncodeClick}
        onDecodeClick={handleOpenDecode}
        onMutationClick={handleOpenMutation}
        onVaultScroll={handleVaultScroll}
        onExportBatch={handleExportBatchFasta}
        onOpenLegal={() => setLegalOpen(true)}
        strandCount={strands.length}
      />

      <HelixCommandDock
        onEncodeClick={handleEncodeClick}
        onDecodeClick={handleOpenDecode}
        onVaultScroll={handleVaultScroll}
        onMutationClick={handleOpenMutation}
        onExportAll={() => handleExportBatchFasta()}
        activeView={workbenchOpen ? workbenchTab : null}
      />

      <SequenceWorkbenchModal
        isOpen={workbenchOpen}
        initialTab={workbenchTab}
        strand={selectedStrand}
        strands={strands}
        onClose={() => setWorkbenchOpen(false)}
        onSelectStrand={setSelectedStrand}
        onExportFasta={handleExportFasta}
        onDownloadPackedDna={handleDownloadPackedDna}
        onRestoreFile={handleRestoreFile}
        onUpdateStrand={handleUpdateStrand}
      />

      <LegalModal isOpen={legalOpen} onClose={() => setLegalOpen(false)} />

      {unlockTarget && (
        <div
          className="fixed inset-0 z-[60] bg-[#111111]/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Unlock encrypted DNA strand"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleRestoreFile(unlockTarget, unlockPassword)
            }}
            className="w-full max-w-md bg-[#FAFAFA] border-[3px] border-[#111111] rounded-[20px] overflow-hidden"
            style={{ boxShadow: '8px 8px 0px 0px #111111' }}
          >
            <div className="bg-[#111111] text-[#FAFAFA] px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-base">
                <Lock size={16} strokeWidth={2.5} className="text-[#D9381E]" />
                UNLOCK STRAND
              </div>
              <button
                type="button"
                onClick={() => setUnlockTarget(null)}
                aria-label="Close unlock prompt"
                className="p-1 bg-[#FAFAFA] text-[#111111] rounded-[6px] hover:bg-[#D9381E] hover:text-[#FAFAFA] cursor-pointer"
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="font-mono-tabular text-xs uppercase text-[#111111]/80">
                ENTER AES-256 PASSPHRASE TO DECRYPT <span className="font-bold text-[#111111]">{unlockTarget.filename}</span>:
              </p>
              <input
                type="password"
                autoFocus
                value={unlockPassword}
                onChange={(e) => setUnlockPassword(e.target.value)}
                placeholder="ENTER PASSPHRASE..."
                aria-label="Strand decryption passphrase"
                className="w-full p-3 bg-[#FAFAFA] border-2 border-[#111111] rounded-[10px] font-mono-tabular text-xs focus:outline-none focus:border-[#D9381E]"
              />
              {unlockError && (
                <div className="p-2.5 bg-[#D9381E] text-[#FAFAFA] border-2 border-[#111111] rounded-[8px] font-mono-tabular text-[11px] font-bold uppercase">
                  {unlockError}
                </div>
              )}
              <button
                type="submit"
                className="neo-btn w-full bg-[#D9381E] text-[#FAFAFA] py-3 rounded-[10px] font-display text-base uppercase cursor-pointer"
              >
                DECRYPT & RESTORE FILE
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-28 right-5 z-50 px-4 py-3 border-2 border-[#111111] rounded-[12px] font-mono-tabular text-xs font-bold uppercase ${
            toast.variant === 'vermilion'
              ? 'bg-[#D9381E] text-[#FAFAFA]'
              : toast.variant === 'navy'
                ? 'bg-[#3D5A80] text-[#FAFAFA]'
                : 'bg-[#111111] text-[#FAFAFA]'
          }`}
          style={{ boxShadow: '4px 4px 0px 0px #111111' }}
          role="status"
        >
          {toast.message}
        </div>
      )}
    </div>
  )
}
