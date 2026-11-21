// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark) — FAHRGEMEINSCHAFT : LES CLOCHES fg-empfang ET
//  fg-ausfall RÉÉMISES, SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (fg-glocke-wieder.test.js) joue le backend KV. La production lit et écrit la cloche dans la
//  table : read_from.notifications = "tables", "notifications:kv" = "aus" → `glocke_senden` (20261107170000)
//  fait foi : même id, même titre, même texte, mêmes `daten` → rien n'est écrit, la cloche reste LUE.
//  « Mitfahrer bestätigt » part du compte d'un MITARBEITER vers un collègue : le serveur rédige titre et texte
//  (glocke_kollegen_sachverhalt lit state:fahrgemeinschaften) — seul `daten` vient de l'envoi. Le champ de plus
//  (l'instant de la Zusage) doit donc suffire à la faire re-sonner : c'est ce que ce banc prouve.
//  « Deine Fahrgemeinschaft hat ein Problem » part ici du compte de l'Einsatzleitung (cascade d'annulation).
//  Chaque geste dans une session NEUVE (graphe de modules rechargé : aucun mémo d'envoi) : le serveur seul juge.
//  PGlite, TOUTES les migrations, RLS par compte, client réel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => glockeKlient(modul.createClient(...a), m.G) };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  K: { id: "00000000-0000-4000-8000-0000f5a00001", email: "el@m8n.test", role: "disposition", drole: "einsatzleiter" },
  A: { id: "00000000-0000-4000-8000-0000f5a00003", email: "mit@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-fg-mit", maUuid: "00000000-0000-4000-8000-0000f5a0f003", name: "Probe Mit" },
  C: { id: "00000000-0000-4000-8000-0000f5a00004", email: "fahrer@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-fg-fahrer", maUuid: "00000000-0000-4000-8000-0000f5a0f004", name: "Probe Fahrer" },
};
const WER = { A: { art: "ma", id: KONTEN.A.maKv, kontoId: KONTEN.A.id }, C: { art: "ma", id: KONTEN.C.maKv, kontoId: KONTEN.C.id } };
const FG = "fg1", TAG = "2026-11-25", BS = "BS-Nord";
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

/** Une SESSION neuve (graphe de modules rechargé : aucun mémo d'envoi) du compte `rolle`. */
async function sitzung(rolle) {
  const name = `s${++lfd}${rolle}`;
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const N = await import("../../modules/notifications/repository.js");
    const F = await import("../../modules/fahrgemeinschaft/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

async function weltAufbauen() {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const k of Object.values(KONTEN)) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [k.id, k.email]);
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, $3)`, [k.maUuid, k.maKv, k.name]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
  // la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.K.id; }, set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", origin: "http://bank" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await Promise.race([G.schliessen().catch(() => {}), schlaf(3000)]); }, 20000);

const WELT = () => ({ fahrgemeinschaften: [{ id: FG, datum: TAG, status: "Bestätigt", baustelle: BS, fahrzeugId: "privat",
  fahrer: { maId: KONTEN.C.maKv, name: KONTEN.C.name }, mitfahrer: [{ maId: KONTEN.A.maKv, name: KONTEN.A.name }] }] });
// le décor s'écrit en SERVICE (sans session)
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });
const fgLesen = async () => JSON.parse((await alsDienst(`select value from public.app_state where key = 'state:fahrgemeinschaften'`)).rows[0].value).fahrgemeinschaften[0];
const fgSetzen = (fg) => alsDienst(`insert into public.app_state (key, value) values ('state:fahrgemeinschaften', $1)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify({ fahrgemeinschaften: [fg] })]);
async function neu() {
  await fgSetzen(WELT().fahrgemeinschaften[0]);
  await alsDienst("delete from public.notifications where quelle_id like 'fg-%'");
}
/** La Dispo a réparé la Fahrt : de nouveau « Bestätigt », équipage inchangé. */
const repariert = async () => fgSetzen({ ...(await fgLesen()), status: "Bestätigt" });
const tun = async (r, fn) => { const D = await sitzung(r); return im(D, () => fn(D.F.fahrgemeinschaftenRepository).then(() => D.F._fgGlockenRuhe()).then(() => "ok", (e) => String((e && e.message) || e))); };
const glocke = async (r, id) => { const D = await sitzung(r); return (await im(D, () => D.R.list(WER[r]))).find((n) => n.id === id) || null; };
const lesen = async (r, id) => { const D = await sitzung(r); await im(D, () => D.R.markGelesen(WER[r], id)); };
const ICH = { maId: KONTEN.A.maKv, name: KONTEN.A.name };
const EMPFANG = `fg-empfang:${FG}:${KONTEN.A.maKv}`, AUSFALL = `fg-ausfall:${FG}:${KONTEN.A.maKv}`;
const PLAN_OHNE_FAHRER = [{ name: KONTEN.A.name, maId: KONTEN.A.maKv, baustelle: BS, status: "geplant" }];

describe("NUIT 21.11 · Fahrgemeinschaft, chemin TABLES (glocke_senden) — le second fait re-sonne", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    const K = await sitzung("K");
    expect(await im(K, () => K.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(K, () => K.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it("témoin : la Zusage du Mitarbeiter est GARDÉE au serveur et sonne chez le conducteur (texte du serveur)", async () => {
    await neu();
    expect(await tun("A", (R) => R.empfangBestaetigen(FG, ICH, KONTEN.A.name))).toBe("ok");
    expect((await fgLesen()).empfangen[KONTEN.A.maKv]).toBeTruthy();
    const g = await glocke("C", EMPFANG);
    expect(g.titel).toBe("Mitfahrer bestätigt");
    expect(g.gelesen_am).toBeFalsy();
  }, 120000);

  it("Zusage, retrait, Zusage : le conducteur a de nouveau une cloche NON LUE", async () => {
    await neu();
    expect(await tun("A", (R) => R.empfangBestaetigen(FG, ICH, KONTEN.A.name))).toBe("ok");
    await lesen("C", EMPFANG);
    expect((await glocke("C", EMPFANG)).gelesen_am).toBeTruthy();
    expect(await tun("A", (R) => R.empfangZurueckziehen(FG, ICH, "Arzttermin", KONTEN.A.name))).toBe("ok");
    expect((await fgLesen()).empfangen[KONTEN.A.maKv]).toBeUndefined();
    await schlaf(5);
    expect(await tun("A", (R) => R.empfangBestaetigen(FG, ICH, KONTEN.A.name))).toBe("ok");
    expect((await fgLesen()).empfangen[KONTEN.A.maKv]).toBeTruthy();
    expect((await glocke("C", EMPFANG)).gelesen_am).toBeFalsy();
  }, 120000);

  it("témoin : la cascade d'annulation de l'Einsatzleitung sonne chez le passager", async () => {
    await neu();
    expect(await tun("K", (R) => R.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: PLAN_OHNE_FAHRER }, "Dispo-Bank"))).toBe("ok");
    expect((await fgLesen()).status).toBe("Problem");
    const g = await glocke("A", AUSFALL);
    expect(g.titel).toBe("Deine Fahrgemeinschaft hat ein Problem");
    expect(g.gelesen_am).toBeFalsy();
  }, 120000);

  it("la Schicht du conducteur tombe, la Dispo répare, elle retombe : le passager a une cloche NON LUE", async () => {
    await neu();
    expect(await tun("K", (R) => R.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: PLAN_OHNE_FAHRER }, "Dispo-Bank"))).toBe("ok");
    await lesen("A", AUSFALL);
    expect((await glocke("A", AUSFALL)).gelesen_am).toBeTruthy();
    await repariert(); await schlaf(5);
    expect(await tun("K", (R) => R.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: PLAN_OHNE_FAHRER }, "Dispo-Bank"))).toBe("ok");
    expect((await glocke("A", AUSFALL)).gelesen_am).toBeFalsy();
  }, 120000);

  it("le conducteur tombe à la ronde d'actualité, la Dispo répare, il retombe : le passager a une cloche NON LUE", async () => {
    await neu();
    expect(await tun("K", (R) => R.aktualitaetPruefen({ datum: TAG, eintraege: PLAN_OHNE_FAHRER }, "Dispo-Bank"))).toBe("ok");
    expect((await glocke("A", AUSFALL)).gelesen_am).toBeFalsy();
    await lesen("A", AUSFALL);
    await repariert(); await schlaf(5);
    expect(await tun("K", (R) => R.aktualitaetPruefen({ datum: TAG, eintraege: PLAN_OHNE_FAHRER }, "Dispo-Bank"))).toBe("ok");
    expect((await fgLesen()).status).toBe("Problem");
    expect((await glocke("A", AUSFALL)).gelesen_am).toBeFalsy();
  }, 120000);
});
