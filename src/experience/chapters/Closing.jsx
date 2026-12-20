import { COPY } from '../experienceConfig.js'
import { Festoon, Sheet } from '../ui.jsx'

// Page 7, the last one: the closing note, a party card like page 1 so the scrapbook opens and closes the same way.
// Nothing to press: she can stay, flip back through the dots, or just close the tab.
export default function Closing() {
  const { paragraphs, stamp } = COPY.closing
  const last = paragraphs.length - 1
  return (
    <Sheet className="max-w-2xl px-6 pt-20 pb-12 text-center sm:px-14 sm:pt-24" tapes={['bg-tape-mint', 'bg-tape-pink']}>
      <Festoon />
      <div className="mx-auto max-w-md space-y-5 text-lg leading-relaxed">
        {paragraphs.map((p, i) => (
          <p
            key={p}
            className={i === last ? 'pt-3 font-hand text-5xl leading-tight text-balance text-blush motion-safe:animate-stamp' : 'motion-safe:animate-rise-in'}
            style={{ animationDelay: `${i * 0.25}s` }}
          >
            {p}
          </p>
        ))}
      </div>
      <p
        className="mx-auto mt-10 grid size-24 -rotate-12 place-items-center rounded-full border-[3px] border-double border-navy/70 font-display text-2xl leading-none text-navy/80 uppercase motion-safe:animate-stamp"
        style={{ animationDelay: `${paragraphs.length * 0.25 + 0.2}s` }}
      >
        {stamp}
      </p>
    </Sheet>
  )
}
