import { ShieldCheck, ShieldAlert, HardDrive, Activity } from 'lucide-react'
import { formatBytes, formatNumber } from '@/lib/dnaUtils'
import MolecularDensityCard from '@/components/MolecularDensityCard'

export default function BentoTelemetry({ strands, onDownloadPackedDna }) {
  const totalBytes = strands.reduce((acc, s) => acc + (s.byteSize || 0), 0)
  const totalBases = strands.reduce((acc, s) => acc + (s.totalBases || 0), 0)
  const avgGc =
    strands.length > 0
      ? strands.reduce((acc, s) => acc + (s.gcPercent || 0), 0) / strands.length
      : 0
  const corruptedCount = strands.filter((s) => s.verified === false).length
  const allVerified = strands.length === 0 || corruptedCount === 0

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <span className="font-mono-tabular text-xs font-bold uppercase tracking-widest text-[#3D5A80]">
            01 // ARCHIVE TELEMETRY
          </span>
          <h2 className="font-display text-3xl sm:text-5xl text-[#111111] mt-1 glitch-hover">
            BENTO METRICS
          </h2>
        </div>
        <span className="font-mono-tabular text-xs font-bold uppercase bg-[#E5E5E5] px-3 py-1.5 border-2 border-[#111111] rounded-[8px]">
          {strands.length} STRANDS INDEXED
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 md:row-span-2 neo-card-interactive bg-[#111111] text-[#FAFAFA] rounded-[24px] p-8 flex flex-col justify-between min-h-[300px]">
          <div className="flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#D9381E] text-[#FAFAFA] border-2 border-[#FAFAFA] rounded-[8px] font-mono-tabular text-xs font-bold uppercase">
              <HardDrive size={14} strokeWidth={2.5} />
              TOTAL ARCHIVAL CAPACITY
            </div>
            <span className="font-mono-tabular text-xs text-[#FAFAFA]/70 uppercase">
              2-BIT / HPA-3T ENGINE
            </span>
          </div>

          <div className="my-8">
            <div className="font-mono-tabular text-xs uppercase text-[#D9381E] font-bold mb-2">
              SYNTHESIZED BASE PAIRS (BP)
            </div>
            <div className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tighter text-[#FAFAFA] break-all">
              {formatNumber(totalBases)} <span className="text-[#D9381E]">BP</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-6 border-t-2 border-[#FAFAFA]/20 font-mono-tabular">
            <div>
              <div className="text-xs text-[#FAFAFA]/65 uppercase">TOTAL BYTES ARCHIVED</div>
              <div className="text-xl sm:text-2xl font-bold mt-1">{formatBytes(totalBytes)}</div>
            </div>
            <div>
              <div className="text-xs text-[#FAFAFA]/65 uppercase">THEORETICAL DENSITY</div>
              <div className="text-xl sm:text-2xl font-bold mt-1 text-[#D9381E]">
                215 PB / GRAM
              </div>
            </div>
          </div>
        </div>

        <div className="neo-card-interactive bg-[#FAFAFA] radial-dots-gray rounded-[24px] p-6 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-xs font-bold uppercase text-[#111111]">
              AVERAGE GC-CONTENT
            </span>
            <Activity size={18} strokeWidth={2.5} className="text-[#3D5A80]" />
          </div>

          <div className="my-4">
            <div className="font-display text-4xl sm:text-5xl text-[#111111]">
              {avgGc.toFixed(1)}%
            </div>
          </div>

          <div className="w-full h-3 bg-[#E5E5E5] border-2 border-[#111111] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#3D5A80] transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, avgGc))}%` }}
            />
          </div>
        </div>

        <div className="neo-card-interactive bg-[#E5E5E5] rounded-[24px] p-6 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-xs font-bold uppercase text-[#111111]">
              SHA-256 INTEGRITY
            </span>
            {allVerified ? (
              <ShieldCheck size={20} strokeWidth={2.5} className="text-[#3D5A80]" />
            ) : (
              <ShieldAlert size={20} strokeWidth={2.5} className="text-[#D9381E]" />
            )}
          </div>

          <div className="my-4">
            <div
              className={`font-display text-3xl sm:text-4xl ${
                allVerified ? 'text-[#111111]' : 'text-[#D9381E]'
              }`}
            >
              {allVerified ? 'VERIFIED' : `${corruptedCount} MUTATED`}
            </div>
          </div>

          <div className="font-mono-tabular text-xs font-bold uppercase text-[#111111]/80">
            {allVerified
              ? 'ZERO CHECKSUM COLLISIONS DETECTED'
              : 'RUN MUTATION LAB TO RESTORE STRANDS'}
          </div>
        </div>

        <div className="md:col-span-3">
          <MolecularDensityCard
            strands={strands}
            onDownloadPackedDna={onDownloadPackedDna}
          />
        </div>
      </div>
    </section>
  )
}
