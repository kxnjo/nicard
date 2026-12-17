import { useEffect, useState } from 'react'
import seed from './data/wishes.json'
import Passcode from './Passcode.jsx'
import Cards from './Cards.jsx'
import Admin from './Admin.jsx'

export default function App() {
  // wishes saved before card styles existed have no style or photo list yet
  const [wishes, setWishes] = useState(() => seed.map((w) => ({ style: 'polaroid', images: [], ...w })))
  // sessionStorage keeps you unlocked across refreshes until the tab is closed
  const [page, setPage] = useState(() => sessionStorage.getItem('page') ?? 'lock')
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
    return <Passcode title="Enter the passcode" code="1234" onUnlock={() => setPage('cards')} />
  }
  if (page === 'adminLock') {
    return <Passcode title="Admin login" code="1111" onUnlock={() => setPage('admin')} onCancel={() => setPage('cards')} />
  }
  if (page === 'admin') return <Admin wishes={wishes} save={save} onExit={() => setPage('cards')} />
  return <Cards wishes={wishes} onAdmin={() => setPage('adminLock')} />
}
