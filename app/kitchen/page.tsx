import { PinGate } from '@/components/shared/PinGate'
import { KitchenDashboard } from '@/components/kitchen/KitchenDashboard'

export default function KitchenPage() {
  return (
    <PinGate pinKind="kitchen">
      <KitchenDashboard />
    </PinGate>
  )
}
