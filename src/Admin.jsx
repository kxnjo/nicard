import { useState } from 'react'
import ECard from './ECard.jsx'
import { MahjongTable } from './Mahjong.jsx'
import { SlideShow } from './Slides.jsx'
import { CARD_STYLES } from './cardStyles.js'

const btn = 'rounded-full border border-navy bg-navy px-4 py-2 text-white shadow-md hover:bg-navy/90 disabled:opacity-50'
const btnOutline = 'rounded-full border border-line bg-white px-4 py-2 text-navy hover:bg-sky-gingham disabled:opacity-50'
const field = 'mt-1 block w-full rounded-xl border border-line bg-white p-2'
const fileInput = 'mt-1 block file:mr-3 file:rounded-full file:border file:border-line file:bg-white file:px-3 file:py-1 file:text-navy'
const PHOTO_TYPES = 'image/png,image/jpeg,image/gif,image/webp'
const blank = { id: '', name: '', message: '', image: '', images: [], style: 'polaroid' }

// a wish keeps its old photos when its style changes, so pick the one its current style shows
const thumbnail = (wish) => ({ polaroid: wish.image, slides: wish.images[0] })[wish.style]

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

export default function Admin({ wishes, save, onExit }) {
  const [draft, setDraft] = useState(null) // the wish being created or edited
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(next) {
    setBusy(true)
    setError('')
    try {
      await save(next)
      setDraft(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  function submit(e) {
    e.preventDefault()
    run(draft.id ? wishes.map((w) => (w.id === draft.id ? draft : w)) : [...wishes, { ...draft, id: crypto.randomUUID() }])
  }

  function remove(wish) {
    if (confirm(`Delete the wish from ${wish.name}?`)) run(wishes.filter((w) => w.id !== wish.id))
  }

  function edit(wish) {
    setDraft(wish)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function pickPhoto(e) {
    const file = e.target.files[0]
    if (file) {
      const image = await readFile(file)
      setDraft((d) => ({ ...d, image }))
    }
  }

  async function addPhotos(e) {
    const files = [...e.target.files]
    e.target.value = '' // so the same picker can add more later
    const added = await Promise.all(files.map(readFile))
    setDraft((d) => ({ ...d, images: [...d.images, ...added] }))
  }

  const preview = {
    polaroid: draft?.image && <ECard wish={draft} />,
    mahjong: <MahjongTable wish={draft} />,
    slides: draft?.images.length > 0 && <SlideShow wish={draft} />,
  }[draft?.style]

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-4xl">Manage wishes</h1>
          <div className="flex gap-3">
            <button onClick={() => edit(blank)} className={btn}>
              New wish
            </button>
            <button onClick={onExit} className={btnOutline}>
              View cards
            </button>
          </div>
        </header>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {draft && (
          <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl border border-line bg-white p-6 shadow-lg">
            <h2 className="text-2xl">{draft.id ? 'Edit wish' : 'New wish'}</h2>
            <label className="block">
              From
              <input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={field} />
            </label>
            <label className="block">
              Birthday note
              <textarea
                required
                rows={5}
                value={draft.message}
                onChange={(e) => setDraft({ ...draft, message: e.target.value })}
                className={field}
              />
            </label>
            <label className="block">
              Card style
              <select value={draft.style} onChange={(e) => setDraft({ ...draft, style: e.target.value })} className={field}>
                {Object.entries(CARD_STYLES).map(([style, label]) => (
                  <option key={style} value={style}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            {draft.style === 'polaroid' && (
              <label className="block">
                Photo {draft.image && '(leave empty to keep the current one)'}
                <input type="file" accept={PHOTO_TYPES} required={!draft.image} onChange={pickPhoto} className={fileInput} />
              </label>
            )}
            {draft.style === 'slides' && (
              <div>
                <label className="block">
                  Photos (pick several at once, or add more later)
                  <input type="file" multiple accept={PHOTO_TYPES} required={!draft.images.length} onChange={addPhotos} className={fileInput} />
                </label>
                <div className="mt-3 flex flex-wrap gap-3">
                  {draft.images.map((src, i) => (
                    <div key={i} className="relative">
                      <img src={src} alt={`Photo ${i + 1}`} className="size-20 rounded-lg object-cover" />
                      <button
                        type="button"
                        onClick={() => setDraft({ ...draft, images: draft.images.filter((_, j) => j !== i) })}
                        aria-label={`Remove photo ${i + 1}`}
                        className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-navy text-sm text-white"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {preview && (
              <div className="overflow-hidden rounded-2xl bg-sky-wash p-6">
                <p className="mb-4 text-sm text-muted">Preview</p>
                {preview}
              </div>
            )}
            <div className="flex gap-3">
              <button disabled={busy} className={btn}>
                {busy ? 'Saving…' : 'Save'}
              </button>
              <button type="button" onClick={() => setDraft(null)} className={btnOutline}>
                Cancel
              </button>
            </div>
          </form>
        )}

        <ul className="mt-8 space-y-3">
          {wishes.map((wish) => (
            <li key={wish.id} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-3 shadow-sm">
              {thumbnail(wish) ? (
                <img src={thumbnail(wish)} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="grid size-16 shrink-0 place-items-center rounded-lg bg-sky-wash text-3xl font-bold text-red-600">中</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {wish.name} <span className="text-xs font-normal text-muted">· {CARD_STYLES[wish.style]}</span>
                </p>
                <p className="truncate text-sm text-muted">{wish.message}</p>
              </div>
              <button onClick={() => edit(wish)} disabled={busy} className={btnOutline}>
                Edit
              </button>
              <button onClick={() => remove(wish)} disabled={busy} className={`${btnOutline} border-red-600 text-red-600`}>
                Delete
              </button>
            </li>
          ))}
          {wishes.length === 0 && <p className="text-muted">No wishes yet. Click “New wish” to add one.</p>}
        </ul>
      </div>
    </main>
  )
}
