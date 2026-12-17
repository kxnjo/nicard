import { useState } from 'react'
import { CARD_STYLES } from './cardStyles.js'
import PolaroidDeck from './PolaroidDeck.jsx'
import MahjongGame from './Mahjong.jsx'
import PhotoSlides from './Slides.jsx'

const VIEWS = { polaroid: PolaroidDeck, mahjong: MahjongGame, slides: PhotoSlides }

// shortcut: one tab per card style for easy browsing, swap for the played-in-sequence experience once it's designed.
export default function Cards({ wishes, onAdmin }) {
  const [tab, setTab] = useState('polaroid')
  const View = VIEWS[tab]

  return (
    <main className="min-h-screen overflow-x-hidden bg-stone-100 px-4 py-10">
      <h1 className="text-center text-3xl font-bold">Happy Birthday, Nic!</h1>
      <div role="tablist" className="mx-auto mt-6 flex w-fit gap-1 rounded-full bg-stone-200 p-1">
        {Object.entries(CARD_STYLES).map(([style, label]) => (
          <button
            key={style}
            role="tab"
            aria-selected={tab === style}
            onClick={() => setTab(style)}
            className={`rounded-full px-3 py-1.5 text-sm whitespace-nowrap sm:px-4 ${tab === style ? 'bg-white font-semibold shadow-sm' : 'text-stone-600'}`}
          >
            {label} ({wishes.filter((w) => w.style === style).length})
          </button>
        ))}
      </div>
      <View key={tab} wishes={wishes.filter((w) => w.style === tab)} />
      <footer className="mt-20 text-center">
        <button onClick={onAdmin} className="text-sm text-stone-500 underline">
          Admin
        </button>
      </footer>
    </main>
  )
}
