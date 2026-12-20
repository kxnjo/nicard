import { COPY } from '../experienceConfig.js'
import { buildDeck } from '../experienceState.js'
import { PageFooter, Sheet } from '../ui.jsx'

// a fixed "random" number in [-1, 1) per photo, so the pile looks messy but never reshuffles
const wobble = (i, salt) => ((Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453) % 1)

// photo i of n, scattered in a loose oval around the parcel
function spot(i, n) {
  const angle = (i / n) * 2 * Math.PI - Math.PI / 2 + wobble(i, 1) * 0.3
  const r = 0.8 + Math.abs(wobble(i, 2)) * 0.2
  return {
    left: `${50 + 38 * r * Math.cos(angle)}%`,
    top: `${50 + 38 * r * Math.sin(angle)}%`,
    translate: '-50% -50%',
    rotate: `${wobble(i, 3) * 16}deg`,
    animationDelay: `${0.15 + i * 0.06}s`,
  }
}

// Page 3: every scrapbook photo (or, if there are none, the wish photos) bundled around a parcel for her.
// Unwrapping it opens the polaroid stack.
export default function WrappedWishes({ wishes, photos, canContinue, onContinue }) {
  const c = COPY.wrapped
  const deck = buildDeck(wishes, photos)
  const scrapbook = deck.filter((card) => card.type === 'photo').map((card) => card.image)
  const pictures = (scrapbook.length ? scrapbook : wishes.map((w) => w.image)).filter(Boolean)
  const frames = pictures.length ? pictures : [null, null, null, null] // empty frames until there are photos

  return (
    <div className="mx-auto max-w-3xl">
      <Sheet className="max-w-2xl px-6 pt-12 pb-8 sm:px-12" tapes={['bg-tape-butter', 'bg-tape-mint']}>
        <h2 className="text-center text-5xl leading-none sm:text-6xl">{c.title}</h2>
        <div className="mx-auto mt-6 max-w-lg space-y-4 text-lg leading-relaxed">
          {c.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Sheet>

      <div aria-hidden="true" className="relative mx-auto mt-12 h-96 w-full max-w-md sm:h-[30rem] sm:max-w-xl">
        {frames.map((src, i) => (
          <div key={i} style={spot(i, frames.length)} className="absolute w-20 bg-white p-1 pb-4 shadow-md sm:w-28 sm:p-1.5 sm:pb-6 motion-safe:animate-rise-in">
            {src ? (
              <img src={src} alt="" decoding="async" className="aspect-square w-full bg-cream object-cover" />
            ) : (
              <div className="aspect-square w-full bg-cream" />
            )}
          </div>
        ))}
        {/* the parcel: kraft paper, ribbon, bow and a gift tag */}
        <div className="absolute top-1/2 left-1/2 z-10 h-32 w-44 -translate-x-1/2 -translate-y-1/2 -rotate-3 rounded-[3px] bg-kraft shadow-[0_18px_30px_-12px_rgb(80_50_20/0.5)] sm:h-40 sm:w-60">
          <span className="absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 bg-blush/85" />
          <span className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 bg-blush/85" />
          <span className="absolute top-1/2 left-1/2 h-6 w-9 -translate-x-full -translate-y-full rotate-[20deg] rounded-[50%] border-[5px] border-blush" />
          <span className="absolute top-1/2 left-1/2 h-6 w-9 -translate-y-full -rotate-[20deg] rounded-[50%] border-[5px] border-blush" />
          <span className="absolute right-3 bottom-3 rotate-6 rounded-sm bg-paper px-3 py-1 font-hand text-xl text-navy shadow-sm">{c.tag}</span>
        </div>
      </div>

      <PageFooter canContinue={canContinue} onContinue={onContinue} label={c.button} className="mt-8" />
    </div>
  )
}
