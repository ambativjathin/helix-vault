import { useState } from 'react'
import { Download } from 'lucide-react'

export default function SwissFooter({
  onEncodeClick,
  onDecodeClick,
  onMutationClick,
  onVaultScroll,
  onExportBatch,
  onOpenLegal,
  strandCount,
}) {
  const [archiveTag, setArchiveTag] = useState('HELIX-VAULT-ARCHIVE')

  const handleSubmit = (e) => {
    e.preventDefault()
    onExportBatch(archiveTag.trim() || 'HELIX-VAULT-ARCHIVE')
  }

  return (
    <footer className="w-full bg-[#111111] text-[#FAFAFA] border-t-[3px] border-[#111111] pt-16 pb-36 px-4 sm:px-6 mt-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-12 border-b-2 border-[#FAFAFA]/20">
          <div>
            <span className="font-mono-tabular text-xs text-[#D9381E] font-bold uppercase tracking-widest block mb-4">
              01 // ARCHIVE
            </span>
            <ul className="space-y-3">
              <li>
                <button
                  type="button"
                  onClick={onEncodeClick}
                  className="font-display text-2xl text-[#FAFAFA] hover:text-[#D9381E] transition-colors cursor-pointer"
                >
                  ENCODE ARTIFACT
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onVaultScroll}
                  className="font-display text-2xl text-[#FAFAFA] hover:text-[#D9381E] transition-colors cursor-pointer"
                >
                  STORED STRANDS ({strandCount})
                </button>
              </li>
            </ul>
          </div>

          <div>
            <span className="font-mono-tabular text-xs text-[#D9381E] font-bold uppercase tracking-widest block mb-4">
              02 // PROTOCOL
            </span>
            <ul className="space-y-3">
              <li>
                <button
                  type="button"
                  onClick={onDecodeClick}
                  className="font-display text-2xl text-[#FAFAFA] hover:text-[#D9381E] transition-colors cursor-pointer"
                >
                  FASTA DECODER
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onMutationClick}
                  className="font-display text-2xl text-[#FAFAFA] hover:text-[#D9381E] transition-colors cursor-pointer"
                >
                  MUTATION LAB
                </button>
              </li>
            </ul>
          </div>

          <div>
            <span className="font-mono-tabular text-xs text-[#D9381E] font-bold uppercase tracking-widest block mb-4">
              03 // EXPORT
            </span>
            <p className="font-mono-tabular text-xs text-[#FAFAFA]/75 uppercase mb-4">
              BUNDLE ALL INDEXED DNA STRANDS INTO ONE MULTI-RECORD .FASTA ARCHIVE.
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={archiveTag}
                onChange={(e) => setArchiveTag(e.target.value)}
                aria-label="Batch FASTA archive filename"
                className="flex-1 bg-[#111111] text-[#FAFAFA] border-2 border-[#FAFAFA] rounded-[10px] px-3 py-2.5 font-mono-tabular text-xs uppercase focus:outline-none focus:border-[#D9381E]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#D9381E] text-[#FAFAFA] border-2 border-[#FAFAFA] rounded-[10px] font-mono-tabular text-xs font-bold uppercase flex items-center justify-center gap-2 hover:bg-[#FAFAFA] hover:text-[#111111] transition-colors cursor-pointer"
              >
                <Download size={14} strokeWidth={2.5} />
                EXPORT .FASTA
              </button>
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono-tabular text-xs text-[#FAFAFA]/75 uppercase">
          <span>
            © 2026 HELIX//VAULT — CREATED BY{' '}
            <strong className="text-[#D9381E]">AMBATIVJATHIN</strong>
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenLegal}
              className="text-[#FAFAFA] underline hover:text-[#D9381E] font-bold uppercase cursor-pointer"
            >
              TERMS & CONDITIONS // LEGAL NOTICE
            </button>
            <span className="text-[#FAFAFA]/50">
              SHA-256 VERIFIED // WEB WORKER + INDEXEDDB
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
