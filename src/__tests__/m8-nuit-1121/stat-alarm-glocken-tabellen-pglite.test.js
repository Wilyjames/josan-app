// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, pour le lot n°47) — LA CLOCHE D'ALARME DE LA STATISTIK MEURT AVEC SON ALARME,
//  SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (statistik/__tests__/nuit1121-alarm-glocken-raeumen.test.js) joue une porte simulée. La production
//  tient les cloches dans la table (read_from.notifications = "tables", "notifications:kv" = "aus") : une ligne PAR
//  compte du rôle destinataire (dispo:statistiker, dispo:chefin). Ce banc joue le chemin du Cockpit — le lot construit
//  comme WirtschaftCockpit.jsx l.240-249, `alarmLotWennGelesen` → `alarmGlockenVormerken` → `alarmGlockenGeste` —
//  depuis la VRAIE SESSION du Statistiker, avec le vrai `notificationsRepository` : une Baustelle redevenue verte →
//  `raeumeAuf` pose `zurueckgezogen_am` sur ses lignes chez les DEUX comptes, et rien d'autre ; clé éteinte (absente,
//  "", "aus", "ein", true, "AN") → la porte n'est pas appelée.
//  PGlite, TOUTES les migrations, RLS par compte, client réel. BANC SEUL, aucune ligne d'app. DONNÉES INVENTÉES.
//  Modèle : m8-nuit-1121/dok-angefordert-erledigt-tabellen-pglite.test.js (lot n°29).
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
  S: { id: "00000000-0000-4000-8000-0000d2a00001", email: "st2@m8n.test", role: "disposition", drole: "statistiker" },
  G: { id: "00000000-0000-4000-8000-0000d2a00002", email: "gf2@m8n.test", role: "disposition", drole: "chefin" },
};
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

/** Une SESSION neuve (graphe de modules rechargé : aucun mémo d'envoi, aucun état du balai) du compte `rolle`. */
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
    const A = await import("../../modules/statistik/alarmGlocken.js");
    const E = await import("../../modules/statistik/entscheidungen.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, A, EMPF: E.STATISTIK_ALARM_EMPFAENGER };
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
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.S.id; }, set: () => {} });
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
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });

const SCHALTER = "statistik:alarm_glocken_raeumen_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const KONTO_VON = Object.fromEntries(Object.values(KONTEN).map((k) => [k.drole, k.id]));
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, zurueckgezogen_am from public.notifications where quelle_id like 'stat-alarm:%' order by quelle_id, empfaenger_id`)).rows;
const lebend = async () => (await zeilen()).filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort();
const slug = (b) => String(b || "-").toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-");
const zeilenVon = (typ, baustelle) => ["statistiker", "chefin"].map((d) => `stat-alarm:${d}:${typ}:${slug(baustelle)}@${KONTO_VON[d]}`);
const ROT_NORD = { typ: "rot_ohne_entscheidung", baustelle: "P-N47-NORD", prio: "wichtig", text: "P-N47-NORD ist rot — und ohne offene Entscheidung" };
const ROT_SUED = { typ: "rot_ohne_entscheidung", baustelle: "P-N47-SUED", prio: "wichtig", text: "P-N47-SUED ist rot — und ohne offene Entscheidung" };
/** Le lot du Cockpit (WirtschaftCockpit.jsx l.240-249), mis de côté — comme l'effet de l'écran. */
function vormerken(D, alarme, gelesen = true) {
  const lot = [];
  for (const a of D.A.alarmLotWennGelesen(alarme, gelesen ? [] : undefined, {}).slice(0, 12))
    for (const drole of D.EMPF)
      lot.push({ id: `stat-alarm:${drole}:${a.typ}:${slug(a.baustelle)}`, an: "dispo:" + drole, typ: "statistik_" + a.typ,
        prioritaet: a.prio === "wichtig" ? "wichtig" : "info", titel: "Wirtschaftlichkeit" + (a.baustelle ? `: ${a.baustelle}` : ""),
        text: "[2026-11] " + a.text, ziel: { view: "rentab" } });
  return D.A.alarmGlockenVormerken(lot, D.R);
}
let uhr = 1_800_000_000_000;
/** Attend `fn` par un compte de tours, jamais par `Date.now` (figé par le banc pour le calme du balai). */
const bis = async (fn, ms = 8000) => { for (let i = 0; i * 50 < ms; i++) { if (await fn()) return true; await schlaf(50); } return false; };
/** Une session du Statistiker : alarmes NORD + SUED (+ une cloche « lohn_vorlaeufig » au même préfixe) posées au
 *  premier geste ; puis NORD redevient verte, le lot se calme ALARM_RUHE_MS, et un geste passe. */
async function lauf({ zweitLot = [ROT_SUED], gelesen = true } = {}) {
  await alsDienst("delete from public.notifications where quelle_id like 'stat-alarm:%'");
  const D = await sitzung("S");
  return im(D, async () => {
    const jetzt = vi.spyOn(Date, "now").mockImplementation(() => uhr);
    try {
      vormerken(D, [ROT_NORD, ROT_SUED]);
      await D.R.sendeAlle(["statistiker", "chefin"].map((d) => ({ id: `stat-alarm:${d}:lohn_vorlaeufig:p-n47-nord`, an: "dispo:" + d,
        typ: "statistik_lohn_vorlaeufig", prioritaet: "info", titel: "Wirtschaftlichkeit", text: "Lohn vorläufig", ziel: { view: "rentab" } })));
      D.A.alarmGlockenGeste();
      await bis(async () => (await lebend()).length === 6);
      const gestellt = await lebend();
      const tuer = vi.spyOn(D.R, "raeumeAuf");
      vormerken(D, zweitLot, gelesen);
      uhr += D.A.ALARM_RUHE_MS + 1;
      D.A.alarmGlockenGeste();
      const weg = await bis(async () => !(await lebend()).some((z) => zeilenVon("rot_ohne_entscheidung", "P-N47-NORD").includes(z)), 4000);
      await schlaf(300);
      const rufe = tuer.mock.calls.map((x) => x[0]); tuer.mockRestore();
      return { an: D.BF.schalterAn(SCHALTER) === true, gestellt, weg, rufe, nach: await zeilen() };
    } finally { jetzt.mockRestore(); }
  });
}
const NORD = zeilenVon("rot_ohne_entscheidung", "P-N47-NORD"), SUED = zeilenVon("rot_ohne_entscheidung", "P-N47-SUED"),
  LOHNZ = zeilenVon("lohn_vorlaeufig", "P-N47-NORD");

describe("NUIT 21.11 · lot n°47, chemin TABLES — la cloche d'alarme meurt avec son alarme", () => {
  it("clé « an », session du Statistiker : NORD redevient verte → zurueckgezogen_am sur ses lignes chez Statistiker ET GF ; SUED (toujours rouge) et « lohn_vorlaeufig » (paie, hors balai) vivantes", async () => {
    await karte({ [SCHALTER]: "an" });
    const r = await lauf();
    expect(r.an, "la clé est lue allumée").toBe(true);
    expect(r.gestellt, "les six lignes posées au premier geste").toEqual([...NORD, ...SUED, ...LOHNZ].sort());
    expect(r.rufe, "le balai part une fois, au geste").toHaveLength(1);
    expect(r.rufe[0].praefix).toBe("stat-alarm:");
    expect(r.weg, "les lignes de NORD sont retirées chez les deux comptes (RLS depuis la session du Statistiker)").toBe(true);
    const nach = Object.fromEntries(r.nach.map((z) => [`${z.quelle_id}@${z.empfaenger_id}`, z.zurueckgezogen_am]));
    for (const z of NORD) expect(nach[z], "zurueckgezogen_am posé : " + z).toBeTruthy();
    for (const z of [...SUED, ...LOHNZ]) expect(nach[z], "vivante : " + z).toBeNull();
  }, 240000);

  it("clé « an », contre-cas : lot NON LU (décisions en route) → aucun balai, NORD reste vivante", async () => {
    await karte({ [SCHALTER]: "an" });
    const r = await lauf({ gelesen: false });
    expect(r.rufe).toHaveLength(0);
    for (const z of NORD) expect((await lebend()), z).toContain(z);
  }, 240000);

  it("clé « an », contre-cas : lot TRONQUÉ (plus de 12 alarmes, soll inconnu) → aucun balai, NORD reste vivante", async () => {
    await karte({ [SCHALTER]: "an" });
    const viele = Array.from({ length: 13 }, (_, i) => ({ typ: "erloes_offen", baustelle: `P-N47-X${i}`, prio: "info", text: "offen" }));
    const r = await lauf({ zweitLot: viele });
    expect(r.rufe).toHaveLength(0);
    for (const z of NORD) expect((await lebend()), z).toContain(z);
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : NORD redevient verte, ses lignes restent VIVANTES, la porte n'est pas appelée — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const r = await lauf();
      expect(r.an).toBe(false);
      expect(r.gestellt).toEqual([...NORD, ...SUED, ...LOHNZ].sort());
      expect(r.rufe).toHaveLength(0);
      expect(r.weg).toBe(false);
    }, 240000);
});
