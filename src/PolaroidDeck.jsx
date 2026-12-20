import { useEffect, useRef, useState } from 'react'
import ECard, { Polaroid } from './ECard.jsx'
import Lightbox from './Lightbox.jsx'
import { buildDeck } from './experience/experienceState.js'

const SWIPE_PX = 80 // how far a card must be dragged to count as a swipe
const arrow =
  'grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-xl text-navy shadow-sm hover:bg-sky-gingham disabled:opacity-30'

// A swipeable stack of polaroids. Tapping a wish opens its note (reported through onOpen, so just swiping past doesn't
// count); decorative photos have no note, so tapping one just shows it bigger.
export default function PolaroidDeck({ wishes, photos = [], opened = [], onOpen }) {
  const deck = buildDeck(wishes, photos)
  const [index, setIndex] = useState(0) // card on top of the stack
  const [open, setOpen] = useState(false)
  const [enlarged, setEnlarged] = useState(null) // decorative photo shown full screen
  const [drag, setDrag] = useState(null) // { start, dx } while a finger or mouse is down on the top card
  const [flyX, setFlyX] = useState(0) // where the top card flies off to after a swipe
  const moved = useRef(false) // true when the pointer moved, so the click that follows is not a tap
  const topCard = useRef(null)
  const wasOpen = useRef(false)
  const n = deck.length
  const top = n ? index % n : 0 // the deck can shrink under us when wishes are edited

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
      if (e.defaultPrevented || enlarged) return
      if (open) return e.key === 'Escape' && setOpen(false)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // closing a note puts focus back on the card it came from
  useEffect(() => {
    if (wasOpen.current && !open) topCard.current?.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])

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

  function tap(card) {
    if (moved.current || flyX) return
    if (card.type === 'photo') return setEnlarged(card.image)
    setOpen(true)
    onOpen?.(card.id)
  }

  if (n === 0) return <p className="mt-12 text-center text-muted">No polaroid wishes yet.</p>
  if (open && deck[top].type === 'wish') {
    return (
      <div className="mx-auto mt-6 max-w-4xl">
        <button autoFocus onClick={() => setOpen(false)} className="mb-6 font-hand text-2xl text-navy underline decoration-dotted underline-offset-4">
          ← back to the photos
        </button>
        <ECard wish={deck[top].wish} />
      </div>
    )
  }
  const x = drag ? drag.dx : flyX
  return (
    <>
      <div className="mt-8 flex items-center justify-center gap-2 sm:gap-10">
        <button onClick={() => go(-1)} disabled={n < 2} aria-label="Previous photo" className={arrow}>
          ‹
        </button>
        <div className="relative h-[19.5rem] w-60 sm:h-[22.5rem] sm:w-72">
          {deck.map((card, i) => {
            const k = (i - top + n) % n // position in the stack, 0 = top
            if (k > 2) return null
            const transform = k
              ? `translateY(${k * 12}px) rotate(${k % 2 ? 5 : -5}deg) scale(${1 - k * 0.05})`
              : `translateX(${x}px) rotate(${x / 20 + (top % 2 ? 1.5 : -1.5)}deg)`
            const className = `absolute inset-x-0 top-0 ${k === 0 && drag ? '' : 'transition-transform duration-300'}`
            const isWish = card.type === 'wish'
            const polaroid = (
              <Polaroid
                src={isWish ? card.wish.image : card.image}
                alt={isWish ? `Photo from ${card.wish.name}` : card.caption || 'A scrapbook photo'}
                caption={isWish ? `from ${card.wish.name}` : card.caption}
                stamp={isWish && opened.includes(card.id) ? '♡' : null}
              />
            )
            if (k) {
              return (
                <div key={card.id} aria-hidden="true" className={className} style={{ transform, zIndex: 3 - k }}>
                  {polaroid}
                </div>
              )
            }
            return (
              <button
                key={card.id}
                ref={topCard}
                aria-label={isWish ? `Open the wish from ${card.wish.name}${opened.includes(card.id) ? ' (read)' : ''}` : 'Enlarge photo'}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={() => setDrag(null)}
                onClick={() => tap(card)}
                className={`${className} cursor-grab touch-pan-y rounded-[3px] select-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-navy active:cursor-grabbing`}
                style={{ transform, zIndex: 3 }}
              >
                {polaroid}
              </button>
            )
          })}
        </div>
        <button onClick={() => go(1)} disabled={n < 2} aria-label="Next photo" className={arrow}>
          ›
        </button>
      </div>
      <p className="mt-4 text-center text-sm text-muted">
        {top + 1} / {n} · swipe to browse, tap a photo to open
      </p>
      {enlarged && <Lightbox src={enlarged} alt="A scrapbook photo" onClose={() => setEnlarged(null)} />}
    </>
  )
}
