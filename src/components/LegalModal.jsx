import { X, Scale, ShieldAlert } from 'lucide-react'

export default function LegalModal({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111111]/75 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Terms, Conditions & Mandatory Attribution"
    >
      <div
        className="w-full max-w-2xl bg-[#FAFAFA] border-[3px] border-[#111111] rounded-[24px] overflow-hidden max-h-[90vh] flex flex-col"
        style={{ boxShadow: '8px 8px 0px 0px #111111' }}
      >
        <div className="bg-[#111111] text-[#FAFAFA] px-5 py-4 flex items-center justify-between border-b-2 border-[#111111]">
          <div className="flex items-center gap-2.5">
            <Scale size={18} strokeWidth={2.5} className="text-[#D9381E]" />
            <h2 className="font-display text-lg sm:text-xl tracking-tight">
              TERMS, CONDITIONS & ATTRIBUTION
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal modal"
            className="p-1.5 bg-[#FAFAFA] text-[#111111] border-2 border-[#111111] rounded-[8px] hover:bg-[#D9381E] hover:text-[#FAFAFA] cursor-pointer"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 font-mono-tabular text-xs leading-relaxed text-[#111111]">
          <div className="p-4 bg-[#D9381E] text-[#FAFAFA] border-2 border-[#111111] rounded-[12px] flex items-start gap-3">
            <ShieldAlert size={20} strokeWidth={2.5} className="shrink-0 mt-0.5" />
            <div>
              <div className="font-bold uppercase text-sm mb-1">
                MANDATORY ATTRIBUTION NOTICE
              </div>
              <p>
                HELIX//VAULT IS CREATED AND OWNED BY <strong>AMBATIVJATHIN</strong>. ANYONE
                USING, FORKING, MODIFYING, OR DEPLOYING THIS SOFTWARE MUST GIVE CLEAR,
                VISIBLE CREDIT TO <strong>AMBATIVJATHIN</strong>. UNAUTHORIZED USE OR
                REMOVAL OF ATTRIBUTION MAY RESULT IN LEGAL ACTION.
              </p>
            </div>
          </div>

          <section className="space-y-1.5">
            <h3 className="font-display text-base text-[#111111]">
              1. INTELLECTUAL PROPERTY & OWNERSHIP
            </h3>
            <p>
              All source code, UI architecture, DNA encoding/decoding algorithms, and
              documentation in HELIX//VAULT are copyrighted © 2026 by{' '}
              <strong>ambativjathin</strong> (ambativjathin@gmail.com). All rights reserved.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-display text-base text-[#111111]">
              2. CREDIT & ATTRIBUTION REQUIREMENT
            </h3>
            <p>
              Any person, team, or organization using this codebase, deploying a derivative
              instance, or incorporating any module into another project must prominently
              display: <em>&ldquo;Powered by HELIX//VAULT — Created by ambativjathin&rdquo;</em>{' '}
              with a direct link to{' '}
              <span className="underline font-bold">
                https://github.com/ambativjathin/helix-vault
              </span>
              .
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-display text-base text-[#111111]">
              3. PROHIBITED CONDUCT & LEGAL ENFORCEMENT
            </h3>
            <p>
              Removing author credits, claiming authorship, or commercially redistributing
              this system without prior written consent from <strong>ambativjathin</strong> is
              strictly prohibited. Violations will be enforced via DMCA takedown notices and
              applicable intellectual property and copyright laws.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-display text-base text-[#111111]">
              4. CLIENT-SIDE SECURITY & DISCLAIMER
            </h3>
            <p>
              All binary-to-DNA encoding, Gzip compression, and AES-256-GCM encryption execute
              locally in your browser. Lost encryption passphrases cannot be recovered by the
              author. The software is provided &ldquo;AS IS&rdquo; without warranty of any kind.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
