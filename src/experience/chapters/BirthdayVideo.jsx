import { useEffect, useRef, useState } from 'react'
import { COPY, MEDIA } from '../experienceConfig.js'
import { PageFooter, Sheet } from '../ui.jsx'

const overlayButton =
  'grid min-w-40 place-items-center gap-1 rounded-full bg-paper/95 px-6 py-3 font-display text-2xl text-navy shadow-xl transition hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white'

// Page 2: the meme. Tries to autoplay; if the browser refuses, shows a Play button. Only the real `ended` event
// counts as watched. After that, coming back shows a "watch again" button instead of replaying by itself.
export default function BirthdayVideo({ active, muted, progress, canContinue, onContinue, onVideoCompleted }) {
  const c = COPY.video
  const video = useRef(null)
  // idle (seen before, waiting for a replay) · loading · playing · paused · blocked (autoplay refused) · ended · error
  const [seenBefore] = useState(progress.videoCompleted) // decided on arrival: a watched video doesn't replay by itself
  const [phase, setPhase] = useState(seenBefore ? 'idle' : 'loading')

  useEffect(() => {
    if (video.current) video.current.muted = muted
  }, [muted])

  useEffect(() => {
    const el = video.current
    if (!el) return
    // sliding away: stop straight away so it never plays over the background music
    if (!active) return el.pause()
    if (seenBefore) return
    el.play().catch((e) => e.name === 'NotAllowedError' && setPhase('blocked'))
  }, [active, seenBefore])

  function play() {
    const el = video.current
    if (phase === 'error') {
      setPhase('loading')
      el.load()
    }
    if (phase === 'idle' || phase === 'ended') el.currentTime = 0
    el.play().catch((e) => e.name === 'NotAllowedError' && setPhase('blocked'))
  }

  const paused = ['idle', 'paused', 'blocked', 'ended'].includes(phase)
  return (
    <Sheet className="max-w-3xl px-4 pt-12 pb-8 sm:px-10" tapes={['bg-tape-sky', 'bg-tape-pink']}>
      <p className="-rotate-1 text-center font-hand text-3xl text-navy sm:text-4xl">{c.caption}</p>
      <div className="relative mx-auto mt-6 -rotate-1 bg-white p-2 shadow-[0_16px_30px_-14px_rgb(2_49_94/0.5)] sm:p-3">
        <div className="relative aspect-video overflow-hidden bg-ink">
          {MEDIA.birthdayVideo ? (
            <>
              <video
                ref={video}
                src={MEDIA.birthdayVideo}
                playsInline
                preload="auto"
                muted={muted}
                onClick={() => phase === 'playing' && video.current.pause()}
                onPlaying={() => setPhase('playing')}
                onPause={() => setPhase((p) => (p === 'playing' ? 'paused' : p))}
                onWaiting={() => setPhase((p) => (p === 'playing' ? 'loading' : p))}
                onEnded={() => {
                  setPhase('ended')
                  onVideoCompleted()
                }}
                onError={() => setPhase('error')}
                className="size-full object-contain"
              />
              {phase === 'loading' && (
                <div aria-label="Loading the video" role="status" className="absolute inset-0 grid place-items-center">
                  <span className="size-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
                </div>
              )}
              {paused && (
                <div className="absolute inset-0 grid place-items-center bg-ink/35">
                  <button type="button" onClick={play} className={overlayButton}>
                    {phase === 'idle' || phase === 'ended' ? '↺ Watch again' : '▶ Play'}
                  </button>
                </div>
              )}
              {phase === 'playing' && (
                <button
                  type="button"
                  onClick={() => video.current.pause()}
                  aria-label="Pause the video"
                  className="absolute right-2 bottom-2 grid size-10 place-items-center rounded-full bg-ink/50 text-white opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100"
                >
                  ❚❚
                </button>
              )}
              {phase === 'error' && (
                <div role="alert" className="absolute inset-0 grid place-content-center gap-4 bg-ink/80 p-6 text-center text-white">
                  <p>{c.error}</p>
                  <button type="button" onClick={play} className={`${overlayButton} mx-auto`}>
                    Try again
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="grid size-full place-items-center p-6 text-center font-hand text-2xl text-white">{c.missing}</p>
          )}
        </div>
      </div>
      <PageFooter canContinue={canContinue} onContinue={onContinue} label={c.button} hint={c.hint} />
    </Sheet>
  )
}
