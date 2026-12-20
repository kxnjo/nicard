// Small building blocks shared by the birthday pages.

const focusRing = 'focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-blush'

// A sheet of scrapbook paper held down by two strips of tape.
export function Sheet({ children, className = '', tapes = ['bg-tape-pink', 'bg-tape-butter'] }) {
  return (
    <div className={`paper relative mx-auto w-full rounded-[3px] ${className}`}>
      <span aria-hidden="true" className={`tape -top-3 left-5 -rotate-6 ${tapes[0]}`} />
      <span aria-hidden="true" className={`tape -top-3 right-5 rotate-3 ${tapes[1]}`} />
      {children}
    </div>
  )
}

const FLAGS = ['bg-tape-pink', 'bg-tape-butter', 'bg-tape-mint', 'bg-tape-sky']
// [left %, top %, size, colour, shape, animation delay]
const CONFETTI = [
  [6, 30, 'size-2.5', 'bg-tape-pink', 'rounded-full', '0s'],
  [90, 26, 'h-3 w-1.5', 'bg-tape-sky', 'rotate-12', '1.2s'],
  [12, 62, 'h-1.5 w-3', 'bg-tape-butter', '-rotate-12', '2.4s'],
  [86, 58, 'size-2', 'bg-tape-mint', 'rounded-full', '0.6s'],
  [74, 93, 'h-3 w-1.5', 'bg-tape-pink', 'rotate-45', '1.8s'],
  [93, 82, 'size-2.5', 'bg-tape-butter', 'rounded-full', '3s'],
]

// Bunting strung across the top of a Sheet, plus a little floating confetti: the party pages (first and last).
export function Festoon() {
  return (
    <>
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
    </>
  )
}

export function ContinueButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-3 rounded-full bg-navy px-7 py-3 font-display text-2xl tracking-wide text-paper shadow-[0_5px_0_rgb(2_49_94/0.3)] transition hover:-translate-y-0.5 hover:shadow-[0_7px_0_rgb(2_49_94/0.3)] active:translate-y-1 active:shadow-none motion-safe:animate-rise-in ${focusRing}`}
    >
      {children}
      <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
        →
      </span>
    </button>
  )
}

// The bottom of a page: the Continue button once it's allowed, until then a hint at what unlocks it.
export function PageFooter({ canContinue, onContinue, label, hint, className = '' }) {
  return (
    <div aria-live="polite" className={`mt-10 flex min-h-16 items-center justify-center ${className}`}>
      {canContinue ? (
        <ContinueButton onClick={onContinue}>{label}</ContinueButton>
      ) : (
        hint && <p className="text-center font-hand text-2xl text-muted">{hint}</p>
      )}
    </div>
  )
}

// One dot per page. No names, so nothing upcoming is spoiled; only unlocked pages can be picked.
export function ProgressDots({ chapters, current, completed, unlocked, onSelect }) {
  return (
    <nav aria-label="Scrapbook pages" className="paper pointer-events-auto rounded-full px-1.5">
      <ol className="flex">
        {chapters.map((id, i) => {
          const isCurrent = id === current
          const done = completed.includes(id)
          const open = unlocked(id)
          const state = isCurrent ? 'current page' : done ? 'visited' : open ? 'not finished yet' : 'locked'
          const dot = isCurrent
            ? 'size-3 bg-navy ring-4 ring-navy/15'
            : done
              ? 'size-2.5 bg-navy/55 group-hover:bg-navy'
              : open
                ? 'size-2.5 border-2 border-navy/60 group-hover:border-navy'
                : 'size-2 bg-navy/15'
          return (
            <li key={id}>
              <button
                type="button"
                disabled={!open}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Page ${i + 1} of ${chapters.length}, ${state}`}
                onClick={() => onSelect(id)}
                className={`group grid h-10 w-7 place-items-center rounded-full disabled:cursor-default ${focusRing} focus-visible:outline-offset-0`}
              >
                <span className={`block rounded-full transition-all duration-300 ${dot}`} />
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function AudioButton({ muted, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      title={muted ? 'Sound off' : 'Sound on'}
      className={`paper pointer-events-auto grid size-11 place-items-center rounded-full text-navy transition hover:-rotate-6 ${focusRing} focus-visible:outline-offset-2`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9h3l5-4v14l-5-4H4z" fill="currentColor" />
        {muted ? <path d="m16 9 5 6m0-6-5 6" /> : <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />}
      </svg>
    </button>
  )
}
