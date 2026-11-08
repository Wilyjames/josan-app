// ============================================================
//  PERF 03.11.2026 · (audit collisions Prod) — state:notifv2 EST EN tables
//  (notifications:kv = aus) MAIS UNE ÉCRITURE KV SUBSISTAIT (15 traces,
//  3 appareils, une entrée perdue le 28.10).
//
//  Les deux écrivains trouvés :
//   ① au DÉMARRAGE, avant que read_from soit lu, `backendFuer` rend « kv » et
//     `kvAus` faux : les sentinelles (sende / sendeAlle / zurueckziehen…)
//     réécrivaient la copie abandonnée depuis une lecture périmée. La façade
//     attend désormais la première lecture (`konfigWarten`) avant de choisir.
//   ② « Erinnern » sur un Hinweis (`hinweis:…`, tables.erinnern → kv.erinnern)
//     réécrivait TOUTE la liste, même sans l'entrée et sous kvAus.
//  Le banc : avec read_from en route, rien n'est écrit dans state:notifv2 ;
//  sans read_from (kv d'aujourd'hui), la copie s'écrit comme avant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], rpc: {}, konfig: null, warten: null }));

vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    backendFuer: (d) => (faux.konfig && faux.konfig[d] === "tables" ? "tables" : "kv"),
    kvAus: (d) => !!faux.konfig && faux.konfig[d] === "tables" && faux.konfig[d + ":kv"] === "aus",
    konfigWarten: () => faux.warten,
  };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-0311" } } } }) },
    rpc: async (nom, args) => { faux.aufrufe.push({ nom, args }); return { data: faux.rpc[nom] ?? null, error: null }; },
  },
}));

import { notificationsRepository, _gesendetVergessen } from "../../modules/notifications/repository.js";

let store, schreibungen;
beforeEach(() => {
  store = {}; schreibungen = [];
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null, setItem: (k, v) => { schreibungen.push(k); store[k] = String(v); }, removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = []; faux.rpc = {}; faux.konfig = null; faux.warten = null;
  _gesendetVergessen();
});
afterEach(() => { delete globalThis.localStorage; });

const PROD = { notifications: "tables", "notifications:kv": "aus" };
/** read_from « en route » : arrive au tick suivant. */
function konfigUnterwegs(k) {
  faux.warten = new Promise((ok) => setTimeout(() => { faux.konfig = k; faux.warten = null; ok(); }, 5));
}

describe("PERF-0311 · ① les écrivains attendent read_from", () => {
  it("sende au démarrage (read_from pas encore lu) : la table, jamais state:notifv2", async () => {
    konfigUnterwegs(PROD);
    faux.rpc.glocke_senden = { geschrieben: 1, empfaenger: 1, unveraendert: 0 };
    await notificationsRepository.sende({ id: "w1", an: "dispo:fuhrpark", typ: "tuev", titel: "TÜV" });
    expect(store["state:notifv2"]).toBeUndefined();
    expect(faux.aufrufe.map((x) => x.nom)).toContain("glocke_senden");
  });

  it("sendeAlle et zurueckziehenAlle au démarrage : rien dans state:notifv2", async () => {
    konfigUnterwegs(PROD);
    faux.rpc.glocke_senden = { geschrieben: 2, empfaenger: 2, unveraendert: 0 };
    faux.rpc.glocke_zurueckziehen = 1;
    await notificationsRepository.sendeAlle([{ id: "w2", an: "dispo:lohn", typ: "t", titel: "1" }, { id: "w3", an: "dispo:lohn", typ: "t", titel: "2" }]);
    konfigUnterwegs(PROD); faux.konfig = null;
    await notificationsRepository.zurueckziehenAlle(["w2"]);
    expect(store["state:notifv2"]).toBeUndefined();
  });

  it("témoin : sans read_from du tout (kv d'aujourd'hui), la copie s'écrit comme avant", async () => {
    await notificationsRepository.sende({ id: "w4", an: "dispo:lohn", typ: "t", titel: "kv" });
    expect(JSON.parse(store["state:notifv2"]).map((n) => n.id)).toEqual(["w4"]);
  });
});

describe("PERF-0311 · ② Erinnern sur un Hinweis ne réécrit pas la copie", () => {
  it("sous kvAus : state:notifv2 n'est pas touché", async () => {
    faux.konfig = PROD;
    store["state:notifv2"] = JSON.stringify([{ id: "alt-1", an: "dispo:lohn", titel: "vieux" }]);
    const vorher = store["state:notifv2"];
    schreibungen = [];
    await notificationsRepository.erinnern({ email: "x@y", drole: "lohn" }, "hinweis:19.10_0", 3).catch(() => null);
    expect(store["state:notifv2"]).toBe(vorher);
    expect(schreibungen.filter((k) => k.includes("notifv2")), "aucune écriture de la copie").toEqual([]);
  });

  it("en kv : l'id présent reçoit sa Frist (comme avant), absent : pas d'écriture", async () => {
    store["state:notifv2"] = JSON.stringify([{ id: "e1", an: "dispo:lohn", titel: "x" }]);
    await notificationsRepository.erinnern({ email: "x@y", drole: "lohn" }, "e1", 3).catch(() => null);
    expect(JSON.parse(store["state:notifv2"])[0].deadline).toMatch(/^\d{4}-/);
    const vorher = store["state:notifv2"];
    schreibungen = [];
    await notificationsRepository.erinnern({ email: "x@y", drole: "lohn" }, "fehlt", 3).catch(() => null);
    expect(store["state:notifv2"]).toBe(vorher);
    expect(schreibungen.filter((k) => k.includes("notifv2")), "aucune écriture de la copie").toEqual([]);
  });
});

describe("PERF-0311 · konfigWarten (réel)", () => {
  it("rien en cours : null, sans tick (la décision reste dans le même tour)", async () => {
    const echt = await vi.importActual("../../data/backendFlag.js");
    expect(echt.konfigWarten()).toBeNull();
  });
});
