import { SlideShow } from '../../Slides.jsx'
import { COPY } from '../experienceConfig.js'
import { PageFooter, Sheet } from '../ui.jsx'

// Page 6: cats. Free browsing; Continue is there from the start since there's nothing to finish.
export default function CatGallery({ cats, canContinue, onContinue }) {
  const c = COPY.cats
  return (
    <div>
      <Sheet className="max-w-xl rotate-1 px-6 pt-10 pb-6 text-center" tapes={['bg-tape-mint', 'bg-tape-sky']}>
        <h2 className="text-4xl leading-none sm:text-5xl">{c.title}</h2>
        <p className="mt-2 font-hand text-2xl text-blush sm:text-3xl">{c.subtitle}</p>
      </Sheet>
      {cats.length ? (
        <div className="-mx-3 mt-2 space-y-14 sm:-mx-6">
          {cats.map((wish) => (
            <SlideShow key={wish.id} wish={wish} />
          ))}
        </div>
      ) : (
        <p className="mx-auto mt-10 max-w-sm text-center font-hand text-2xl text-muted">{c.empty}</p>
      )}
      <PageFooter canContinue={canContinue} onContinue={onContinue} label={c.button} className="mt-14" />
    </div>
  )
}
