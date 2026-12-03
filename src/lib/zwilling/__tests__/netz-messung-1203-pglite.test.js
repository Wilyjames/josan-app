// ============================================================
//  M9 (03.12) — 20261203000100 : LES MESURES (clé zwilling:messung_1203, AUS). DONNÉES INVENTÉES, aucune personne.
//   ① AUS : 55000 avant toute lecture ; non-Leitung : 42501 ; p_tage hors 1..90 : 22023
//   ② les nombres sur un jeu fixe : délai réel (jours ouvrés RP), part dans les temps, par fonction, par étape, goulots,
//      signaux fermés automatiquement (réels, par le moteur, dans la fenêtre)
//   ③ la fenêtre : le jour de Berlin en intervalle (00:30 Berlin compte, 23:30 la veille non)
//   ④ objets : definer, search_path '', droits ; aucun nom, aucun porteur, aucun Anlass rendu ; inverse 55000
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:messung_1203";
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261203000100_netz_messung_inverse.sql"), "utf8");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const vg = (ablauf, nr, anlass, f, auf, zu, frist, grund) => q(`insert into public.netz_motor_vorgaenge
  (ablauf_id, nr, anlass, herkunft, funktion_id, frist, eroeffnet_am, stand, geschlossen_am, geschlossen_von, grund)
  values ($1, $2, $3, 'motor', $4, $5, $6, $7, $8, $9, $10)`, [ablauf, nr, anlass, f, frist, auf, zu ? "geschlossen" : "offen", zu, zu ? "motor" : null, grund]);
const akt = (s, zu, von, grund, sim = false) => q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, signal, stufe, schutz,
  simuliert, zustand, erstellt_am, erledigt_am, erledigt_von, grund) values ($1, 'schliessen', 'banc', 1, $1, 'glocke:banc', 3, 'kunde', $5, $6, $2, $2, $3, $4)`,
  [s, zu, von, grund, sim, sim ? "simuliert" : "ausgefuehrt"]);
const messung = (k = "chefin", t = 30) => als(k, "select public.netz_messung($1) r", [t]);

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-03', false)");
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" });
  // fermées comme faites dans la fenêtre
  await vg("auftrag", 3, "banc:v1", "verwaltung", "2026-12-01T08:00:00Z", "2026-12-03T09:00:00Z", "2026-12-02", "erledigt");   // 2 j. ouvrés, en retard
  await vg("auftrag", 3, "banc:v2", "verwaltung", "2026-11-30T08:00:00Z", "2026-12-01T09:00:00Z", "2026-12-02", "fakt_da");    // 1 j., à temps
  await vg("unfall", 2, "banc:v3", "qm", "2026-11-27T08:00:00Z", "2026-12-01T09:00:00Z", null, "erledigt");                   // ven. → mar. : 2 j., sans Frist
  // pas comptées : fermée pour un autre motif ; hors fenêtre
  await vg("unfall", 1, "banc:v4", "einsatzleitung", "2026-11-30T08:00:00Z", "2026-12-01T09:00:00Z", "2026-12-01", "signal_weg");
  await vg("auftrag", 3, "banc:v5", "verwaltung", "2026-09-30T08:00:00Z", "2026-10-01T09:00:00Z", "2026-10-01", "erledigt");
  // ouvertes
  await vg("auftrag", 2, "banc:o1", "verwaltung", "2026-11-28T08:00:00Z", null, "2026-12-01", null);
  await vg("unfall", 2, "banc:o2", "qm", "2026-12-02T08:00:00Z", null, "2026-12-10", null);
  await vg("auftrag", 1, "banc:o3", "einsatzleitung", "2026-11-18T08:00:00Z", null, "2026-11-20", null);
  await vg("unfall", 1, "banc:o4", "einsatzleitung", "2026-11-20T08:00:00Z", null, "2026-11-25", null);
  // gestes du moteur : 2 fakt_da + 1 signal_weg comptés ; simulé, par la Leitung, hors fenêtre : non
  await akt("banc:a1", "2026-12-01T10:00:00Z", "motor", "fakt_da");
  await akt("banc:a2", "2026-12-02T10:00:00Z", "motor", "fakt_da");
  await akt("banc:a3", "2026-12-03T10:00:00Z", "motor", "signal_weg");
  await akt("banc:a4", "2026-12-03T10:00:00Z", "motor", "fakt_da", true);
  await akt("banc:a5", "2026-12-03T10:00:00Z", KONTEN.chefin.sub, "erledigt");
  await akt("banc:a6", "2026-10-03T10:00:00Z", "motor", "fakt_da");
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① portes", () => {
  it("clé absente : 55000 ; clé AN : non-Leitung 42501 ; p_tage 0 / 91 : 22023", async () => {
    expect(await messung()).toMatch(/^55000 /);
    await schalter({ [CLE]: "an" });
    for (const k of ["ma", "teamleiter", "lohn"]) expect(await messung(k), k).toMatch(/^42501 /);
    expect(await messung("chefin", 0)).toMatch(/^22023 /);
    expect(await messung("chefin", 91)).toMatch(/^22023 /);
  });
});

describe("② les nombres", () => {
  let r;
  beforeAll(async () => { await schalter({ [CLE]: "an" }); r = await messung(); });
  it("fenêtre et total : 3 étapes faites, médiane 2 jours ouvrés, 1 sur 2 dans les temps", () => {
    expect(r).toMatchObject({ tage: 30, von: "2026-11-04", bis: "2026-12-03" });
    expect(r.gesamt).toEqual({ n: 3, median_wt: 2, mit_frist: 2, im_soll: 1 });
  });
  it("par fonction : faites, délais, dans les temps, ouvertes, en retard", () => {
    const f = Object.fromEntries(r.funktionen.map((x) => [x.funktion_id, x]));
    expect(f.verwaltung).toEqual({ funktion_id: "verwaltung", n: 2, median_wt: 1, mittel_wt: 1.5, mit_frist: 2, im_soll: 1, offen: 1, ueberfaellig: 1 });
    expect(f.qm).toEqual({ funktion_id: "qm", n: 1, median_wt: 2, mittel_wt: 2, mit_frist: 0, im_soll: 0, offen: 1, ueberfaellig: 0 });
    expect(f.einsatzleitung).toEqual({ funktion_id: "einsatzleitung", n: 0, median_wt: null, mittel_wt: null, mit_frist: 0, im_soll: 0, offen: 2, ueberfaellig: 2 });
  });
  it("par étape (Ablauf, nr) ; goulots : d'abord les retards ouverts, puis le délai", () => {
    expect(r.schritte).toEqual([
      { ablauf_id: "auftrag", nr: 3, funktion_id: "verwaltung", n: 2, median_wt: 1, mittel_wt: 1.5, mit_frist: 2, im_soll: 1 },
      { ablauf_id: "unfall", nr: 2, funktion_id: "qm", n: 1, median_wt: 2, mittel_wt: 2, mit_frist: 0, im_soll: 0 }]);
    expect(r.engpaesse.map((e) => e.funktion_id)).toEqual(["einsatzleitung", "verwaltung", "qm"]);
  });
  it("signaux fermés automatiquement : réels, par le moteur, dans la fenêtre, par motif", () => {
    expect(r.auto_geschlossen).toBe(3);
    expect(r.auto_gruende).toEqual({ fakt_da: 2, signal_weg: 1 });
  });
  it("rien d'une personne : ni porteur, ni Anlass, ni uuid", () => {
    expect(J(r)).not.toMatch(/banc:|[0-9a-f]{8}-[0-9a-f]{4}-|traeger|anlass/);
  });
});

describe("③ la fenêtre de Berlin", () => {
  it("00:30 à Berlin le premier jour compte ; 23:30 la veille non", async () => {
    await schalter({ [CLE]: "an" });
    const n0 = (await messung()).gesamt.n;
    await vg("auftrag", 4, "banc:w1", "verwaltung", "2026-11-02T08:00:00Z", "2026-11-03T23:30:00Z", null, "erledigt");   // 04.11. 00:30 Berlin
    await vg("auftrag", 4, "banc:w2", "verwaltung", "2026-11-02T08:00:00Z", "2026-11-03T22:30:00Z", null, "erledigt");   // 03.11. 23:30 Berlin
    expect((await messung()).gesamt.n).toBe(n0 + 1);
  });
});

// M9 (03.12) M-2 (20261203000300, revue M3 non bloquante) : goulot, fermetures séparées, plafond, funktion_id null, inverse
describe("⑤ M-2", () => {
  const M2 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261203000300_netz_messung_2.sql"), "utf8");
  const M2INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261203000300_netz_messung_2_inverse.sql"), "utf8");
  const M1 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261203000100_netz_messung.sql"), "utf8");
  const koerper = (sql) => { const i = sql.indexOf("create or replace function public.netz_messung(p_tage int default 30)");
    const a = sql.indexOf("as $$", i) + 5; return sql.slice(a, sql.indexOf("$$;", a)); };
  const live = async () => (await eins("select prosrc s from pg_proc where oid = 'public.netz_messung(int)'::regprocedure")).s;
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  it("(1) une fonction sans retard, au délai médian 0, n'est pas un goulot", async () => {
    await vg("lager", 1, "banc:g1", "lager_pruefen", "2026-12-03T07:00:00Z", "2026-12-03T09:00:00Z", null, "erledigt");   // même jour : 0 j.
    const r = await messung("chefin", 1);
    expect(r.funktionen.find((f) => f.funktion_id === "lager_pruefen")).toMatchObject({ n: 1, median_wt: 0, ueberfaellig: 0 });
    expect(r.engpaesse.map((e) => e.funktion_id)).toEqual(["einsatzleitung", "verwaltung"]);
  });
  it("(3) étapes et propositions fermées par le moteur : comptées à part", async () => {
    await q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, signal, stufe, schutz, simuliert, zustand,
      erstellt_am, erledigt_am, erledigt_von, grund, vorschlag_id) values ('banc:v-a1', 'schliessen', 'banc', 1, 'banc:v-a1', 'glocke:banc', 3,
      'kunde', false, 'ausgefuehrt', '2026-12-03T10:00:00Z', '2026-12-03T10:00:00Z', 'motor', 'fakt_da', gen_random_uuid())`);
    const r = await messung();
    expect([r.auto_geschlossen, r.auto_vorschlaege, r.auto_gruende]).toEqual([3, 1, { fakt_da: 2, signal_weg: 1 }]);
  });
  it("(6) une étape sans fonction : funktion_id null partout (schritte comme funktionen)", async () => {
    await vg("ohne", 1, "banc:f1", null, "2026-12-01T08:00:00Z", "2026-12-02T09:00:00Z", null, "erledigt");
    const r = await messung();
    expect(r.schritte.find((x) => x.ablauf_id === "ohne").funktion_id).toBeNull();
    expect(r.funktionen.some((x) => x.funktion_id === null)).toBe(true);
    expect(JSON.stringify(r)).not.toMatch(/"funktion_id":""/);
  });
  it("(4) au plus 20 000 étapes faites lues (les plus récentes) ; gekappt le dit", async () => {
    expect((await messung("chefin", 1)).gekappt).toBe(false);
    await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, frist, eroeffnet_am, stand, geschlossen_am, geschlossen_von, grund)
      select 'masse', 1, 'banc:m' || g, 'motor', 'masse_f', null, '2026-12-03T06:00:00Z', 'geschlossen', '2026-12-03T06:00:00Z'::timestamptz + g * interval '1 ms', 'motor', 'erledigt'
        from generate_series(1, 20001) g`);
    const r = await messung("chefin", 1);
    expect(r.gekappt).toBe(true);
    expect(r.gesamt.n).toBe(20000);
    await q("update public.netz_motor_vorgaenge set grund = 'signal_weg' where ablauf_id = 'masse'");   // hors mesure pour la suite
  }, 300_000);
  it("inverse M-2 : 55000 sous la clé ; clé AUS : le corps de 000100 à l'octet ; la migration se rejoue", async () => {
    expect(await live()).toBe(koerper(M2));
    await expect(db.exec(M2INV)).rejects.toMatchObject({ code: "55000" });
    await ohne(CLE);
    await db.exec(M2INV);
    expect(await live()).toBe(koerper(M1));
    await db.exec(M2);
    expect(await live()).toBe(koerper(M2));
  });
});

describe("④ objets, inverse", () => {
  it("SECURITY DEFINER, search_path '' ; netz_messung : authenticated ; les aides : service_role seul", async () => {
    const m = await q(`select p.proname n, p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('anon', p.oid, 'execute') anon from pg_proc p where p.pronamespace = 'public'::regnamespace
        and p.proname in ('netz_messung', 'netz_messung_an', 'netz_messung_werktage') order by 1`);
    expect(m.map((x) => x.n)).toEqual(["netz_messung", "netz_messung_an", "netz_messung_werktage"]);
    for (const x of m) { expect(x.d, x.n).toBe(true); expect(x.c, x.n).toEqual(['search_path=""']); expect(x.anon, x.n).toBe(false); }
    expect(m.map((x) => x.auth)).toEqual([true, false, false]);
  });
  it("jours ouvrés RP : week-end et Noël exclus", async () => {
    expect((await eins("select public.netz_messung_werktage('2026-12-23', '2026-12-28') r")).r).toBe(2);   // 24, 28 (25, 26 fériés ; 27 dimanche)
    expect((await eins("select public.netz_messung_werktage('2026-12-05', '2026-12-04') r")).r).toBeNull();
  });
  it("inverse : 55000 sous la clé ; clé AUS : les fonctions tombent", async () => {
    await schalter({ [CLE]: "an" });
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await ohne(CLE);
    await db.exec(INV);
    expect((await eins("select to_regprocedure('public.netz_messung(int)') r")).r).toBeNull();
  });
});
