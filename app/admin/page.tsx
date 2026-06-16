import { PinGate } from '@/components/shared/PinGate'
import { MenuToggleList } from '@/components/admin/MenuToggleList'

export default function AdminPage() {
  return (
    <PinGate pinKind="admin">
      <MenuToggleList />
    </PinGate>
  )
}
