const TICKER_ITEMS = [
  '2 BITS / BASE',
  'LOSSLESS SHA-256',
  'UNIVERSAL BINARY SUPPORT',
  'FASTA EXPORT READY',
]

export default function SwissTicker() {
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS]

  return (
    <div className="w-full bg-[#111111] text-[#FAFAFA] border-y-[3px] border-[#111111] py-3 overflow-hidden select-none">
      <div className="animate-ticker flex items-center">
        {repeated.map((item, idx) => (
          <div key={idx} className="flex items-center shrink-0">
            <span className="font-mono-tabular text-xs sm:text-sm font-bold uppercase tracking-widest px-6">
              {item}
            </span>
            <span className="w-2.5 h-2.5 bg-[#D9381E] inline-block shrink-0" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  )
}
