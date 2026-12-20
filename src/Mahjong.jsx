import { useEffect, useEffectEvent, useState } from 'react'

const HONORS = '東南西北白發中'
const NUMERALS = ' 一二三四五六七八九'
const SUITS = { m: ['萬', 'text-red-700'], p: ['筒', 'text-sky-700'], s: ['索', 'text-emerald-700'] }
const HONOR_COLORS = { 白: 'text-sky-400', 發: 'text-emerald-600', 中: 'text-red-600' }
const arrow = 'grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-xl text-navy shadow-sm hover:bg-sky-gingham'

// Her hand starts with 7 of the 13 orphans plus 6 junk tiles. Each draw brings in a missing orphan and she throws away
// the next junk tile, until she holds all 13 (a 13-sided wait) and self-draws the 14th: thirteen orphans, yakuman.
const START = ['1m', '3m', '8m', '9m', '2p', '5p', '1s', '6s', '7s', '東', '北', '白', '中']
const DRAWS = ['9p', '南', '9s', '西', '發', '1p']
const JUNK = ['3m', '5p', '7s', '2p', '6s', '8m']
const WIN_TILE = '中'
const WON = DRAWS.length * 2 + 2 // odd steps show a draw, even steps the swap; then tsumo, then the win

const rank = (c) => (HONORS.includes(c) ? 100 + HONORS.indexOf(c) : 'mps'.indexOf(c[1]) * 10 + Number(c[0]))
const isOrphan = (c) => HONORS.includes(c) || c[0] === '1' || c[0] === '9'

function Tile({ code, small, className = '', style }) {
  const honor = HONORS.includes(code)
  const [suit, color] = honor ? ['', HONOR_COLORS[code] ?? 'text-stone-900'] : SUITS[code[1]]
  // sized against the table (cqw), not the window, so it fits wherever the table is placed
  const size = small ? 'w-[min(4.4cqw,2.25rem)] text-[min(2.5cqw,1.1rem)]' : 'w-[min(6.3cqw,3.75rem)] text-[min(3.9cqw,1.9rem)]'
  return (
    <div
      style={style}
      className={`grid aspect-[3/4] shrink-0 place-items-center rounded-md border border-b-[3px] border-stone-300 border-b-stone-400 bg-white leading-none font-bold shadow-sm ${size} ${color} ${className}`}
    >
      {honor ? (
        code
      ) : (
        <span className="flex flex-col items-center gap-[0.1em]">
          {NUMERALS[code[0]]}
          <span className="text-[0.6em]">{suit}</span>
        </span>
      )}
    </div>
  )
}

const backs = (className) => Array.from({ length: 13 }, (_, i) => <div key={i} className={`rounded-sm bg-sky-gingham ${className}`} />)

// Plays the scripted hand by itself. `wish` (optional) is shown on the win; onWon fires once the win is reached;
// startWon opens on the finished hand (for replays it's "Play again").
export function MahjongTable({ wish, onWon, startWon = false }) {
  const [step, setStep] = useState(startWon ? WON : 0)
  const reportWin = useEffectEvent(() => onWon?.())
  useEffect(() => {
    if (step >= WON) return
    // linger on the 13-sided wait and on the tsumo tile before the reveal
    const id = setTimeout(
      () => {
        setStep(step + 1)
        if (step + 1 === WON) reportWin()
      },
      step === WON - 2 ? 1600 : step === WON - 1 ? 1200 : 900,
    )
    return () => clearTimeout(id)
  }, [step])

  const swaps = Math.min(Math.floor(step / 2), DRAWS.length)
  const hand = [...START.filter((c) => !JUNK.slice(0, swaps).includes(c)), ...DRAWS.slice(0, swaps)].sort((a, b) => rank(a) - rank(b))
  const drawn = step >= WON - 1 ? WIN_TILE : step % 2 ? DRAWS[swaps] : null
  const justPlaced = step % 2 === 0 && step < WON - 1 && swaps ? DRAWS[swaps - 1] : null
  const won = step === WON
  const status =
    step === WON - 1 ? 'TSUMO!' : swaps === DRAWS.length ? 'Thirteen-sided wait…' : `Collecting orphans… ${hand.filter(isOrphan).length} / 13`

  return (
    <div className="@container grid min-h-[26rem] grid-cols-[auto_1fr_auto] grid-rows-[auto_1fr_auto] gap-3 rounded-3xl border border-line bg-white p-3 shadow-lg sm:aspect-[7/5] sm:gap-6 sm:p-6">
      <div className="col-start-2 flex justify-center gap-1">{backs('aspect-[3/4] w-[min(3.2cqw,2.25rem)]')}</div>
      <div className="col-start-1 row-start-2 hidden flex-col justify-center gap-1 sm:flex">{backs('aspect-[4/3] w-[min(3cqw,2.1rem)]')}</div>
      <div className="col-start-2 row-start-2 flex flex-col items-center justify-center gap-4 text-center">
        {won ? (
          <>
            <p className="text-sm font-bold tracking-widest text-red-600 motion-safe:animate-pop">TSUMO · 役満</p>
            <h2 className="text-3xl uppercase sm:text-5xl motion-safe:animate-stamp">Thirteen Orphans — Birthday Yakuman!</h2>
            {wish && (
              <>
                <p className="max-w-xl text-lg whitespace-pre-wrap motion-safe:animate-note-in">{wish.message}</p>
                <p className="font-display text-2xl text-navy motion-safe:animate-note-in">— {wish.name}</p>
              </>
            )}
            <button onClick={() => setStep(0)} className="text-sm text-muted underline">
              Play again
            </button>
          </>
        ) : (
          <>
            <p className={`font-semibold ${step === WON - 1 ? 'text-3xl text-red-600 motion-safe:animate-stamp' : 'text-lg'}`}>{status}</p>
            <div className="flex flex-wrap justify-center gap-1" aria-label="Discards">
              {JUNK.slice(0, swaps).map((c) => (
                <Tile key={c} code={c} small className="opacity-60 motion-safe:animate-pop" />
              ))}
            </div>
          </>
        )}
      </div>
      <div className="col-start-3 row-start-2 hidden flex-col justify-center gap-1 sm:flex">{backs('aspect-[4/3] w-[min(3cqw,2.1rem)]')}</div>
      <div className="col-span-3 flex items-end justify-center gap-[min(0.4cqw,0.3rem)]" aria-label="Her hand">
        {hand.map((c, i) => (
          <Tile
            key={c}
            code={c}
            className={won ? 'ring-2 ring-amber-400 motion-safe:animate-hop' : c === justPlaced ? 'ring-2 ring-amber-400 motion-safe:animate-pop' : ''}
            style={won ? { animationDelay: `${i * 70}ms` } : undefined}
          />
        ))}
        {drawn && (
          <Tile
            key={`drawn-${drawn}`}
            code={drawn}
            className={`ml-[min(2cqw,1.5rem)] -translate-y-2 ring-2 ring-amber-400 ${won ? 'motion-safe:animate-hop' : 'motion-safe:animate-draw-in'}`}
            style={won ? { animationDelay: `${hand.length * 70}ms` } : undefined}
          />
        )}
      </div>
    </div>
  )
}

export default function MahjongGame({ wishes }) {
  const [index, setIndex] = useState(0)
  const n = wishes.length
  if (!n) return <p className="mt-12 text-center text-muted">No mahjong wishes yet. Pick the Mahjong style for a wish in Admin.</p>
  const i = index % n
  return (
    <div className="mx-auto mt-8 max-w-5xl">
      <MahjongTable key={wishes[i].id} wish={wishes[i]} />
      {n > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4">
          <button onClick={() => setIndex((i - 1 + n) % n)} aria-label="Previous wish" className={arrow}>
            ‹
          </button>
          <span className="text-sm text-muted">
            Game {i + 1} / {n}
          </span>
          <button onClick={() => setIndex((i + 1) % n)} aria-label="Next wish" className={arrow}>
            ›
          </button>
        </div>
      )}
    </div>
  )
}
