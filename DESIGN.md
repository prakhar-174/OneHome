# Design System — OneHome

> **Core directive:** One app with 5 domains, not 5 bolted-together tools.
> Domains never receive their own accent colors or card chrome. Domain identity appears solely as a small monochrome icon + muted text label (`DomainLabel`).

Every visual property comes from plain CSS variables in [`src/styles/tokens.css`](src/styles/tokens.css). No Tailwind, no CSS frameworks, no inline theme overrides, and no hardcoded hex colors outside `tokens.css`.

See the live interactive documentation at **`/design-system`**.

---

## 1. Token Choices

Style direction: **Minimalism & Swiss Style** — calm neutral slate surfaces, hairline borders, high contrast, restrained motion, and full light/dark parity.

### Color Tokens (Light & Dark Pairs)
Every text/background pair meets WCAG AA (`≥ 4.5:1`) in both themes (verified programmatically; range `4.83:1` to `17.74:1`).

| Group | Token | Light | Dark | Usage |
| --- | --- | --- | --- | --- |
| Surfaces | `--color-bg` | `#F7F8FA` | `#0B0D12` | Page canvas |
| | `--color-surface` | `#FFFFFF` | `#131720` | Cards, tables, inputs, top bar |
| | `--color-surface-subtle` | `#F1F3F6` | `#1A1F2B` | Table headers, footers, segmented tracks |
| | `--color-surface-hover` | `#E8ECF1` | `#232A39` | Pressed / strong hover fill |
| Borders | `--color-border` | `#E2E6EC` | `#262E3F` | Hairline card and row dividers |
| | `--color-border-strong` | `#CBD2DC` | `#39445A` | Inputs and interactive outlines |
| Ink | `--color-text` | `#111827` | `#F3F4F6` | Primary text and headings |
| | `--color-text-secondary` | `#4B5563` | `#B8C0CC` | Descriptions and supporting copy |
| | `--color-text-muted` | `#5C6577` | `#8E97A6` | Labels, metadata, neutral domain markers |
| Action & Accent | `--color-primary` | `#182230` | `#F3F4F6` | Primary button and brand mark |
| | `--color-on-primary` | `#FFFFFF` | `#0B0D12` | Text on primary surface |
| | `--color-accent` | `#1D4ED8` | `#60A5FA` | Links, active tab indicator, focus ring |
| | `--color-accent-subtle` | `#EFF4FF` | `#16243E` | Selected row tint, active tab count |
| Status: Us | `--color-status-us-bg` | `#FEF3C7` | `#2E210A` | `waiting on us` pill fill |
| | `--color-status-us-text` | `#92400E` | `#FCD34D` | `waiting on us` text |
| | `--color-status-us-border` | `#F5C96B` | `#6B4A12` | `waiting on us` border |
| | `--color-status-us-dot` | `#D97706` | `#F59E0B` | Dot + row left-edge scan cue |
| Status: Client | `--color-status-client-bg` | `#EFF6FF` | `#10203B` | `waiting on client` pill fill |
| | `--color-status-client-text` | `#1E40AF` | `#93C5FD` | `waiting on client` text |
| | `--color-status-client-border` | `#BFDBFE` | `#1F3F73` | `waiting on client` border |
| | `--color-status-client-dot` | `#2563EB` | `#60A5FA` | Dot + row left-edge scan cue |
| Semantic Alerts | `--color-info-{bg,text,border}` | `#F0F5FF` / `#1E40AF` / `#C7D7FE` | `#11203B` / `#93C5FD` / `#1E3A6E` | Info banners only |
| | `--color-warning-{bg,text,border}` | `#FFFBEB` / `#92400E` / `#FDE68A` | `#2B1E08` / `#FCD34D` / `#61430F` | Warning banners only |
| | `--color-danger-{bg,text,border}` | `#FEF2F2` / `#991B1B` / `#FECACA` | `#2A1215` / `#FCA5A5` / `#632229` | Errors & destructive actions only |
| | `--color-success-{bg,text,border}` | `#ECFDF5` / `#065F46` / `#A7F3D0` | `#0C251C` / `#6EE7B7` / `#184E3B` | Success banners only |

> **Why `#5C6577` for light muted ink?** The initial `#667085` measured `4.48:1` on `--color-surface-subtle` (`#F1F3F6`), just shy of WCAG AA. Darkening to `#5C6577` lifts it to `5.27:1` on subtle surfaces and `5.86:1` on white.

### Typography
- `--font-sans`: **Plus Jakarta Sans** (system fallback) — all headings, labels, body copy, controls.
- `--font-mono`: **JetBrains Mono** (system fallback) — token names, record IDs, dates, currency references.
- Numeric alignment uses `.tabular` (`font-variant-numeric: tabular-nums`).

| Token | Size | Line Height | Typical Use |
| --- | --- | --- | --- |
| `--text-2xl` | `32px` (`2rem`) | `1.15` | Display heading / summary counters |
| `--text-xl` | `24px` (`1.5rem`) | `1.25` | Page titles |
| `--text-lg` | `20px` (`1.25rem`) | `1.25` | Section headings |
| `--text-md` | `16px` (`1rem`) | `1.45` | Card titles, intro copy |
| `--text-base` | `14px` (`0.875rem`) | `1.45` | Body copy, inputs, buttons, table rows |
| `--text-sm` | `13px` (`0.8125rem`) | `1.45` | Compact rows, hints, tabs |
| `--text-xs` | `12px` (`0.75rem`) | `1.45` | Status tags, domain labels, table headers |

### Spacing, Radii & Motion
- **4px base rhythm:** `--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-5` (`20px`), `--space-6` (`24px`), `--space-8` (`32px`), `--space-10` (`40px`), `--space-12` (`48px`), `--space-16` (`64px`).
- **Radii:** `--radius-xs` (`4px`), `--radius-sm` (`6px`), `--radius-md` (`8px`), `--radius-lg` (`12px`), `--radius-full` (`9999px`).
- **Motion:** `--transition-fast` (`140ms ease`), `--transition-base` (`200ms ease`), disabled automatically under `prefers-reduced-motion: reduce`.
- **Layout:** `--layout-max-width: 1120px`, `--topbar-height: 56px`.

---

## 2. The 8 Core Components

All components live in `src/components/` and are styled exclusively in [`src/styles/components.css`](src/styles/components.css).

| # | Component | File | Variants & Key Details |
| --- | --- | --- | --- |
| 1 | **Button** | `Button.jsx` | `primary`, `secondary`, `ghost`, `danger`; sizes `sm`, `md`, `lg`; `leadingIcon`, `trailingIcon`, `iconOnly`, `disabled`, `loading` (`aria-busy` spinner). |
| 2 | **Input** | `Input.jsx` | Auto-linked `<label>` via `useId()`, optional `hint`, `leadingIcon`, `error` (`aria-invalid`, `aria-describedby`, `role="alert"`), `disabled`, `readOnly`. |
| 3 | **Table & TableRow** | `TableRow.jsx` | Semantic scrollable wrapper (`overflow-x: auto`); `compact` density, `selected` tint, keyboard activation (`Enter`/`Space`), identical neutral chrome across domains. |
| 4 | **StatusTag** | `StatusTag.jsx` | Strictly two states: `waitingOn="us"` and `waitingOn="client"`. Indicator dot + exact label. Zero domain-flavored variants. |
| 5 | **Card** | `Card.jsx` | Optional `title`, `subtitle`, `action`, `footer`; `padding` (`sm`, `md`, `lg`), `subtle`, `interactive`. |
| 6 | **Tabs** | `Tabs.jsx` | `underline` and `segmented` variants; optional tabular `count` badge; roving `tabIndex` with `ArrowLeft`, `ArrowRight`, `Home`, and `End` keyboard navigation. |
| 7 | **EmptyState** | `EmptyState.jsx` | Monochrome icon, `title`, `description`, optional `action`, `default` and `compact` padding. |
| 8 | **Alert** | `Alert.jsx` | `info`, `warning`, `danger`, `success`; semantic `role="status"` / `role="alert"`; optional `action` and `onDismiss` button. |

Supporting primitives:
- `Icons.jsx` — monochrome SVG icon set (`1.75` stroke width, `currentColor`, `aria-hidden="true"` on decorative icons) plus `DomainLabel` for neutral domain identification.
- `ThemeContext.jsx` — persists `data-theme="light" | "dark"` on `<html>`.
- `DataStateContext.jsx` — manages `?state=normal|empty|overloaded` across routes.

---

## 3. The `"waiting on us"` / `"waiting on client"` Convention

### Hard Rules
1. **Exactly two status tag styles exist** across the entire application:
   - `waiting on us` — warm amber/ochre pill + dot (internal team owes the next action).
   - `waiting on client` — cool slate-blue pill + dot (external party owes reply, payment, or sign-off).
2. **No domain-flavored variants.** Overdue invoices, blocked projects, stalled deals, and pending offers all map into these exact two tags. Non-attention records (`done`, `paid`, `won`, `lost`, `closed`, healthy `on-track`) render as plain muted text — never a third colored badge.
3. **Color is never the sole indicator.** Every `StatusTag` renders explicit text (`waiting on us` / `waiting on client`) plus a dot.
4. **At-a-glance scanning on Home.** Each row in the Home feed places `StatusTag` in the **first column** and mirrors it with a subtle `3px` inset left border using the exact same status token (`--color-status-us-dot` or `--color-status-client-dot`).

### Per-Domain Classification Summary

| Domain | `waiting on us` | `waiting on client` | Excluded (Non-attention) |
| --- | --- | --- | --- |
| **Clients** | Any `at-risk` account (we own recovery), or any account where `lastContact.by === "client"` | `dormant` or stale `active` (≥ 14d) where `lastContact.by === "us"` | Recently contacted `active` accounts (< 14d, we spoke last) |
| **Projects** | Internal `blocked` reasons, all `at-risk`, overdue/due-soon `on-track` | `blocked` whose `blockedReason` names a client dependency (approval, sign-off, assets, access, credentials, feedback, etc.) | `done`, and `on-track` due > 3d out |
| **Finance** | Any `draft` (unsent/unposted), or any `overdue`/`pending` payment entry needing reconciliation | `overdue` invoices, or `pending` invoices due within 5d | `paid`, and `pending` invoices due > 5d out |
| **Hiring** | `sourcing` (urgent or ≥ 10d) and `interviewing` (urgent or ≥ 5d) | `offer` (extended externally, awaiting sign-off) | `closed`, fresh non-urgent `sourcing`/`interviewing` |
| **Sales** | `prospecting` (≥ 10d or closing ≤ 7d) | `proposal` and `negotiation` (≥ 3d, past close date, or closing ≤ 7d) | `won`, `lost`, fresh early `prospecting` |

Full urgency thresholds and age calculations are documented inline above `getAttentionItems()` in each file under `src/data/`.

---

## 4. Screen Layout Constraints

- **Home (`/`):** One flat feed sorted by urgency (`High → Low`) then `ageInDays` descending — never stacked by domain. Filterable via `Tabs` (`waitingOn`, `urgency`) and `Input` search using strictly the 8 shared components.
- **Before the client call (`/client/:id`):** Client header + picker + `lastContact` card fit comfortably inside the top ~230px on desktop and top ~340px on mobile so the latest communication is **always visible without scrolling**. Satellite domains sit below in a uniform 2×2 grid (`1` column on viewports ≤ `900px`).
