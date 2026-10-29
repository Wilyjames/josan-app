// ============================================================
//  29.10.2026 · PRÜFER-17 — ANALYSE (nur lesen) : warum ruft die App unter
//  read_from["notifications:kv"] = "aus" beim Durchklicken
//  rpc/glocke_zurueckziehen, unter « kv » nie ?
//
//  Die Weiche : `meldungenVomTyp` (repository.js) liest unter kvAus die
//  TABELLE (glocke_meldungen), sonst die KV-Kopie `state:notifv2`. Jeder
//  Wächter, der sich relesen und Hinfälliges zurückziehen will (raeumeAuf,
//  Ablauf-Bestand, Material, Chat …), sieht unter « aus » die Tabellenzeilen,
//  die in der Kopie fehlen. Der Rückzug selbst (zurueckziehenAlle) geht in
//  BEIDEN Stellungen zuerst an glocke_zurueckziehen.
//
//  DATEN ERFUNDEN. Kein Projekt, kein Schalter : supabase.rpc ist gefälscht.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], rpc: {}, aus: false }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "tables" : "kv"), kvAus: (d) => d === "notifications" && faux.aus };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-p17" } } } }) },
    rpc: async (nom, args) => { faux.aufrufe.push({ nom, args }); return { data: typeof faux.rpc[nom] === "function" ? faux.rpc[nom](args) : (faux.rpc[nom] ?? null), error: null }; },
  },
}));

import { notificationsRepository, _gesendetVergessen } from "../../modules/notifications/repository.js";

const glocke = (id) => ({ id, an: "dispo:fuhrpark", typ: "fz_tuev", prioritaet: "info", titel: "TÜV " + id, text: "", created_at: "2026-10-20T08:00:00.000Z" });
const zeile = (id) => ({ id: "row-" + id, quelle_id: id, an: "dispo:fuhrpark", typ: "fz_tuev", prioritaet: "info", titel: "TÜV " + id, text: "",
  ziel: null, deadline: null, daten: {}, created_at: "2026-10-20T08:00:00.000Z" });

let store;
function welt({ kopie, tabelle }) {
  store["state:notifv2"] = JSON.stringify(kopie.map(glocke));
  faux.rpc.glocke_meldungen = tabelle.map(zeile);
  faux.rpc.glocke_zurueckziehen = (a) => a.p_ids.filter((i) => tabelle.includes(i)).length;
}
const rueckzuege = () => faux.aufrufe.filter((x) => x.nom === "glocke_zurueckziehen").map((x) => x.args.p_ids);
const fahrzeugSchau = () => notificationsRepository.raeumeAuf({ praefix: "fz-tuev:", typen: ["fz_tuev"], sollIds: ["fz-tuev:A"] });

beforeEach(() => {
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  faux.aufrufe = []; faux.rpc = {}; faux.aus = false; _gesendetVergessen();
});
afterEach(() => { delete globalThis.localStorage; });

describe("① Kopie und Tabelle deckungsgleich : kein Rückzug, weder kv noch aus", () => {
  for (const s of ["kv", "aus"]) it(s, async () => {
    faux.aus = s === "aus"; welt({ kopie: ["fz-tuev:A"], tabelle: ["fz-tuev:A"] });
    await fahrzeugSchau();
    expect(rueckzuege()).toEqual([]);
  });
});

describe("② Waise NUR in der Tabelle (Kopie schon bereinigt / nie geschrieben)", () => {
  it("kv : der Wächter sieht sie nicht — kein RPC, die Glocke bleibt in der Tabelle (= in der Glocke des Nutzers)", async () => {
    welt({ kopie: ["fz-tuev:A"], tabelle: ["fz-tuev:A", "fz-tuev:B"] });
    await fahrzeugSchau();
    expect(faux.aufrufe.map((x) => x.nom)).not.toContain("glocke_meldungen");
    expect(rueckzuege()).toEqual([]);
  });
  it("aus : derselbe Wächter liest die Tabelle und zieht B zurück — NEU unter aus", async () => {
    faux.aus = true; welt({ kopie: ["fz-tuev:A"], tabelle: ["fz-tuev:A", "fz-tuev:B"] });
    const r = await fahrzeugSchau();
    expect(rueckzuege()).toEqual([["fz-tuev:B"]]);
    expect(r).toEqual({ entfernt: 1, ids: ["fz-tuev:B"] });
  });
});

describe("③ Hinfälliges in der KOPIE : unter kv derselbe RPC mit denselben Ids (gleiches Verhalten, andere Quelle)", () => {
  it("kv", async () => {
    welt({ kopie: ["fz-tuev:A", "fz-tuev:B"], tabelle: ["fz-tuev:A", "fz-tuev:B"] });
    await fahrzeugSchau();
    expect(rueckzuege()).toEqual([["fz-tuev:B"]]);
  });
  it("aus", async () => {
    faux.aus = true; welt({ kopie: ["fz-tuev:A", "fz-tuev:B"], tabelle: ["fz-tuev:A", "fz-tuev:B"] });
    await fahrzeugSchau();
    expect(rueckzuege()).toEqual([["fz-tuev:B"]]);
  });
});

describe("④ Soll-Glocke steht nur in der Tabelle : aus zieht sie NICHT zurück (kein Verlust beim Blättern)", () => {
  it("aus", async () => {
    faux.aus = true; welt({ kopie: [], tabelle: ["fz-tuev:A"] });
    await fahrzeugSchau();
    expect(rueckzuege()).toEqual([]);
  });
});
