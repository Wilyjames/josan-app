// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°179, décision 9A) — UN SCHADEN D'UN MOIS CLOS, AU MONDE DE LA PROD :
//  compte Mitarbeiter, client réel, porte serveur fuhrpark_schaden_melden, cloche dans la TABLE.
//
//  La porte SERVEUR n'a jamais regardé le Monatsabschluss : c'est la porte du CLIENT (monatsWache) qui refusait.
//  Ce banc prouve, sous RLS : clé éteinte = le refus d'hier, rien au serveur ; clé allumée = la déclaration est au
//  serveur, le compte Fuhrpark a sa cloche avec « Monat … abgeschlossen », et NI state:monatsabschluss NI une clé
//  lohn n'a bougé (aucune écriture de paie).
//  PGlite, TOUTES les migrations, RLS par compte. DONNÉES INVENTÉES.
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
  P: { id: "00000000-0000-4000-8000-0000f5a00002", email: "fp@m8n.test", role: "disposition", drole: "fuhrpark" },
  L: { id: "00000000-0000-4000-8000-0000f5a00005", email: "lohn@m8n.test", role: "disposition", drole: "lohn" },
  A: { id: "00000000-0000-4000-8000-0000f5a00003", email: "mit@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-fg-mit", maUuid: "00000000-0000-4000-8000-0000f5a0f003", name: "Probe Mit" },
  C: { id: "00000000-0000-4000-8000-0000f5a00004", email: "fahrer@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-fg-fahrer", maUuid: "00000000-0000-4000-8000-0000f5a0f004", name: "Probe Fahrer" },
};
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
    const F = await import("../../modules/fuhrpark/abzugTuer.js"); const FP = await import("../../modules/fuhrpark/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F, FP };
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

// le décor s'écrit en SERVICE (sans session)
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });const SCHALTER = "fuhrpark:schaden_monat_zu_warnung_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`,
  [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "fuhrpark:schaden_jedes_fahrzeug": "an", "lohn:sperre_failclosed": "an", ...mehr })]);
const FZ = { id: "fz-1", kennzeichen: "SP-JO 1", typ: "auto", status: "aktiv", mitarbeiterId: KONTEN.A.maKv };
const VOR = new Date(Date.now() - 40 * 86400000), MONAT_ZU = VOR.toISOString().slice(0, 7);
const setz = (k, v) => alsDienst(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [k, JSON.stringify(v)]);
const roh = async (k) => { const r = (await alsDienst(`select value, version from public.app_state where key = $1`, [k])).rows[0]; return r ? r.version + "|" + r.value : null; };
const ereignisse = async () => JSON.parse((await alsDienst(`select value from public.app_state where key = 'state:fuhrpark'`)).rows[0].value).ereignisse;
const lohnStand = async () => JSON.stringify((await alsDienst(`select key, version from public.app_state where key ilike '%lohn%' order by key`)).rows);
const glocken = async () => (await alsDienst(`select empfaenger_id, titel, text from public.notifications where typ = 'fz_panne' and zurueckgezogen_am is null`)).rows;
async function lauf() {
  await alsDienst("delete from public.notifications where typ = 'fz_panne'");
  await setz("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: [], protokolle: [], ereignisse: [], kfzKosten: [], versicherungen: [], einstellungen: {} });
  await setz("state:monatsabschluss", { [MONAT_ZU]: { status: "geschlossen" } });
  const vorher = { abschluss: await roh("state:monatsabschluss"), lohn: await lohnStand() };
  const D = await sitzung("A");
  const aus = await im(D, () => D.FP.fuhrparkRepository.schadenMelden({ fahrzeugId: FZ.id, maId: KONTEN.A.maKv, maName: KONTEN.A.name, art: "unfall",
    beschreibung: "Parkrempler hinten", zeitpunkt: VOR.toISOString(), spaetGrund: "war im Urlaub" }))
    .then((e) => ({ ok: true, monatGeschlossen: e && e.monatGeschlossen }), (e) => ({ ok: false, text: String((e && e.message) || e) }));
  await schlaf(300);
  return { aus, ereignisse: await ereignisse(), glocken: await glocken(), unberuehrt: (await roh("state:monatsabschluss")) === vorher.abschluss && (await lohnStand()) === vorher.lohn };
}

describe("NUIT 21.11 · n°179, monde de la prod — le Schaden d'un mois clos", () => {
  it("clé ÉTEINTE : le Mitarbeiter est refusé avec la phrase d'hier ; rien au serveur, aucune cloche", async () => {
    await karte({});
    const r = await lauf();
    expect(r.aus).toEqual({ ok: false, text: `Monat ${MONAT_ZU} ist geschlossen — Schaden melden nicht mehr moeglich. Erst den Monatsabschluss oeffnen.` });
    expect(r.ereignisse).toEqual([]); expect(r.glocken).toEqual([]); expect(r.unberuehrt).toBe(true);
  }, 180000);
  it("clé ALLUMÉE : la déclaration est au serveur, l'avertissement revient, le compte Fuhrpark a sa cloche ; aucune écriture de paie", async () => {
    await karte({ [SCHALTER]: "an" });
    const r = await lauf();
    expect(r.aus).toEqual({ ok: true, monatGeschlossen: MONAT_ZU });
    expect(r.ereignisse).toHaveLength(1);
    expect(r.ereignisse[0]).toMatchObject({ fahrzeugId: FZ.id, typ: "panne", schadenArt: "unfall", panneStatus: "gemeldet", meldungMaId: KONTEN.A.maKv });
    expect(r.ereignisse[0].datum.slice(0, 7)).toBe(MONAT_ZU);
    expect("monatGeschlossen" in r.ereignisse[0]).toBe(false);
    const g = r.glocken.filter((z) => z.empfaenger_id === KONTEN.P.id);
    expect(g).toHaveLength(1); expect(g[0].titel).toBe("Unfall gemeldet"); expect(g[0].text).toContain(`Monat ${MONAT_ZU} abgeschlossen`);
    expect(r.unberuehrt).toBe(true);
  }, 180000);
});
