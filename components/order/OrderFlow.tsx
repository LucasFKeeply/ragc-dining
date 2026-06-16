'use client'
import { useMemo, useState } from 'react'
import type { CartLine, MenuItem } from '@/lib/types'
import { fetchMenu, createOrder } from '@/lib/api-client'
import { StepDetails } from './StepDetails'
import { StepMenu } from './StepMenu'
import { StepReview } from './StepReview'
import { StepConfirmed } from './StepConfirmed'

type Step = 'details' | 'menu' | 'review' | 'confirmed'

export function OrderFlow() {
  const [step, setStep] = useState<Step>('details')
  const [memberName, setMemberName] = useState('')
  const [memberEmail, setMemberEmail] = useState('')
  const [teeDate, setTeeDate] = useState('')
  const [teeTime, setTeeTime] = useState('')
  const [menu, setMenu] = useState<MenuItem[]>([])
  const [cart, setCart] = useState<Record<string, number>>({})
  const [specialRequests, setSpecialRequests] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [orderRef, setOrderRef] = useState<string | null>(null)
  const [groupSize, setGroupSize] = useState(1)
  const [loading, setLoading] = useState(false)

  // Fetch the menu only once the member has chosen a group size, so the server
  // can filter out items that aren't offered to a group that large.
  async function handleDetailsNext() {
    setLoading(true)
    setError(null)
    try {
      const items = await fetchMenu({ groupSize })
      setMenu(items)
      setStep('menu')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load menu')
    } finally {
      setLoading(false)
    }
  }

  function setQty(id: string, qty: number) {
    setCart((c) => {
      const next = { ...c }
      if (qty <= 0) delete next[id]
      else next[id] = qty
      return next
    })
  }

  const lines: CartLine[] = useMemo(
    () =>
      Object.entries(cart).flatMap(([id, quantity]) => {
        const item = menu.find((m) => m.id === id)
        return item ? [{ item, quantity }] : []
      }),
    [cart, menu]
  )
  const total = useMemo(() => lines.reduce((s, l) => s + l.item.price * l.quantity, 0), [lines])

  async function confirm() {
    setSubmitting(true)
    setError(null)
    try {
      const data = await createOrder({
        member_name: memberName.trim(),
        tee_time: teeTime,
        tee_date: teeDate,
        member_email: memberEmail.trim(),
        special_requests: specialRequests.trim() || null,
        items: lines.map((l) => ({
          menu_item_id: l.item.id,
          menu_item_name: l.item.name,
          menu_item_price: l.item.price,
          quantity: l.quantity,
        })),
      })
      setOrderRef(data.orderRef)
      setStep('confirmed')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not place order')
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setStep('details')
    setMemberName('')
    setMemberEmail('')
    setTeeDate('')
    setTeeTime('')
    setGroupSize(1)
    setCart({})
    setSpecialRequests('')
    setError(null)
    setOrderRef(null)
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[420px] px-4 pb-28 pt-6">
      <header className="mb-6">
        <h1 className="text-lg font-semibold text-[var(--green)]">Royal Aberdeen Golf Club</h1>
        <p className="text-sm text-[var(--muted)]">Dining pre-order</p>
      </header>
      {step === 'details' && (
        <>
          {error && (
            <p className="mb-3 rounded border border-red-300 p-2 text-sm text-red-700">{error}</p>
          )}
          <StepDetails
            memberName={memberName}
            memberEmail={memberEmail}
            teeDate={teeDate}
            teeTime={teeTime}
            groupSize={groupSize}
            onChange={(p) => {
              if (p.memberName !== undefined) setMemberName(p.memberName)
              if (p.memberEmail !== undefined) setMemberEmail(p.memberEmail)
              if (p.teeDate !== undefined) setTeeDate(p.teeDate)
              if (p.teeTime !== undefined) setTeeTime(p.teeTime)
            }}
            onGroupSizeChange={setGroupSize}
            onNext={handleDetailsNext}
          />
        </>
      )}
      {step === 'menu' &&
        (loading ? (
          <p className="text-[var(--muted)]">Loading menu…</p>
        ) : (
          <StepMenu
            menu={menu}
            cart={cart}
            setQty={setQty}
            onBack={() => {
              setCart({})
              setStep('details')
            }}
            onReview={() => setStep('review')}
          />
        ))}
      {step === 'review' && (
        <StepReview
          lines={lines}
          total={total}
          specialRequests={specialRequests}
          onSpecialRequests={setSpecialRequests}
          submitting={submitting}
          error={error}
          onBack={() => setStep('menu')}
          onConfirm={confirm}
        />
      )}
      {step === 'confirmed' && orderRef && <StepConfirmed orderRef={orderRef} onReset={reset} />}
    </main>
  )
}
