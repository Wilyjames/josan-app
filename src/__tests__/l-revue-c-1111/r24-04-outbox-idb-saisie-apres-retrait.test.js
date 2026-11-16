// ============================================================
//  M1.r24 (11.11.2026) · lot 2 — lib/outboxIdb.js:187-191 (`einziehen`, étape ②).
//  Schalter `v2:outbox_idb` allumé. Après la sauvegarde `:migriert` et le
//  retrait de la clé localStorage, `einziehen` attend encore `backend.alle()`
//  avec `modus = "start"` : une saisie faite dans CETTE attente réécrit la clé
//  `ausstand:schreiben` (file entière de l'instant), et plus rien ne la retire.
//  Au départ suivant, `einziehen` la prend pour « la file ENTIÈRE » : toute
//  entrée que seule la base porte (une saisie hors ligne faite APRÈS) est
//  retirée de la base comme « déjà réglée » — la saisie est perdue.
//  l-revue-c 11.11 : repris du banc rouge de M1.r24 (origin/m1/r24-1111 @ce1c118aff).
//  JUSTE : la saisie hors ligne faite après la migration est encore dans la
//  file au départ suivant. DONNÉES INVENTÉES.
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
function fakeIdb(lager, beimLesen = () => {}) {
  let n = 0;
  return () => ({
    async alle() { n++; await beimLesen(n); return Object.fromEntries([...lager].map(([k, v]) => [k, structuredClone(v)])); },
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

const alt = { "state:a": { json: "\"a\"", grund: "netz", am: 1 } };
const schluessel = () => S.ausstehendeSchreibungen().map((e) => e.key ?? e).map(String).sort();

describe("M1.r24 lot 2 — outboxIdb : une saisie pendant la dernière attente de la migration", () => {
  it("la saisie hors ligne faite APRÈS la migration survit au départ suivant", async () => {
    const lager = new Map();
    let getippt = false;
    await tab({ lsStart: { "ausstand:schreiben": JSON.stringify(alt) }, lager, beimLesen: () => {
      // l'attente de l'étape ② : la clé est déjà retirée, la marque déjà posée
      if (!getippt && ls.getItem("ausstand:schreiben") == null && ls.getItem("ausstand:outbox-idb") === "1") {
        getippt = true; S.schreibungVormerken("state:im-fenster", { x: 1 });
      }
    } });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    await O.outboxDepot();
    expect(getippt).toBe(true);
    expect(O.outboxZustand().modus).toBe("idb");
    // la file vit en IndexedDB ; une saisie de plus, hors ligne, plus tard
    S.schreibungVormerken("state:spaeter", { y: 2 });
    await O.outboxDepot();
    expect([...lager.keys()].sort()).toEqual(["state:a", "state:im-fenster", "state:spaeter"]);   // la base porte tout

    // l'onglet est fermé ; départ suivant sur le même disque et la même base
    const platte = Object.fromEntries(ls._m);
    await tab({ lsStart: platte, lager, beimLesen: () => {} });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    expect(schluessel()).toContain("state:spaeter");
  });
});
