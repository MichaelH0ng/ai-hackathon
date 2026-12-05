import { describe, expect, it } from "vitest";
import { collectLocalData, deleteLocalData, isNorthStarKey } from "./localData";

/** A tiny in-memory stand-in for localStorage. */
function memoryStore(initial: Record<string, string>) {
  const map = new Map(Object.entries(initial));
  return {
    get length() { return map.size; },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    removeItem: (k: string) => { map.delete(k); },
    map,
  };
}

describe("localData", () => {
  it("recognizes NorthStar keys, including the old tradeoff prefix", () => {
    expect(isNorthStarKey("northstar:v1")).toBe(true);
    expect(isNorthStarKey("northstar.hideBalances")).toBe(true);
    expect(isNorthStarKey("tradeoff:wealth:v1")).toBe(true);
    expect(isNorthStarKey("some-other-site")).toBe(false);
  });

  it("exports only NorthStar keys, parsing JSON values", () => {
    const store = memoryStore({ "northstar:v1": '{"goals":[1]}', "northstar:theme": "dark", "other": "x" });
    const out = collectLocalData(store, new Date("2026-12-04T12:00:00Z"));
    expect(out.exportedAt).toBe("2026-12-04T12:00:00.000Z");
    expect(out.data).toEqual({ "northstar:theme": "dark", "northstar:v1": { goals: [1] } });
  });

  it("deletes every NorthStar key and leaves other keys alone", () => {
    const local = memoryStore({ "northstar:v1": "{}", "tradeoff:wealth:v1": "{}", "other": "x" });
    const session = memoryStore({ "northstar:plaid-link-session": "{}" });
    expect(deleteLocalData([local, session])).toBe(3);
    expect([...local.map.keys()]).toEqual(["other"]);
    expect(session.map.size).toBe(0);
  });
});
