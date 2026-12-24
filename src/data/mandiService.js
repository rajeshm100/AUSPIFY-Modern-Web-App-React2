import fallback from "./maharashtraMandiFallback.json";

const RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070";
const API_URL = `https://api.data.gov.in/resource/${RESOURCE_ID}`;
const PAGE_SIZE = 1000;
const MAX_PAGES = 5;

function text(value) {
  return String(value ?? "").trim();
}

function price(value) {
  if (value === null || value === undefined || text(value) === "") return null;

  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function date(value) {
  const input = text(value);
  const match = input.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
    || input.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) return "";

  const iso = input.includes("/")
    ? `${match[3]}-${match[2]}-${match[1]}`
    : input;
  const parsed = new Date(`${iso}T00:00:00Z`);

  return Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== iso
    ? ""
    : iso;
}

export function normalizeRecords(rows) {
  const counts = new Map();
  let excluded = 0;

  const records = rows.flatMap((row) => {
    const record = {
      state: text(row.state),
      district: text(row.district),
      market: text(row.market),
      commodity: text(row.commodity),
      variety: text(row.variety),
      grade: text(row.grade),
      arrivalDate: date(row.arrival_date ?? row.arrivalDate),
      minPrice: price(row.min_price ?? row.minPrice),
      maxPrice: price(row.max_price ?? row.maxPrice),
      modalPrice: price(row.modal_price ?? row.modalPrice),
    };

    if (!record.commodity || !record.arrivalDate) {
      excluded += 1;
      return [];
    }

    // A stable content-based key keeps identical rows distinct.
    const key = JSON.stringify(Object.values(record));
    const occurrence = (counts.get(key) || 0) + 1;
    counts.set(key, occurrence);

    return [{ id: `${key}:${occurrence}`, ...record }];
  });

  return { records, excluded };
}

async function loadLive(state, signal) {
  // This key is public in a Vite build. Use a server-side proxy for secrets.
  const apiKey = import.meta.env.VITE_OGD_API_KEY;
  if (!apiKey) throw new Error("No public OGD API key is configured.");

  const rows = [];
  let complete = false;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const url = new URL(API_URL);
    url.search = new URLSearchParams({
      "api-key": apiKey,
      format: "json",
      "filters[state]": state,
      limit: String(PAGE_SIZE),
      offset: String(page * PAGE_SIZE),
    });

    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`OGD request failed (${response.status}).`);

    const data = await response.json();
    if (!Array.isArray(data.records)) {
      throw new Error("OGD returned an unexpected response.");
    }

    rows.push(...data.records);

    if (data.records.length < PAGE_SIZE) {
      complete = true;
      break;
    }
  }

  const normalized = normalizeRecords(rows);

  // Do not label data live if the upstream filter was ignored.
  const records = normalized.records.filter(
    (record) => record.state.toLowerCase() === state.toLowerCase(),
  );

  if (rows.length > 0 && records.length === 0) {
    throw new Error("OGD returned no usable Maharashtra records.");
  }

  return {
    records,
    meta: {
      source: "live",
      excluded: normalized.excluded + normalized.records.length - records.length,
      complete,
      fallbackReason: null,
    },
  };
}

export async function loadMandiData(state, signal) {
  try {
    return await loadLive(state, signal);
  } catch (error) {
    if (signal?.aborted || error.name === "AbortError") throw error;

    const normalized = normalizeRecords(fallback);
    const records = normalized.records.filter(
      (record) => record.state.toLowerCase() === state.toLowerCase(),
    );

    if (!records.length) {
      throw new Error("Neither live data nor the demo fixture is available.");
    }

    return {
      records,
      meta: {
        source: "fallback",
        excluded: normalized.excluded,
        complete: true,
        fallbackReason: error.message,
      },
    };
  }
}