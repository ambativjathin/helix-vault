import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Download, HardDrive, FileText, Atom } from 'lucide-react'
import {
  formatBytes,
  formatPhysicalDnaMass,
  getPackedDnaSize,
  strandToFasta,
} from '@/lib/dnaUtils'

export default function MolecularDensityCard({
  strand,
  strands = [],
  onDownloadPackedDna,
  compact = false,
}) {
  const barOrigRef = useRef(null)
  const barPackedRef = useRef(null)
  const barFastaRef = useRef(null)

  const targetStrand = strand || strands[0] || null
  const originalBytes = targetStrand
    ? targetStrand.byteSize
    : strands.reduce((acc, s) => acc + (s.byteSize || 0), 0)
  const totalBases = targetStrand
    ? targetStrand.totalBases
    : strands.reduce((acc, s) => acc + (s.totalBases || 0), 0)

  const fastaBytes = targetStrand
    ? strandToFasta(targetStrand).length
    : totalBases > 0
      ? totalBases + Math.ceil(totalBases / 80) + 96
      : 0

  const packedBytes = targetStrand ? getPackedDnaSize(targetStrand.totalBases) : 0
  const maxBytes = Math.max(originalBytes, packedBytes, fastaBytes, 1)

  const origPct = originalBytes > 0 ? Math.max(4, (originalBytes / maxBytes) * 100) : 0
  const packedPct = packedBytes > 0 ? Math.max(4, (packedBytes / maxBytes) * 100) : 0
  const fastaPct = fastaBytes > 0 ? Math.max(4, (fastaBytes / maxBytes) * 100) : 0

  useEffect(() => {
    const ctx = gsap.context(() => {
      const bars = [barOrigRef.current, barPackedRef.current, barFastaRef.current].filter(Boolean)
      if (bars.length === 0) return
      gsap.fromTo(
        bars,
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.75, stagger: 0.08, ease: 'power3.out' }
      )
    })
    return () => ctx.revert()
  }, [originalBytes, packedBytes, fastaBytes])

  const savingsPct =
    originalBytes > 0 && packedBytes > 0
      ? Math.round(((originalBytes - packedBytes) / originalBytes) * 100)
      : 0

  return (
    <div
      className={`neo-card-interactive bg-[#FAFAFA] radial-dots-gray rounded-[16px] ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      } flex flex-col justify-between gap-6`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-widest text-[#3D5A80] block mb-1">
            {targetStrand ? `TARGET // ${targetStrand.filename}` : 'ARCHIVE FOOTPRINT ANALYSIS'}
          </span>
          <h3 className="font-display text-xl sm:text-2xl text-[#111111] glitch-hover">
            PHYSICAL DENSITY // FOOTPRINT
          </h3>
        </div>

        <span
          className="inline-block px-3.5 py-1 bg-[#D9381E] text-[#FAFAFA] border-2 border-[#111111] rounded-full font-mono-tabular text-xs font-bold uppercase -rotate-2"
          style={{ boxShadow: '3px 3px 0px 0px #111111' }}
        >
          215 PB / GRAM
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 font-mono-tabular">
        <div className="p-4 bg-[#FAFAFA] border-2 border-[#111111] rounded-[12px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[#D9381E] mb-2">
              <span>1. SILICON .FASTA BLUEPRINT</span>
              <FileText size={14} strokeWidth={2.5} />
            </div>
            <div className="text-2xl font-bold text-[#111111]">
              {fastaBytes > 0 ? formatBytes(fastaBytes) : '0 B'}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-[#111111]/15 text-[10px] uppercase text-[#111111]/75">
            4× ASCII EXPANSION // HUMAN-READABLE SYNTHESIS TEXT
          </div>
        </div>

        <div className="p-4 bg-[#FAFAFA] border-2 border-[#111111] rounded-[12px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[#3D5A80] mb-2">
              <span>2. PACKED 2-BIT .DNA ARCHIVE</span>
              <HardDrive size={14} strokeWidth={2.5} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#111111]">
                {packedBytes > 0 ? formatBytes(packedBytes) : '0 B'}
              </span>
              {savingsPct > 0 && (
                <span className="px-1.5 py-0.5 bg-[#3D5A80] text-[#FAFAFA] text-[10px] font-bold rounded-[4px]">
                  -{savingsPct}% VS ORIG
                </span>
              )}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-[#111111]/15 flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase text-[#111111]/75">
              4 BASES / BYTE
            </span>
            {targetStrand && onDownloadPackedDna && (
              <button
                type="button"
                onClick={() => onDownloadPackedDna(targetStrand)}
                className="neo-btn bg-[#3D5A80] text-[#FAFAFA] px-3 py-1.5 rounded-[8px] text-[10px] font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={12} strokeWidth={2.5} />
                DOWNLOAD PACKED .DNA
              </button>
            )}
          </div>
        </div>

        <div className="p-4 bg-[#111111] text-[#FAFAFA] border-2 border-[#111111] rounded-[12px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[#D9381E] mb-2">
              <span>3. PHYSICAL DNA MASS</span>
              <Atom size={14} strokeWidth={2.5} />
            </div>
            <div className="text-2xl font-bold text-[#FAFAFA]">
              {formatPhysicalDnaMass(originalBytes)}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-[#FAFAFA]/20 text-[10px] uppercase text-[#FAFAFA]/85">
            SHELF LIFE: 1,000+ YEARS @ -20°C <span className="text-[#D9381E]">VS</span> SSD: 5–10 YEARS
          </div>
        </div>
      </div>

      <div className="space-y-2.5 font-mono-tabular text-[11px]">
        <div className="flex items-center justify-between font-bold uppercase text-[#111111]">
          <span>STORAGE FOOTPRINT COMPARISON</span>
          <span>ORIGINAL: {formatBytes(originalBytes)}</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-[10px] font-bold uppercase">ORIGINAL</span>
            <div className="flex-1 h-4 bg-[#E5E5E5] border-2 border-[#111111] overflow-hidden">
              <div
                ref={barOrigRef}
                className="h-full bg-[#111111]"
                style={{ width: `${origPct}%` }}
              />
            </div>
            <span className="w-20 text-right text-[10px] font-bold">
              {formatBytes(originalBytes)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-[10px] font-bold uppercase text-[#3D5A80]">
              PACKED .DNA
            </span>
            <div className="flex-1 h-4 bg-[#E5E5E5] border-2 border-[#111111] overflow-hidden">
              <div
                ref={barPackedRef}
                className="h-full bg-[#3D5A80]"
                style={{ width: `${packedPct}%` }}
              />
            </div>
            <span className="w-20 text-right text-[10px] font-bold text-[#3D5A80]">
              {formatBytes(packedBytes)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-[10px] font-bold uppercase text-[#D9381E]">
              .FASTA TEXT
            </span>
            <div className="flex-1 h-4 bg-[#E5E5E5] border-2 border-[#111111] overflow-hidden">
              <div
                ref={barFastaRef}
                className="h-full bg-[#D9381E]"
                style={{ width: `${fastaPct}%` }}
              />
            </div>
            <span className="w-20 text-right text-[10px] font-bold text-[#D9381E]">
              {formatBytes(fastaBytes)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
