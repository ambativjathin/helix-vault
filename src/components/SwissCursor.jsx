import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function SwissCursor() {
  const cursorRef = useRef(null)

  useEffect(() => {
    const cursor = cursorRef.current
    if (!cursor) return
    if (window.matchMedia('(pointer: coarse)').matches) return

    const ctx = gsap.context(() => {
      gsap.set(cursor, { xPercent: -50, yPercent: -50, scale: 1, opacity: 0 })

      const xTo = gsap.quickTo(cursor, 'x', { duration: 0.2, ease: 'power3.out' })
      const yTo = gsap.quickTo(cursor, 'y', { duration: 0.2, ease: 'power3.out' })

      const onMove = (e) => {
        gsap.set(cursor, { opacity: 1 })
        xTo(e.clientX)
        yTo(e.clientY)
      }

      const onOver = (e) => {
        const target = e.target.closest('button, a, [data-cursor="interactive"], input[type="file"], label')
        if (target) {
          gsap.to(cursor, { scale: 2.5, duration: 0.2, ease: 'power2.out' })
        }
      }

      const onOut = (e) => {
        const target = e.target.closest('button, a, [data-cursor="interactive"], input[type="file"], label')
        if (target) {
          gsap.to(cursor, { scale: 1, duration: 0.2, ease: 'power2.out' })
        }
      }

      const onLeaveWindow = () => {
        gsap.to(cursor, { opacity: 0, duration: 0.15 })
      }

      window.addEventListener('mousemove', onMove)
      document.addEventListener('mouseover', onOver)
      document.addEventListener('mouseout', onOut)
      document.addEventListener('mouseleave', onLeaveWindow)

      return () => {
        window.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseover', onOver)
        document.removeEventListener('mouseout', onOut)
        document.removeEventListener('mouseleave', onLeaveWindow)
      }
    })

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-8 h-8 rounded-full bg-white mix-blend-difference pointer-events-none z-[9999] hidden md:block"
    />
  )
}
