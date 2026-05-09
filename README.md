# Split Dashboard Architecture

This document provides a comprehensive summary of the client-side architecture, component structure, and data flow for the Split Dashboard.

## Core Architecture

The dashboard is built using **Next.js App Router** with a heavy emphasis on client-side interactivity (`'use client'`). It utilizes **Zustand** for global state management and **Framer Motion** for fluid, cinematic transitions between views. Live data is fetched from **Supabase** using the browser client directly inside view components.

### Directory Structure

```text
app/
  dashboard/
    layout.tsx               # Main layout wrapper (Sidebar + TopNavbar + Main Content)
    page.tsx                 # Entry point, renders DashboardClient
components/
  dashboard/
    store.ts                 # Zustand state management
    dashboard-client.tsx     # Dynamic view router and animation wrapper
    sidebar.tsx              # Navigation sidebar
    top-navbar.tsx           # Header with global controls (theme, notifications)
    overview-page.tsx        # Data-fetching wrapper for the Overview view
    views/                   # Individual dashboard screens
      overview.tsx           # Overview UI component (accepts live OverviewData props)
      groups.tsx
      expenses.tsx
      balance-engine.tsx
      settlements.tsx
      transaction-flow.tsx
      payouts.tsx
      analytics.tsx
      activity.tsx
      edge-cases.tsx
      settings.tsx
lib/
  supabase-server.ts         # Server-only Supabase client (uses next/headers + cookies)
  supabase.client.ts         # Browser-safe Supabase client (createBrowserClient)
  data/
    overview.ts              # OverviewData type definition (shared between server + client)
```

---

## Component Breakdown

1. **`app/dashboard/layout.tsx`**
   - Serves as the structural shell of the application.
   - Combines the persistent `Sidebar` and `TopNavbar` components with the dynamic main content area.
   - Ensures the layout maintains a fixed viewport (`h-screen`, `overflow-hidden`) to allow custom scrollable areas and consistent animations.

2. **`components/dashboard/dashboard-client.tsx`**
   - The central nervous system of the dashboard.
   - Subscribes to the `currentView` state from the Zustand store.
   - Uses `AnimatePresence` and `motion.div` from Framer Motion to map the selected view to its corresponding component (`OverviewPage`, `Groups`, `BalanceEngine`, etc.).
   - Orchestrates the entry and exit animations when switching tabs.
   - All view components are imported directly here; data fetching is handled inside each view's wrapper component.

3. **`components/dashboard/store.ts` (Zustand)**
   - Holds the minimal global state required for the dashboard navigation.
   - **State variables:**
     - `currentView`: Tracks the active screen.
     - `isSidebarCollapsed`: Manages the visual state of the sidebar.
   - **Actions:**
     - `setView(view)`: Updates the active screen.
     - `setSidebarCollapsed(collapsed)`: Toggles sidebar width.

4. **`components/dashboard/sidebar.tsx`**
   - Renders the primary navigation menu.
   - Reads `currentView` to highlight the active tab.
   - Calls `setView` when a navigational item is clicked, triggering a reactive update across the application.
   - Reads and mutates `isSidebarCollapsed` to adjust its width with spring animations.

5. **`components/dashboard/top-navbar.tsx`**
   - Renders the global header.
   - Reads `currentView` to dynamically display the correct page title.
   - Contains global actions, including the `ThemeToggle` component, user profile, and system status indicators.

6. **`components/dashboard/overview-page.tsx`** _(new)_
   - A `'use client'` wrapper component that owns the data-fetching lifecycle for the Overview view.
   - Uses `createSupabaseBrowserClient` from `lib/supabase.client.ts` to query Supabase directly from the browser.
   - Fetches all Overview data on mount via `useEffect`, displays a skeleton loader while loading, then renders `<Overview data={...} />` with live data.
   - Kept separate from `overview.tsx` so the UI component stays a pure, props-driven component.

7. **`components/dashboard/views/overview.tsx`** _(updated)_
   - Now accepts a single `data: OverviewData` prop instead of using hardcoded mock values.
   - Renders Net Balance, Owed to You, You Owe, Pending Settlement, 30d Volume, Settlement Volume chart, and Live Network feed — all from live data.
   - Shows empty states for the chart and feed when no data is available.
   - Uses `date-fns` `formatDistanceToNow` for human-readable timestamps in the live feed.

---

## Data Flow & State Management

The dashboard uses a unilateral data flow pattern powered by Zustand, avoiding prop-drilling and ensuring components only render when their specific slice of state changes.

### Step-by-Step Flow

1. **Initialization:**
   - The user loads `/dashboard`.
   - The Zustand store initializes with `currentView = 'overview'`.
   - `Sidebar` renders, highlighting 'Overview'.
   - `TopNavbar` renders the title 'Overview'.
   - `DashboardClient` renders `<OverviewPage />`.

2. **Overview Data Fetch:**
   - `OverviewPage` mounts and calls `useEffect`.
   - It instantiates `createSupabaseBrowserClient()` and calls `supabase.auth.getUser()` to get the current user's ID.
   - It runs the following queries in parallel where possible:
     - `group_members` → resolves all group IDs the user belongs to.
     - `get_group_balances` RPC (per group) → computes **Owed to You** and **You Owe**.
     - `settlements` filtered by `from_user` or `to_user` with `status = pending` → **Pending Settlement**.
     - `settlements` with `status = completed` in the last 30 days → **30d Volume**.
     - `settlements` with `status = completed` in the last 7 days, bucketed by day → **Chart Data**.
     - `settlements` joined to `profiles` (from + to), ordered by `created_at desc`, limit 8 → **Live Feed**.
   - On completion, calls `setData(...)` which triggers a re-render of `<Overview data={...} />`.

3. **User Interaction (Navigation):**
   - The user clicks any button in the `Sidebar`.
   - The `Sidebar` calls `setView('...')` on the Zustand store.

4. **State Mutation & Reactivity:**
   - The Zustand store updates its internal state.
   - All subscribed components instantly receive the new state:
     - `Sidebar` moves the active highlight.
     - `TopNavbar` updates its title text.
     - `DashboardClient` detects the view change.

5. **Animation Lifecycle:**
   - `DashboardClient` uses `AnimatePresence` to handle the transition.
   - It triggers the `exit` animation for the current view (fading out, scaling down).
   - Once the exit animation completes, it mounts the new view and triggers its `initial` and `animate` states (fading in, sliding up).

---

## Supabase Integration

### Client Split

Because `next/headers` (used by `createServerClient`) is only available in Server Components, the Supabase client is split into two files to prevent bundling errors in client components:

| File                     | Usage                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------ |
| `lib/supabase-server.ts` | Server Components, Route Handlers, API routes only. Uses `next/headers` + `@supabase/ssr`.             |
| `lib/supabase.client.ts` | Client Components only. Uses `createBrowserClient` from `@supabase/ssr`. No `next/headers` dependency. |

> **Rule:** Never import `lib/supabase-server.ts` inside a `'use client'` component or any file in its import chain.

### Overview Queries

| Data Point            | Table / RPC                     | Filter                                                             |
| --------------------- | ------------------------------- | ------------------------------------------------------------------ |
| Group IDs             | `group_members`                 | `user_id = uid`, `status = active`                                 |
| Owed to You / You Owe | `get_group_balances` RPC        | Per group, match `user_id` in result                               |
| Pending Settlement    | `settlements`                   | `from_user` or `to_user = uid`, `status = pending`                 |
| 30d Volume            | `settlements`                   | `from_user` or `to_user = uid`, `status = completed`, last 30 days |
| Chart Data            | `settlements`                   | `status = completed`, last 7 days, bucketed by day label           |
| Live Feed             | `settlements` + `profiles` join | `status in (completed, processing)`, last 8 rows                   |

### Adding Realtime to the Live Feed

The live feed currently fetches on mount. To make it update in real time, add a Supabase channel subscription inside `overview-page.tsx`:

```ts
const channel = supabase
  .channel("settlements-feed")
  .on(
    "postgres_changes",
    { event: "INSERT", schema: "public", table: "settlements" },
    () => load(), // re-run the fetch
  )
  .subscribe();

return () => {
  supabase.removeChannel(channel);
};
```

---

## Sub-Views

Each view inside `components/dashboard/views/` is designed as a standalone, modular component.

| View              | Data Status | Source                                           |
| ----------------- | ----------- | ------------------------------------------------ |
| `Overview`        | ✅ Live     | Supabase via `OverviewPage` browser client fetch |
| `Groups`          | 🟡 Mock     | Ready for Supabase integration                   |
| `Expenses`        | 🟡 Mock     | Ready for Supabase integration                   |
| `BalanceEngine`   | 🟡 Mock     | Ready for `simplify_debts` RPC                   |
| `Settlements`     | 🟡 Mock     | Ready for Supabase integration                   |
| `TransactionFlow` | 🟡 Mock     | Animated lifecycle demo                          |
| `Payouts`         | 🟡 Mock     | Ready for Dodo Payments payout integration       |
| `Analytics`       | 🟡 Mock     | Ready for Supabase aggregation queries           |
| `Activity`        | 🟡 Mock     | Ready for Supabase integration                   |
| `EdgeCases`       | 🟡 Mock     | —                                                |
| `Settings`        | 🟡 Mock     | Ready for `profiles` table update                |

---

## Theming

The application utilizes `next-themes` mapped to CSS variables in `globals.css` to allow seamless switching between a dark and a light mode. The global background colors and text colors (`sys-bg`, `sys-text`, etc.) are swapped reactively at the CSS level without requiring React re-renders for the entire component tree.

---

## Dependencies

```bash
npm install date-fns          # Human-readable timestamps in live feed
npm install dodopayments standardwebhooks  # Dodo Payments backend
```

---

# Dodo Payments — Next.js Backend Integration

A production-ready backend for Dodo Payments built with **Next.js App Router** (Route Handlers).

---

## Features

| Endpoint                     | Method | Description                      |
| ---------------------------- | ------ | -------------------------------- |
| `/api/payments/checkout`     | POST   | Create a hosted checkout session |
| `/api/payments`              | GET    | List payments                    |
| `/api/payments/[id]`         | GET    | Get single payment detail        |
| `/api/payments/refund`       | POST   | Issue a full or partial refund   |
| `/api/subscriptions`         | GET    | List subscriptions               |
| `/api/subscriptions/[id]`    | GET    | Get subscription detail          |
| `/api/subscriptions/[id]`    | PATCH  | Update / cancel a subscription   |
| `/api/customers`             | POST   | Create a customer                |
| `/api/customers`             | GET    | List customers                   |
| `/api/customers/[id]`        | GET    | Get customer detail              |
| `/api/customers/[id]`        | PATCH  | Update customer                  |
| `/api/customers/[id]/portal` | POST   | Generate a Customer Portal URL   |
| `/api/webhook`               | POST   | Verified Dodo webhook handler    |

---

## Setup

### 1. Install dependencies

```bash
npm install dodopayments standardwebhooks
```

### 2. Configure environment variables

Copy `.env.example` → `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

| Variable                        | Where to find it                              |
| ------------------------------- | --------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase Dashboard → Project Settings → API   |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API   |
| `SUPABASE_SERVICE_ROLE_KEY`     | Supabase Dashboard → Project Settings → API   |
| `DODO_PAYMENTS_API_KEY`         | Dashboard → Developer → API Keys              |
| `DODO_PAYMENTS_ENVIRONMENT`     | `test_mode` or `live_mode`                    |
| `DODO_PAYMENTS_WEBHOOK_SECRET`  | Dashboard → Developer → Webhooks → Secret Key |

### 3. Register your webhook URL

In the Dodo dashboard:

1. Go to **Developer → Webhooks → Add Webhook**
2. Set URL to `https://your-domain.com/api/webhook`
3. Subscribe to the events you need (e.g., `payment.*`, `subscription.*`)
4. Copy the **Secret Key** into `DODO_PAYMENTS_WEBHOOK_SECRET`

### 4. Test locally with the Dodo CLI

```bash
# Install the Dodo CLI, then:
dodo login          # choose Test Mode
dodo wh listen      # forwards live test webhooks to localhost:3000/api/webhook
```

---

## Usage Examples

### Create a checkout session

```ts
const res = await fetch("/api/payments/checkout", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    product_cart: [{ product_id: "pdt_xxx", quantity: 1 }],
    customer: { email: "user@example.com", name: "Jane Doe" },
    return_url: "https://yourapp.com/success",
    cancel_url: "https://yourapp.com/cancel",
  }),
});
const { checkout_url } = await res.json();
// Redirect the user to checkout_url
```

### Cancel a subscription

```ts
await fetch(`/api/subscriptions/${subscriptionId}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ status: "cancelled" }),
});
```

### Issue a partial refund

```ts
await fetch("/api/payments/refund", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    payment_id: "pay_xxx",
    amount: 500, // in smallest currency unit (e.g. cents)
    reason: "Customer request",
  }),
});
```

---

## File Structure

```
src/
├── lib/
│   ├── supabase-server.ts           # Server-only Supabase client (next/headers)
│   ├── supabase.client.ts           # Browser-safe Supabase client
│   ├── data/
│   │   └── overview.ts              # OverviewData type + (legacy) server fetch fn
│   └── dodo.ts                      # Dodo client singleton
├── types/
│   └── index.ts                     # Shared TypeScript types
└── app/
    └── api/
        ├── payments/
        │   ├── route.ts             # GET  /api/payments
        │   ├── [id]/route.ts        # GET  /api/payments/[id]
        │   ├── checkout/route.ts    # POST /api/payments/checkout
        │   └── refund/route.ts      # POST /api/payments/refund
        ├── subscriptions/
        │   ├── route.ts             # GET  /api/subscriptions
        │   └── [id]/route.ts        # GET/PATCH /api/subscriptions/[id]
        ├── customers/
        │   ├── route.ts             # GET/POST /api/customers
        │   └── [id]/
        │       ├── route.ts         # GET/PATCH /api/customers/[id]
        │       └── portal/route.ts  # POST /api/customers/[id]/portal
        └── webhook/
            └── route.ts             # POST /api/webhook (verified handler)
```

---

## Production Checklist

- [ ] Set `DODO_PAYMENTS_ENVIRONMENT=live_mode`
- [ ] Replace the in-memory idempotency Set with Redis or a DB table
- [ ] Add your DB calls inside the webhook handler switch cases
- [ ] Use HTTPS for all webhook endpoints
- [ ] Enable email alerts in the Dodo dashboard (Developer → Webhooks → Alerting)
- [ ] Add Supabase realtime channel to Overview live feed
- [ ] Wire remaining views (`Groups`, `Expenses`, `Settlements`, etc.) to live Supabase data
- [ ] Add RLS policies to all Supabase tables if not already in place
