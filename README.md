# OneHome

**Five apps, one home.** A unified internal operations workspace built with **React + Vite** and **plain CSS** (no Tailwind or UI framework). It brings **Clients, Projects, Finance, Hiring, and Sales** into one calm interface under a single design system and navigation shell.

- **Home (`/`)** — One prioritized attention feed across all 5 domains, sorted by urgency then age (never grouped by domain).
- **Before the client call (`/client/:id`)** — Everything tied to a single client pulled from all 5 domains, with the latest communication (`lastContact`) always visible above the fold.
- **Design System (`/design-system`)** — Live documentation of light/dark tokens, typography, spacing, and all 8 shared components.

---

## How to Run

### Prerequisites
- Node.js 18+ (tested with Node 24)
- npm

### Local Development
```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Production Build & Preview
```bash
npm run build
npm run preview
```

### Routes & Quick Test URLs
| Route | Purpose |
| --- | --- |
| `/` | Unified Home attention feed (42 items in normal mode) |
| `/?state=empty` | Empty state (0 items across all 5 domains) |
| `/?state=overloaded` | Overloaded 5× stress state (227 unique attention items) |
| `/client/cli-001` | Client Call brief for **Northstar Freight** (high volume: 11 attention items) |
| `/client/cli-006` | Client Call brief for **Meridian Bio** (healthy account: 0 open attention items) |
| `/client/cli-001?state=empty` | Client Call with zero domain records (`lastContact` stays above the fold) |
| `/client/cli-001?state=overloaded` | Client Call at 5× volume (60 records: 15 per satellite domain) |
| `/design-system` | Live tokens, 8 components, and side-by-side light/dark parity preview |

> **Theme toggle:** Click **Light / Dark** in the top bar on any route. Preference persists in `localStorage` (`onehome-theme`) and respects `prefers-color-scheme` on first load without a flash of wrong theme.

---

## Project Structure

```text
src/
├── components/           # 8 shared UI primitives + Icons, ThemeContext, DataStateContext
├── data/
│   ├── clients.json      # Anchor entity (7 clients)
│   ├── projects.json     # 18 projects (FK: clientId)
│   ├── financeRecords.json # 18 invoices & payments (FK: clientId)
│   ├── hiringRequisitions.json # 16 hiring reqs (FK: clientId)
│   ├── salesDeals.json   # 16 sales deals (FK: clientId)
│   ├── clients.js        # getAll(), getByClient(id), getClientById(id), getAttentionItems()
│   ├── projects.js       # getAll(), getByClient(id), getAttentionItems()
│   ├── finance.js        # getAll(), getByClient(id), getAttentionItems()
│   ├── hiring.js         # getAll(), getByClient(id), getAttentionItems()
│   ├── sales.js          # getAll(), getByClient(id), getAttentionItems()
│   ├── dateUtils.js      # DEFAULT_AS_OF_DATE ("2026-12-19"), daysBetween(), formatCurrency()
│   ├── stateModes.js     # Pure normal / empty / overloaded (5×) generators
│   └── index.js          # Unified barrel: getAllAttentionItems(), getClientSnapshot()
├── pages/
│   ├── HomePage.jsx
│   ├── ClientCallPage.jsx
│   └── DesignSystemPage.jsx
├── styles/
│   ├── tokens.css        # Single source of truth for light/dark CSS variables
│   ├── base.css          # Reset, typography defaults, skip link, reduced-motion guard
│   ├── components.css    # Styles for all 8 shared components
│   ├── design-system.css # /design-system documentation layout
│   ├── home.css          # Home feed layout
│   └── client-call.css   # Client Call layout (above-the-fold lastContact constraint)
├── router.jsx            # Lightweight History API routing preserving ?state=
├── App.jsx
└── main.jsx
vercel.json               # SPA rewrite so /client/:id and /design-system load directly
```

---

## Data Model

All dates and `daysOverdue` values are anchored deterministically against `DEFAULT_AS_OF_DATE = "2026-12-19"` so zero-argument `getAttentionItems()` calls are pure and reproducible.

### Shared Attention Item Shape
Every domain module exposes a pure `getAttentionItems({ records, asOfDate } = {})` function returning:

```js
{
  id,          // unique record ID (e.g. "prj-001", "fin-001")
  domain,      // "clients" | "projects" | "finance" | "hiring" | "sales"
  clientId,    // foreign key referencing clients.json
  title,       // concise, action-oriented label
  waitingOn,   // "us" | "client"
  urgency,     // "high" | "medium" | "low"
  ageInDays    // non-negative integer
}
```

### Domain Schemas & Seed Counts

| Domain | File | Seed Count | Fields |
| --- | --- | --- | --- |
| **Clients** *(anchor)* | `src/data/clients.json` | 7 | `id`, `name`, `tier`, `accountOwner`, `status` (`active \| at-risk \| dormant`), `lastContact` (`{ date, channel, by, summary }`) |
| **Projects** | `src/data/projects.json` | 18 | `id`, `clientId`, `name`, `status` (`on-track \| blocked \| at-risk \| done`), `owner`, `dueDate`, `statusSince`, `progressPct`, `blockedReason?` |
| **Finance** | `src/data/financeRecords.json` | 18 | `id`, `clientId`, `reference`, `type` (`invoice \| payment`), `amount`, `currency`, `issuedDate`, `dueDate`, `status` (`paid \| overdue \| pending \| draft`), `daysOverdue?` |
| **Hiring** | `src/data/hiringRequisitions.json` | 16 | `id`, `clientId`, `role`, `stage` (`sourcing \| interviewing \| offer \| closed`), `candidateName`, `daysInStage`, `urgent` |
| **Sales** | `src/data/salesDeals.json` | 16 | `id`, `clientId`, `name`, `stage` (`prospecting \| proposal \| negotiation \| won \| lost`), `value`, `closeDate`, `daysInStage`, `owner` |

---

## How the 5 Domains Link via `clientId`

`clients.json` is the single anchor entity. Every record in the other 4 files carries a required, valid `clientId` referencing a record in `clients.json`.

```mermaid
erDiagram
  CLIENTS ||--o{ PROJECTS : "clientId"
  CLIENTS ||--o{ FINANCE_RECORDS : "clientId"
  CLIENTS ||--o{ HIRING_REQUISITIONS : "clientId"
  CLIENTS ||--o{ SALES_DEALS : "clientId"

  CLIENTS {
    string id PK
    string name
    string tier
    string accountOwner
    string status
    object lastContact
  }
  PROJECTS {
    string id PK
    string clientId FK
    string status
    date dueDate
  }
  FINANCE_RECORDS {
    string id PK
    string clientId FK
    string type
    string status
    number amount
  }
  HIRING_REQUISITIONS {
    string id PK
    string clientId FK
    string stage
    boolean urgent
  }
  SALES_DEALS {
    string id PK
    string clientId FK
    string stage
    number value
  }
```

- **On Home (`/`):** `HomePage` calls `getAttentionItems()` on all 5 domain modules, merges them into one flat array, resolves `clientId` → client name via a lookup map from `clients.getAll()`, and sorts strictly by `urgency` (`high → medium → low`) then `ageInDays` descending. Clicking any client name or **Open client brief** navigates directly to `/client/:clientId`.
- **On Before the Client Call (`/client/:id`):** `ClientCallPage` calls `getByClient(clientId)` across all 5 domain modules (`clients`, `projects`, `finance`, `hiring`, `sales`) and renders one unified brief. It also reuses each domain's `getAttentionItems({ records })` so `waitingOn` status stays 100% consistent with Home.

### Seed Spread & Test States
The normal seed dataset produces **42 attention items** (`24` waiting on us, `18` waiting on client; `21` high, `14` medium, `7` low), with a full spread of active, stalled, blocked, overdue, draft, pending, paid, won, lost, and closed states:
- **Normal (`?state=normal`):** Seed data as-is.
- **Empty (`?state=empty`):** Zero records across domains using the shared `EmptyState` component. On Client Call, `lastContact` stays visible above the fold.
- **Overloaded (`?state=overloaded`):** Deterministic 5× clone (`35` clients, `90` projects, `90` finance, `80` hiring, `80` sales) yielding **227** unique Home feed items and **60** records on `/client/cli-001` with zero truncation.

---

## Deploying to Vercel

1. Push the repository to GitHub.
2. Import the repo in [Vercel](https://vercel.com/new) (auto-detects Vite).
   - Build command: `npm run build`
   - Output directory: `dist`
3. [vercel.json](vercel.json) rewrites all routes (`/(.*)`) to `/index.html` so direct refreshes on `/design-system` and `/client/:id` resolve properly.
