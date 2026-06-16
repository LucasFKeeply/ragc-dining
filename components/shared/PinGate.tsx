'use client'
import { useEffect, useState } from 'react'

interface PinGateProps { pinKind: 'kitchen' | 'admin'; children: React.ReactNode }

export function PinGate({ pinKind, children }: PinGateProps) {
  const expected = pinKind === 'kitchen'
    ? process.env.NEXT_PUBLIC_KITCHEN_PIN
    : process.env.NEXT_PUBLIC_ADMIN_PIN
  const storageKey = `ragc-pin-ok-${pinKind}`
  const [ready, setReady] = useState(false)
  const [authed, setAuthed] = useState(false)
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setAuthed(sessionStorage.getItem(storageKey) === 'true')
    setReady(true)
  }, [storageKey])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (expected && pin === expected) {
      sessionStorage.setItem(storageKey, 'true')
      setAuthed(true); setError(null)
    } else {
      setError('Incorrect PIN')
    }
  }

  if (!ready) return null
  if (authed) return <>{children}</>
  return (
    <main className="mx-auto mt-24 w-full max-w-sm px-4">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <h1 className="text-lg font-semibold text-[var(--green)]">Enter PIN</h1>
        <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)}
          className="rounded border border-[var(--border)] px-3 py-2" autoFocus />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button type="submit" className="rounded bg-[var(--green)] px-4 py-2 text-[var(--gold)]">Unlock</button>
      </form>
    </main>
  )
}
