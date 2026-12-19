import {
  DEFAULT_AS_OF_DATE,
  clients,
  finance,
  hiring,
  projects,
  sales,
} from "./index.js";

export const DATA_STATES = [
  { id: "normal", label: "Normal" },
  { id: "empty", label: "Empty" },
  { id: "overloaded", label: "Overloaded (5x)" },
];

export const OVERLOAD_MULTIPLIER = 5;

const COPY_SUFFIXES = ["", "Phase 2", "Wave 3", "EMEA", "Follow-on"];
const REGION_TAGS = ["", "North", "West", "APAC", "UK"];

function shiftIsoDate(isoDate, deltaDays) {
  if (!isoDate) {
    return isoDate;
  }
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  const utc = Date.UTC(year, month - 1, day + deltaDays);
  return new Date(utc).toISOString().slice(0, 10);
}

/**
 * Deterministically clones seed records 5x with unique IDs and varied labels,
 * dates, amounts, and ages so sorting, wrapping, and layout are genuinely
 * stressed without mutating the source JSON files.
 */
function multiplyClients(raw, factor) {
  const result = [];
  for (let copy = 0; copy < factor; copy += 1) {
    for (const c of raw) {
      if (copy === 0) {
        result.push(c);
        continue;
      }
      result.push({
        ...c,
        id: `${c.id}-x${copy + 1}`,
        name: `${c.name} (${REGION_TAGS[copy] ?? `Group ${copy + 1}`})`,
        lastContact: {
          ...c.lastContact,
          date: shiftIsoDate(c.lastContact.date, -(copy * 2)),
        },
      });
    }
  }
  return result;
}

function multiplyProjects(raw, factor) {
  const result = [];
  for (let copy = 0; copy < factor; copy += 1) {
    for (const p of raw) {
      if (copy === 0) {
        result.push(p);
        continue;
      }
      result.push({
        ...p,
        id: `${p.id}-x${copy + 1}`,
        name: `${p.name} — ${COPY_SUFFIXES[copy] ?? `Copy ${copy + 1}`}`,
        dueDate: shiftIsoDate(p.dueDate, copy === 1 ? -1 : copy),
        statusSince: p.statusSince
          ? shiftIsoDate(p.statusSince, -(copy * 2))
          : undefined,
        progressPct: Math.min(99, Math.max(5, p.progressPct - copy * 4)),
      });
    }
  }
  return result;
}

function multiplyFinance(raw, factor) {
  const result = [];
  for (let copy = 0; copy < factor; copy += 1) {
    for (const f of raw) {
      if (copy === 0) {
        result.push(f);
        continue;
      }
      const nextDaysOverdue =
        typeof f.daysOverdue === "number" ? f.daysOverdue + copy * 3 : undefined;
      result.push({
        ...f,
        id: `${f.id}-x${copy + 1}`,
        reference: f.reference ? `${f.reference}-${copy + 1}` : undefined,
        amount: Math.round(f.amount * (1 + copy * 0.05)),
        issuedDate: f.issuedDate
          ? shiftIsoDate(f.issuedDate, -(copy * 3))
          : undefined,
        dueDate: shiftIsoDate(f.dueDate, -(copy * 3)),
        daysOverdue: nextDaysOverdue,
      });
    }
  }
  return result;
}

function multiplyHiring(raw, factor) {
  const result = [];
  for (let copy = 0; copy < factor; copy += 1) {
    for (const r of raw) {
      if (copy === 0) {
        result.push(r);
        continue;
      }
      result.push({
        ...r,
        id: `${r.id}-x${copy + 1}`,
        role: `${r.role} (${REGION_TAGS[copy] ?? `Req ${copy + 1}`})`,
        daysInStage: r.daysInStage + copy * 2,
      });
    }
  }
  return result;
}

function multiplySales(raw, factor) {
  const result = [];
  for (let copy = 0; copy < factor; copy += 1) {
    for (const d of raw) {
      if (copy === 0) {
        result.push(d);
        continue;
      }
      result.push({
        ...d,
        id: `${d.id}-x${copy + 1}`,
        name: d.name ? `${d.name} (${COPY_SUFFIXES[copy] ?? `Batch ${copy + 1}`})` : undefined,
        value: Math.round(d.value * (1 + copy * 0.08)),
        closeDate: shiftIsoDate(d.closeDate, copy * 2),
        daysInStage: d.daysInStage + copy * 2,
      });
    }
  }
  return result;
}

/**
 * Returns the full 5-domain dataset for the requested Home/global state mode.
 */
export function getDatasetForMode(mode = "normal") {
  if (mode === "empty") {
    return {
      mode: "empty",
      clients: [],
      projects: [],
      finance: [],
      hiring: [],
      sales: [],
      clientNameMap: new Map(clients.getAll().map((c) => [c.id, c])),
    };
  }

  if (mode === "overloaded") {
    const rawClients = multiplyClients(clients.getAll(), OVERLOAD_MULTIPLIER);
    // Map BOTH original clientId (used by satellite records) and cloned clientIds
    const clientNameMap = new Map();
    for (const c of rawClients) {
      clientNameMap.set(c.id, c);
    }
    return {
      mode: "overloaded",
      clients: rawClients,
      projects: multiplyProjects(projects.getAll(), OVERLOAD_MULTIPLIER),
      finance: multiplyFinance(finance.getAll(), OVERLOAD_MULTIPLIER),
      hiring: multiplyHiring(hiring.getAll(), OVERLOAD_MULTIPLIER),
      sales: multiplySales(sales.getAll(), OVERLOAD_MULTIPLIER),
      clientNameMap,
    };
  }

  const rawClients = clients.getAll();
  return {
    mode: "normal",
    clients: rawClients,
    projects: projects.getAll(),
    finance: finance.getAll(),
    hiring: hiring.getAll(),
    sales: sales.getAll(),
    clientNameMap: new Map(rawClients.map((c) => [c.id, c])),
  };
}

/**
 * Returns all 5 domain slices for a single client in the requested state mode.
 * Calls getByClient(clientId) across all 5 domains, then applies Empty or 5x
 * Overload transformation without mutating seed JSON.
 */
export function getClientDataForMode(clientId, mode = "normal") {
  const clientRecord = clients.getByClient(clientId)[0] ?? null;

  if (mode === "empty") {
    return {
      mode: "empty",
      clientRecord,
      projects: [],
      finance: [],
      sales: [],
      hiring: [],
    };
  }

  const baseProjects = projects.getByClient(clientId);
  const baseFinance = finance.getByClient(clientId);
  const baseSales = sales.getByClient(clientId);
  const baseHiring = hiring.getByClient(clientId);

  if (mode === "overloaded") {
    return {
      mode: "overloaded",
      clientRecord,
      projects: multiplyProjects(baseProjects, OVERLOAD_MULTIPLIER),
      finance: multiplyFinance(baseFinance, OVERLOAD_MULTIPLIER),
      sales: multiplySales(baseSales, OVERLOAD_MULTIPLIER),
      hiring: multiplyHiring(baseHiring, OVERLOAD_MULTIPLIER),
    };
  }

  return {
    mode: "normal",
    clientRecord,
    projects: baseProjects,
    finance: baseFinance,
    sales: baseSales,
    hiring: baseHiring,
  };
}

export { DEFAULT_AS_OF_DATE };
