'use client'
import { useState } from 'react'
import { generateTeeTimes } from '@/lib/tee-times'

interface StepDetailsProps {
  memberName: string
  teeTime: string
  onChange: (p: { memberName?: string; teeTime?: string }) => void
  onNext: () => void
}

export function StepDetails({ memberName, teeTime, onChange, onNext }: StepDetailsProps) {
  const [touched, setTouched] = useState(false)
  const teeTimes = generateTeeTimes()
  const nameValid = memberName.trim().length >= 2
  const canContinue = nameValid && teeTime !== ''
  const showNameError = touched && !nameValid

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (canContinue) onNext()
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 className="mb-4 text-base font-semibold">Your details</h2>

      <label className="mb-1 block text-sm font-medium" htmlFor="memberName">
        Name
      </label>
      <input
        id="memberName"
        type="text"
        value={memberName}
        onChange={(e) => onChange({ memberName: e.target.value })}
        onBlur={() => setTouched(true)}
        className="w-full rounded border border-[var(--border)] px-3 py-2"
        placeholder="Your name"
      />
      {showNameError && (
        <p className="mt-1 text-sm text-red-700">Please enter at least 2 characters</p>
      )}

      <label className="mb-1 mt-4 block text-sm font-medium" htmlFor="teeTime">
        Tee time
      </label>
      <select
        id="teeTime"
        value={teeTime}
        onChange={(e) => onChange({ teeTime: e.target.value })}
        className="w-full rounded border border-[var(--border)] px-3 py-2"
      >
        <option value="">Select tee time</option>
        {teeTimes.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      <button
        type="submit"
        disabled={!canContinue}
        className="mt-6 w-full rounded bg-[var(--green)] px-3 py-2 font-medium text-[var(--gold)] disabled:opacity-50"
      >
        Continue
      </button>
    </form>
  )
}
