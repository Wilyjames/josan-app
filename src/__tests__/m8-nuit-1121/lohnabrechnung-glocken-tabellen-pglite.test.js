// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — BULLETINS A ET B, SUR LE CHEMIN TABLES (celui de la prod).
//
//  Les bancs voisins jouent le backend de démonstration (B) et l'écran du Profil sur crochets (A). Ici :
//  PGlite, TOUTES les migrations, RLS, le client réel (notificationsRepository NON simulé), deux comptes —
//    – le bureau (compte Disposition) émet la cloche du dépôt comme LohnView (typ lohn_abrechnung,
//      id lohn:<maId>:<mois>:<fichier>) ; au 🗑, il la retire (B) ;
//    – le Mitarbeiter (SON compte) la reçoit par la lecture du Profil (meldungenVomTyp) et par sa liste,
//      avec son état lu (A).
//  Aucune donnée de paie : ni fichier, ni montant, ni la table des bulletins — seulement la cloche.
//  DONNÉES INVENTÉES.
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
  B: { id: "00000000-0000-4000-8000-0000f2a00001", email: "buero@m8n.test", role: "disposition", drole: "master" },
  A: { id: "00000000-0000-4000-8000-0000f2a00003", email: "ma@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-1", maUuid: "00000000-0000-4000-8000-0000f2a0f001" },
};
const WER_A = { art: "ma", id: KONTEN.A.maKv, kontoId: KONTEN.A.id };
const KLE_B = "lohn:abrechnung_loeschen_glocke_1121", KLE_A = "ma:lohn_neu_marke_1121";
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
    const LB = await import("../../modules/lohn/abrechnungGlocke.js");
    const LA = await import("../../modules/ma-profil/lohnNeuMarke.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, LB, LA };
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
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, 'Max Probe')`, [k.maUuid, k.maKv]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
}
// la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin ; la clé du lot en plus, ou non
const karte = (an) => G.reihe(() => G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...(an ? { [KLE_B]: "an", [KLE_A]: "an" } : {}) })]));

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.B.id; }, set: () => {} });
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

const MA = KONTEN.A.maKv;
const L = { id: "l-pg-1", maId: MA, monat: "2026-10", fileId: "f-pg-1", fname: "bulletin-invente.pdf" };
const GID = `lohn:${MA}:2026-10:f-pg-1`;
// le dépôt, tel que LohnView l'émet (App.jsx, `up`)
const depot = async (l = L) => { const B = await sitzung("B"); await im(B, () => B.R.sende({ an: "ma:" + l.maId, typ: "lohn_abrechnung", prioritaet: "wichtig",
  id: "lohn:" + l.maId + ":" + l.monat + ":" + l.fileId, titel: "Deine Lohnabrechnung ist da", text: "Oktober 2026 — " + l.fname, ziel: { tab: "profil" } })); };
const loeschen = async (l = L) => { const B = await sitzung("B"); await im(B, async () => { B.LB.lohnAbrechnungGlockeAus(B.R, l); await schlaf(500); }); };
// ce que le Profil du Mitarbeiter lit : les types demandés, puis SA liste pour l'état lu (comme glockenMitStand)
const profil = async () => { const A = await sitzung("A"); return im(A, async () => {
  const typen = A.LA.profilGlockenTypen();
  const l = (await A.R.meldungenVomTyp(typen)).filter((n) => n && n.an === "ma:" + MA);
  const lu = new Map(((await A.R.list(WER_A)) || []).map((n) => [n.id, n]));
  const glocken = l.map((n) => ({ ...n, gelesen_am: n.gelesen_am || (lu.get(n.id) || {}).gelesen_am || null }));
  return { typen, glocken, neu: A.LA.lohnNeuFuer(glocken, L, 1, false, MA) }; }); };
const lesen = async () => { const A = await sitzung("A"); await im(A, async () => { await A.R.markGelesen(WER_A, GID); }); };
const zeile = async () => (await G.reihe(() => G.db.query("select n.quelle_id, n.an, n.typ, n.zurueckgezogen_am is not null as zurueck, p.role as absender from public.notifications n left join public.profiles p on p.id = n.absender_id where n.quelle_id like 'lohn:%' order by n.quelle_id"))).rows;
const leer = () => G.reihe(() => G.db.query("delete from public.notifications where quelle_id like 'lohn:%'"));

describe("NUIT 21.11 · Lohnabrechnung A et B, chemin TABLES — la cloche du dépôt, lue par le Profil, retirée au 🗑", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    await karte(true);
    const B = await sitzung("B");
    expect(await im(B, () => B.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(B, () => B.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it("A, clé AN : le Profil du Mitarbeiter reçoit la cloche du dépôt (typ lohn_abrechnung, son id) ; « neu » tant qu'elle n'est pas lue", async () => {
    await karte(true); await leer();
    await depot();
    expect(await zeile()).toEqual([{ quelle_id: GID, an: "ma:" + MA, typ: "lohn_abrechnung", zurueck: false, absender: "disposition" }]);
    const vor = await profil();
    expect(vor.typen).toContain("lohn_abrechnung");
    expect(vor.glocken.map((n) => n.id)).toEqual([GID]);
    expect(vor.neu).toBe(true);
    await lesen();
    expect((await profil()).neu, "lue : la pastille s'éteint").toBe(false);
  }, 300000);

  it("A, clé AUS : la lecture d'aujourd'hui ne demande pas ce type — aucune pastille", async () => {
    await karte(false); await leer();
    await depot();
    const p = await profil();
    expect(p.typen).toEqual(["dokument_angefordert", "lohn_verfuegbar"]);
    expect(p.glocken).toEqual([]);
    expect(p.neu).toBe(false);
  }, 300000);

  it("B, clé AN : au 🗑 le bureau retire la cloche du Mitarbeiter ; elle ne lui revient plus", async () => {
    await karte(true); await leer();
    await depot(); await depot({ ...L, id: "l-pg-2", fileId: "f-pg-2" });
    await loeschen();
    const z = await zeile();
    expect(z.map((r) => [r.quelle_id, r.zurueck])).toEqual([[GID, true], [`lohn:${MA}:2026-10:f-pg-2`, false]]);
    expect((await profil()).glocken.map((n) => n.id)).toEqual([`lohn:${MA}:2026-10:f-pg-2`]);
  }, 300000);

  it("B, clé AUS : rien n'est retiré", async () => {
    await karte(false); await leer();
    await depot();
    await loeschen();
    expect((await zeile())[0].zurueck).toBe(false);
  }, 300000);
});
