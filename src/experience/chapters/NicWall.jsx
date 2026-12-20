import { useState } from 'react'
import Lightbox from '../../Lightbox.jsx'
import { COPY } from '../experienceConfig.js'
import { buildDeck } from '../experienceState.js'
import { PageFooter, Sheet } from '../ui.jsx'

const ROWS = 3
const MIN_PER_ROW = 12 // short rows repeat so a row is always wider than the screen and loops without a gap

// Page 5: every wish photo and scrapbook photo on a wall of rows drifting in opposite directions. Hovering pauses a
// row; tapping a photo shows it whole. With reduced motion the rows stand still and scroll by hand instead.
export default function NicWall({ wishes, photos, canContinue, onContinue }) {
  const c = COPY.wall
  const [enlarged, setEnlarged] = useState(null)
  const pictures = buildDeck(wishes, photos)
    .map((card) => (card.type === 'wish' ? card.wish.image : card.image))
    .filter(Boolean)
  const rows = Array.from({ length: ROWS }, (_, r) => pictures.filter((_, i) => i % ROWS === r)).filter((row) => row.length)

  return (
    <div>
      <Sheet className="max-w-xl -rotate-1 px-6 pt-10 pb-7 text-center" tapes={['bg-tape-sky', 'bg-tape-butter']}>
        <h2 className="text-5xl leading-none sm:text-6xl">{c.title}</h2>
        <p className="mx-auto mt-4 max-w-md font-hand text-2xl leading-snug text-navy sm:text-3xl">{c.caption}</p>
      </Sheet>

      <div className="-mx-3 mt-10 space-y-5 sm:-mx-6 sm:space-y-7">
        {rows.map((row, r) => {
          const set = Array.from({ length: Math.ceil(MIN_PER_ROW / row.length) }, () => row).flat()
          return (
            <div key={r} className="overflow-hidden py-2 motion-reduce:overflow-x-auto">
              <div
                className="flex w-max motion-safe:animate-marquee hover:[animation-play-state:paused]"
                style={{ animationDuration: `${set.length * 4}s`, animationDirection: r % 2 ? 'reverse' : 'normal' }}
              >
                {[...set, ...set].map((src, k) => {
                  const first = k < row.length // only the first copy of each photo is focusable / announced
                  return (
                    <button
                      key={k}
                      type="button"
                      tabIndex={first ? 0 : -1}
                      aria-hidden={first ? undefined : true}
                      aria-label={first ? 'Enlarge photo' : undefined}
                      onClick={() => setEnlarged(src)}
                      style={{ rotate: `${((k * 37) % 7) - 3}deg` }}
                      className={`mx-2 shrink-0 cursor-zoom-in bg-white p-1.5 pb-5 shadow-md transition-transform hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-navy sm:mx-3 ${first ? '' : 'motion-reduce:hidden'}`}
                    >
                      <img src={src} alt="" decoding="async" draggable={false} className="h-28 w-auto max-w-none bg-cream sm:h-40" />
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <PageFooter canContinue={canContinue} onContinue={onContinue} label={c.button} className="mt-12" />
      {enlarged && <Lightbox src={enlarged} alt="A photo from the Nic-wall" onClose={() => setEnlarged(null)} />}
    </div>
  )
}
