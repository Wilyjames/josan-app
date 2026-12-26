// ============================================================
//  PROFIL-DEV (06.12) — LOT 1 « DESTINATAIRES PAR PROFIL COCKPIT » : 20261206120500 (clé netz:profil_empfang_1206). PGlite.
//  DONNÉES : les modèles prod (ids, fonctions, titres : fixtures/ablaeufe-prod-20261128-schutz.json), la carte read_from prod
//  (fixtures/carte-prod-20261205-0810.json), les comptes de banc (_welt.js) — aucune personne réelle, aucune donnée de paie.
//   ① le fichier = le générateur : corps EN VIGUEUR + lignes « -- lot P1 » ; l'inverse = les corps d'hier à l'octet
//   ② clé AUS : la même batterie (écrire, lire le porteur, inscrire un relais, moteur, niveaux) rend À L'OCTET ce que rend
//      l'arbre SANS la migration (md5 imprimé) ; la RPC de lecture répond 55000
//   ③ clé AN : `profil` accepté (liste fermée), refusé hors liste / GF ; sans profil l'étape d'hier ; garde Lohn
//   ④ membres = comptes Disposition actifs (drole ou droles) ; la RPC ne rend qu'un nombre
//   ⑤ R3 : un membre du profil de l'étape n lit le porteur de n + 1 et inscrit son relais ; un autre compte : 42501
//   ⑥ moteur : paliers 1–2 → membres ; 3–4 inchangés ; profil sans membre → la Leitung ; clé AUS : l'entrée telle quelle
//   ⑦ M3 (a) : netz_motor_stufe et netz_motor_schutz rendent les MÊMES niveaux, clé AN avec un profil sur CHAQUE étape,
//      comme clé AUS sans profil — tout le catalogue × 4 actions (Lohn et Geld ≤ 1 inchangés)
//   ⑧ M3 (b) : le jumeau (netz_zwilling_verlauf, netz_verteilung_zustand, netz_leitstand) lit une étape à profil sans erreur
//   ⑨ inverse : 55000 sous la clé, 55000 tant qu'un profil est posé ; sinon les corps d'hier, les fonctions retirées ; 0 DELETE
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { SPAETER_1224 } from "./_spaeter1224.js";   // 26.12 : le générateur se compare au corps de sa date
import { P1_FUNKTIONEN, P1_ZEILEN, mitP1Zeilen } from "./_profil-empfang-zeilen.js";
import { p1Bloecke, P1_MIGRATION } from "../../../../scripts/profil-lot1-gen.mjs";
const P2_MIGRATION = "20261207070500_netz_profil_teile.sql";   // M3-P2 (07.12) : lot 2, posé après (hier : —)
const P3_MIGRATION = "20261207120700_netz_profil_verteilung.sql";   // M3-P3 (07.12) : lot 3 (fonctions netz_profil_verteilung_*), posé après — hors du monde du lot 1 (hier : —)
const V3_MIGRATIONEN = ["20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql"];   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste (hier : —)   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
const SP_MIGRATION = "20261207210500_netz_schritt_profil.sql";   // M3-NS (07.12) : étape du moteur à profil, exige le lot 2 — hors du monde du lot 1 (hier : —)

const J = (x) => JSON.stringify(x);
const CLE = "netz:profil_empfang_1206";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${P1_MIGRATION}`);
const INV = lies(`supabase/rollback/${P1_MIGRATION.replace(".sql", "_inverse.sql")}`);
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const KARTE = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/carte-prod-20261205-0810.json"));
const HEUTE = "2026-12-07";   // un lundi
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const ELEMENTE = PROD.flatMap((a) => [{ a: a.id, n: null }, ...a.schritte.map((s, i) => ({ a: a.id, n: s.nr ?? i + 1 }))]);
const sub = (k) => KONTEN[k].sub;
const md5 = (x) => crypto.createHash("md5").update(typeof x === "string" ? x : J(x)).digest("hex");
const neutral = (x) => J(x).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>")
  .replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}(:\d{2})?)?/g, "<zeit>");

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const eins = async (sql, p) => (await q(sql, p))[0];
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  const roh = async (sql, p) => { try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, eins, als, roh, schalter, ohne };
};

const FUNKTIONEN = [...new Set(PROD.flatMap((a) => a.schritte.map((s) => s.funktion_id)))];
const DOSSIER = "funktion_folge:banc_p1:anlass_1";
const ketten = (profil) => [{ id: DOSSIER, kette: "funktion_folge",
  kontext: { folge: { modell: { id: "banc_p1", version: 1, name: "Banc P1" }, schritte: [
    { nr: 1, funktion_id: "verwaltung", funktion_name: "Verwaltung", titel: "Antrag aufnehmen", frist_werktage: 1, ...(profil ? { profil } : {}) },
    { nr: 2, funktion_id: "einsatzleitung", funktion_name: "Einsatzleitung", titel: "Termin abstimmen", frist_werktage: 1 }] }, anlass: "Anlass 1" },
  schritte: [{ code: "folge_1", stand: "erledigt", rang: 1 }, { code: "folge_2", stand: "offen" }] }];
const TODOS = [
  { id: `kette:${DOSSIER}:folge_1`, status: "erledigt", refTabelle: "ketten", refId: DOSSIER, besitzerRolle: "teamleiter" },
  { id: `kette:${DOSSIER}:folge_2`, status: "zugewiesen", refTabelle: "ketten", refId: DOSSIER, abhaengigVon: `kette:${DOSSIER}:folge_1` }];

async function seed(db) {
  const { q, schalter, ohne } = helfer(db);
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter(KARTE);
  await ohne(CLE);
  for (const [i, f] of FUNKTIONEN.entries()) {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3) on conflict do nothing", [f, f, i + 1]);
  }
  // porteurs du jour : verwaltung = le compte verwaltung ; einsatzleitung (= leitung_funktion du moteur) = le compte einsatzleiter
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'verwaltung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'einsatzleitung', 'haupt', '2026-01-01', null)`,
  [sub("verwaltung"), sub("einsatzleiter")]);
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
      [a.id, a.name, J(a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: 1 })))]);
  }
  // un deuxième membre du profil Teamleiter, par droles (multi-profils) ; le profil Fahrgemeinschaft : son seul compte inactif
  await q("update public.profiles set droles = array['kraftstoff', 'teamleiter'] where id = $1", [sub("kraftstoff")]);
  await q("update public.profiles set aktiv = false where id = $1", [sub("fahrgemeinschaft")]);
}
const zustandSetzen = async (db, profil) => {
  const { q } = helfer(db);
  await q(`insert into public.app_state (key, value) values ('state:ketten', $1), ('state:koordination', $2)
    on conflict (key) do update set value = excluded.value`, [J(ketten(profil)), J({ todos: TODOS })]);
};

const MODELL = (schritte, version = null) => ({ id: "banc_p1", name: "Banc P1", ...(version ? { version } : {}), schritte });
const S = (nr, funktion_id, extra = {}) => ({ nr, funktion_id, titel: `Schritt ${nr}`, frist_werktage: 1, ...extra });

/** La batterie « hier » : tout ce que le lot touche, lu dans un monde (clé AUS). */
async function batterie(db) {
  const H = helfer(db);
  const r = {};
  r.schreiben_ok = await H.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL([S(1, "verwaltung"), S(2, "einsatzleitung")]))]);
  r.schreiben_profil = await H.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL([S(1, "verwaltung", { profil: "teamleiter" })], 1))]);
  r.schreiben_bureau = await H.als("teamleiter", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL([S(1, "verwaltung")], 1))]);
  await zustandSetzen(db, "teamleiter");
  r.empf_leitung = await H.als("chefin", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE]);
  r.empf_traeger = await H.als("verwaltung", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE]);
  r.empf_mitglied = await H.als("teamleiter", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE]);
  r.eintragen_mitglied = await H.als("teamleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER]);
  r.eintragen_fremd = await H.als("statistiker", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER]);
  r.stufen = (await H.eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 'k', k.k, 'r', public.netz_motor_stufe(k.k, e.a, e.n, null, false))
      order by e.o, k.o), '[]'::jsonb) r from jsonb_to_recordset($1::jsonb) e(a text, n int, o int)
      cross join unnest($2::text[]) with ordinality k(k, o)`, [J(ELEMENTE.map((x, i) => ({ ...x, o: i }))), AKT])).r;
  r.schutz = (await H.eins(`select coalesce(jsonb_agg(public.netz_motor_schutz(e.a, e.n, null) order by e.o), '[]'::jsonb) r
      from jsonb_to_recordset($1::jsonb) e(a text, n int, o int)`, [J(ELEMENTE.map((x, i) => ({ ...x, o: i })))])).r;
  r.empfaenger = [];
  for (const p of [1, 2, 3, 4]) r.empfaenger.push(await H.roh("select public.netz_motor_empfaenger($1, 'verwaltung', $2::date) r", [p, HEUTE]));
  r.ticken = neutral(await H.roh("select public.netz_motor_ticken() r"));
  r.aktionen = neutral((await H.q("select aktion, ablauf_id, nr, palier, stufe, zustand, empfaenger from public.netz_motor_aktionen order by ablauf_id, nr, aktion, palier")));
  return JSON.parse(neutral(r));
}

/** Une relance (erinnern, palier p) de l'étape nr de banc_p1, exécutée par le « Ja » de la Leitung, mode test du moteur
 *  levé DANS une transaction annulée (rien ne reste) → les destinataires des cloches posées. */
async function geklingelt(db, palier, nr) {
  const H = helfer(db);
  await db.exec("begin");
  try {
    await H.q("create or replace function public.netz_motor_testmodus() returns boolean language sql stable set search_path = '' as $$ select false $$");
    const v = (await H.eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, frist)
      values ('banc_p1', $1, 'banc:p1', 'motor', 'verwaltung', $2::date - 10) returning id`, [nr, HEUTE])).id;
    const a = (await H.eins(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, stufe, zustand)
      values ($1, 'erinnern', $2, 'banc_p1', $3, 'banc:p1', $4, 3, 'vorgeschlagen') returning id`, [`erinnern:banc:${nr}:${palier}`, v, nr, palier])).id;
    const r = (await H.eins("select public.netz_motor_ausfuehren($1, $2) r", [a, sub("chefin")])).r;
    const e = (await H.q("select empfaenger_id from public.notifications where quelle_id = 'netz:motor:' || $1::text order by empfaenger_id", [a])).map((x) => x.empfaenger_id);
    return r === "ausgefuehrt" ? e : `${r}`;
  } finally { await db.exec("rollback"); }
}

let W; let B; let HW; let aus; let base;
beforeAll(async () => {
  [W, B] = await Promise.all([weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...SPAETER_1224, "20261216400100_jumeau_nr_grenze.sql", "20261208023000_netz_dossier_profil_aktuell.sql", P2_MIGRATION, P3_MIGRATION, SP_MIGRATION, ...V3_MIGRATIONEN] }), weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...SPAETER_1224, "20261216400100_jumeau_nr_grenze.sql", "20261208023000_netz_dossier_profil_aktuell.sql", P1_MIGRATION, P2_MIGRATION, P3_MIGRATION, SP_MIGRATION, ...V3_MIGRATIONEN] })]);   // M3-P2 (07.12) : le lot 2 (20261207070500) repose les cinq corps après le lot 1 — hors du monde du lot 1 (hier : sans « ohne ») ; M3-P3 : + le lot 3 (hier : sans P3_MIGRATION)   // lot DP (08.12) : + 20261208023000 (repose deux corps du lot 2 et netz_motor_dossiers, exige les lots 1 et 2) — ajout de liste   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  await seed(W); await seed(B);
  HW = helfer(W);
}, 240_000);
afterAll(async () => { await W?.close(); await B?.close(); });

describe("① le fichier = le générateur", () => {
  it("migration : corps en vigueur + lignes « -- lot P1 » ; inverse : corps d'hier", async () => {
    const { neu, alt } = await p1Bloecke(B);
    expect(MIG).toContain(neu);
    expect(INV).toContain(alt);
    for (const [name, sig] of Object.entries(P1_FUNKTIONEN)) {
      const vorher = (await B.query("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).rows[0].s;
      const nachher = (await W.query("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).rows[0].s;
      expect(nachher, name).toBe(mitP1Zeilen(name, vorher));
      // chaque ligne neuve ou changée porte la marque, et rien d'autre ne change
      const neuZ = nachher.split("\n").filter((l) => !vorher.split("\n").includes(l));
      expect(neuZ.length, name).toBe(P1_ZEILEN.filter((z) => z.funktion === name).length);
      for (const l of neuZ) expect(l, name).toContain("-- lot P1");
    }
  });
  it("droits identiques sur les cinq corps (create or replace)", async () => {
    for (const sig of Object.values(P1_FUNKTIONEN)) {
      const acl = async (db) => (await db.query("select proacl::text a, prosecdef d, proconfig::text c from pg_proc where oid = $1::regprocedure", [sig])).rows[0];
      expect(await acl(W), sig).toEqual(await acl(B));
    }
  });
  it("aucune table, 0 DELETE, minute 05", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\bcreate table\b|\balter table\b|\bdelete from\b|\bdrop\b|\btruncate\b/i);
    expect(Number(P1_MIGRATION.slice(10, 12)) % 15).toBeGreaterThanOrEqual(2);
    expect(Number(P1_MIGRATION.slice(10, 12)) % 15).toBeLessThanOrEqual(9);
  });
});

describe("② clé AUS = l'arbre d'hier à l'octet", () => {
  it("la batterie rend la même chose avec et sans la migration (md5)", async () => {
    base = await batterie(B);
    aus = await batterie(W);
    expect(aus).toEqual(base);
    expect(md5(aus)).toBe(md5(base));
    console.log(`[P1] md5 batterie AUS = ${md5(aus)} (sans migration : ${md5(base)})`);
    // ce que disait hier : le champ « profil » est inconnu ; un compte Bureau qui ne porte pas l'étape n : 42501
    expect(aus.schreiben_profil).toMatch(/^22023 .*„profil“/);
    expect(aus.empf_mitglied).toMatch(/^42501 /);
    expect(aus.eintragen_mitglied).toMatch(/^42501 /);
  });
  it("les fonctions du lot sont neutres", async () => {
    expect(await HW.roh("select public.netz_profil_empfaenger(1, 'urlaub_antrag', 1, $1::date, array[$2::uuid]) r", [HEUTE, sub("verwaltung")])).toEqual([sub("verwaltung")]);
    expect(await HW.roh("select public.netz_profil_pruefen('x', 1, '{\"profil\": \"teamleiter\"}'::jsonb) r")).toBeNull();
    expect(await HW.roh("select public.netz_profil_traegt('{\"profil\": \"teamleiter\"}'::jsonb, $1) r", [sub("teamleiter")])).toBe(false);
    expect(await HW.als("teamleiter", "select public.netz_profil_empfang('teamleiter') r")).toMatch(/^55000 /);
    expect(await HW.als("chefin", "select public.netz_profil_empfang('teamleiter') r")).toMatch(/^55000 /);
  });
});

describe("③–⑥ clé AN", () => {
  beforeAll(async () => { await HW.schalter({ [CLE]: "an" }); });
  const schreiben = async (schritte, version, k = "chefin") => {
    const v = version ?? (await HW.eins("select version from public.tagesbericht_ablaeufe where id = 'banc_p1'"))?.version ?? null;
    return HW.als(k, "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL(schritte, v))]);
  };

  it("③ profil accepté et gardé ; sans profil l'étape d'hier ; hors liste et GF refusés", async () => {
    const r = await schreiben([S(1, "verwaltung", { profil: "teamleiter" }), S(2, "einsatzleitung")]);
    expect(r.schritte).toEqual([{ ...S(1, "verwaltung"), profil: "teamleiter" }, S(2, "einsatzleitung")]);
    expect(r.schritte[1]).not.toHaveProperty("profil");
    for (const p of ["chefin", "geschaeftsfuehrung", "mitarbeiter", "", 3]) {
      expect(await schreiben([S(1, "verwaltung", { profil: p })]), J(p)).toMatch(/^22023 .*Profil unbekannt/);
    }
    // profil null = sans profil
    const n = await schreiben([S(1, "verwaltung", { profil: null })]);
    expect(n.schritte[0]).not.toHaveProperty("profil");
    expect(await schreiben([S(1, "verwaltung", { profil: "teamleiter" })], null, "teamleiter")).toMatch(/^42501 /);
  });

  it("③ garde Lohn : une étape Lohn reste au Lohn, sauf la liste fermée", async () => {
    // fonction Lohn (personal_lohn) : un autre profil que lohn → refus ; lohn → permis
    expect(await schreiben([S(1, "personal_lohn", { profil: "verwaltung" })])).toMatch(/^22023 .*bleibt beim Lohn/);
    expect((await schreiben([S(1, "personal_lohn", { profil: "lohn" })])).schritte[0].profil).toBe("lohn");
    // la liste fermée, appliquée au modèle prod lui-même (id réel) : neueinstellung#3 → verwaltung, urlaub_antrag#1 → teamleiter refusé
    const prodSchreiben = async (id, edit) => {
      const a = await HW.eins("select version, name, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
      const schritte = a.schritte.map((s) => ({ ...s, ...(edit[s.nr] ? { profil: edit[s.nr] } : {}) }));
      return HW.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J({ id, name: a.name, version: a.version, schritte })]);
    };
    expect((await prodSchreiben("neueinstellung", { 3: "verwaltung" })).schritte[2].profil).toBe("verwaltung");
    expect(await prodSchreiben("neueinstellung", { 3: "material" })).toMatch(/^22023 .*bleibt beim Lohn/);
    expect(await prodSchreiben("urlaub_antrag", { 4: "teamleiter" })).toMatch(/^22023 .*bleibt beim Lohn/);
    // étape classée « paie » (Einstufung) sans fonction Lohn : même juge
    await HW.q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
      values ('schritt', 'urlaub_antrag#1', 'paie', 'banc P1', md5('banc'))
      on conflict (art, element) do update set kategorie = 'paie'`);
    expect(await prodSchreiben("urlaub_antrag", { 1: "teamleiter" })).toMatch(/^22023 .*bleibt beim Lohn/);   // réponse du 07.12 : VW + TL = parties parallèles (lot 2) ; seul, TL reste hors liste
    expect((await prodSchreiben("urlaub_antrag", { 1: "verwaltung" })).schritte[0].profil).toBe("verwaltung");   // réponse du 07.12 : la Verwaltung reste
    expect((await prodSchreiben("urlaub_antrag", { 1: "lohn" })).schritte[0].profil).toBe("lohn");
    // la liste fermée elle-même
    const erlaubt = await HW.roh("select array_agg(x order by x) r from unnest(array['monatsabschluss_lohn#2:lnb','urlaub_antrag#1:teamleiter','urlaub_antrag#3:teamleiter','vorschuss#2:master','urlaub_antrag#2:einsatzleiter']) x where public.netz_profil_lohn_erlaubt(split_part(x, '#', 1), split_part(split_part(x, '#', 2), ':', 1)::int, split_part(x, ':', 2))");
    expect(erlaubt).toEqual(["monatsabschluss_lohn#2:lnb", "urlaub_antrag#2:einsatzleiter", "vorschuss#2:master"]);
    expect(await HW.roh("select public.netz_profil_lohn_erlaubt('urlaub_antrag', 3, 'verwaltung') r")).toBe(true);
  });

  it("④ membres : comptes Disposition actifs, drole ou droles ; la RPC ne rend qu'un nombre", async () => {
    expect(await HW.roh("select public.netz_profil_mitglieder('teamleiter') r")).toEqual([sub("teamleiter"), sub("kraftstoff")].sort());
    expect(await HW.roh("select public.netz_profil_mitglieder('fahrgemeinschaft') r")).toEqual([]);
    expect(await HW.roh("select public.netz_profil_mitglieder('chefin') r")).toEqual([]);
    expect(await HW.als("verwaltung", "select public.netz_profil_empfang('teamleiter') r")).toEqual({ profil: "teamleiter", anzahl: 2, besetzt: true });
    expect(await HW.als("verwaltung", "select public.netz_profil_empfang('fahrgemeinschaft') r")).toEqual({ profil: "fahrgemeinschaft", anzahl: 0, besetzt: false });
    expect(await HW.als("verwaltung", "select public.netz_profil_empfang('chefin') r")).toMatch(/^22023 /);
    expect(await HW.als("ma", "select public.netz_profil_empfang('teamleiter') r")).toMatch(/^42501 /);
    expect(await HW.als("inaktiv", "select public.netz_profil_empfang('teamleiter') r")).toMatch(/^42501 /);
    for (const f of ["netz_profil_mitglieder(text)", "netz_profil_empfaenger(int,text,int,date,uuid[])", "netz_profil_traegt(jsonb,uuid)", "netz_profil_pruefen(text,int,jsonb)"]) {
      expect(await HW.roh(`select has_function_privilege('authenticated', 'public.${f}', 'execute') r`), f).toBe(false);
    }
  });

  it("⑤ R3 : un membre du profil de l'étape n transmet ; un autre compte non", async () => {
    await zustandSetzen(W, "teamleiter");
    const e = await HW.als("teamleiter", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE]);
    expect(e).toMatchObject({ funktion_id: "einsatzleitung", besetzt: true, empfaenger: [sub("einsatzleiter")] });
    expect(await HW.als("kraftstoff", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE])).toMatchObject({ besetzt: true });
    expect(await HW.als("statistiker", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE])).toMatch(/^42501 /);
    expect(await HW.als("statistiker", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER])).toMatch(/^42501 /);
    expect(await HW.als("teamleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER])).toMatchObject({ eingetragen: 2, unveraendert: false });
    // étape sans profil : la règle d'hier (le porteur seul)
    await zustandSetzen(W, null);
    expect(await HW.als("teamleiter", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE])).toMatch(/^42501 /);
    expect(await HW.als("verwaltung", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE])).toMatchObject({ besetzt: true });
  });

  it("⑥ moteur : paliers 1–2 → membres, 3–4 inchangés, profil sans membre → Leitung", async () => {
    await schreiben([S(1, "verwaltung", { profil: "teamleiter" }), S(2, "verwaltung", { profil: "fahrgemeinschaft" }), S(3, "verwaltung")]);
    const vorab = `array['${sub("verwaltung")}']::uuid[]`;
    const pe = (p, nr) => HW.roh(`select public.netz_profil_empfaenger($1, 'banc_p1', $2, $3::date, ${vorab}) r`, [p, nr, HEUTE]);
    const mitglieder = [sub("teamleiter"), sub("kraftstoff")].sort();
    expect(await pe(1, 1)).toEqual(mitglieder);
    expect(await pe(2, 1)).toEqual(mitglieder);
    expect(await pe(3, 1)).toEqual([sub("verwaltung")]);
    expect(await pe(4, 1)).toEqual([sub("verwaltung")]);
    const leitung = await HW.roh("select public.netz_motor_empfaenger(3, null, $1::date) r", [HEUTE]);
    expect(leitung).toEqual([sub("einsatzleiter")]);
    expect(await pe(1, 2)).toEqual(leitung);
    expect(await pe(2, 2)).toEqual(leitung);
    expect(await pe(1, 3)).toEqual([sub("verwaltung")]);   // sans profil : tel quel
    expect(await pe(1, 9)).toEqual([sub("verwaltung")]);
    // le geste réel (« Ja » de la Leitung) : une relance au palier 1 sonne chez TOUS les membres ; profil sans membre : la Leitung
    expect(await geklingelt(W, 1, 1)).toEqual(mitglieder);
    expect(await geklingelt(W, 2, 1)).toEqual(mitglieder);
    expect(await geklingelt(W, 1, 2)).toEqual(leitung);
    expect(await geklingelt(W, 1, 3)).toEqual([sub("verwaltung")]);
    // le moteur tourne avec une étape à profil, sans erreur
    expect(String(await HW.roh("select public.netz_motor_ticken() r"))).not.toMatch(/^[0-9A-Z]{5} /);
  });

  it("⑦ M3 (a) : mêmes niveaux, profil sur chaque étape, clé AN = clé AUS sans profil", async () => {
    const profile = ["lohn", "einsatzleiter", "verwaltung", "teamleiter", "master", "qm"];
    await HW.q(`update public.tagesbericht_ablaeufe a set schritte = (select jsonb_agg(s || jsonb_build_object('profil', ($1::text[])[1 + ((s ->> 'nr')::int % 6)]) order by (s ->> 'nr')::int)
      from jsonb_array_elements(a.schritte) s) where a.id = any ($2::text[])`, [profile, PROD.map((a) => a.id)]);
    const n = await HW.eins("select count(*)::int n from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = any ($1::text[]) and s ? 'profil'", [PROD.map((a) => a.id)]);
    expect(n.n).toBe(ELEMENTE.filter((e) => e.n != null).length);
    const r = await batterie(W);
    expect(r.stufen).toEqual(base.stufen);
    expect(r.schutz).toEqual(base.schutz);
    console.log(`[P1] md5 niveaux (catalogue × 4 actions) AUS = ${md5(base.stufen)} · AN avec profils = ${md5(r.stufen)} ; schutz ${md5(base.schutz)} = ${md5(r.schutz)}`);
    const paie = ELEMENTE.flatMap((e, i) => AKT.map((k, j) => ({ e, k, s: r.stufen[i * 4 + j] }))).filter((x) => x.s.r && x.s.r.schutz === "paie");
    for (const x of paie) expect(x.s.r.stufe, J(x)).toBeLessThanOrEqual(1);
  });

  it("⑧ M3 (b) : le jumeau lit une étape à profil sans erreur", async () => {
    await schreiben([S(1, "verwaltung", { profil: "teamleiter" }), S(2, "verwaltung", { profil: "fahrgemeinschaft" }), S(3, "verwaltung")]);
    const lesen = [
      ["chefin", "select public.netz_zwilling_verlauf(30) r"],
      ["chefin", `select public.netz_leitstand('${HEUTE}'::date) r`],
      [null, "select public.netz_verteilung_zustand() r"],
      ["chefin", "select public.tagesbericht_ablaeufe_lesen() r"],
    ];
    for (const [k, sql] of lesen) {
      const r = k ? await HW.als(k, sql) : await HW.roh(sql);
      // une clé éteinte dans la carte prod (55000) est une réponse d'hier ; une panne (XX000, 42883, 22P02 …) ne l'est pas
      if (typeof r === "string") expect(r, sql).toMatch(/^(55000|42501) /);
      else expect(r, sql).not.toBeNull();
    }
    const modelle = await HW.als("chefin", "select public.tagesbericht_ablaeufe_lesen() r");
    expect(J(modelle)).toContain('"profil":"teamleiter"');
  });
});

describe("⑨ inverse", () => {
  it("55000 sous la clé ; 55000 tant qu'un profil est posé ; sinon les corps d'hier et rien d'autre", async () => {
    const spiel = async () => { try { await W.exec(INV); return "ok"; } catch (e) { return `${e.code} ${e.message}`; } };
    expect(await spiel()).toMatch(/^55000 .*an$/);
    await HW.ohne(CLE);
    expect(await spiel()).toMatch(/^55000 .*Profil/);
    await HW.q(`update public.tagesbericht_ablaeufe a set schritte = (select jsonb_agg(s - 'profil' order by (s ->> 'nr')::int) from jsonb_array_elements(a.schritte) s)`);
    expect(await spiel()).toBe("ok");
    for (const sig of Object.values(P1_FUNKTIONEN)) {
      const s = async (db) => (await db.query("select prosrc s, proacl::text a from pg_proc where oid = $1::regprocedure", [sig])).rows[0];
      expect(await s(W), sig).toEqual(await s(B));
    }
    expect((await HW.eins("select count(*)::int n from pg_proc where proname like 'netz_profil_%'")).n).toBe(0);
    // re-aller : la migration se rejoue
    await W.exec(MIG);
    expect((await HW.eins("select count(*)::int n from pg_proc where proname like 'netz_profil_%'")).n).toBe(8);
  });
});
