import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

// A photo blown up to fit the screen at its own aspect ratio. Closes with Escape, the × button or a tap outside the
// photo (tapping the photo itself does nothing). The page behind stops scrolling, and focus goes back where it was.
// Portaled to <body> so a transformed ancestor (page turns, tilted cards) can't trap the fixed overlay.
export default function Lightbox({ src, alt = '', onClose }) {
  const closeButton = useRef(null)
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const opener = document.activeElement
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    closeButton.current.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close.current()
      }
      // the close button is the only control, so keep focus on it
      if (e.key === 'Tab') {
        e.preventDefault()
        closeButton.current.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      opener?.focus?.({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enlarged photo"
      onClick={() => close.current()}
      className="fixed inset-0 z-50 grid cursor-zoom-out place-items-center bg-navy/85 p-4 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <img
        src={src}
        alt={alt}
        onClick={(e) => e.stopPropagation()}
        className="max-h-full max-w-full cursor-default rounded-sm border-[6px] border-white object-contain shadow-2xl motion-safe:animate-zoom-in"
      />
      <button
        ref={closeButton}
        type="button"
        aria-label="Close photo"
        className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 grid size-11 place-items-center rounded-full bg-white text-2xl text-navy shadow-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        ×
      </button>
    </div>,
    document.body,
  )
}
