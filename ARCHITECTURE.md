# Architecture

What exists now and how the pieces fit. The why is in `docs/adr/0001-modular-monolith.md`.

## Shape

One Next.js 16 app. It is the shop, the admin and (later) the accounting screens. One Postgres
database, shared by every module. The phone version is the same site, installed as a PWA.

```
src/
├── app/                  routes only — thin pages that place module components
│   ├── page.tsx          shop home: search + filters
│   ├── p/[code]/         product page (stable URL by technical code)
│   ├── cart/, requests/  shopper cart and «درخواست‌های من»
│   ├── account/          login, register, forgot password
│   ├── media/[file]/     product photos from UPLOAD_DIR
│   └── admin/            admin (staff sign-in at /admin/login): requests, catalog, warehouses, staff
├── modules/<name>/       one business area each
│   ├── index.ts          public surface — the only import door
│   ├── schema.ts         its Drizzle tables
│   ├── rules.ts          pure rules + rules.test.ts
│   ├── service.ts        server-side use cases (DB reads/writes)
│   ├── actions.ts        server actions for forms
│   ├── ui/               its React components
│   └── AGENTS.md         what it owns
├── components/ui/        shadcn components (shared, no business logic)
├── db/                   client.ts, schema.ts (list of module schemas), migrations/
├── lib/                  small shared helpers
└── env.ts                the only reader of process.env
```

## Request path

Browser → Next.js page (`src/app/...`) → module component (Server Component) → module
`service.ts` → Drizzle → Postgres. A form posts to the module's server action (`actions.ts`), which
validates with zod (`rules.ts`) and calls `service.ts`.

## Modules

| Module       | Status   | Owns                                                                   |
| ------------ | -------- | ---------------------------------------------------------------------- |
| `warehouses` | built    | warehouses, their bank card and profit percent (the reference pattern) |
| `catalog`    | built    | goods per warehouse, cars, brands, categories, part groups, Excel import, shop search |
| `pricing`    | planned  | prices: manual, uploaded PDF price list, online feed                   |
| `customers`  | built    | shopper accounts (mobile + password) and sessions                      |
| `staff`      | built    | manager and sellers: admin sign-in, permissions, sellers page          |
| `requests`   | built    | cart, request, staff edit / confirm / reject, deadline, alerts, history; order status and card-to-card payment (#19) |
| `settings`   | built    | shop-wide settings (support phone)                                     |
| `payments`   | planned  | online gateway (+15%, #20); card-to-card lives in `requests` for now    |
| `accounting` | built    | counterparty accounts (#43): what we owe each warehouse/person; requests writes order lines. The sales ledger (#44) lives in `requests` and is linked from here |

"Planned" modules come from the customer notes and do not exist yet. Each one starts with a
`/grill`.

## Boundaries (soft)

- Code outside a module imports only `@/modules/<name>`. ESLint warns on a deep import.
- A module reads or writes only its own tables. To use another module's data, call a function that
  module exports from `index.ts`.
- All modules share one DB and one transaction scope. No events, no queues.
- Dependency direction: `requests` → `accounting`, `catalog`, `customers`, `warehouses`, `settings` (gateway tax percent,
  #19); `catalog` → `warehouses`, `settings` (the ISACO warehouse, #8); `warehouses` → `settings`
  (marks the ISACO warehouse's row, #8).
  npm `unpdf` (Mozilla pdf.js) reads PDF price lists in catalog, server only (#3, approved by Alireza).
  npm `playwright-core` drives a headless Chromium for the ISACO robot in catalog, server only (#22,
  approved by Alireza). No browser is downloaded at install: the server's own Chromium (`ISACO_BROWSER_PATH`).
  `src/instrumentation.ts` starts its 08:00 / 14:00 schedule on the Node server when `ISACO_ROBOT=on`.
  Every module with admin pages or staff actions → `staff` (sign-in checks); `staff` depends on none.
  `catalog` shows the add-to-cart button through a render prop the page passes in.
- A module's `schema.ts` may import another module's `schema.ts` only to declare a foreign key
  (e.g. `catalog_products.warehouse_id → warehouses.id`). ESLint allows that one import.

## What we do not have yet

- Payment gateway, SMS, PDF price parsing, online price feeds.
- CI and deploy pipeline. `Dockerfile` + `compose.prod.yaml` exist; deploy by hand.
- A native mobile app (the PWA covers phones for now).
