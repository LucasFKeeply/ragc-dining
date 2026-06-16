# Royal Aberdeen Golf Club — Dining Pre-Order Portal
## CLAUDE.md — Read this before every session

---

### What this is

A standalone web app for Royal Aberdeen Golf Club. Members pre-order their
post-round dining via a link the club sends them. Kitchen staff see all orders
on a dashboard. Admin can toggle menu items on/off daily.

This is NOT integrated with BRS Golf, ClubV1, or any existing club system.
It is completely self-contained and hosted independently.

---

### The three surfaces

#### /order — Member flow (public, no auth)
Four steps managed by a single client-side state machine in OrderFlow.tsx:
1. Enter name + email, choose group size, pick the date and tee time
2. Browse menu by category, add items (Mains / Sandwiches / Baguettes / Sides / Soup)
3. Review order + optional special requests field
4. Confirm → success screen with order reference (RAGC-DDMM-XXXX format)

Rules:
- Name field: required, min 2 characters
- Tee time: required, selected from generated dropdown (07:00–15:00, 10-min slots)
- Group size: 1–30, chosen on step 1. The menu is fetched only after step 1 and
  filtered server-side by it: items with a max_group_size below the chosen size
  are hidden. Going back from the menu clears the cart.
- At least one item must be in the cart before proceeding to review
- On confirm, write to Supabase via POST /api/orders

#### /kitchen — Kitchen dashboard (PIN protected)
- Shows all orders for today sorted by tee time ascending
- Stats bar at top: Pending / Preparing / Served counts
- Each order card shows: member name, tee time, items + quantities, special requests
- Status button cycles: Pending → Preparing → Served via PATCH /api/orders/[id]
- Page polls for new orders every 30 seconds (simple setInterval, no Realtime needed for v1)

#### /admin — Menu management (PIN protected)
- Lists all menu items grouped by category
- Toggle switch per item: available / unavailable
- Unavailable items are hidden entirely from /order
- Add new dishes (name, description, price, category, optional max_group_size)
- Delete dishes — blocked (409) for items that already have orders; mark those
  unavailable instead
- Changes take effect immediately via PATCH/POST/DELETE /api/menu[/id]

---

### Stack

- Next.js 14 App Router (TypeScript, strict mode)
- Supabase (Postgres)
- Tailwind CSS
- Vercel (hosting)
- No external UI libraries (no shadcn, no radix, no headless UI)

---

### Database schema

#### menu_items
```
id            uuid        PK, gen_random_uuid()
name           text        NOT NULL
description    text
price          numeric     (10,2) NOT NULL
category       text        CHECK IN ('starter','main','sandwich','baguette','side')
available      boolean     DEFAULT true
sort_order     integer     DEFAULT 0
max_group_size integer     nullable — NULL = no limit; N = only shown when group size <= N
created_at     timestamptz DEFAULT now()
```

#### orders
```
id               uuid        PK, gen_random_uuid()
member_name      text        NOT NULL
tee_time         text        NOT NULL  e.g. "10:30"
special_requests text        nullable
status           text        CHECK IN ('pending','preparing','served') DEFAULT 'pending'
created_at       timestamptz DEFAULT now()
```

#### order_items
```
id               uuid        PK, gen_random_uuid()
order_id         uuid        FK → orders(id) ON DELETE CASCADE
menu_item_id     uuid        FK → menu_items(id)
menu_item_name   text        NOT NULL  (denormalised — snapshot at order time)
menu_item_price  numeric     (10,2) NOT NULL  (denormalised — snapshot at order time)
quantity         integer     NOT NULL DEFAULT 1
```

Denormalise name and price on order_items so the kitchen view stays accurate
even if the menu is edited after an order is placed.

---

### API routes

All routes use the Supabase service role key. Frontend never calls Supabase directly.

```
GET    /api/menu            Returns available items; ?all=true returns all (admin);
                            ?group_size=N also hides items whose max_group_size < N
POST   /api/menu            Creates a menu item (admin)
PATCH  /api/menu/[id]       Toggles available true/false (admin)
DELETE /api/menu/[id]       Deletes a menu item (admin); 409 if it has orders

GET  /api/orders            Returns all orders for today with nested order_items
POST /api/orders            Creates order + order_items in a transaction
PATCH /api/orders/[id]      Updates status field only (kitchen)
```

For GET /api/orders, "today" means created_at >= current date at midnight UTC.

---

### PIN protection

Both /kitchen and /admin are protected by PinGate.tsx — a client component
that renders a PIN input, checks against the env var, and stores approval in
sessionStorage. Simple is fine here; this is an internal tool.

Environment variables:
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
KITCHEN_PIN
ADMIN_PIN
```

SUPABASE_SERVICE_ROLE_KEY is server-only. Never expose it in client components
or prefix it with NEXT_PUBLIC_.

---

### Design

Colours (hardcoded, not Tailwind theme):
- Primary background: #FAF7F2 (cream)
- Primary action: #1C3B2E (deep green)
- Accent: #C4973A (gold)
- Borders: #E8E5DE
- Muted text: #888780

Typography: system font stack. No external font dependencies.

Layout:
- /order: mobile-first, max-width 420px centered, feels like a native app
- /kitchen and /admin: desktop-first, max-width 800px

Rules:
- No gradients, no box shadows, no animations
- Primary buttons: bg #1C3B2E, text #C4973A
- All inputs validate on blur and on submit
- Loading states on every async action
- Error states must be explicit — never silent failures

---

### Tee time slots

Generated at runtime by lib/tee-times.ts.
Range: 07:00 to 15:00, every 10 minutes.
Display format: "7:00am", "10:30am", "3:00pm"
Storage format: "07:00", "10:30", "15:00" (24hr, zero-padded string)

---

### Order reference format

Generated by lib/order-ref.ts.
Format: RAGC-[DDMM]-[4 random digits]
Example: RAGC-1406-8312
Generated client-side on the confirmation screen only — not stored separately,
derived from the order's created_at and a random suffix.

---

### What NOT to build in v1

- Member accounts, login, or authentication of any kind
- Payment processing or charging
- Email sending from this app
- SMS or WhatsApp notifications
- Integration with BRS Golf or ClubV1
- Multi-day order history or reporting
- Printer or receipt output
- Any analytics or tracking

If a feature is not listed in this spec, do not build it. Ask first.

---

### Rules for all coding sessions

1. Read ALL files relevant to the task before writing a single line
2. Server components and API routes handle all data fetching
3. Client components handle interaction only — no direct Supabase calls
4. Validate all user input server-side regardless of client validation
5. TypeScript strict mode throughout — no `any`, no type assertions without comment
6. One concern per file — no component over ~150 lines
7. No console.log in committed code
8. No new dependencies without a clear reason stated in the session
9. The database schema above is the source of truth — do not alter it without updating this file
10. When in doubt, do less and confirm