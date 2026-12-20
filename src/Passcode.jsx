import { useState } from 'react'

// shortcut: codes ship in the JS bundle, so this keeps out casual visitors only; use real auth if it must be secret.
export default function Passcode({ title, code, onUnlock, onCancel }) {
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(false)

  function change(e) {
    const digits = e.target.value.replace(/\D/g, '').slice(0, code.length)
    setWrong(false)
    if (digits.length < code.length) return setValue(digits)
    if (digits === code) return onUnlock()
    setWrong(true)
    setValue('')
  }

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="w-full max-w-xs rounded-3xl border border-line bg-white p-8 text-center shadow-lg">
        <h1 className="text-3xl">{title}</h1>
        <input
          autoFocus
          type="password"
          inputMode="numeric"
          autoComplete="off"
          aria-label={`${code.length}-digit passcode`}
          value={value}
          onChange={change}
          className="mt-6 w-full rounded-2xl border-2 border-line bg-sky-wash py-3 text-navy pl-[0.5em] text-center text-3xl tracking-[0.5em]"
        />
        <p role="alert" className="mt-3 h-5 text-sm text-red-600">
          {wrong && 'Wrong code, try again'}
        </p>
        {onCancel && (
          <button onClick={onCancel} className="mt-4 text-sm underline">
            Back
          </button>
        )}
      </div>
    </main>
  )
}
