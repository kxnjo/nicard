import { COPY } from '../experienceConfig.js'
import { buildDeck } from '../experienceState.js'
import { PageFooter, Sheet } from '../ui.jsx'

// where the little photos peek out from behind the parcel
const SPOTS = [
  'left-[2%] top-[6%] -rotate-12',
  'right-[3%] top-0 rotate-[9deg]',
  'left-[8%] bottom-0 rotate-6',
  'right-0 bottom-[8%] -rotate-[7deg]',
]

// Page 3: the friends' photos and notes, bundled up in a parcel for her. Unwrapping it opens the polaroid stack.
export default function WrappedWishes({ wishes, photos, canContinue, onContinue }) {
  const c = COPY.wrapped
  const pictures = buildDeck(wishes, photos)
    .map((card) => (card.type === 'wish' ? card.wish.image : card.image))
    .filter(Boolean)
    .slice(0, SPOTS.length)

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

      <div aria-hidden="true" className="relative mx-auto mt-6 h-72 w-full max-w-md sm:h-80">
        {SPOTS.map((spot, i) => (
          <div key={spot} className={`absolute w-28 bg-white p-1.5 pb-6 shadow-md sm:w-32 ${spot}`}>
            {pictures[i] ? (
              <img src={pictures[i]} alt="" loading="lazy" className="aspect-square w-full bg-cream object-cover" />
            ) : (
              <div className="aspect-square w-full bg-cream" />
            )}
          </div>
        ))}
        {/* the parcel: kraft paper, ribbon, bow and a gift tag */}
        <div className="absolute top-1/2 left-1/2 h-36 w-52 -translate-x-1/2 -translate-y-1/2 -rotate-3 rounded-[3px] bg-kraft shadow-[0_18px_30px_-12px_rgb(80_50_20/0.5)] sm:h-40 sm:w-60">
          <span className="absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 bg-blush/85" />
          <span className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 bg-blush/85" />
          <span className="absolute top-1/2 left-1/2 h-6 w-9 -translate-x-full -translate-y-full rotate-[20deg] rounded-[50%] border-[5px] border-blush" />
          <span className="absolute top-1/2 left-1/2 h-6 w-9 -translate-y-full -rotate-[20deg] rounded-[50%] border-[5px] border-blush" />
          <span className="absolute right-3 bottom-3 rotate-6 rounded-sm bg-paper px-3 py-1 font-hand text-xl text-navy shadow-sm">{c.tag}</span>
        </div>
      </div>

      <PageFooter canContinue={canContinue} onContinue={onContinue} label={c.button} className="mt-6" />
    </div>
  )
}
