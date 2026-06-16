ragc-dining/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                     # redirects to /order
│   ├── order/
│   │   └── page.tsx                 # member flow
│   ├── kitchen/
│   │   └── page.tsx                 # kitchen dashboard
│   ├── admin/
│   │   └── page.tsx                 # menu toggles
│   └── api/
│       ├── menu/
│       │   ├── route.ts             # GET available items
│       │   └── [id]/
│       │       └── route.ts         # PATCH availability
│       └── orders/
│           ├── route.ts             # GET today's, POST new
│           └── [id]/
│               └── route.ts         # PATCH status
├── components/
│   ├── order/
│   │   ├── OrderFlow.tsx            # step state machine (1→4)
│   │   ├── StepDetails.tsx          # name + tee time
│   │   ├── StepMenu.tsx             # tabs + item grid
│   │   ├── MenuItemCard.tsx         # item with qty controls
│   │   ├── CartBar.tsx              # sticky bottom bar
│   │   ├── StepReview.tsx           # summary + requests
│   │   └── StepConfirmed.tsx        # success screen
│   ├── kitchen/
│   │   ├── KitchenDashboard.tsx
│   │   ├── StatsBar.tsx
│   │   └── OrderCard.tsx
│   ├── admin/
│   │   └── MenuToggleList.tsx
│   └── shared/
│       ├── PinGate.tsx              # wraps protected pages
│       └── StatusBadge.tsx
├── lib/
│   ├── supabase-server.ts           # service role client
│   ├── tee-times.ts                 # generates dropdown options
│   ├── order-ref.ts                 # RAGC-DDMM-XXXX generator
│   └── types.ts
├── supabase/
│   └── migrations/
│       └── 001_initial.sql
├── public/
├── CLAUDE.md
├── .env.local
├── .env.example
├── next.config.ts
├── tailwind.config.ts
└── package.json