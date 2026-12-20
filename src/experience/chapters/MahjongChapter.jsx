import { useRef } from 'react'
import { MahjongTable } from '../../Mahjong.jsx'
import { COPY } from '../experienceConfig.js'
import { PageFooter, Sheet } from '../ui.jsx'

// Page 5: the scripted thirteen-orphans hand plays by itself, then the note it was all leading up to appears.
// Coming back later shows the finished hand and note straight away, with "Play again" on the table.
export default function MahjongChapter({ progress, canContinue, onContinue, onMahjongCompleted }) {
  const c = COPY.mahjong
  const note = useRef(null)

  function won() {
    onMahjongCompleted()
    // let the yakuman stamp land, then glide down to the note
    setTimeout(() => note.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 1800)
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Sheet className="max-w-xl -rotate-1 px-6 pt-9 pb-6 text-center" tapes={['bg-tape-butter', 'bg-tape-sky']}>
        {c.before.map((line) => (
          <p key={line} className="font-hand text-2xl leading-snug text-navy sm:text-3xl">
            {line}
          </p>
        ))}
      </Sheet>

      <div className="mt-8">
        <MahjongTable startWon={progress.mahjongCompleted} onWon={won} />
      </div>

      {progress.mahjongCompleted && (
        <div ref={note} className="scroll-mt-20">
          <Sheet className="mt-10 max-w-2xl px-6 pt-12 pb-8 sm:px-12 motion-safe:animate-rise-in" tapes={['bg-tape-pink', 'bg-tape-mint']}>
            <div className="space-y-4 text-lg leading-relaxed">
              {c.after.map((p, i) => (
                <p
                  key={p}
                  className={i === 0 ? 'font-display text-4xl text-navy' : i === c.after.length - 1 ? 'pt-2 font-hand text-3xl text-blush' : ''}
                >
                  {p}
                </p>
              ))}
            </div>
          </Sheet>
        </div>
      )}

      <PageFooter canContinue={canContinue} onContinue={onContinue} label={c.button} hint={c.hint} />
    </div>
  )
}
