import { Children, cloneElement, useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion'

export function DockLabel({ children, isHovered, className = '' }) {
  return (
    <AnimatePresence>
      {isHovered && (
        <motion.div
          initial={{ opacity: 0, y: 4, scale: 0.94 }}
          animate={{ opacity: 1, y: -12, scale: 1 }}
          exit={{ opacity: 0, y: 2, scale: 0.94 }}
          transition={{ duration: 0.14 }}
          role="tooltip"
          className={`absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 bg-[#111111] text-[#FAFAFA] border-2 border-[#111111] font-mono-tabular text-[10px] font-bold uppercase tracking-wider pointer-events-none z-50 ${className}`}
          style={{ boxShadow: '3px 3px 0px 0px #D9381E' }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function DockIcon({ children, className = '' }) {
  return <div className={`flex items-center justify-center w-full h-full ${className}`}>{children}</div>
}

export function DockItem({
  children,
  className = '',
  onClick,
  mouseX,
  spring,
  distance,
  magnification,
  baseItemSize,
  variant = 'default',
  active = false,
}) {
  const ref = useRef(null)
  const [isHovered, setIsHovered] = useState(false)

  const mouseDistance = useTransform(mouseX, (val) => {
    const rect = ref.current?.getBoundingClientRect() ?? { x: 0, width: baseItemSize }
    return val - rect.x - rect.width / 2
  })

  const targetSize = useTransform(
    mouseDistance,
    [-distance, 0, distance],
    [baseItemSize, magnification, baseItemSize]
  )
  const size = useSpring(targetSize, spring)

  const isNavy = variant === 'navy'
  const bgColor = active
    ? '#D9381E'
    : isNavy
      ? isHovered
        ? '#D9381E'
        : '#3D5A80'
      : isHovered
        ? '#D9381E'
        : '#E5E5E5'

  const textColor = active || isNavy || isHovered ? '#FAFAFA' : '#111111'

  return (
    <motion.button
      ref={ref}
      type="button"
      data-cursor="interactive"
      style={{
        width: size,
        height: size,
        backgroundColor: bgColor,
        color: textColor,
        boxShadow: isHovered ? '0px 0px 0px 0px #111111' : '3px 3px 0px 0px #111111',
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      className={`relative inline-flex items-center justify-center rounded-[12px] border-2 border-[#111111] cursor-pointer transition-colors duration-150 focus:outline-none ${className}`}
    >
      {Children.map(children, (child) =>
        cloneElement(child, { isHovered })
      )}
    </motion.button>
  )
}

export default function MagnificationDock({
  items = [],
  className = '',
  spring = { mass: 0.1, stiffness: 220, damping: 14 },
  magnification = 74,
  distance = 180,
  panelHeight = 68,
  baseItemSize = 48,
}) {
  const mouseX = useMotionValue(Infinity)
  const isHovered = useMotionValue(0)

  useEffect(() => {
    const handleReset = () => {
      mouseX.set(Infinity)
      isHovered.set(0)
    }
    window.addEventListener('blur', handleReset)
    return () => window.removeEventListener('blur', handleReset)
  }, [mouseX, isHovered])

  return (
    <motion.div
      onMouseMove={({ pageX }) => {
        isHovered.set(1)
        mouseX.set(pageX)
      }}
      onMouseLeave={() => {
        isHovered.set(0)
        mouseX.set(Infinity)
      }}
      style={{
        height: panelHeight,
        boxShadow: '8px 8px 0px 0px #111111',
      }}
      className={`flex items-end gap-3 px-3.5 pb-2.5 bg-[#FAFAFA] border-[3px] border-[#111111] rounded-[16px] ${className}`}
      role="toolbar"
      aria-label="Helix Command Dock"
    >
      {items.map((item, idx) => (
        <DockItem
          key={item.id || idx}
          onClick={item.onClick}
          className={item.className}
          mouseX={mouseX}
          spring={spring}
          distance={distance}
          magnification={magnification}
          baseItemSize={baseItemSize}
          variant={item.variant}
          active={item.active}
        >
          <DockIcon>{item.icon}</DockIcon>
          <DockLabel>{item.label}</DockLabel>
        </DockItem>
      ))}
    </motion.div>
  )
}
