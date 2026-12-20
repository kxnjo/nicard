import { useState } from 'react'
import { CARD_STYLES } from './cardStyles.js'
import PolaroidDeck from './PolaroidDeck.jsx'
import MahjongGame from './Mahjong.jsx'
import PhotoSlides from './Slides.jsx'

const VIEWS = { polaroid: PolaroidDeck, mahjong: MahjongGame, slides: PhotoSlides }

// Every wish grouped by card style, one tab each. Reached from Admin ("View cards"); visitors get the guided
// birthday experience instead.
export default function Cards({ wishes, onAdmin, onExperience }) {
  const [tab, setTab] = useState('polaroid')
  const View = VIEWS[tab]

  return (
    <main className="min-h-screen overflow-x-hidden px-4 py-10">
      <h1 className="text-center text-4xl sm:text-5xl">Happy Birthday, Nic!</h1>
      <div role="tablist" className="mt-6 flex flex-wrap justify-center gap-1 sm:gap-2">
        {Object.entries(CARD_STYLES).map(([style, label]) => (
          <button
            key={style}
            role="tab"
            aria-selected={tab === style}
            onClick={() => setTab(style)}
            className={`rounded-full border px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors sm:px-4 ${tab === style ? 'border-navy bg-navy text-white' : 'border-line bg-white text-muted hover:bg-sky-gingham'}`}
          >
            {label} ({wishes.filter((w) => w.style === style).length})
          </button>
        ))}
      </div>
      <View key={tab} wishes={wishes.filter((w) => w.style === tab)} />
      <footer className="mt-20 flex justify-center gap-6">
        <button onClick={onExperience} className="text-sm text-muted underline">
          Birthday experience
        </button>
        <button onClick={onAdmin} className="text-sm text-muted underline">
          Admin
        </button>
      </footer>
    </main>
  )
}
