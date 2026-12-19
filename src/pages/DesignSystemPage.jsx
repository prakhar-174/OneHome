import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  DomainLabel,
  EmptyState,
  Icon,
  Input,
  StatusTag,
  Table,
  TableRow,
  Tabs,
  useTheme,
} from "../components/index.js";
import { getAllAttentionItems } from "../data/index.js";
import { RouteLink } from "../router.jsx";

const COLOR_GROUPS = [
  {
    title: "Surfaces & Borders",
    tokens: [
      { name: "--color-bg", swatch: "bg", light: "#F7F8FA", dark: "#0B0D12", usage: "Page canvas" },
      { name: "--color-surface", swatch: "surface", light: "#FFFFFF", dark: "#131720", usage: "Cards, tables, inputs, topbar" },
      { name: "--color-surface-subtle", swatch: "surface-subtle", light: "#F1F3F6", dark: "#1A1F2B", usage: "Table headers, footers, segmented track" },
      { name: "--color-surface-hover", swatch: "surface-hover", light: "#E8ECF1", dark: "#232A39", usage: "Pressed / strong hover fill" },
      { name: "--color-border", swatch: "border", light: "#E2E6EC", dark: "#262E3F", usage: "Hairline card and row dividers" },
      { name: "--color-border-strong", swatch: "border-strong", light: "#CBD2DC", dark: "#39445A", usage: "Input borders, interactive outlines" },
    ],
  },
  {
    title: "Ink & Typography",
    tokens: [
      { name: "--color-text", swatch: "text", light: "#111827", dark: "#F3F4F6", usage: "Primary text and headings" },
      { name: "--color-text-secondary", swatch: "text-secondary", light: "#4B5563", dark: "#B8C0CC", usage: "Descriptions and supporting copy" },
      { name: "--color-text-muted", swatch: "text-muted", light: "#5C6577", dark: "#8E97A6", usage: "Labels, metadata, neutral domain icons" },
    ],
  },
  {
    title: "Primary Action & Single Shared Accent",
    tokens: [
      { name: "--color-primary", swatch: "primary", light: "#182230", dark: "#F3F4F6", usage: "Primary button and brand mark" },
      { name: "--color-on-primary", swatch: "on-primary", light: "#FFFFFF", dark: "#0B0D12", usage: "Text on primary surface" },
      { name: "--color-accent", swatch: "accent", light: "#1D4ED8", dark: "#60A5FA", usage: "Links, active tab bar, focus ring" },
      { name: "--color-accent-subtle", swatch: "accent-subtle", light: "#EFF4FF", dark: "#16243E", usage: "Selected row, active tab count" },
    ],
  },
  {
    title: "Status Tags (Strictly Two Shared States)",
    tokens: [
      { name: "--color-status-us-bg", swatch: "status-us-bg", light: "#FEF3C7", dark: "#2E210A", usage: "Waiting on us pill fill" },
      { name: "--color-status-us-text", swatch: "status-us-text", light: "#92400E", dark: "#FCD34D", usage: "Waiting on us label" },
      { name: "--color-status-us-dot", swatch: "status-us-dot", light: "#D97706", dark: "#F59E0B", usage: "Waiting on us indicator dot" },
      { name: "--color-status-client-bg", swatch: "status-client-bg", light: "#EFF6FF", dark: "#10203B", usage: "Waiting on client pill fill" },
      { name: "--color-status-client-text", swatch: "status-client-text", light: "#1E40AF", dark: "#93C5FD", usage: "Waiting on client label" },
      { name: "--color-status-client-dot", swatch: "status-client-dot", light: "#2563EB", dark: "#60A5FA", usage: "Waiting on client indicator dot" },
    ],
  },
  {
    title: "Semantic Feedback (Alerts & Destructive Actions Only)",
    tokens: [
      { name: "--color-info-bg", swatch: "info-bg", light: "#F0F5FF", dark: "#11203B", usage: "Info alert fill" },
      { name: "--color-info-text", swatch: "info-text", light: "#1E40AF", dark: "#93C5FD", usage: "Info alert ink" },
      { name: "--color-warning-bg", swatch: "warning-bg", light: "#FFFBEB", dark: "#2B1E08", usage: "Warning alert fill" },
      { name: "--color-warning-text", swatch: "warning-text", light: "#92400E", dark: "#FCD34D", usage: "Warning alert ink" },
      { name: "--color-danger-bg", swatch: "danger-bg", light: "#FEF2F2", dark: "#2A1215", usage: "Danger alert fill" },
      { name: "--color-danger-text", swatch: "danger-text", light: "#991B1B", dark: "#FCA5A5", usage: "Danger alert ink & input error" },
      { name: "--color-success-bg", swatch: "success-bg", light: "#ECFDF5", dark: "#0C251C", usage: "Success alert fill" },
      { name: "--color-success-text", swatch: "success-text", light: "#065F46", dark: "#6EE7B7", usage: "Success alert ink" },
    ],
  },
];

const TYPE_SCALE = [
  { token: "--text-2xl", spec: "32px / 2rem · lh 1.15 · 700", className: "ds-type-2xl", sample: "One home across five domains" },
  { token: "--text-xl", spec: "24px / 1.5rem · lh 1.25 · 600", className: "ds-type-xl", sample: "What needs attention today" },
  { token: "--text-lg", spec: "20px / 1.25rem · lh 1.25 · 600", className: "ds-type-lg", sample: "Before the client call" },
  { token: "--text-md", spec: "16px / 1rem · lh 1.45 · 600", className: "ds-type-md", sample: "Northstar Freight — account overview" },
  { token: "--text-base", spec: "14px / 0.875rem · lh 1.45 · 400", className: "ds-type-base", sample: "Primary body copy, inputs, buttons, and table rows." },
  { token: "--text-sm", spec: "13px / 0.8125rem · lh 1.45 · 500", className: "ds-type-sm", sample: "Compact table cells, helper notes, and tab labels." },
  { token: "--text-xs", spec: "12px / 0.75rem · lh 1.45 · 500", className: "ds-type-xs", sample: "Status tags, domain labels, and table headers." },
];

const SPACING_SCALE = [
  { step: "1", token: "--space-1", px: "4px", rem: "0.25rem", usage: "Tight icon gaps, inline pill padding" },
  { step: "2", token: "--space-2", px: "8px", rem: "0.5rem", usage: "Control gaps, compact row padding" },
  { step: "3", token: "--space-3", px: "12px", rem: "0.75rem", usage: "Input padding, row vertical rhythm" },
  { step: "4", token: "--space-4", px: "16px", rem: "1rem", usage: "Card body padding, grid gutters" },
  { step: "5", token: "--space-5", px: "20px", rem: "1.25rem", usage: "Theme preview panel padding" },
  { step: "6", token: "--space-6", px: "24px", rem: "1.5rem", usage: "Section gaps, large card padding" },
  { step: "8", token: "--space-8", px: "32px", rem: "2rem", usage: "Icon-input offset, major splits" },
  { step: "10", token: "--space-10", px: "40px", rem: "2.5rem", usage: "Empty state vertical padding" },
  { step: "12", token: "--space-12", px: "48px", rem: "3rem", usage: "Top-level page section cadence" },
  { step: "16", token: "--space-16", px: "64px", rem: "4rem", usage: "Bottom page breathing room" },
];

const RADIUS_SCALE = [
  { key: "xs", token: "--radius-xs", px: "4px" },
  { key: "sm", token: "--radius-sm", px: "6px" },
  { key: "md", token: "--radius-md", px: "8px" },
  { key: "lg", token: "--radius-lg", px: "12px" },
  { key: "full", token: "--radius-full", px: "9999px" },
];

const SAMPLE_FEED = getAllAttentionItems().slice(0, 5);

const SAMPLE_TABS = [
  { id: "all", label: "All attention", count: 42 },
  { id: "us", label: "Waiting on us", count: 24 },
  { id: "client", label: "Waiting on client", count: 18 },
];

const TAB_COPY = {
  all: "Showing all 42 attention items across Clients, Projects, Finance, Hiring, and Sales sorted strictly by urgency and age.",
  us: "Showing 24 items where our team owes the next step (internal blockers, drafts, sourcing, unanswered client messages).",
  client: "Showing 18 items awaiting a client reply or sign-off (overdue invoices, proposals, client-blocked work, extended offers).",
};

function ThemePreviewPanel({ mode }) {
  return (
    <div className="ds-theme-panel" data-theme={mode}>
      <div className="ds-theme-panel__label">
        <Icon name={mode === "dark" ? "moon" : "sun"} size="sm" />
        <span>data-theme=&quot;{mode}&quot;</span>
      </div>
      <Card
        title="Unified Feed Preview"
        subtitle="Zero inline overrides — identical markup"
        action={<Button variant="primary" size="sm">New</Button>}
        footer={
          <>
            <DomainLabel domain="finance" />
            <StatusTag waitingOn="client" />
          </>
        }
      >
        <div className="ds-stack-sm">
          <Input
            label="Quick filter"
            placeholder="Filter by client or owner..."
            leadingIcon="search"
            size="sm"
          />
          <div className="ds-row-wrap">
            <StatusTag waitingOn="us" />
            <StatusTag waitingOn="client" />
          </div>
          <Alert variant="info" title="Theme parity verified">
            Every surface, ink, border, and focus ring resolves from CSS variables.
          </Alert>
        </div>
      </Card>
    </div>
  );
}

export function DesignSystemPage() {
  const { theme, toggleTheme } = useTheme();
  const [copiedToken, setCopiedToken] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [selectedRowId, setSelectedRowId] = useState(SAMPLE_FEED[0]?.id ?? null);
  const [compactRows, setCompactRows] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [segmentTab, setSegmentTab] = useState("us");
  const [dismissedAlerts, setDismissedAlerts] = useState({});

  const copyToken = (tokenName) => {
    navigator.clipboard?.writeText(`var(${tokenName})`).catch(() => {});
    setCopiedToken(tokenName);
    window.setTimeout(() => {
      setCopiedToken((prev) => (prev === tokenName ? null : prev));
    }, 1200);
  };

  const triggerLoading = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 1200);
  };

  const dismissAlert = (key) =>
    setDismissedAlerts((prev) => ({ ...prev, [key]: true }));

  const restoreAlerts = () => setDismissedAlerts({});

  return (
    <div className="ds-shell">
      <a href="#ds-main" className="skip-link">
        Skip to content
      </a>

      <header className="ds-topbar">
        <div className="ds-topbar__inner">
          <RouteLink to="/" className="ds-brand">
            <span className="ds-brand__mark" aria-hidden="true">OH</span>
            <span>OneHome</span>
            <span className="ds-brand__sep" aria-hidden="true">/</span>
            <span className="ds-brand__sub">Design System</span>
          </RouteLink>

          <nav className="ds-nav" aria-label="Design system sections">
            <a href="#colors" className="ds-nav__link">Colors</a>
            <a href="#typography" className="ds-nav__link">Typography</a>
            <a href="#spacing" className="ds-nav__link">Spacing</a>
            <a href="#components" className="ds-nav__link">Components</a>
            <a href="#parity" className="ds-nav__link">Theme Parity</a>
          </nav>

          <div className="ds-topbar__actions">
            <Button
              variant="secondary"
              size="sm"
              leadingIcon={theme === "dark" ? "sun" : "moon"}
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              {theme === "dark" ? "Light" : "Dark"}
            </Button>
            <RouteLink to="/client/cli-001" className="oh-btn oh-btn--ghost oh-btn--sm">
              <span>Client Call</span>
            </RouteLink>
            <RouteLink to="/" className="oh-btn oh-btn--ghost oh-btn--sm">
              <Icon name="arrowLeft" size="sm" />
              <span>Home</span>
            </RouteLink>
          </div>
        </div>
      </header>

      <main id="ds-main" className="ds-main">
        {/* Hero */}
        <section className="ds-hero">
          <span className="ds-eyebrow">OneHome · Foundation &amp; Living Spec</span>
          <h1 className="ds-hero__title">Design System</h1>
          <p className="ds-hero__subtitle">
            One calm, neutral Swiss token set shared across Clients, Projects,
            Finance, Hiring, and Sales. Defined once in{" "}
            <code>src/styles/tokens.css</code>, consumed everywhere via plain
            CSS variables with full light and dark theme parity.
          </p>
          <Alert variant="info" title="Core design directive">
            Domains never receive separate accent colors or card chrome.
            Status tags use strictly two shared states across the entire app:{" "}
            <strong>waiting on us</strong> and{" "}
            <strong>waiting on client</strong>.
          </Alert>
        </section>

        {/* 1. Colors */}
        <section id="colors" className="ds-section">
          <div className="ds-section__head">
            <h2 className="ds-section__title">Color Tokens</h2>
            <p className="ds-section__desc">
              Side-by-side light and dark pairs rendered live from CSS
              variables. Click any token name to copy <code>var(--token)</code>.
            </p>
          </div>

          {COLOR_GROUPS.map((group) => (
            <div key={group.title} className="ds-group">
              <h3 className="ds-group__title">{group.title}</h3>
              <Table
                caption={`${group.title} color tokens`}
                columns={[
                  { key: "token", label: "Token" },
                  { key: "light", label: "Light" },
                  { key: "dark", label: "Dark" },
                  { key: "usage", label: "Usage" },
                ]}
              >
                {group.tokens.map((t) => (
                  <TableRow key={t.name} compact>
                    <td>
                      <button
                        type="button"
                        className="ds-token-name"
                        onClick={() => copyToken(t.name)}
                        aria-label={`Copy var(${t.name})`}
                      >
                        <span>{t.name}</span>
                        <Icon
                          name={copiedToken === t.name ? "check" : "copy"}
                          size="sm"
                        />
                      </button>
                    </td>
                    <td>
                      <div className="ds-pair" data-theme="light">
                        <span className="ds-swatch-frame">
                          <span className={`ds-swatch ds-swatch--${t.swatch}`} />
                        </span>
                        <span>{t.light}</span>
                      </div>
                    </td>
                    <td>
                      <div className="ds-pair" data-theme="dark">
                        <span className="ds-swatch-frame">
                          <span className={`ds-swatch ds-swatch--${t.swatch}`} />
                        </span>
                        <span>{t.dark}</span>
                      </div>
                    </td>
                    <td className="oh-table__cell--muted">{t.usage}</td>
                  </TableRow>
                ))}
              </Table>
            </div>
          ))}
        </section>

        {/* 2. Typography */}
        <section id="typography" className="ds-section">
          <div className="ds-section__head">
            <h2 className="ds-section__title">Typography Scale</h2>
            <p className="ds-section__desc">
              <code>Plus Jakarta Sans</code> handles all UI copy and hierarchy;{" "}
              <code>JetBrains Mono</code> handles token names, IDs, and tabular
              metadata.
            </p>
          </div>

          <div className="ds-type-grid">
            <Card title="Primary Sans" subtitle="--font-sans">
              <div className="ds-stack-sm">
                <p className="ds-font-sample-sans">
                  Plus Jakarta Sans — Aa Bb Cc 0123456789
                </p>
                <p className="ds-meta">Weights: 400 · 500 · 600 · 700</p>
              </div>
            </Card>
            <Card title="Monospace" subtitle="--font-mono · tabular-nums">
              <div className="ds-stack-sm">
                <p className="ds-font-sample-mono tabular">
                  INV-2041 · $42,000 · 21d overdue
                </p>
                <p className="ds-meta">Weights: 400 · 500</p>
              </div>
            </Card>
          </div>

          <Table
            caption="Type scale tokens"
            columns={[
              { key: "token", label: "Token" },
              { key: "spec", label: "Spec" },
              { key: "sample", label: "Preview" },
            ]}
          >
            {TYPE_SCALE.map((row) => (
              <TableRow key={row.token}>
                <td className="oh-table__cell--nowrap">
                  <code className="ds-meta">{row.token}</code>
                </td>
                <td className="oh-table__cell--muted oh-table__cell--nowrap">
                  {row.spec}
                </td>
                <td>
                  <span className={row.className}>{row.sample}</span>
                </td>
              </TableRow>
            ))}
          </Table>
        </section>

        {/* 3. Spacing & Radius */}
        <section id="spacing" className="ds-section">
          <div className="ds-section__head">
            <h2 className="ds-section__title">Spacing &amp; Radius Scale</h2>
            <p className="ds-section__desc">
              Strict 4px base rhythm paired with restrained border radii for a
              calm, high-density internal workspace.
            </p>
          </div>

          <Table
            caption="Spacing tokens"
            columns={[
              { key: "token", label: "Token" },
              { key: "size", label: "Value" },
              { key: "bar", label: "Scale" },
              { key: "usage", label: "Usage" },
            ]}
          >
            {SPACING_SCALE.map((s) => (
              <TableRow key={s.token} compact>
                <td>
                  <code className="ds-meta">{s.token}</code>
                </td>
                <td className="oh-table__cell--muted oh-table__cell--nowrap tabular">
                  {s.px} ({s.rem})
                </td>
                <td>
                  <div className={`ds-space-bar ds-space-bar--${s.step}`} />
                </td>
                <td className="oh-table__cell--muted">{s.usage}</td>
              </TableRow>
            ))}
          </Table>

          <div className="ds-radius-grid">
            {RADIUS_SCALE.map((r) => (
              <div
                key={r.token}
                className={`ds-radius-box ds-radius-box--${r.key}`}
              >
                <code className="ds-meta">{r.token}</code>
                <span className="oh-table__cell--muted tabular">{r.px}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. The 8 Components */}
        <section id="components" className="ds-section">
          <div className="ds-section__head">
            <h2 className="ds-section__title">Core Components (8)</h2>
            <p className="ds-section__desc">
              Interactive previews built strictly with plain CSS and variables
              from <code>tokens.css</code>. Zero inline theme overrides.
            </p>
          </div>

          <div className="ds-comp-stack">
            {/* 1. Button */}
            <Card
              title="1. Button"
              subtitle="Variants: primary · secondary · ghost · danger · Sizes: sm · md · lg"
            >
              <div className="ds-stack-md">
                <div className="ds-row-wrap">
                  <Button variant="primary" leadingIcon="plus">
                    Primary action
                  </Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                  <Button variant="primary" loading={isLoading} onClick={triggerLoading}>
                    {isLoading ? "Saving..." : "Test loading"}
                  </Button>
                  <Button variant="secondary" disabled>
                    Disabled
                  </Button>
                </div>
                <div className="ds-row-wrap">
                  <Button variant="secondary" size="sm">
                    Small
                  </Button>
                  <Button variant="secondary" size="md">
                    Medium
                  </Button>
                  <Button variant="secondary" size="lg" trailingIcon="arrowRight">
                    Large
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    leadingIcon="search"
                    aria-label="Search"
                  />
                </div>
              </div>
            </Card>

            {/* 2. Input */}
            <Card
              title="2. Input"
              subtitle="Accessible labels, hints, icons, validation errors, disabled and read-only states"
            >
              <div className="ds-grid-2">
                <Input
                  label="Search workspace"
                  placeholder="Search clients, projects, or invoices..."
                  leadingIcon="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  hint="Searches across all five domains simultaneously."
                />
                <Input
                  label="Invoice reference"
                  defaultValue="INV-2041"
                  error="Invoice INV-2041 is 21 days overdue."
                />
                <Input
                  label="Account owner"
                  defaultValue="Maya Lin"
                  readOnly
                  hint="Read-only synced from Clients."
                />
                <Input
                  label="Disabled field"
                  placeholder="Unavailable"
                  disabled
                />
              </div>
            </Card>

            {/* 3. Table Row */}
            <Card
              title="3. Table Row"
              subtitle="Real items from src/data — identical chrome across all five domains"
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setCompactRows((prev) => !prev)}
                >
                  {compactRows ? "Default density" : "Compact density"}
                </Button>
              }
            >
              <Table
                caption="Sample unified attention feed rows"
                columns={[
                  { key: "domain", label: "Domain" },
                  { key: "title", label: "Item" },
                  { key: "status", label: "Status" },
                  { key: "age", label: "Age", align: "right" },
                ]}
              >
                {SAMPLE_FEED.map((item) => (
                  <TableRow
                    key={item.id}
                    compact={compactRows}
                    selected={selectedRowId === item.id}
                    onSelect={() => setSelectedRowId(item.id)}
                  >
                    <td>
                      <DomainLabel domain={item.domain} />
                    </td>
                    <td>{item.title}</td>
                    <td>
                      <StatusTag waitingOn={item.waitingOn} />
                    </td>
                    <td className="oh-table__cell--numeric oh-table__cell--muted">
                      {item.ageInDays}d
                    </td>
                  </TableRow>
                ))}
              </Table>
            </Card>

            {/* 4. Status Tag */}
            <Card
              title="4. Status Tag"
              subtitle="Strictly TWO shared states — never domain-flavored variants"
            >
              <div className="ds-stack-md">
                <div className="ds-row-wrap">
                  <StatusTag waitingOn="us" />
                  <StatusTag waitingOn="client" />
                </div>
                <div className="ds-status-matrix">
                  <div className="ds-status-cell">
                    <DomainLabel domain="projects" />
                    <StatusTag waitingOn="us" />
                  </div>
                  <div className="ds-status-cell">
                    <DomainLabel domain="finance" />
                    <StatusTag waitingOn="client" />
                  </div>
                  <div className="ds-status-cell">
                    <DomainLabel domain="hiring" />
                    <StatusTag waitingOn="us" />
                  </div>
                  <div className="ds-status-cell">
                    <DomainLabel domain="sales" />
                    <StatusTag waitingOn="client" />
                  </div>
                </div>
              </div>
            </Card>

            {/* 5. Card */}
            <Card
              title="5. Card"
              subtitle="Standard, subtle, and interactive containers with optional header and footer"
            >
              <div className="ds-grid-3">
                <Card
                  title="Standard Card"
                  subtitle="Header + body + footer"
                  action={<Button variant="ghost" size="sm">Edit</Button>}
                  footer={
                    <>
                      <span className="oh-table__cell--muted">Updated 2h ago</span>
                      <StatusTag waitingOn="us" />
                    </>
                  }
                >
                  Identical border, radius, and surface elevation regardless of
                  which domain owns the record.
                </Card>

                <Card title="Subtle Surface" subtitle="Secondary grouping" subtle>
                  Uses <code>--color-surface-subtle</code> without elevation for
                  nested metadata blocks.
                </Card>

                <Card
                  title="Interactive Card"
                  subtitle="Hover to inspect elevation"
                  interactive
                  footer={<DomainLabel domain="clients" />}
                >
                  Use for clickable summary panels that navigate into a client
                  call snapshot.
                </Card>
              </div>
            </Card>

            {/* 6. Tabs */}
            <Card
              title="6. Tabs"
              subtitle="Underline and segmented variants with keyboard navigation (ArrowLeft / ArrowRight / Home / End)"
            >
              <div className="ds-stack-md">
                <div className="ds-toolbar">
                  <Tabs
                    items={SAMPLE_TABS}
                    activeId={activeTab}
                    onChange={setActiveTab}
                    ariaLabel="Attention status filter"
                  />
                  <Tabs
                    variant="segmented"
                    items={[
                      { id: "us", label: "Us" },
                      { id: "client", label: "Client" },
                    ]}
                    activeId={segmentTab}
                    onChange={setSegmentTab}
                    ariaLabel="Quick side toggle"
                  />
                </div>
                <Card subtle padding="sm">
                  <p className="oh-table__cell--muted">{TAB_COPY[activeTab]}</p>
                </Card>
              </div>
            </Card>

            {/* 7. Empty State */}
            <Card
              title="7. Empty State"
              subtitle="Default and compact variants for clean queues or zero-match filters"
            >
              <div className="ds-grid-2">
                <EmptyState
                  title="All caught up"
                  description="Meridian Bio has zero items requiring attention across all five domains today."
                  action={
                    <Button variant="secondary" size="sm">
                      View client snapshot
                    </Button>
                  }
                />
                <EmptyState
                  compact
                  icon="search"
                  title="No matching records"
                  description="Try clearing your search term or switching back to all statuses."
                  action={
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearchValue("")}
                    >
                      Reset filters
                    </Button>
                  }
                />
              </div>
            </Card>

            {/* 8. Alert */}
            <Card
              title="8. Alert"
              subtitle="Semantic banners for system feedback (info · warning · danger · success)"
              action={
                Object.keys(dismissedAlerts).length > 0 ? (
                  <Button variant="ghost" size="sm" onClick={restoreAlerts}>
                    Restore alerts
                  </Button>
                ) : null
              }
            >
              <div className="ds-stack-sm">
                {!dismissedAlerts.info && (
                  <Alert
                    variant="info"
                    title="Snapshot date locked"
                    onDismiss={() => dismissAlert("info")}
                  >
                    Feed ages are computed deterministically against 2026-12-19.
                  </Alert>
                )}
                {!dismissedAlerts.warning && (
                  <Alert
                    variant="warning"
                    title="High volume on Northstar Freight"
                    onDismiss={() => dismissAlert("warning")}
                  >
                    11 active attention items span all five domains ahead of
                    your next call.
                  </Alert>
                )}
                {!dismissedAlerts.danger && (
                  <Alert
                    variant="danger"
                    title="Unable to sync invoice status"
                    onDismiss={() => dismissAlert("danger")}
                  >
                    Retry the ledger refresh before sending renewal terms.
                  </Alert>
                )}
                {!dismissedAlerts.success && (
                  <Alert
                    variant="success"
                    title="Client call brief ready"
                    onDismiss={() => dismissAlert("success")}
                  >
                    All five domain summaries loaded with zero missing links.
                  </Alert>
                )}
              </div>
            </Card>
          </div>
        </section>

        {/* 5. Side-by-side Theme Parity */}
        <section id="parity" className="ds-section">
          <div className="ds-section__head">
            <h2 className="ds-section__title">Theme Parity Check</h2>
            <p className="ds-section__desc">
              Identical component tree rendered under both{" "}
              <code>data-theme=&quot;light&quot;</code> and{" "}
              <code>data-theme=&quot;dark&quot;</code> simultaneously.
            </p>
          </div>
          <div className="ds-grid-2">
            <ThemePreviewPanel mode="light" />
            <ThemePreviewPanel mode="dark" />
          </div>
        </section>
      </main>
    </div>
  );
}
