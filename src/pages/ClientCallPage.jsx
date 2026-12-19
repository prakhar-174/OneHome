import { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  DomainLabel,
  EmptyState,
  StatusTag,
  Table,
  TableRow,
  Tabs,
  useDataState,
  useTheme,
} from "../components/index.js";
import { DEFAULT_AS_OF_DATE, daysBetween, formatCurrency } from "../data/dateUtils.js";
import { clients, finance, hiring, projects, sales } from "../data/index.js";
import { DATA_STATES, getClientDataForMode } from "../data/stateModes.js";
import { RouteLink, navigate } from "../router.jsx";

const SCOPE_TABS = [
  { id: "open", label: "Open & active" },
  { id: "all", label: "All records" },
];

const CHANNEL_LABELS = {
  call: "Call",
  email: "Email",
  slack: "Slack",
  "in-person": "In-person",
};

const TIER_LABELS = {
  enterprise: "Enterprise",
  growth: "Growth",
  starter: "Starter",
};

const STATUS_LABELS = {
  active: "Active",
  "at-risk": "At risk",
  dormant: "Dormant",
  "on-track": "On track",
  blocked: "Blocked",
  done: "Done",
  paid: "Paid",
  overdue: "Overdue",
  pending: "Pending",
  draft: "Draft",
  sourcing: "Sourcing",
  interviewing: "Interviewing",
  offer: "Offer",
  closed: "Closed",
  prospecting: "Prospecting",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

function indexAttentionById(domainModule, records) {
  const map = new Map();
  for (const item of domainModule.getAttentionItems({ records })) {
    map.set(item.id, item);
  }
  return map;
}

function formatAgeLabel(days) {
  if (days <= 0) {
    return "Today";
  }
  return `${days}d ago`;
}

function renderStatusCell(attentionItem, rawState) {
  if (attentionItem) {
    return <StatusTag waitingOn={attentionItem.waitingOn} />;
  }
  return (
    <span className="cc-state-muted">
      {STATUS_LABELS[rawState] ?? rawState}
    </span>
  );
}

export function ClientCallPage({ clientId }) {
  const { theme, toggleTheme } = useTheme();
  const { dataState, setDataState } = useDataState();
  const [scope, setScope] = useState("open");

  const allClients = useMemo(() => clients.getAll(), []);
  const activeClientId = clientId || allClients[0]?.id || "";

  // Call getByClient(clientId) across all 5 domains, then apply state mode
  const clientData = useMemo(
    () => getClientDataForMode(activeClientId, dataState),
    [activeClientId, dataState]
  );
  const clientRecord = clientData.clientRecord;
  const clientProjects = clientData.projects;
  const clientFinance = clientData.finance;
  const clientSales = clientData.sales;
  const clientHiring = clientData.hiring;

  // Reuse domain attention rules directly so waitingOn matches Home 100%
  const projectAttention = useMemo(
    () => indexAttentionById(projects, clientProjects),
    [clientProjects]
  );
  const financeAttention = useMemo(
    () => indexAttentionById(finance, clientFinance),
    [clientFinance]
  );
  const salesAttention = useMemo(
    () => indexAttentionById(sales, clientSales),
    [clientSales]
  );
  const hiringAttention = useMemo(
    () => indexAttentionById(hiring, clientHiring),
    [clientHiring]
  );
  const clientAttentionItem = useMemo(
    () =>
      clientRecord
        ? clients.getAttentionItems({ records: [clientRecord] })[0] ?? null
        : null,
    [clientRecord]
  );

  const visibleProjects = useMemo(
    () =>
      scope === "open"
        ? clientProjects.filter((p) => p.status !== "done")
        : clientProjects,
    [clientProjects, scope]
  );
  const visibleFinance = useMemo(
    () =>
      scope === "open"
        ? clientFinance.filter((f) => f.status !== "paid")
        : clientFinance,
    [clientFinance, scope]
  );
  const visibleSales = useMemo(
    () =>
      scope === "open"
        ? clientSales.filter((d) => d.stage !== "won" && d.stage !== "lost")
        : clientSales,
    [clientSales, scope]
  );
  const visibleHiring = useMemo(
    () =>
      scope === "open"
        ? clientHiring.filter((r) => r.stage !== "closed")
        : clientHiring,
    [clientHiring, scope]
  );

  const openAttentionTotal =
    (dataState === "empty" ? 0 : clientAttentionItem ? 1 : 0) +
    projectAttention.size +
    financeAttention.size +
    salesAttention.size +
    hiringAttention.size;

  const totalDomainRecords =
    clientProjects.length +
    clientFinance.length +
    clientSales.length +
    clientHiring.length;

  const lastContact = clientRecord?.lastContact ?? null;
  const lastContactAge = lastContact
    ? Math.max(0, daysBetween(lastContact.date, DEFAULT_AS_OF_DATE))
    : 0;
  const lastContactWaitingOn = lastContact
    ? lastContact.by === "client"
      ? "us"
      : "client"
    : null;

  const handleClientChange = (event) => {
    navigate(`/client/${event.target.value}`);
  };

  return (
    <div className="cc-shell">
      <a href="#cc-main" className="skip-link">
        Skip to client snapshot
      </a>

      <header className="ds-topbar">
        <div className="ds-topbar__inner">
          <RouteLink to="/" className="ds-brand">
            <span className="ds-brand__mark" aria-hidden="true">OH</span>
            <span>OneHome</span>
          </RouteLink>

          <nav className="home-nav" aria-label="Primary navigation">
            <RouteLink to="/" className="home-nav__link">
              Home
            </RouteLink>
            <RouteLink
              to={`/client/${activeClientId}`}
              className="home-nav__link home-nav__link--active"
              aria-current="page"
            >
              Client Call
            </RouteLink>
            <RouteLink to="/design-system" className="home-nav__link">
              Design System
            </RouteLink>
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
          </div>
        </div>
      </header>

      <main id="cc-main" className="cc-main">
        {!clientRecord ? (
          <div className="cc-not-found">
            <EmptyState
              icon="clients"
              title="Client not found"
              description={`No account matched "${activeClientId}". Pick an active client or return to the Home feed.`}
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate(`/client/${allClients[0]?.id ?? ""}`)}
                >
                  Open {allClients[0]?.name ?? "first client"}
                </Button>
              }
            />
          </div>
        ) : (
          <>
            {/* Compact header + client picker (keeps lastContact above the fold) */}
            <div className="cc-header">
              <div className="cc-identity">
                <div className="cc-title-row">
                  <h1 className="cc-title">{clientRecord.name}</h1>
                  {clientAttentionItem ? (
                    <StatusTag waitingOn={clientAttentionItem.waitingOn} />
                  ) : null}
                </div>
                <p className="cc-meta">
                  {TIER_LABELS[clientRecord.tier] ?? clientRecord.tier} ·{" "}
                  {STATUS_LABELS[clientRecord.status] ?? clientRecord.status} ·
                  Owner: {clientRecord.accountOwner}
                </p>
              </div>

              <div className="cc-picker">
                <label className="cc-picker__label" htmlFor="cc-client-select">
                  Client
                </label>
                <select
                  id="cc-client-select"
                  className="cc-select"
                  value={clientRecord.id}
                  onChange={handleClientChange}
                >
                  {allClients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* HARD CONSTRAINT: Most recent communication visible without scrolling */}
            <Card
              padding="sm"
              className={`cc-last-contact ${
                lastContactWaitingOn === "us"
                  ? "cc-last-contact--us"
                  : "cc-last-contact--client"
              }`}
              aria-label="Most recent communication"
            >
              <div className="cc-contact-top">
                <div className="cc-contact-eyebrow">
                  <DomainLabel domain="clients" />
                  <span>Last contact</span>
                  <span className="cc-contact-meta tabular">
                    {lastContact.date} ({formatAgeLabel(lastContactAge)}) ·{" "}
                    {CHANNEL_LABELS[lastContact.channel] ?? lastContact.channel}{" "}
                    · Sent by {lastContact.by === "us" ? "us" : "client"}
                  </span>
                </div>
                <StatusTag waitingOn={lastContactWaitingOn} />
              </div>
              <p className="cc-contact-summary">{lastContact.summary}</p>
            </Card>

            {/* Filter toolbar */}
            <div className="cc-toolbar">
              <p className="cc-summary-line tabular">
                {totalDomainRecords === 0
                  ? "No domain records linked to this client in the current state."
                  : openAttentionTotal === 0
                    ? "No items currently need attention across all 5 domains."
                    : `${openAttentionTotal} open attention ${
                        openAttentionTotal === 1 ? "item" : "items"
                      } · ${totalDomainRecords} total records across 4 domains.`}
              </p>
              <div className="cc-toolbar__controls">
                <Tabs
                  variant="segmented"
                  items={DATA_STATES}
                  activeId={dataState}
                  onChange={setDataState}
                  ariaLabel="Client data volume state"
                />
                <Tabs
                  variant="segmented"
                  items={SCOPE_TABS}
                  activeId={scope}
                  onChange={setScope}
                  ariaLabel="Filter client records"
                />
              </div>
            </div>

            {dataState === "overloaded" ? (
              <Alert
                variant="info"
                title="Overloaded state active (5× seed volume)"
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setDataState("normal")}
                  >
                    Back to normal
                  </Button>
                }
              >
                Rendering all{" "}
                <strong className="tabular">{totalDomainRecords}</strong>{" "}
                records for {clientRecord.name} with zero silent truncation.
              </Alert>
            ) : null}

            {/* One screen uniting the remaining 4 domains with identical card chrome */}
            <div className="cc-grid">
              {/* Projects */}
              <Card
                className="cc-section-card"
                title={scope === "open" ? "Open projects" : "Projects"}
                subtitle={`${visibleProjects.length} ${
                  visibleProjects.length === 1 ? "record" : "records"
                }`}
                action={
                  <div className="cc-card-head-meta">
                    <DomainLabel domain="projects" />
                  </div>
                }
              >
                {visibleProjects.length === 0 ? (
                  <EmptyState
                    compact
                    icon="projects"
                    title="No open projects"
                    description="Switch to All records to review completed work."
                  />
                ) : (
                  <Table
                    caption={`${clientRecord.name} projects`}
                    columns={[
                      { key: "project", label: "Project" },
                      { key: "progress", label: "Progress", align: "right" },
                      { key: "status", label: "Status" },
                    ]}
                  >
                    {visibleProjects.map((project) => (
                      <TableRow key={project.id} compact>
                        <td>
                          <div className="cc-item-primary">{project.name}</div>
                          <div className="cc-item-secondary tabular">
                            {project.owner} · Due {project.dueDate}
                            {project.blockedReason
                              ? ` · ${project.blockedReason}`
                              : ""}
                          </div>
                        </td>
                        <td className="oh-table__cell--numeric oh-table__cell--muted">
                          {project.progressPct}%
                        </td>
                        <td className="oh-table__cell--nowrap">
                          {renderStatusCell(
                            projectAttention.get(project.id),
                            project.status
                          )}
                        </td>
                      </TableRow>
                    ))}
                  </Table>
                )}
              </Card>

              {/* Finance */}
              <Card
                className="cc-section-card"
                title={
                  scope === "open" ? "Outstanding finance" : "Finance records"
                }
                subtitle={`${visibleFinance.length} ${
                  visibleFinance.length === 1 ? "record" : "records"
                }`}
                action={<DomainLabel domain="finance" />}
              >
                {visibleFinance.length === 0 ? (
                  <EmptyState
                    compact
                    icon="finance"
                    title="All settled"
                    description="No overdue, pending, or draft finance items."
                  />
                ) : (
                  <Table
                    caption={`${clientRecord.name} finance items`}
                    columns={[
                      { key: "ref", label: "Record" },
                      { key: "amount", label: "Amount", align: "right" },
                      { key: "status", label: "Status" },
                    ]}
                  >
                    {visibleFinance.map((record) => (
                      <TableRow key={record.id} compact>
                        <td>
                          <div className="cc-item-primary tabular">
                            {record.reference ?? record.id.toUpperCase()} ·{" "}
                            {record.type === "invoice" ? "Invoice" : "Payment"}
                          </div>
                          <div className="cc-item-secondary tabular">
                            Due {record.dueDate}
                            {record.daysOverdue
                              ? ` · ${record.daysOverdue}d overdue`
                              : ` · ${STATUS_LABELS[record.status] ?? record.status}`}
                          </div>
                        </td>
                        <td className="oh-table__cell--numeric">
                          {formatCurrency(record.amount, record.currency)}
                        </td>
                        <td className="oh-table__cell--nowrap">
                          {renderStatusCell(
                            financeAttention.get(record.id),
                            record.status
                          )}
                        </td>
                      </TableRow>
                    ))}
                  </Table>
                )}
              </Card>

              {/* Sales */}
              <Card
                className="cc-section-card"
                title={scope === "open" ? "Active sales deals" : "Sales deals"}
                subtitle={`${visibleSales.length} ${
                  visibleSales.length === 1 ? "record" : "records"
                }`}
                action={<DomainLabel domain="sales" />}
              >
                {visibleSales.length === 0 ? (
                  <EmptyState
                    compact
                    icon="sales"
                    title="No active deals"
                    description="Switch to All records to review won or lost deals."
                  />
                ) : (
                  <Table
                    caption={`${clientRecord.name} sales deals`}
                    columns={[
                      { key: "deal", label: "Deal" },
                      { key: "value", label: "Value", align: "right" },
                      { key: "status", label: "Status" },
                    ]}
                  >
                    {visibleSales.map((deal) => (
                      <TableRow key={deal.id} compact>
                        <td>
                          <div className="cc-item-primary">
                            {deal.name ?? deal.id.toUpperCase()}
                          </div>
                          <div className="cc-item-secondary tabular">
                            {STATUS_LABELS[deal.stage] ?? deal.stage} · Close{" "}
                            {deal.closeDate} · {deal.daysInStage}d in stage
                          </div>
                        </td>
                        <td className="oh-table__cell--numeric">
                          {formatCurrency(deal.value, "USD")}
                        </td>
                        <td className="oh-table__cell--nowrap">
                          {renderStatusCell(
                            salesAttention.get(deal.id),
                            deal.stage
                          )}
                        </td>
                      </TableRow>
                    ))}
                  </Table>
                )}
              </Card>

              {/* Hiring */}
              <Card
                className="cc-section-card"
                title={
                  scope === "open" ? "Hiring requisitions" : "All requisitions"
                }
                subtitle={`${visibleHiring.length} ${
                  visibleHiring.length === 1 ? "record" : "records"
                }`}
                action={<DomainLabel domain="hiring" />}
              >
                {visibleHiring.length === 0 ? (
                  <EmptyState
                    compact
                    icon="hiring"
                    title="No open requisitions"
                    description="Switch to All records to review closed roles."
                  />
                ) : (
                  <Table
                    caption={`${clientRecord.name} hiring requisitions`}
                    columns={[
                      { key: "role", label: "Role" },
                      { key: "days", label: "In stage", align: "right" },
                      { key: "status", label: "Status" },
                    ]}
                  >
                    {visibleHiring.map((req) => (
                      <TableRow key={req.id} compact>
                        <td>
                          <div className="cc-item-primary">{req.role}</div>
                          <div className="cc-item-secondary">
                            {STATUS_LABELS[req.stage] ?? req.stage} ·{" "}
                            {req.candidateName ?? "No candidate yet"}
                            {req.urgent ? " · Urgent" : ""}
                          </div>
                        </td>
                        <td className="oh-table__cell--numeric oh-table__cell--muted">
                          {req.daysInStage}d
                        </td>
                        <td className="oh-table__cell--nowrap">
                          {renderStatusCell(
                            hiringAttention.get(req.id),
                            req.stage
                          )}
                        </td>
                      </TableRow>
                    ))}
                  </Table>
                )}
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
