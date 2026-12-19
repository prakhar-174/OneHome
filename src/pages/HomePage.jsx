import { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  DomainLabel,
  EmptyState,
  Input,
  StatusTag,
  Table,
  TableRow,
  Tabs,
  useDataState,
  useTheme,
} from "../components/index.js";
import {
  DEFAULT_AS_OF_DATE,
  clients,
  finance,
  hiring,
  projects,
  sales,
} from "../data/index.js";
import { DATA_STATES, getDatasetForMode } from "../data/stateModes.js";
import { RouteLink } from "../router.jsx";

const URGENCY_RANK = {
  high: 0,
  medium: 1,
  low: 2,
};

const URGENCY_LABELS = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

const DOMAIN_LABELS = {
  clients: "Clients",
  projects: "Projects",
  finance: "Finance",
  hiring: "Hiring",
  sales: "Sales",
};

const URGENCY_TABS = [
  { id: "all", label: "All urgency" },
  { id: "high", label: "High" },
  { id: "medium", label: "Medium" },
  { id: "low", label: "Low" },
];

const FEED_COLUMNS = [
  { key: "waitingOn", label: "Waiting on" },
  { key: "item", label: "Item" },
  { key: "domain", label: "Domain" },
  { key: "urgency", label: "Urgency" },
  { key: "age", label: "Age", align: "right" },
];

/**
 * Calls getAttentionItems() from all 5 domains, merges into one flat list,
 * and sorts strictly by urgency (high -> medium -> low) then ageInDays desc.
 * Never grouped into domain sections.
 */
function buildUnifiedFeed(dataset) {
  return [
    ...clients.getAttentionItems({ records: dataset.clients }),
    ...projects.getAttentionItems({ records: dataset.projects }),
    ...finance.getAttentionItems({ records: dataset.finance }),
    ...hiring.getAttentionItems({ records: dataset.hiring }),
    ...sales.getAttentionItems({ records: dataset.sales }),
  ].sort((a, b) => {
    const urgencyDiff = URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency];
    if (urgencyDiff !== 0) {
      return urgencyDiff;
    }
    return b.ageInDays - a.ageInDays;
  });
}

export function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const { dataState, setDataState } = useDataState();
  const [waitingFilter, setWaitingFilter] = useState("all");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const dataset = useMemo(() => getDatasetForMode(dataState), [dataState]);
  const clientMap = dataset.clientNameMap;
  const allItems = useMemo(() => buildUnifiedFeed(dataset), [dataset]);

  const counts = useMemo(() => {
    let us = 0;
    let client = 0;
    let high = 0;
    for (const item of allItems) {
      if (item.waitingOn === "us") {
        us += 1;
      } else {
        client += 1;
      }
      if (item.urgency === "high") {
        high += 1;
      }
    }
    return { total: allItems.length, us, client, high };
  }, [allItems]);

  const waitingTabs = useMemo(
    () => [
      { id: "all", label: "All", count: counts.total },
      { id: "us", label: "Waiting on us", count: counts.us },
      { id: "client", label: "Waiting on client", count: counts.client },
    ],
    [counts]
  );

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (waitingFilter !== "all" && item.waitingOn !== waitingFilter) {
        return false;
      }
      if (urgencyFilter !== "all" && item.urgency !== urgencyFilter) {
        return false;
      }
      if (needle) {
        const clientName = clientMap.get(item.clientId)?.name ?? "";
        const domainName = DOMAIN_LABELS[item.domain] ?? item.domain;
        const haystack =
          `${item.title} ${clientName} ${domainName} waiting on ${item.waitingOn}`.toLowerCase();
        if (!haystack.includes(needle)) {
          return false;
        }
      }
      return true;
    });
  }, [allItems, clientMap, query, urgencyFilter, waitingFilter]);

  const selectedItem = useMemo(
    () => filteredItems.find((item) => item.id === selectedId) ?? null,
    [filteredItems, selectedId]
  );

  const hasActiveFilters =
    waitingFilter !== "all" || urgencyFilter !== "all" || query.trim() !== "";

  const resetFilters = () => {
    setWaitingFilter("all");
    setUrgencyFilter("all");
    setQuery("");
  };

  return (
    <div className="home-shell">
      <a href="#home-main" className="skip-link">
        Skip to feed
      </a>

      <header className="ds-topbar">
        <div className="ds-topbar__inner">
          <RouteLink to="/" className="ds-brand">
            <span className="ds-brand__mark" aria-hidden="true">OH</span>
            <span>OneHome</span>
          </RouteLink>

          <nav className="home-nav" aria-label="Primary navigation">
            <RouteLink
              to="/"
              className="home-nav__link home-nav__link--active"
              aria-current="page"
            >
              Home
            </RouteLink>
            <RouteLink to="/client/cli-001" className="home-nav__link">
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

      <main id="home-main" className="home-main">
        <div className="home-header">
          <div className="home-header__copy">
            <h1 className="home-title">What needs attention today</h1>
            <p className="home-subtitle">
              One prioritized feed across all five domains, sorted by urgency
              then age.
            </p>
          </div>
          <div className="home-header__actions">
            <Tabs
              variant="segmented"
              items={DATA_STATES}
              activeId={dataState}
              onChange={(next) => {
                setSelectedId(null);
                setDataState(next);
              }}
              ariaLabel="Data volume state"
            />
            <span className="oh-table__cell--muted tabular">
              As of {DEFAULT_AS_OF_DATE}
            </span>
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
            Showing all <strong className="tabular">{counts.total}</strong>{" "}
            attention items across all five domains with zero truncation.
          </Alert>
        ) : null}

        {/* At-a-glance waitingOn split using Phase 1 Card + StatusTag */}
        <section className="home-summary" aria-label="Attention summary">
          <Card
            interactive
            padding="md"
            className={waitingFilter === "us" ? "home-summary__card--active" : ""}
            role="button"
            tabIndex={0}
            aria-pressed={waitingFilter === "us"}
            onClick={() =>
              setWaitingFilter((prev) => (prev === "us" ? "all" : "us"))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setWaitingFilter((prev) => (prev === "us" ? "all" : "us"));
              }
            }}
          >
            <div className="home-summary__row">
              <span className="home-summary__count">{counts.us}</span>
              <StatusTag waitingOn="us" />
            </div>
            <p className="home-summary__caption">
              We owe the next action — click to filter
            </p>
          </Card>

          <Card
            interactive
            padding="md"
            className={
              waitingFilter === "client" ? "home-summary__card--active" : ""
            }
            role="button"
            tabIndex={0}
            aria-pressed={waitingFilter === "client"}
            onClick={() =>
              setWaitingFilter((prev) => (prev === "client" ? "all" : "client"))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setWaitingFilter((prev) =>
                  prev === "client" ? "all" : "client"
                );
              }
            }}
          >
            <div className="home-summary__row">
              <span className="home-summary__count">{counts.client}</span>
              <StatusTag waitingOn="client" />
            </div>
            <p className="home-summary__caption">
              Awaiting external reply or sign-off
            </p>
          </Card>

          <Card
            interactive
            padding="md"
            className={
              urgencyFilter === "high" ? "home-summary__card--active" : ""
            }
            role="button"
            tabIndex={0}
            aria-pressed={urgencyFilter === "high"}
            onClick={() =>
              setUrgencyFilter((prev) => (prev === "high" ? "all" : "high"))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setUrgencyFilter((prev) => (prev === "high" ? "all" : "high"));
              }
            }}
          >
            <div className="home-summary__row">
              <span className="home-summary__count">{counts.high}</span>
              <span className="home-urgency home-urgency--high">
                High urgency
              </span>
            </div>
            <p className="home-summary__caption">
              Sorted to the top by age across all domains
            </p>
          </Card>
        </section>

        {/* Controls — strictly Phase 1 Tabs, Input, and Button */}
        <section className="home-controls" aria-label="Feed filters">
          <Tabs
            items={waitingTabs}
            activeId={waitingFilter}
            onChange={setWaitingFilter}
            ariaLabel="Filter feed by waiting on"
          />

          <div className="home-toolbar">
            <div className="home-search">
              <Input
                size="sm"
                leadingIcon="search"
                aria-label="Search attention feed"
                placeholder="Search item, client, or domain..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            <div className="home-toolbar__filters">
              <Tabs
                variant="segmented"
                items={URGENCY_TABS}
                activeId={urgencyFilter}
                onChange={setUrgencyFilter}
                ariaLabel="Filter feed by urgency"
              />
              {hasActiveFilters ? (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  Reset
                </Button>
              ) : null}
            </div>
          </div>
        </section>

        {/* Selected row context using Phase 1 Alert */}
        {selectedItem ? (
          <Alert
            variant={selectedItem.urgency === "high" ? "warning" : "info"}
            title={
              clientMap.get(selectedItem.clientId)?.name ??
              selectedItem.clientId
            }
            onDismiss={() => setSelectedId(null)}
          >
            <div className="home-detail">
              <span>{selectedItem.title}</span>
              <div className="home-detail__meta">
                <DomainLabel domain={selectedItem.domain} />
                <StatusTag waitingOn={selectedItem.waitingOn} />
                <span className="tabular">
                  {selectedItem.ageInDays}d old · Owner:{" "}
                  {clientMap.get(selectedItem.clientId)?.accountOwner ?? "—"}
                </span>
                <RouteLink
                  to={`/client/${selectedItem.clientId}`}
                  className="oh-btn oh-btn--secondary oh-btn--sm"
                >
                  Open client brief
                </RouteLink>
              </div>
            </div>
          </Alert>
        ) : null}

        {/* Unified feed table (Phase 1 Table + TableRow + StatusTag + EmptyState) */}
        {counts.total === 0 ? (
          <EmptyState
            icon="inbox"
            title="All caught up"
            description="No clients, projects, invoices, hiring requisitions, or deals require attention right now."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setDataState("normal")}
              >
                Return to normal data
              </Button>
            }
          />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon="search"
            title="No items match these filters"
            description="Try clearing the search query or switching back to all attention items."
            action={
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                Reset filters
              </Button>
            }
          />
        ) : (
          <Table
            caption="Unified attention feed sorted by urgency then age"
            columns={FEED_COLUMNS}
          >
            {filteredItems.map((item) => {
              const client = clientMap.get(item.clientId);
              return (
                <TableRow
                  key={item.id}
                  className={
                    item.waitingOn === "us"
                      ? "home-row--us"
                      : "home-row--client"
                  }
                  selected={selectedId === item.id}
                  onSelect={() =>
                    setSelectedId((prev) => (prev === item.id ? null : item.id))
                  }
                >
                  <td className="oh-table__cell--nowrap">
                    <StatusTag waitingOn={item.waitingOn} />
                  </td>
                  <td>
                    <div className="home-item__title">{item.title}</div>
                    <div className="home-item__client">
                      <RouteLink
                        to={`/client/${item.clientId}`}
                        onClick={(event) => event.stopPropagation()}
                      >
                        {client?.name ?? item.clientId}
                      </RouteLink>
                    </div>
                  </td>
                  <td className="oh-table__cell--nowrap">
                    <DomainLabel domain={item.domain} />
                  </td>
                  <td className="oh-table__cell--nowrap">
                    <span
                      className={`home-urgency home-urgency--${item.urgency}`}
                    >
                      {URGENCY_LABELS[item.urgency]}
                    </span>
                  </td>
                  <td className="oh-table__cell--numeric oh-table__cell--muted">
                    {item.ageInDays}d
                  </td>
                </TableRow>
              );
            })}
          </Table>
        )}

        <div className="home-feed-footer">
          <span className="tabular">
            Showing {filteredItems.length} of {counts.total} attention items
          </span>
          <span>Sorted by urgency (High → Low), then age (oldest first)</span>
        </div>
      </main>
    </div>
  );
}
