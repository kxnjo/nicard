import { useRef, useState } from 'react'
import Lightbox from './Lightbox.jsx'

const arrow =
  'grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-xl text-navy shadow-sm hover:bg-sky-gingham disabled:opacity-30'

// One wish: a snap-scrolling strip of photos (the centered one is full size), with the note underneath.
// Swipe, trackpad-scroll or use the arrows; tap the centered photo to enlarge it. Never advances by itself.
export function SlideShow({ wish }) {
  const [index, setIndex] = useState(0) // photo currently centered
  const [enlarged, setEnlarged] = useState(null)
  const strip = useRef(null)
  const n = wish.images.length

  // slide i is centered at scrollLeft = i * step, and the scrollable distance is (n - 1) steps
  function onScroll(e) {
    const el = e.currentTarget
    if (n > 1) setIndex(Math.round((el.scrollLeft * (n - 1)) / (el.scrollWidth - el.clientWidth)))
  }

  const show = (i) => strip.current.children[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })

  function tap(i, src) {
    if (i === index) setEnlarged(src)
    else show(i)
  }

  return (
    <section>
      <div
        ref={strip}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto px-[calc(50%-min(30vw,11rem))] py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {wish.images.map((src, i) => (
          <button
            key={i}
            onClick={() => tap(i, src)}
            aria-label={i === index ? `Enlarge photo ${i + 1} of ${n}` : `Show photo ${i + 1} of ${n}`}
            className={`aspect-[4/5] w-[min(60vw,22rem)] shrink-0 snap-center overflow-hidden rounded-[3px] border-[7px] border-white bg-cream shadow-[0_14px_28px_-12px_rgb(2_49_94/0.45)] transition-transform duration-300 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-navy ${i % 2 ? 'rotate-2' : '-rotate-2'} ${i === index ? 'cursor-zoom-in' : 'scale-[0.78]'}`}
          >
            <img src={src} alt="" loading="lazy" draggable={false} className="size-full object-cover" />
          </button>
        ))}
      </div>
      {n > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => show(index - 1)} disabled={index === 0} aria-label="Previous photo" className={arrow}>
            ‹
          </button>
          <span className="min-w-12 text-center text-sm text-muted">
            {index + 1} / {n}
          </span>
          <button onClick={() => show(index + 1)} disabled={index === n - 1} aria-label="Next photo" className={arrow}>
            ›
          </button>
        </div>
      )}
      <p className="mx-auto mt-4 max-w-3xl px-4 text-center font-hand text-3xl leading-tight whitespace-pre-wrap text-ink sm:text-4xl">{wish.message}</p>
      <p className="mt-2 text-center font-hand text-2xl text-navy">— {wish.name}</p>
      {enlarged && <Lightbox src={enlarged} alt={`Photo from ${wish.name}`} onClose={() => setEnlarged(null)} />}
    </section>
  )
}

export default function PhotoSlides({ wishes }) {
  if (!wishes.length) {
    return <p className="mt-12 text-center text-muted">No photo slides yet. Pick the Photo slides style for a wish in Admin.</p>
  }
  return (
    <div className="mt-8">
      <h2 className="text-center text-3xl sm:text-5xl">
        swipe for catto photo
        <br />
        click to get ENLARGED funnier photo
      </h2>
      <div className="-mx-4 mt-2 space-y-16">
        {wishes.map((wish) => (
          <SlideShow key={wish.id} wish={wish} />
        ))}
      </div>
    </div>
  )
}
