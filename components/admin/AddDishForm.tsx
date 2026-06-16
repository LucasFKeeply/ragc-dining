'use client'
import { useState } from 'react'
import type { Category, MenuItem } from '@/lib/types'
import { CATEGORY_ORDER, CATEGORY_LABELS } from '@/lib/types'
import { createMenuItem } from '@/lib/api-client'

const inputClass = 'w-full rounded border border-[var(--border)] px-3'
const inputStyle = { minHeight: 48, fontSize: 16 }

export function AddDishForm({ onAdded }: { onAdded: (item: MenuItem) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState<Category>(CATEGORY_ORDER[0])
  const [maxGroupSize, setMaxGroupSize] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    const priceNum = Number.parseFloat(price)
    const errs: string[] = []
    if (trimmedName.length < 2) errs.push('Name must be at least 2 characters')
    if (!Number.isFinite(priceNum) || priceNum <= 0) errs.push('Price must be a positive number')

    let maxGroup: number | null = null
    if (maxGroupSize.trim() !== '') {
      const m = Number.parseInt(maxGroupSize, 10)
      if (!Number.isInteger(m) || m < 1) errs.push('Max group size must be a positive integer')
      else maxGroup = m
    }
    if (errs.length) {
      setError(errs.join('; '))
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const created = await createMenuItem({
        name: trimmedName,
        description: description.trim() || undefined,
        price: priceNum,
        category,
        max_group_size: maxGroup,
      })
      onAdded(created)
      setName('')
      setDescription('')
      setPrice('')
      setCategory(CATEGORY_ORDER[0])
      setMaxGroupSize('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add dish')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mt-8 border-t border-[var(--border)] pt-6">
      <h2 className="mb-3 font-semibold text-[var(--green)]">Add a dish</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
        <input
          aria-label="Dish name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          style={inputStyle}
          placeholder="Dish name"
        />
        <input
          aria-label="Description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
          style={inputStyle}
          placeholder="Short description (optional)"
        />
        <input
          aria-label="Price in pounds"
          type="number"
          step="0.01"
          min="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className={inputClass}
          style={inputStyle}
          placeholder="0.00"
        />
        <select
          aria-label="Category"
          value={category}
          // values come from CATEGORY_ORDER, so the cast back to Category is safe
          onChange={(e) => setCategory(e.target.value as Category)}
          className={inputClass}
          style={inputStyle}
        >
          {CATEGORY_ORDER.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
        <input
          aria-label="Max group size"
          type="number"
          min="1"
          max="100"
          inputMode="numeric"
          value={maxGroupSize}
          onChange={(e) => setMaxGroupSize(e.target.value)}
          className={inputClass}
          style={inputStyle}
          placeholder="Leave blank — always available"
        />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-[var(--green)] px-3 py-3 font-medium text-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Adding…' : 'Add dish'}
        </button>
      </form>
    </section>
  )
}
