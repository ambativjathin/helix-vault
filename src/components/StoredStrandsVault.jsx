import { useRef } from 'react'
import { ChevronLeft, ChevronRight, Eye, Download, RotateCcw, Trash2, AlertTriangle, Lock } from 'lucide-react'
import { formatBytes, formatNumber, getFormatTag, NUCLEOTIDE_STYLES } from '@/lib/dnaUtils'

function SwissBarcode({ sequence }) {
  const sample = sequence.slice(0, 64).padEnd(64, 'A')
  return (
    <div className="w-full h-14 border-2 border-[#111111] rounded-[8px] overflow-hidden grid grid-cols-32 bg-[#FAFAFA]">
      {Array.from({ length: 32 }).map((_, i) => {
        const base = sample[i * 2] || 'A'
        const style = NUCLEOTIDE_STYLES[base] || NUCLEOTIDE_STYLES.A
        return (
          <div
            key={i}
            style={{ backgroundColor: style.bg }}
            className="h-full border-r border-[#111111]/20 last:border-r-0"
          />
        )
      })}
    </div>
  )
}

export default function StoredStrandsVault({
  strands,
  onInspect,
  onExportFasta,
  onRestoreFile,
  onDeleteStrand,
}) {
  const trackRef = useRef(null)

  const scrollTrack = (dir) => {
    if (!trackRef.current) return
    trackRef.current.scrollBy({
      left: dir * 344,
      behavior: 'smooth',
    })
  }

  return (
    <section id="stored-strands" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="font-mono-tabular text-xs font-bold uppercase tracking-widest text-[#D9381E]">
            02 // PERSISTENT INDEXEDDB ARCHIVE
          </span>
          <h2 className="font-display text-3xl sm:text-5xl text-[#111111] mt-1 glitch-hover">
            STORED STRANDS
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll strands left"
            className="neo-btn w-11 h-11 bg-[#FAFAFA] text-[#111111] hover:bg-[#D9381E] hover:text-[#FAFAFA] rounded-[10px] flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack(1)}
            aria-label="Scroll strands right"
            className="neo-btn w-11 h-11 bg-[#FAFAFA] text-[#111111] hover:bg-[#D9381E] hover:text-[#FAFAFA] rounded-[10px] flex items-center justify-center cursor-pointer"
          >
            <ChevronRight size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {strands.length === 0 ? (
        <div
          className="border-2 border-[#111111] bg-[#FAFAFA] radial-dots-gray rounded-[24px] p-12 text-center"
          style={{ boxShadow: '8px 8px 0px 0px #111111' }}
        >
          <p className="font-display text-2xl text-[#111111] mb-2">VAULT IS EMPTY</p>
          <p className="font-mono-tabular text-xs uppercase text-[#111111]/75">
            UPLOAD ANY FILE ABOVE TO SYNTHESIZE YOUR FIRST DNA STRAND.
          </p>
        </div>
      ) : (
        <div
          ref={trackRef}
          className="flex gap-6 overflow-x-auto no-scrollbar pb-6 pt-2 px-1"
        >
          {strands.map((strand) => {
            const isCorrupted = strand.verified === false
            return (
              <article
                key={strand.id}
                className={`w-[320px] shrink-0 bg-[#FAFAFA] border-2 border-[#111111] rounded-[20px] p-5 flex flex-col justify-between transition-all duration-200 ${
                  isCorrupted ? 'grayscale opacity-60' : ''
                }`}
                style={{ boxShadow: '8px 8px 0px 0px #111111' }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-1 bg-[#111111] text-[#FAFAFA] font-mono-tabular text-[11px] font-bold uppercase rounded-[6px]">
                        {getFormatTag(strand.filename, strand.mimeType)}
                      </span>
                      {strand.compressed && (
                        <span className="px-2 py-1 bg-[#E5E5E5] text-[#111111] border border-[#111111] font-mono-tabular text-[10px] font-bold uppercase rounded-[6px]">
                          GZIP
                        </span>
                      )}
                      {strand.encrypted && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#3D5A80] text-[#FAFAFA] border border-[#111111] font-mono-tabular text-[10px] font-bold uppercase rounded-[6px]">
                          <Lock size={10} strokeWidth={2.5} />
                          AES-256
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {isCorrupted && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#D9381E] text-[#FAFAFA] border border-[#111111] font-mono-tabular text-[10px] font-bold uppercase rounded-[4px]">
                          <AlertTriangle size={11} strokeWidth={2.5} />
                          CORRUPTED / MUTATED
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteStrand(strand.id)}
                        aria-label={`Delete ${strand.filename}`}
                        className="p-1 text-[#111111] hover:text-[#D9381E] cursor-pointer"
                      >
                        <Trash2 size={15} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>

                  <SwissBarcode sequence={strand.sequence} />

                  <h3
                    className="font-bold text-lg text-[#111111] mt-4 truncate"
                    title={strand.filename}
                  >
                    {strand.filename}
                  </h3>

                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t-2 border-[#111111]/15 font-mono-tabular text-xs">
                    <div>
                      <span className="text-[#111111]/60 block text-[10px]">LENGTH</span>
                      <span className="font-bold">{formatNumber(strand.totalBases)} bp</span>
                    </div>
                    <div>
                      <span className="text-[#111111]/60 block text-[10px]">ORIGINAL</span>
                      <span className="font-bold">{formatBytes(strand.byteSize)}</span>
                    </div>
                    <div>
                      <span className="text-[#111111]/60 block text-[10px]">GC %</span>
                      <span className="font-bold">{strand.gcPercent}%</span>
                    </div>
                    <div>
                      <span className="text-[#111111]/60 block text-[10px]">MODE</span>
                      <span className="font-bold">
                        {strand.homopolymerAvoidance ? 'HPA-3T' : '2-BIT'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onInspect(strand)}
                    className="neo-btn w-full bg-[#E5E5E5] text-[#111111] hover:bg-[#111111] hover:text-[#FAFAFA] py-2 px-3 rounded-[10px] font-mono-tabular text-xs font-bold uppercase flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Eye size={14} strokeWidth={2.5} />
                    INSPECT SEQUENCE
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onExportFasta(strand)}
                      className="neo-btn bg-[#3D5A80] text-[#FAFAFA] hover:bg-[#111111] py-2 px-2 rounded-[10px] font-mono-tabular text-[11px] font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download size={13} strokeWidth={2.5} />
                      .FASTA
                    </button>
                    <button
                      type="button"
                      onClick={() => onRestoreFile(strand)}
                      className="neo-btn bg-[#D9381E] text-[#FAFAFA] hover:bg-[#111111] py-2 px-2 rounded-[10px] font-mono-tabular text-[11px] font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw size={13} strokeWidth={2.5} />
                      RESTORE
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
