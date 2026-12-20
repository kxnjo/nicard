import { COPY } from '../experienceConfig.js'
import { PageFooter, Sheet } from '../ui.jsx'

const FLAGS = ['bg-tape-pink', 'bg-tape-butter', 'bg-tape-mint', 'bg-tape-sky']
// [left %, top %, size, colour, shape, animation delay]
const CONFETTI = [
  [6, 30, 'size-2.5', 'bg-tape-pink', 'rounded-full', '0s'],
  [90, 26, 'h-3 w-1.5', 'bg-tape-sky', 'rotate-12', '1.2s'],
  [12, 62, 'h-1.5 w-3', 'bg-tape-butter', '-rotate-12', '2.4s'],
  [86, 58, 'size-2', 'bg-tape-mint', 'rounded-full', '0.6s'],
  [50, 88, 'h-3 w-1.5', 'bg-tape-pink', 'rotate-45', '1.8s'],
  [93, 82, 'size-2.5', 'bg-tape-butter', 'rounded-full', '3s'],
]

// Page 1: a handmade birthday card. Opens the scrapbook without giving anything away.
export default function Welcome({ canContinue, onContinue }) {
  const c = COPY.welcome
  return (
    <Sheet className="max-w-2xl px-6 pt-20 pb-10 text-center sm:px-14 sm:pt-24">
      {/* bunting strung across the top of the card */}
      <div aria-hidden="true" className="absolute inset-x-4 top-4 flex justify-between sm:inset-x-10">
        {Array.from({ length: 11 }, (_, i) => (
          <span
            key={i}
            className={`h-7 w-5 [clip-path:polygon(0_0,100%_0,50%_100%)] sm:h-9 sm:w-7 ${FLAGS[i % FLAGS.length]}`}
            style={{ transform: `translateY(${Math.round(Math.sin((i / 10) * Math.PI) * 14)}px)` }}
          />
        ))}
      </div>
      {CONFETTI.map(([left, top, size, colour, shape, delay]) => (
        <span
          key={`${left}-${top}`}
          aria-hidden="true"
          className={`absolute ${size} ${colour} ${shape} motion-safe:animate-float`}
          style={{ left: `${left}%`, top: `${top}%`, animationDelay: delay }}
        />
      ))}

      <p className="-rotate-2 font-hand text-2xl text-blush sm:text-3xl motion-safe:animate-rise-in">{c.eyebrow}</p>
      <h1 className="mt-3 text-[3.25rem] leading-[0.95] sm:text-8xl motion-safe:animate-stamp">{c.title}</h1>
      <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed">{c.body}</p>
      <div className="relative mx-auto mt-8 max-w-md rotate-1 rounded-[3px] bg-cream px-6 py-5 shadow-sm">
        <span aria-hidden="true" className="tape -top-3 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3 bg-tape-mint" />
        <p className="font-hand text-2xl leading-snug text-navy">{c.teaser}</p>
      </div>
      <PageFooter canContinue={canContinue} onContinue={onContinue} label={c.button} />
    </Sheet>
  )
}
