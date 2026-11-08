// ============================================================
//  30.10.2026 · K3-FIX-GPT-RETEST — Audit GPT P06 (`v2:outbox_idb`) :
//  EINE SAISIE WÄHREND DER MIGRATION.
//  Während des Starts (`modus = start`) schreibt die Datei noch in
//  localStorage. `einziehen()` hat localStorage aber VORHER gelesen: die
//  Sicherung `:migriert` ist der alte Schnappschuss, und der Schlüssel wird
//  entfernt, obwohl die neue Saisie nur in localStorage und im Speicher des
//  Tabs steht. Stirbt der Tab vor der Leerung, ist sie weg: nicht in
//  IndexedDB, nicht in localStorage, nicht in der Sicherung.
//   ① Tab stirbt nach dem Entfernen → beim nächsten Start ist die Saisie da ;
//   ② ohne Tod : die Saisie landet einmal in IndexedDB, Sicherung = letzter
//     localStorage-Stand.
//  ROT VOR DEM FIX (① ②). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

function stubLocalStorage(start = {}) {
  const m = new Map(Object.entries(start));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); }, key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, _m: m };
}

/** IndexedDB im Speicher. `beimLesen(n)` läuft vor dem n-ten `alle()` (1…) ;
 *  rendet es "tot", hängt der Aufruf für immer (der Tab ist gestorben). */
function fakeIdb(lager, beimLesen = () => {}) {
  let n = 0;
  return () => ({
    async alle() { n++; const r = await beimLesen(n); if (r === "tot") return new Promise(() => {}); return Object.fromEntries([...lager].map(([k, v]) => [k, structuredClone(v)])); },
    async anwenden(puts, dels) { for (const [k, v] of Object.entries(puts)) lager.set(k, structuredClone(v)); for (const k of dels) lager.delete(k); },
    async leeren() { lager.clear(); },
  });
}
function teamStore() {
  const lager = new Map();
  return { kontoId() { return null; },
    async get(k) { const v = lager.get(k); return v ? { value: v.value, version: v.version, da: true } : null; },
    async set(k, v) { const version = (lager.get(k)?.version || 0) + 1; lager.set(k, { value: v, version }); return { version }; },
    subscribe() { return () => {}; } };
}

let S, O, ls;
async function tab({ lsStart, lager, beimLesen }) {
  ls = stubLocalStorage({ ...lsStart, "v2:outbox_idb": "1" });
  vi.stubGlobal("window", { storage: teamStore() });
  vi.stubGlobal("localStorage", ls);
  vi.resetModules();
  O = await import("../../lib/outboxIdb.js"); O._outboxBanc({ fabrik: fakeIdb(lager, beimLesen) });
  S = await import("../../lib/storage.js"); S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const alt = { "state:a": { json: "\"a\"", grund: "netz", am: 1 }, "state:b": { json: "\"b\"", grund: "netz", am: 1 } };
const schluessel = () => S.ausstehendeSchreibungen().map((e) => e.key ?? e).map(String).sort();

describe("GPT-RETEST P06 — Saisie während der Migration", () => {
  it("① Tab stirbt nach dem Entfernen des localStorage-Schlüssels → beim nächsten Start ist die Saisie da", async () => {
    const lager = new Map();
    let tot = false;
    await tab({ lsStart: { "ausstand:schreiben": JSON.stringify(alt) }, lager, beimLesen: (n) => {
      if (n === 1) S.schreibungVormerken("state:neu", { x: 1 });        // getippt, während die Migration liest
      if (!tot && ls.getItem("ausstand:schreiben") == null) { tot = true; return "tot"; }   // der Tab stirbt im Fenster
    } });
    S.ausstehendeSchreibungen();
    await new Promise((r) => setTimeout(r, 20));
    const platte = Object.fromEntries(ls._m);
    await tab({ lsStart: platte, lager, beimLesen: () => {} });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    expect(schluessel()).toContain("state:neu");
  });

  it("② ohne Tod : die Saisie liegt in IndexedDB, die Sicherung ist der letzte localStorage-Stand", async () => {
    const lager = new Map();
    await tab({ lsStart: { "ausstand:schreiben": JSON.stringify(alt) }, lager, beimLesen: (n) => {
      if (n === 1) S.schreibungVormerken("state:neu", { x: 1 });
    } });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    await O.outboxDepot();
    expect([...lager.keys()].sort()).toEqual(["state:a", "state:b", "state:neu"]);
    expect(Object.keys(JSON.parse(ls.getItem("ausstand:schreiben:migriert"))).sort()).toEqual(["state:a", "state:b", "state:neu"]);
    expect(ls.getItem("ausstand:schreiben")).toBeNull();
  });
});
