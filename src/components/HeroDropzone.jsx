import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Upload, Dna, ShieldCheck, ArrowUpRight, Loader2, Lock, Unlock, Eye, EyeOff } from 'lucide-react'
import { formatBytes, formatNumber } from '@/lib/dnaUtils'

export default function HeroDropzone({
  onFileSelected,
  isEncoding,
  lastEncoded,
  homopolymerAvoidance,
  onToggleHomopolymer,
  enableGzip,
  onToggleGzip,
  encodePassword,
  onEncodePasswordChange,
  dropzoneInputRef,
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const stickerRef = useRef(null)
  const telemetryRef = useRef(null)
  const helixPathARef = useRef(null)
  const helixPathBRef = useRef(null)
  const bpCounterRef = useRef(null)
  const gcCounterRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (stickerRef.current) {
        gsap.to(stickerRef.current, {
          y: -10,
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      }
      if (telemetryRef.current) {
        gsap.to(telemetryRef.current, {
          y: 10,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      }
    })
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      const paths = [helixPathARef.current, helixPathBRef.current].filter(Boolean)
      paths.forEach((p) => {
        const length = p.getTotalLength()
        gsap.set(p, { strokeDasharray: length, strokeDashoffset: isEncoding ? length : 0 })
        if (isEncoding) {
          gsap.to(p, {
            strokeDashoffset: 0,
            duration: 1.1,
            repeat: -1,
            ease: 'power2.inOut',
          })
        }
      })

      if (lastEncoded && bpCounterRef.current && gcCounterRef.current) {
        const bpObj = { val: 0 }
        const gcObj = { val: 0 }
        gsap.to(bpObj, {
          val: lastEncoded.totalBases,
          duration: 0.9,
          ease: 'power3.out',
          onUpdate: () => {
            if (bpCounterRef.current) {
              bpCounterRef.current.textContent = formatNumber(Math.round(bpObj.val))
            }
          },
        })
        gsap.to(gcObj, {
          val: lastEncoded.gcPercent,
          duration: 0.9,
          ease: 'power3.out',
          onUpdate: () => {
            if (gcCounterRef.current) {
              gcCounterRef.current.textContent = `${gcObj.val.toFixed(1)}%`
            }
          },
        })
      }
    })
    return () => ctx.revert()
  }, [isEncoding, lastEncoded])

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) onFileSelected(file)
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) onFileSelected(file)
    e.target.value = ''
  }

  const triggerUpload = () => {
    dropzoneInputRef.current?.click()
  }

  return (
    <section id="top" className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-start">
          <div
            ref={stickerRef}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D9381E] text-[#FAFAFA] border-2 border-[#111111] rounded-full font-mono-tabular text-xs font-bold uppercase tracking-wider mb-6 -rotate-2"
            style={{ boxShadow: '4px 4px 0px 0px #111111' }}
          >
            <ShieldCheck size={15} strokeWidth={2.5} />
            100% LOSSLESS BINARY-TO-DNA
          </div>

          <h1
            className="font-display text-[#111111] glitch-hover select-none mb-6"
            style={{
              fontSize: 'clamp(3.5rem, 7vw, 7.5rem)',
              lineHeight: 0.85,
            }}
          >
            ARCHIVE
            <br />
            MATTER
            <br />
            IN <span className="text-[#D9381E]">DNA.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#111111] max-w-xl mb-8 font-medium leading-relaxed">
            Convert any digital artifact—JPEG, PNG, PDF, DOCX, MP4, or raw ZIP—into synthetic{' '}
            <span className="font-mono-tabular font-bold bg-[#E5E5E5] px-1.5 py-0.5 border border-[#111111]">
              A / T / C / G
            </span>{' '}
            nucleotide strands with cryptographic SHA-256 verification and instant FASTA restoration.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={triggerUpload}
              className="neo-btn bg-[#D9381E] text-[#FAFAFA] px-7 py-4 rounded-[12px] font-display text-lg tracking-tight flex items-center gap-3 cursor-pointer"
            >
              <Upload size={20} strokeWidth={2.5} />
              UPLOAD ANY FILE
              <ArrowUpRight size={20} strokeWidth={2.5} />
            </button>

            <div className="px-4 py-3 bg-[#E5E5E5] border-2 border-[#111111] rounded-[12px] font-mono-tabular text-xs font-bold uppercase">
              PROTOCOL: HXV1 // {homopolymerAvoidance ? 'HPA-3T' : '2-BIT'}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative pb-12 lg:pb-16">
          <div
            data-cursor="interactive"
            onClick={triggerUpload}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative rounded-[32px] border-[3px] border-[#111111] bg-[#FAFAFA] radial-dots-gray p-8 min-h-[360px] flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-150 ${
              isDragging ? 'bg-[#E5E5E5]' : 'bg-[#FAFAFA]'
            }`}
            style={{ boxShadow: '8px 8px 0px 0px #111111' }}
          >
            <input
              ref={dropzoneInputRef}
              type="file"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload any file to encode into DNA"
            />

            <svg
              viewBox="0 0 220 90"
              className="w-48 h-20 mb-4 overflow-visible"
              aria-hidden="true"
            >
              <path
                ref={helixPathARef}
                d="M10 45 Q 37.5 10, 65 45 T 120 45 T 175 45 T 210 45"
                fill="none"
                stroke="#D9381E"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                ref={helixPathBRef}
                d="M10 45 Q 37.5 80, 65 45 T 120 45 T 175 45 T 210 45"
                fill="none"
                stroke="#3D5A80"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {[28, 55, 83, 110, 138, 165, 192].map((x, idx) => (
                <line
                  key={idx}
                  x1={x}
                  y1="28"
                  x2={x}
                  y2="62"
                  stroke="#111111"
                  strokeWidth="2.5"
                />
              ))}
            </svg>

            <div className="w-14 h-14 bg-[#111111] text-[#FAFAFA] border-2 border-[#111111] rounded-[12px] flex items-center justify-center mb-4">
              {isEncoding ? (
                <Loader2 size={26} strokeWidth={2.5} className="animate-spin text-[#D9381E]" />
              ) : (
                <Dna size={26} strokeWidth={2.5} />
              )}
            </div>

            <h2 className="font-display text-2xl text-[#111111] mb-2">
              {isEncoding ? 'SYNTHESIZING STRAND...' : 'UNIVERSAL DROPZONE'}
            </h2>
            <p className="font-mono-tabular text-xs text-[#111111]/80 uppercase max-w-xs">
              DRAG & DROP JPEG, PNG, PDF, DOCX, ZIP, MP4 OR CLICK TO SELECT BINARY
            </p>
          </div>

          <div
            ref={telemetryRef}
            className="mt-4 sm:mt-0 sm:absolute sm:-bottom-4 sm:-left-6 sm:right-6 bg-[#3D5A80] text-[#FAFAFA] border-2 border-[#111111] rounded-[16px] p-4 z-10"
            style={{ boxShadow: '8px 8px 0px 0px #111111' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-[#FAFAFA]/25">
              <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-wider">
                LIVE TELEMETRY
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleGzip()
                  }}
                  className={`px-2 py-1 rounded-[6px] border-2 border-[#111111] font-mono-tabular text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                    enableGzip
                      ? 'bg-[#D9381E] text-[#FAFAFA]'
                      : 'bg-[#E5E5E5] text-[#111111]'
                  }`}
                >
                  GZIP PRE-COMPRESSION: {enableGzip ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleHomopolymer()
                  }}
                  className={`px-2 py-1 rounded-[6px] border-2 border-[#111111] font-mono-tabular text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                    homopolymerAvoidance
                      ? 'bg-[#D9381E] text-[#FAFAFA]'
                      : 'bg-[#E5E5E5] text-[#111111]'
                  }`}
                >
                  HPA: {homopolymerAvoidance ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono-tabular">
              <div>
                <div className="text-[10px] text-[#FAFAFA]/75 uppercase">SOURCE</div>
                <div className="text-sm font-bold truncate">
                  {lastEncoded ? formatBytes(lastEncoded.byteSize) : 'READY'}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#FAFAFA]/75 uppercase">BASE PAIRS</div>
                <div ref={bpCounterRef} className="text-sm font-bold text-[#FAFAFA]">
                  {lastEncoded ? formatNumber(lastEncoded.totalBases) : '0'}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#FAFAFA]/75 uppercase">GC CONTENT</div>
                <div ref={gcCounterRef} className="text-sm font-bold text-[#FAFAFA]">
                  {lastEncoded ? `${lastEncoded.gcPercent}%` : '0.0%'}
                </div>
              </div>
            </div>

            <div
              className="mt-3 pt-3 border-t border-[#FAFAFA]/25 flex items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-1.5 shrink-0 font-mono-tabular text-[10px] font-bold uppercase text-[#FAFAFA]">
                {encodePassword ? (
                  <Lock size={13} strokeWidth={2.5} className="text-[#D9381E]" />
                ) : (
                  <Unlock size={13} strokeWidth={2.5} className="text-[#FAFAFA]/70" />
                )}
                AES-256
              </div>
              <div className="relative flex-1">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={encodePassword}
                  onChange={(e) => onEncodePasswordChange(e.target.value)}
                  placeholder="OPTIONAL PASSPHRASE TO LOCK STRAND..."
                  aria-label="Optional encryption passphrase"
                  className="w-full bg-[#FAFAFA] text-[#111111] border-2 border-[#111111] rounded-[6px] pl-2.5 pr-8 py-1 font-mono-tabular text-[11px] placeholder:text-[#111111]/45 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? 'Hide passphrase' : 'Show passphrase'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#111111]/70 hover:text-[#111111] cursor-pointer"
                >
                  {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
