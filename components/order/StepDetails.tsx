'use client'
import { useEffect, useState } from 'react'
import { generateTeeTimes, formatTeeTimeLabel } from '@/lib/tee-times'

interface StepDetailsProps {
  memberName: string
  memberEmail: string
  teeDate: string // "YYYY-MM-DD" or ""
  teeTime: string // "HH:MM" or ""
  groupSize: number
  onChange: (
    p: Partial<{
      memberName: string
      memberEmail: string
      teeDate: string
      teeTime: string
    }>
  ) => void
  onGroupSizeChange: (n: number) => void
  onNext: () => void
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function joinWithAnd(items: string[]): string {
  if (items.length === 1) return items[0]
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

export function StepDetails({
  memberName,
  memberEmail,
  teeDate,
  teeTime,
  groupSize,
  onChange,
  onGroupSizeChange,
  onNext,
}: StepDetailsProps) {
  const [nameTouched, setNameTouched] = useState(false)
  const [emailTouched, setEmailTouched] = useState(false)
  // Editable text for the group-size field, kept separate from the numeric
  // groupSize so the member can clear it and retype; it's clamped on blur.
  const [groupInput, setGroupInput] = useState(String(groupSize))

  // Generate the 14 day cards on the client after mount. Initial state is []
  // so the server-rendered HTML and the first client render both show an empty
  // strip — identical, so no hydration mismatch from `new Date()` differing
  // between the server (UTC) and the browser's local time.
  const [dates, setDates] = useState<Date[]>([])
  useEffect(() => {
    setDates(
      Array.from({ length: 14 }, (_, i) => {
        const d = new Date()
        d.setDate(d.getDate() + i)
        return d
      })
    )
  }, [])

  // Reflect +/- button changes back into the editable text.
  useEffect(() => {
    setGroupInput(String(groupSize))
  }, [groupSize])

  const teeTimes = generateTeeTimes()
  const nameValid = memberName.trim().length >= 2
  const emailValid = EMAIL_RE.test(memberEmail)
  const canContinue = nameValid && emailValid && teeDate !== '' && teeTime !== ''

  const missing: string[] = []
  if (!nameValid) missing.push('your name')
  if (!emailValid) missing.push('a valid email')
  if (teeDate === '') missing.push('a date')
  if (teeTime === '') missing.push('a tee time')

  function handleGroupSizeInput(raw: string) {
    const n = Number.parseInt(raw, 10)
    // Clamp clearly-too-large values immediately; otherwise show exactly what
    // was typed and defer the empty/invalid/<1 correction to blur, so the
    // field can be cleared and retyped.
    if (!Number.isNaN(n) && n > 30) {
      setGroupInput('30')
      onGroupSizeChange(30)
      return
    }
    setGroupInput(raw)
    if (!Number.isNaN(n) && n >= 1) onGroupSizeChange(n)
  }

  function handleGroupSizeBlur() {
    const n = Number.parseInt(groupInput, 10)
    if (Number.isNaN(n) || n < 1) {
      setGroupInput('1')
      onGroupSizeChange(1)
    } else {
      const clamped = Math.min(30, n)
      setGroupInput(String(clamped))
      onGroupSizeChange(clamped)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setNameTouched(true)
    setEmailTouched(true)
    if (canContinue) onNext()
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 className="mb-4 text-base font-semibold">Your details</h2>

      {/* Section 1 — Name */}
      <label className="mb-1 block text-sm font-medium" htmlFor="memberName">
        Your name
      </label>
      <input
        id="memberName"
        type="text"
        value={memberName}
        onChange={(e) => onChange({ memberName: e.target.value })}
        onBlur={() => setNameTouched(true)}
        className="w-full rounded border border-[var(--border)] px-3"
        style={{ minHeight: 48, fontSize: 18 }}
        placeholder="Full name"
      />
      {nameTouched && !nameValid && (
        <p className="mt-1 text-sm text-red-700">Please enter at least 2 characters</p>
      )}

      {/* Section 2 — Email */}
      <label className="mb-1 mt-4 block text-sm font-medium" htmlFor="memberEmail">
        Email address
      </label>
      <input
        id="memberEmail"
        type="email"
        value={memberEmail}
        onChange={(e) => onChange({ memberEmail: e.target.value })}
        onBlur={() => setEmailTouched(true)}
        className="w-full rounded border border-[var(--border)] px-3"
        style={{ minHeight: 48, fontSize: 18 }}
        placeholder="For your order confirmation"
      />
      {emailTouched && !emailValid && (
        <p className="mt-1 text-sm text-red-700">Please enter a valid email address</p>
      )}

      {/* Section 3 — Group size */}
      <label className="mb-1 mt-4 block text-sm font-medium" htmlFor="groupSize">
        How many in your group?
      </label>
      <div className="flex">
        <button
          type="button"
          aria-label="Decrease group size"
          onClick={() => onGroupSizeChange(Math.max(1, groupSize - 1))}
          disabled={groupSize <= 1}
          className="flex items-center justify-center rounded-l border border-[var(--border)] disabled:opacity-50"
          style={{ minHeight: 48, width: 48, fontSize: 20 }}
        >
          −
        </button>
        <input
          id="groupSize"
          type="number"
          min="1"
          max="30"
          inputMode="numeric"
          value={groupInput}
          onChange={(e) => handleGroupSizeInput(e.target.value)}
          onBlur={handleGroupSizeBlur}
          className="flex-1 border-y border-[var(--border)] text-center"
          style={{ minHeight: 48, fontSize: 18 }}
        />
        <button
          type="button"
          aria-label="Increase group size"
          onClick={() => onGroupSizeChange(Math.min(30, groupSize + 1))}
          disabled={groupSize >= 30}
          className="flex items-center justify-center rounded-r border border-[var(--border)] disabled:opacity-50"
          style={{ minHeight: 48, width: 48, fontSize: 20 }}
        >
          +
        </button>
      </div>

      {/* Section 4 — Date strip */}
      <label className="mb-1 mt-4 block text-sm font-medium">Date of your round</label>
      <div className="flex" style={{ overflowX: 'auto', gap: 8, paddingBottom: 4 }}>
        {dates.map((d) => {
          const value = d.toISOString().slice(0, 10)
          const selected = value === teeDate
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange({ teeDate: value })}
              className={`flex flex-shrink-0 flex-col items-center justify-center rounded-lg border border-[var(--border)] ${
                selected ? 'bg-[var(--green)] text-[var(--gold)]' : 'bg-white'
              }`}
              style={{ width: 68, minHeight: 72 }}
            >
              <span style={{ fontSize: 12 }} className={selected ? '' : 'text-[var(--muted)]'}>
                {d.toLocaleDateString('en-GB', { weekday: 'short' })}
              </span>
              <span
                style={{ fontSize: 20, fontWeight: 500 }}
                className={selected ? '' : 'text-[#1a1a1a]'}
              >
                {d.getDate()}
              </span>
              <span style={{ fontSize: 12 }} className={selected ? '' : 'text-[var(--muted)]'}>
                {d.toLocaleDateString('en-GB', { month: 'short' })}
              </span>
            </button>
          )
        })}
      </div>

      {/* Section 5 — Time grid (only after a date is selected) */}
      {teeDate !== '' && (
        <>
          <label className="mb-1 mt-4 block text-sm font-medium">Tee time</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {teeTimes.map((slot) => {
              const selected = slot.value === teeTime
              return (
                <button
                  key={slot.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange({ teeTime: slot.value })}
                  className={`rounded border border-[var(--border)] ${
                    selected ? 'bg-[var(--green)] text-[var(--gold)]' : 'bg-white text-[#1a1a1a]'
                  }`}
                  style={{ minHeight: 52, fontSize: 16 }}
                >
                  {formatTeeTimeLabel(slot.value)}
                </button>
              )
            })}
          </div>
        </>
      )}

      {/* Continue */}
      <button
        type="submit"
        disabled={!canContinue}
        className="mt-6 w-full rounded bg-[var(--green)] px-3 py-3 font-medium text-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Continue
      </button>
      {!canContinue && missing.length > 0 && (
        <p className="mt-2 text-center text-sm text-[var(--muted)]">
          Add {joinWithAnd(missing)} to continue.
        </p>
      )}
    </form>
  )
}
