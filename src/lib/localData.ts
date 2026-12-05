/**
 * Everything NorthStar keeps in this browser, gathered for "Export my data" and
 * "Delete my data" in Settings. Keys use the "northstar:" / "northstar." prefixes,
 * plus "tradeoff:" from the app's earlier name.
 */
const PREFIXES = ["northstar:", "northstar.", "tradeoff:"];

export const isNorthStarKey = (key: string) => PREFIXES.some((prefix) => key.startsWith(prefix));

type KeyStore = Pick<Storage, "length" | "key" | "getItem" | "removeItem">;

function keysIn(store: KeyStore): string[] {
  const keys: string[] = [];
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (key && isNorthStarKey(key)) keys.push(key);
  }
  return keys.sort();
}

/** Values are parsed back from JSON when possible so the export is readable. */
const readable = (raw: string): unknown => {
  try { return JSON.parse(raw); } catch { return raw; }
};

export interface LocalDataExport {
  app: "NorthStar";
  exportedAt: string;
  note: string;
  data: Record<string, unknown>;
}

export function collectLocalData(store: KeyStore = localStorage, now = new Date()): LocalDataExport {
  const data: Record<string, unknown> = {};
  for (const key of keysIn(store)) {
    const raw = store.getItem(key);
    if (raw !== null) data[key] = readable(raw);
  }
  return {
    app: "NorthStar",
    exportedAt: now.toISOString(),
    note: "Everything NorthStar saved in this browser: profile, goals, plan, manual accounts, Polaris chat, and preferences. Bank transactions are not included; export those as CSV from the Activity page.",
    data,
  };
}

/** Removes every NorthStar key from this browser. Returns how many were removed. */
export function deleteLocalData(stores: KeyStore[] = [localStorage, sessionStorage]): number {
  let removed = 0;
  for (const store of stores) {
    for (const key of keysIn(store)) {
      store.removeItem(key);
      removed++;
    }
  }
  return removed;
}

/** Starts a download of the export as a .json file. */
export function downloadLocalData(now = new Date()) {
  const blob = new Blob([JSON.stringify(collectLocalData(localStorage, now), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `northstar-data-${now.toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
