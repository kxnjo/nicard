import { useEffect, useState } from 'react'
import seed from './data/wishes.json'
import Passcode from './Passcode.jsx'
import Cards from './Cards.jsx'
import Admin from './Admin.jsx'
import BirthdayExperience from './experience/BirthdayExperience.jsx'

const PAGES = ['lock', 'experience', 'adminLock', 'admin', 'cards']

// Visitors go passcode -> birthday experience. Admin is opened from the dev panel, or with #admin on the URL; from
// there "View cards" shows every card style in tabs.
function firstPage() {
  if (location.hash === '#admin') {
    history.replaceState(null, '', location.pathname + location.search)
    return 'adminLock'
  }
  const saved = sessionStorage.getItem('page')
  return PAGES.includes(saved) ? saved : 'lock'
}

export default function App() {
  // wishes saved before card styles existed have no style or photo list yet
  const [wishes, setWishes] = useState(() => seed.map((w) => ({ style: 'polaroid', images: [], ...w })))
  // sessionStorage keeps you unlocked across refreshes until the tab is closed
  const [page, setPage] = useState(firstPage)
  useEffect(() => {
    sessionStorage.setItem('page', page)
  }, [page])

  async function save(next) {
    const res = await fetch('/api/wishes', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    })
    if (res.status === 400) throw new Error(await res.text())
    if (!res.ok) throw new Error('Saving only works while running `npm run dev` on your computer.')
    setWishes(await res.json())
  }

  if (page === 'lock') {
    return <Passcode title="Enter the passcode" code="1234" onUnlock={() => setPage('experience')} />
  }
  if (page === 'adminLock') {
    return <Passcode title="Admin login" code="1111" onUnlock={() => setPage('admin')} onCancel={() => setPage('lock')} />
  }
  if (page === 'admin') return <Admin wishes={wishes} save={save} onExit={() => setPage('cards')} />
  if (page === 'cards') return <Cards wishes={wishes} onAdmin={() => setPage('adminLock')} onExperience={() => setPage('experience')} />
  return <BirthdayExperience wishes={wishes} onAdmin={() => setPage('adminLock')} />
}
