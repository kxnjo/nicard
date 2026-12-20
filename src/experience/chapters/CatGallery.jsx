import { SlideShow } from '../../Slides.jsx'
import { COPY } from '../experienceConfig.js'
import { Sheet } from '../ui.jsx'

// Page 6, the last one: cats, then a closing note. Free browsing, nothing to finish, no Continue.
export default function CatGallery({ cats }) {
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
      {/* the scrapbook's closing note: nothing to press, she can stay, flip back through the dots, or just close it */}
      <Sheet className="mt-16 max-w-xl -rotate-1 px-6 pt-12 pb-10 text-center sm:px-12" tapes={['bg-tape-pink', 'bg-tape-butter']}>
        <div className="space-y-4 text-lg leading-relaxed">
          {COPY.closing.map((p, i) => (
            <p key={p} className={i === COPY.closing.length - 1 ? 'pt-2 font-hand text-4xl leading-tight text-blush' : ''}>
              {p}
            </p>
          ))}
        </div>
      </Sheet>
    </div>
  )
}
