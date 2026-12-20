import { useState } from 'react'
import { CHAPTERS } from './experienceConfig.js'
import { initialState, saveState } from './experienceState.js'
import { fixturesEnabled } from './devFixtures.js'

const btn = 'rounded border border-stone-400 bg-white px-2 py-1 hover:bg-stone-100'

// Testing shortcuts for `npm run dev` only (BirthdayExperience renders this behind import.meta.env.DEV, so production
// builds don't contain it). Everything goes through the normal actions or the saved-progress path a refresh uses.
export default function DevPanel({ state, dispatch, wishIds, onAdmin }) {
  const [open, setOpen] = useState(false)
  const fixtures = fixturesEnabled()

  // start at page i as if every earlier page was finished
  function startAt(i) {
    saveState(sessionStorage, {
      ...initialState,
      muted: state.muted,
      currentChapterId: CHAPTERS[i],
      completedChapterIds: CHAPTERS.slice(0, i),
      videoCompleted: i > CHAPTERS.indexOf('birthday-video'),
      openedWishIds: i > CHAPTERS.indexOf('birthday-wishes') ? wishIds : [],
      mahjongCompleted: i > CHAPTERS.indexOf('thirteen-orphans'),
    })
    location.reload()
  }

  // stands in for the media/interaction this page waits for (e.g. a missing video)
  function finishPage() {
    const id = state.currentChapterId
    if (id === 'birthday-video') dispatch({ type: 'videoCompleted' })
    if (id === 'birthday-wishes') wishIds.forEach((wish) => dispatch({ type: 'wishOpened', id: wish }))
    if (id === 'thirteen-orphans') dispatch({ type: 'mahjongCompleted' })
  }

  function toggleFixtures() {
    const url = new URL(location.href)
    if (fixtures) url.searchParams.delete('fixtures')
    else url.searchParams.set('fixtures', '')
    location.assign(url)
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="fixed bottom-2 left-2 z-40 rounded bg-red-600 px-2 py-1 font-mono text-xs text-white opacity-70">
        {fixtures ? 'dev · showing SAMPLE content' : 'dev'}
      </button>
    )
  }
  return (
    <div className="fixed bottom-2 left-2 z-40 w-64 space-y-2 rounded-lg border-2 border-red-600 bg-white/95 p-3 font-mono text-xs text-ink shadow-xl">
      <div className="flex justify-between">
        <strong className="text-red-600">dev panel</strong>
        <button onClick={() => setOpen(false)} aria-label="Close dev panel">
          ×
        </button>
      </div>
      <p>start at page:</p>
      <div className="flex gap-1">
        {CHAPTERS.map((id, i) => (
          <button key={id} onClick={() => startAt(i)} title={id} className={btn}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        <button onClick={finishPage} className={btn}>
          finish this page
        </button>
        <button onClick={() => dispatch({ type: 'reset' })} className={btn}>
          reset
        </button>
        <button onClick={toggleFixtures} className={btn}>
          sample content: {fixtures ? 'on' : 'off'}
        </button>
        <button onClick={onAdmin} className={btn}>
          admin
        </button>
      </div>
      <p className="break-words text-stone-500">
        {state.currentChapterId} · wishes {state.openedWishIds.filter((id) => wishIds.includes(id)).length}/{wishIds.length} · video{' '}
        {state.videoCompleted ? '✓' : '✗'} · mahjong {state.mahjongCompleted ? '✓' : '✗'}
      </p>
    </div>
  )
}
