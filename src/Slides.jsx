import { useEffect, useState } from 'react'

// One wish: a snap-scrolling strip of photos (the centered one is full size), with the note underneath.
export function SlideShow({ wish }) {
  const [index, setIndex] = useState(0) // photo currently centered
  const [enlarged, setEnlarged] = useState(null)
  const n = wish.images.length

  useEffect(() => {
    if (!enlarged) return
    const onKey = (e) => e.key === 'Escape' && setEnlarged(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enlarged])

  // slide i is centered at scrollLeft = i * step, and the scrollable distance is (n - 1) steps
  function onScroll(e) {
    const el = e.currentTarget
    if (n > 1) setIndex(Math.round((el.scrollLeft * (n - 1)) / (el.scrollWidth - el.clientWidth)))
  }

  function tap(e, i, src) {
    if (i === index) setEnlarged(src)
    else e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }

  return (
    <section>
      <div
        onScroll={onScroll}
        className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto px-[calc(50%-min(30vw,11rem))] py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {wish.images.map((src, i) => (
          <button
            key={i}
            onClick={(e) => tap(e, i, src)}
            aria-label={i === index ? `Enlarge photo ${i + 1} of ${n}` : `Show photo ${i + 1} of ${n}`}
            className={`aspect-[4/5] w-[min(60vw,22rem)] shrink-0 snap-center overflow-hidden rounded-[2rem] bg-stone-300 transition-transform duration-300 sm:rounded-[3rem] ${i === index ? 'cursor-zoom-in' : 'scale-[0.78]'}`}
          >
            <img src={src} alt="" draggable={false} className="size-full object-cover" />
          </button>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-3xl px-4 text-center text-2xl font-bold whitespace-pre-wrap sm:text-3xl">{wish.message}</p>
      <p className="mt-2 text-center font-semibold text-stone-600">— {wish.name}</p>
      {enlarged && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged photo"
          onClick={() => setEnlarged(null)}
          className="fixed inset-0 z-50 grid cursor-zoom-out place-items-center bg-black/80 p-4"
        >
          <img src={enlarged} alt="" className="max-h-[90vh] max-w-full rounded-3xl object-contain motion-safe:animate-zoom-in" />
          <button autoFocus aria-label="Close" className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-white text-2xl">
            ×
          </button>
        </div>
      )}
    </section>
  )
}

export default function PhotoSlides({ wishes }) {
  if (!wishes.length) {
    return <p className="mt-12 text-center text-stone-500">No photo slides yet. Pick the Photo slides style for a wish in Admin.</p>
  }
  return (
    <div className="mt-8">
      <h2 className="text-center text-2xl font-bold sm:text-4xl">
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
