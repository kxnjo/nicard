import { useEffect, useReducer, useRef, useState } from 'react'
import { CHAPTERS, MEDIA } from './experienceConfig.js'
import { canContinue, isUnlocked, loadState, musicShouldPlay, reducer, saveState } from './experienceState.js'
import { AudioButton, ProgressDots } from './ui.jsx'
import Welcome from './chapters/Welcome.jsx'
import BirthdayVideo from './chapters/BirthdayVideo.jsx'
import WrappedWishes from './chapters/WrappedWishes.jsx'
import WishesChapter from './chapters/WishesChapter.jsx'
import NicWall from './chapters/NicWall.jsx'
import MahjongChapter from './chapters/MahjongChapter.jsx'
import CatGallery from './chapters/CatGallery.jsx'
import Closing from './chapters/Closing.jsx'
import DevPanel from './DevPanel.jsx'
import { fixturesEnabled, withFixtures } from './devFixtures.js'

const VIEWS = {
  welcome: Welcome,
  'birthday-video': BirthdayVideo,
  'wrapped-wishes': WrappedWishes,
  'birthday-wishes': WishesChapter,
  'nic-wall': NicWall,
  'thirteen-orphans': MahjongChapter,
  'cat-gallery': CatGallery,
  closing: Closing,
}
const TURN_MS = 600 // just over the 0.55s page-turn animation, so the old page is removed once it has slid away

// The guided birthday scrapbook. Owns progress (saved per browser tab), page turns, the progress dots and the
// background music; each page only reports what happened (video ended, wish opened, mahjong won, continue).
export default function BirthdayExperience({ wishes: allWishes, onAdmin }) {
  const [state, dispatch] = useReducer(reducer, null, () => loadState(sessionStorage))
  const [turn, setTurn] = useState(null) // { from, dir } while a page turn animates; navigation waits for it
  const [musicFailed, setMusicFailed] = useState(false)
  const audio = useRef(null)
  const activePage = useRef(null)
  const navigated = useRef(false)
  const current = state.currentChapterId

  const content = import.meta.env.DEV && fixturesEnabled() ? withFixtures(allWishes) : { wishes: allWishes, photos: MEDIA.scrapbookPhotos }
  const wishes = content.wishes.filter((w) => w.style === 'polaroid')
  const cats = content.wishes.filter((w) => w.style === 'slides')
  const wishIds = wishes.map((w) => w.id)

  useEffect(() => saveState(sessionStorage, state), [state])

  useEffect(() => {
    if (!turn) return
    const id = setTimeout(() => setTurn(null), TURN_MS)
    return () => clearTimeout(id)
  }, [turn])

  // after a page turn, move focus to the new page so keyboard and screen reader users land on it
  useEffect(() => {
    if (!navigated.current) return
    navigated.current = false
    activePage.current?.focus({ preventScroll: true })
  }, [current])

  function turnTo(id, action) {
    if (turn) return
    const dir = Math.sign(CHAPTERS.indexOf(id) - CHAPTERS.indexOf(current))
    dispatch(action)
    navigated.current = true
    window.scrollTo(0, 0)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setTurn({ from: current, dir })
  }

  function goTo(id) {
    if (id !== current && isUnlocked(state, id)) turnTo(id, { type: 'goTo', id })
  }

  function next() {
    if (canContinue(state, current, wishIds)) turnTo(CHAPTERS[CHAPTERS.indexOf(current) + 1], { type: 'continue', wishIds })
  }

  // Background music: never on the video page (the meme has its own sound) and never while muted. Browsers may block
  // sound until she interacts, so a refused play() retries on her next tap or key press.
  const hasMusic = Boolean(MEDIA.backgroundMusic) && !musicFailed
  const playMusic = hasMusic && musicShouldPlay(state)
  useEffect(() => {
    const el = audio.current
    if (!el) return
    if (!playMusic) {
      el.pause()
      return
    }
    el.volume = MEDIA.musicVolume
    let cancelled = false
    const retry = () => el.play().catch(() => {})
    el.play().catch(() => {
      if (cancelled) return
      document.addEventListener('pointerdown', retry, { once: true })
      document.addEventListener('keydown', retry, { once: true })
    })
    return () => {
      cancelled = true
      document.removeEventListener('pointerdown', retry)
      document.removeEventListener('keydown', retry)
    }
  }, [playMusic])

  // without music the button only matters on the video page, where it mutes the video
  const showAudio = hasMusic || (current === 'birthday-video' && Boolean(MEDIA.birthdayVideo))
  const pages = turn ? [turn.from, current] : [current]

  return (
    <div className="min-h-dvh overflow-x-clip">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <ProgressDots chapters={CHAPTERS} current={current} completed={state.completedChapterIds} unlocked={(id) => isUnlocked(state, id)} onSelect={goTo} />
        {showAudio && (
          <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))]">
            <AudioButton muted={state.muted} onToggle={() => dispatch({ type: 'setMuted', muted: !state.muted })} />
          </div>
        )}
      </div>
      {MEDIA.backgroundMusic && <audio ref={audio} src={MEDIA.backgroundMusic} loop preload="auto" onError={() => setMusicFailed(true)} />}

      <main className="grid grid-cols-1 px-3 pt-[calc(4.75rem+env(safe-area-inset-top))] pb-[calc(3rem+env(safe-area-inset-bottom))] sm:px-6">
        {pages.map((id) => {
          const active = id === current
          const View = VIEWS[id]
          const animation = !turn
            ? ''
            : active
              ? turn.dir > 0
                ? 'motion-safe:animate-page-in-right'
                : 'motion-safe:animate-page-in-left'
              : turn.dir > 0
                ? 'motion-safe:animate-page-out-left'
                : 'motion-safe:animate-page-out-right'
          return (
            <section
              key={id}
              ref={active ? activePage : null}
              tabIndex={-1}
              inert={!active}
              aria-label={`Page ${CHAPTERS.indexOf(id) + 1} of ${CHAPTERS.length}`}
              className={`min-w-0 outline-none [grid-area:1/1] ${active ? 'z-10' : 'z-0'} ${animation}`}
            >
              <View
                active={active}
                progress={state}
                muted={state.muted}
                wishes={wishes}
                photos={content.photos}
                cats={cats}
                canContinue={canContinue(state, id, wishIds)}
                onContinue={next}
                onVideoCompleted={() => dispatch({ type: 'videoCompleted' })}
                onWishOpened={(wishId) => dispatch({ type: 'wishOpened', id: wishId })}
                onMahjongCompleted={() => dispatch({ type: 'mahjongCompleted' })}
              />
            </section>
          )
        })}
      </main>

      {import.meta.env.DEV && <DevPanel state={state} dispatch={dispatch} wishIds={wishIds} onAdmin={onAdmin} />}
    </div>
  )
}
