import { useEffect, useRef, useState } from 'react'
import ECard, { Polaroid } from './ECard.jsx'

const SWIPE_PX = 80 // how far a card must be dragged to count as a swipe
const arrow = 'grid size-11 shrink-0 place-items-center rounded-full border-2 border-stone-800 text-xl disabled:opacity-30'

export default function PolaroidDeck({ wishes }) {
  const [index, setIndex] = useState(0) // wish on top of the stack
  const [open, setOpen] = useState(false)
  const [drag, setDrag] = useState(null) // { start, dx } while a finger or mouse is down on the top card
  const [flyX, setFlyX] = useState(0) // where the top card flies off to after a swipe
  const moved = useRef(false) // true when the pointer moved, so the click that follows is not a tap
  const n = wishes.length

  function go(step) {
    if (n < 2 || flyX) return
    setFlyX(step * -600) // "next" flies left, "previous" flies right
    setTimeout(() => {
      setIndex((i) => (i + step + n) % n)
      setFlyX(0)
    }, 250)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (open) return e.key === 'Escape' && setOpen(false)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function down(e) {
    if (flyX) return
    e.currentTarget.setPointerCapture(e.pointerId)
    moved.current = false
    setDrag({ start: e.clientX, dx: 0 })
  }

  function move(e) {
    if (!drag) return
    const dx = e.clientX - drag.start
    if (Math.abs(dx) > 5) moved.current = true
    setDrag({ ...drag, dx })
  }

  function up() {
    if (drag && Math.abs(drag.dx) > SWIPE_PX) go(drag.dx < 0 ? 1 : -1)
    setDrag(null)
  }

  if (n === 0) return <p className="mt-12 text-center text-stone-500">No polaroid wishes yet.</p>
  if (open) {
    return (
      <div className="mx-auto mt-8 max-w-5xl">
        <button onClick={() => setOpen(false)} className="mb-6 underline">
          ← Back to photos
        </button>
        <ECard wish={wishes[index]} />
      </div>
    )
  }
  const x = drag ? drag.dx : flyX
  return (
    <>
      <div className="mt-12 flex items-center justify-center gap-4 sm:gap-10">
        <button onClick={() => go(-1)} disabled={n < 2} aria-label="Previous photo" className={arrow}>
          ‹
        </button>
        <div className="relative h-80 w-64 sm:h-[22rem] sm:w-72">
          {wishes.map((wish, i) => {
            const k = (i - index + n) % n // position in the stack, 0 = top
            if (k > 2) return null
            const transform = k
              ? `translateY(${k * 12}px) rotate(${k % 2 ? 5 : -5}deg) scale(${1 - k * 0.05})`
              : `translateX(${x}px) rotate(${x / 20}deg)`
            const className = `absolute inset-x-0 top-0 ${k === 0 && drag ? '' : 'transition-transform duration-300'}`
            if (k) {
              return (
                <div key={wish.id} aria-hidden="true" className={className} style={{ transform, zIndex: 3 - k }}>
                  <Polaroid wish={wish} />
                </div>
              )
            }
            return (
              <button
                key={wish.id}
                aria-label={`Open the wish from ${wish.name}`}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={() => setDrag(null)}
                onClick={() => !moved.current && !flyX && setOpen(true)}
                className={`${className} cursor-grab touch-pan-y select-none active:cursor-grabbing`}
                style={{ transform, zIndex: 3 }}
              >
                <Polaroid wish={wish} />
              </button>
            )
          })}
        </div>
        <button onClick={() => go(1)} disabled={n < 2} aria-label="Next photo" className={arrow}>
          ›
        </button>
      </div>
      <p className="mt-2 text-center text-sm text-stone-500">
        {index + 1} / {n} · swipe to browse, tap a photo to open
      </p>
    </>
  )
}
