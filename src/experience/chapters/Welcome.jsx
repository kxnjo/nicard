import { COPY } from '../experienceConfig.js'
import { Festoon, PageFooter, Sheet } from '../ui.jsx'

// Page 1: a handmade birthday card. Opens the scrapbook without giving anything away.
export default function Welcome({ canContinue, onContinue }) {
  const c = COPY.welcome
  return (
    <Sheet className="max-w-2xl px-6 pt-20 pb-10 text-center sm:px-14 sm:pt-24">
      <Festoon />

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
