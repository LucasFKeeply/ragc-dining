import { Resend } from 'resend'
import type { OrderItemInput } from './types'
import { formatPrice } from './format'

const resend = new Resend(process.env.RESEND_API_KEY)

export interface SendOrderConfirmationParams {
  to: string
  memberName: string
  teeDate: string         // "YYYY-MM-DD"
  teeTime: string         // "HH:MM"
  items: OrderItemInput[]
  specialRequests: string | null
  orderRef: string
}

function formatDateForEmail(teeDate: string): string {
  const d = new Date(teeDate + 'T12:00:00')
  return d.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

function formatTimeForEmail(teeTime: string): string {
  const [h, m] = teeTime.split(':').map(Number)
  const period = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${m.toString().padStart(2, '0')}${period}`
}

export async function sendOrderConfirmation(p: SendOrderConfirmationParams): Promise<void> {
  const total = p.items.reduce((s, i) => s + i.menu_item_price * i.quantity, 0)

  const rows = p.items.map(i => `
    <tr>
      <td style="padding:7px 0;font-size:15px;">${i.quantity}× ${i.menu_item_name}</td>
      <td style="padding:7px 0;font-size:15px;text-align:right;">${formatPrice(i.menu_item_price * i.quantity)}</td>
    </tr>`).join('')

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#FAF7F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:520px;margin:32px auto;background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #E8E5DE;">

    <div style="background:#1C3B2E;padding:24px 28px;">
      <div style="font-size:10px;color:#C4973A;letter-spacing:3px;margin-bottom:5px;">ROYAL ABERDEEN</div>
      <div style="font-size:20px;color:#ffffff;font-weight:500;">Golf Club</div>
    </div>

    <div style="padding:28px;">
      <p style="font-size:16px;margin:0 0 16px;">Hi ${p.memberName},</p>
      <p style="font-size:16px;margin:0 0 24px;">Your post-round dining pre-order is confirmed.</p>

      <div style="background:#FAF7F2;border-radius:6px;padding:14px 16px;margin-bottom:24px;border:1px solid #E8E5DE;">
        <div style="font-size:10px;color:#888780;letter-spacing:2px;margin-bottom:5px;">TEE TIME</div>
        <div style="font-size:16px;font-weight:500;margin-bottom:2px;">${formatDateForEmail(p.teeDate)}</div>
        <div style="font-size:15px;color:#888780;">${formatTimeForEmail(p.teeTime)}</div>
      </div>

      <table style="width:100%;border-collapse:collapse;border-top:1px solid #E8E5DE;">
        ${rows}
        <tr>
          <td style="padding:12px 0 0;font-size:16px;font-weight:600;border-top:1px solid #E8E5DE;">Total</td>
          <td style="padding:12px 0 0;font-size:16px;font-weight:600;text-align:right;color:#1C3B2E;border-top:1px solid #E8E5DE;">${formatPrice(total)}</td>
        </tr>
      </table>

      ${p.specialRequests ? `<p style="font-size:14px;color:#888780;margin:16px 0 0;">Note: ${p.specialRequests}</p>` : ''}

      <div style="margin:24px 0;padding:14px 16px;background:#FAF7F2;border-radius:6px;border:1px solid #E8E5DE;">
        <div style="font-size:10px;color:#888780;letter-spacing:2px;margin-bottom:4px;">ORDER REFERENCE</div>
        <div style="font-size:20px;font-weight:600;color:#1C3B2E;">${p.orderRef}</div>
      </div>

      <p style="font-size:14px;color:#888780;margin:0;line-height:1.6;">Please show this email at the clubhouse when you arrive. Your meal will be ready for you after your round.</p>
    </div>
  </div>
</body>
</html>`

  // Resend reports API-level failures (e.g. an invalid key) via the returned
  // `error` field rather than by throwing, so it must be surfaced explicitly —
  // otherwise the caller's try/catch never fires and the email fails silently.
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM ?? 'orders@ragcdining.com',
    to: p.to,
    subject: `Order confirmed — Royal Aberdeen Golf Club (${p.orderRef})`,
    html,
  })
  if (error) throw new Error(`Resend failed to send confirmation: ${error.message}`)
}
