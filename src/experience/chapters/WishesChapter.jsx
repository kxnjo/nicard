import PolaroidDeck from '../../PolaroidDeck.jsx'
import { COPY, REQUIRED_WISHES } from '../experienceConfig.js'
import { wishProgress } from '../experienceState.js'
import { PageFooter, Sheet } from '../ui.jsx'

// Page 4: the polaroid stack. Each wish counts once she opens its note; decorative photos never count.
export default function WishesChapter({ wishes, photos, progress, canContinue, onContinue, onWishOpened }) {
  const c = COPY.wishes
  const { opened, total } = wishProgress(progress.openedWishIds, wishes.map((w) => w.id))

  return (
    <div className="mx-auto max-w-4xl">
      <Sheet className="max-w-md px-6 pt-9 pb-6 text-center" tapes={['bg-tape-mint', 'bg-tape-pink']}>
        <h2 className="text-5xl leading-none sm:text-6xl">{c.title}</h2>
        <p className="mt-2 font-hand text-2xl text-muted">{c.instructions}</p>
        <p aria-hidden="true" className="mt-3 text-xl tracking-[0.2em]">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={i < opened ? 'text-blush' : 'text-navy/25'}>
              {i < opened ? '♥' : '♡'}
            </span>
          ))}
        </p>
        <p aria-live="polite" className="text-sm text-muted">
          {opened} of {total} wishes opened
        </p>
      </Sheet>

      {import.meta.env.DEV && wishes.length < REQUIRED_WISHES && (
        <p role="note" className="mx-auto mt-4 max-w-md rounded-lg border-2 border-dashed border-red-500 bg-white p-3 text-sm text-red-700">
          Dev only: {wishes.length} of the {REQUIRED_WISHES} Polaroid wishes exist, so this page can't be finished yet. Add the rest
          in Admin, or open the dev panel and turn on sample content.
        </p>
      )}

      <PolaroidDeck wishes={wishes} photos={photos} opened={progress.openedWishIds} onOpen={onWishOpened} />
      <PageFooter canContinue={canContinue} onContinue={onContinue} label={c.button} hint={c.hint} />
    </div>
  )
}
