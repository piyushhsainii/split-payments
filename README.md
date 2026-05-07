# Split Dashboard Architecture

This document provides a comprehensive summary of the client-side architecture, component structure, and data flow for the Split Dashboard.

## Core Architecture

The dashboard is built using **Next.js App Router** with a heavy emphasis on client-side interactivity (`'use client'`). It utilizes **Zustand** for global state management and **Framer Motion** for fluid, cinematic transitions between views.

### Directory Structure

```text
app/
  dashboard/
    layout.tsx         # Main layout wrapper (Sidebar + TopNavbar + Main Content)
    page.tsx           # Entry point, renders DashboardClient
components/
  dashboard/
    store.ts           # Zustand state management
    dashboard-client.tsx # Dynamic view router and animation wrapper
    sidebar.tsx        # Navigation sidebar
    top-navbar.tsx     # Header with global controls (theme, notifications)
    views/             # Individual dashboard screens
```

## Component Breakdown

1. **`app/dashboard/layout.tsx`**
   - Serves as the structural shell of the application.
   - Combines the persistent `Sidebar` and `TopNavbar` components with the dynamic main content area.
   - Ensures the layout maintains a fixed viewport (`h-screen`, `overflow-hidden`) to allow custom scrollable areas and consistent animations.

2. **`components/dashboard/dashboard-client.tsx`**
   - The central nervous system of the dashboard.
   - Subscribes to the `currentView` state from the Zustand store.
   - Uses `AnimatePresence` and `motion.div` from Framer Motion to map the selected view to its corresponding component (`Overview`, `Groups`, `BalanceEngine`, etc.).
   - Orchestrates the entry and exit animations when switching tabs.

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

## Data Flow & State Management

The dashboard uses a unilateral data flow pattern powered by Zustand, avoiding prop-drilling and ensuring components only render when their specific slice of state changes.

### Step-by-Step Flow

1. **Initialization:**
   - The user loads `/dashboard`.
   - The Zustand store initializes with `currentView = 'overview'`.
   - `Sidebar` renders, highlighting 'Overview'.
   - `TopNavbar` renders the title 'Overview'.
   - `DashboardClient` renders the `<Overview />` component.

2. **User Interaction (Navigation):**
   - The user clicks the "Balance Engine" button in the `Sidebar`.
   - The `Sidebar` calls `setView('balance-engine')` on the Zustand store.

3. **State Mutation & Reactivity:**
   - The Zustand store updates its internal state.
   - All subscribed components instantly receive the new state:
     - `Sidebar` moves the active highlight to "Balance Engine".
     - `TopNavbar` updates its title text to "Balance Engine".
     - `DashboardClient` detects the view change.

4. **Animation Lifecycle:**
   - `DashboardClient` uses `AnimatePresence` to handle the transition.
   - It triggers the `exit` animation for `<Overview />` (fading out, scaling down).
   - Once the exit animation completes, it mounts `<BalanceEngine />` and triggers its `initial` and `animate` states (fading in, sliding up).

## Sub-Views

Each view inside `components/dashboard/views/` is designed as a standalone, modular component. While currently using mock data for structural design, they are built to readily accept real data via props, React Query (for fetching remote API data), or Supabase realtime subscriptions.

- **`Overview`**: Aggregates data across the system (Net Balance, Settlement Volume Chart, Live Network feed).
- **`Groups`**: Displays active expense groups, calculating user balances per group.
- **`Expenses`**: A ledger of individual receipts and shared costs.
- **`BalanceEngine`**: Interactive visualizer showing naive vs. optimized debt graphs using SVG and motion.
- **`Settlements`**: Tabular data of transaction hashes, statuses, and routing.
- **`TransactionFlow`**: An animated timeline demonstrating the Dodo + Solana checkout lifecycle.

## Theming

The application utilizes `next-themes` mapped to CSS variables in `globals.css` to allow seamless switching between a dark and a light mode. The global background colors and text colors (`sys-bg`, `sys-text`, etc.) are swapped reactively at the CSS level without requiring React re-renders for the entire component tree.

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

| Variable                       | Where to find it                              |
| ------------------------------ | --------------------------------------------- |
| `DODO_PAYMENTS_API_KEY`        | Dashboard → Developer → API Keys              |
| `DODO_PAYMENTS_ENVIRONMENT`    | `test_mode` or `live_mode`                    |
| `DODO_PAYMENTS_WEBHOOK_SECRET` | Dashboard → Developer → Webhooks → Secret Key |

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
