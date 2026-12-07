export default function SwissNavbar({ onEncodeClick, onDecodeClick, onMutationClick }) {
  return (
    <header className="sticky top-4 z-30 mx-4 mt-4">
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 py-3 bg-[#FAFAFA]/95 border-2 border-[#111111] rounded-[12px] flex items-center justify-between gap-4"
        style={{ boxShadow: '4px 4px 0px 0px #111111' }}
      >
        <a href="#top" className="flex items-center gap-3 group" data-cursor="interactive">
          <span
            className="w-4 h-4 bg-[#D9381E] border-2 border-[#111111] inline-block shrink-0 transition-transform duration-150 group-hover:rotate-45"
            aria-hidden="true"
          />
          <span className="font-display text-xl sm:text-2xl tracking-tighter text-[#111111] glitch-hover">
            HELIX//VAULT
          </span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onEncodeClick}
            className="neo-btn bg-[#FAFAFA] text-[#111111] hover:bg-[#D9381E] hover:text-[#FAFAFA] px-3 py-1.5 rounded-[8px] font-mono-tabular text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            ENCODE FILE
          </button>
          <button
            type="button"
            onClick={onDecodeClick}
            className="neo-btn bg-[#FAFAFA] text-[#111111] hover:bg-[#D9381E] hover:text-[#FAFAFA] px-3 py-1.5 rounded-[8px] font-mono-tabular text-xs font-bold uppercase tracking-wider cursor-pointer hidden sm:inline-flex"
          >
            DECODE FASTA
          </button>
          <button
            type="button"
            onClick={onMutationClick}
            className="neo-btn bg-[#FAFAFA] text-[#111111] hover:bg-[#D9381E] hover:text-[#FAFAFA] px-3 py-1.5 rounded-[8px] font-mono-tabular text-xs font-bold uppercase tracking-wider cursor-pointer hidden md:inline-flex"
          >
            MUTATION LAB
          </button>
        </div>
      </nav>
    </header>
  )
}
