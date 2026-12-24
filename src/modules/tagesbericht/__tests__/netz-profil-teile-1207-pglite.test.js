// ============================================================
//  M3-P2 (07.12) — LOT 2 « PARTIES PARALLÈLES » : 20261207070500 (clé netz:profil_teile_1206). PGlite.
//  DONNÉES : les modèles prod (fixtures/ablaeufe-prod-20261128-schutz.json), la carte read_from prod
//  (fixtures/carte-prod-20261205-0810.json), les comptes de banc (_welt.js) — aucune personne réelle, aucune donnée de paie.
//   ① le fichier = le générateur : corps EN VIGUEUR (lot 1) + lignes « -- lot P2 » ; l'inverse = les corps et aides d'avant
//   ② clés AUS : la même batterie rend À L'OCTET ce que rend l'arbre SANS la migration (md5 imprimé)
//   ③ clé AN : `teile` accepté (2–4, profils distincts de la liste, titre, frist), refusé sinon ; sans `teile` l'étape d'avant
//   ④ garde Lohn par partie : urlaub_antrag#1 et #3 → teamleiter seulement comme PARTIE
//   ⑤ (a) la garde Lohn juge l'IDENTITÉ de l'étape : déplacer ne trompe plus (le lot 1 seul se laissait tromper)
//   ⑥ relais : un membre d'une partie transmet ; l'étape n'est faite que quand TOUTES les parties le sont ; relais vers une
//      étape à parties
//   ⑦ moteur : paliers 1–2 → les destinataires de chaque partie ; 3–4 inchangés
//   ⑧ (b) profil vide : la tâche (client, `leitung`) et la cloche (moteur) vont à la MÊME personne ; sans porteur : la GF
//   ⑨ niveaux : catalogue × 4 actions, parties partout = clé AUS sans parties (Lohn et Geld ≤ 1)
//   ⑩ le jumeau (verlauf, leitstand, verteilung, simulation client) lit une étape à parties sans erreur
//   ⑪ inverse
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { P2_FUNKTIONEN, P2_ZEILEN, mitP2Zeilen } from "./_profil-teile-zeilen.js";
import { p2Bloecke, P2_MIGRATION, P2_LOT1_HELFER } from "../../../../scripts/profil-lot2-gen.mjs";

const J = (x) => JSON.stringify(x);
const CLE = "netz:profil_teile_1206";
const CLE1 = "netz:profil_empfang_1206";
const P1_MIGRATION = "20261206120500_netz_profil_empfang.sql";
// 24.12. (FONCTIONS-2, COORD 20:42) : 003900 enlève exprès les plafonds du moteur (ordre du Chef). Cet essai compare les corps FIGÉS du 07.12, écrits avec
// ces plafonds : 003900 reste hors de ses deux mondes. Le moteur sans plafond a son propre essai : netz-ohne-obergrenze-1224-pglite.
const MOTOR_OHNE_GRENZE = "20261224003900_netz_motor_ohne_obergrenze_1224.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${P2_MIGRATION}`);
const INV = lies(`supabase/rollback/${P2_MIGRATION.replace(".sql", "_inverse.sql")}`);
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const KARTE = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/carte-prod-20261205-0810.json"));
const HEUTE = "2026-12-07";   // un lundi
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const ELEMENTE = PROD.flatMap((a) => [{ a: a.id, n: null }, ...a.schritte.map((s, i) => ({ a: a.id, n: s.nr ?? i + 1 }))]);
const sub = (k) => KONTEN[k].sub;
/** Les md5 imprimés ; P2_MD5=<fichier> : aussi écrits dans ce fichier (le rapport de pose les recopie). */
const zeigen = (z) => { console.log(z); if (process.env.P2_MD5) fs.appendFileSync(process.env.P2_MD5, `${z}\n`); };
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
const DOSSIER = "funktion_folge:banc_p2:anlass_1";
const TEILE = [{ profil: "teamleiter", titel: "Teil Teamleitung", frist_werktage: 1 }, { profil: "verwaltung", titel: "Teil Verwaltung", frist_werktage: 2 }];
const A = (n, rest = "") => `kette:${DOSSIER}:folge_${n}${rest}`;
/** Le dossier : étape 1 à parties (TL + VW), étape 2 Einsatzleitung, étape 3 à parties (TL + Fahrgemeinschaft vide). */
const ketten = (teile = true) => [{ id: DOSSIER, kette: "funktion_folge",
  kontext: { folge: { modell: { id: "banc_p2", version: 1, name: "Banc P2" }, schritte: [
    { nr: 1, funktion_id: "verwaltung", funktion_name: "Verwaltung", titel: "Antrag aufnehmen", frist_werktage: 1, ...(teile ? { teile: TEILE } : {}) },
    { nr: 2, funktion_id: "einsatzleitung", funktion_name: "Einsatzleitung", titel: "Termin abstimmen", frist_werktage: 1 },
    { nr: 3, funktion_id: "verwaltung", funktion_name: "Verwaltung", titel: "Abschluss", frist_werktage: 1,
      ...(teile ? { teile: [TEILE[0], { profil: "fahrgemeinschaft", titel: "Teil Fahrgemeinschaft", frist_werktage: 1 }] } : {}) }] }, anlass: "Anlass 1" },
  schritte: [{ code: "folge_1", stand: "erledigt", rang: 1 }, { code: "folge_2", stand: "offen" }, { code: "folge_3", stand: "offen" }] }];
const todos = ({ teil2 = "zugewiesen", folge2 = "erledigt", mitTeil3 = true } = {}) => [
  { id: A(1, ":teil_1"), status: "erledigt", refTabelle: "ketten", refId: DOSSIER, besitzerRolle: "teamleiter" },
  { id: A(1, ":teil_2"), status: teil2, refTabelle: "ketten", refId: DOSSIER, besitzerRolle: "verwaltung" },
  { id: A(2), status: folge2, refTabelle: "ketten", refId: DOSSIER, besitzerId: sub("einsatzleiter"), abhaengigVon: A(1, ":teil_2") },
  ...(mitTeil3 ? [{ id: A(3, ":teil_1"), status: "zugewiesen", refTabelle: "ketten", refId: DOSSIER, besitzerRolle: "teamleiter", abhaengigVon: A(2) },
    { id: A(3, ":teil_2"), status: "zugewiesen", refTabelle: "ketten", refId: DOSSIER, besitzerId: sub("einsatzleiter"), abhaengigVon: A(2) }] : [])];

async function seed(db) {
  const { q, schalter, ohne } = helfer(db);
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter(KARTE);
  await ohne(CLE); await ohne(CLE1);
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
  // un deuxième membre du profil Teamleiter, par droles ; le profil Fahrgemeinschaft : son seul compte inactif
  await q("update public.profiles set droles = array['kraftstoff', 'teamleiter'] where id = $1", [sub("kraftstoff")]);
  await q("update public.profiles set aktiv = false where id = $1", [sub("fahrgemeinschaft")]);
}
const zustandSetzen = async (db, { teile = true, ...t } = {}) => {
  const { q } = helfer(db);
  await q(`insert into public.app_state (key, value) values ('state:ketten', $1), ('state:koordination', $2)
    on conflict (key) do update set value = excluded.value`, [J(ketten(teile)), J({ todos: todos(t) })]);
};

const MODELL = (schritte, version = null) => ({ id: "banc_p2", name: "Banc P2", ...(version ? { version } : {}), schritte });
const S = (nr, funktion_id, extra = {}) => ({ nr, funktion_id, titel: `Schritt ${nr}`, frist_werktage: 1, ...extra });

/** La batterie « avant » : tout ce que le lot touche (et ce que le lot 1 touchait), lu dans un monde (clés AUS). */
async function batterie(db) {
  const H = helfer(db);
  const r = {};
  r.schreiben_ok = await H.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL([S(1, "verwaltung"), S(2, "einsatzleitung")]))]);
  r.schreiben_teile = await H.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL([S(1, "verwaltung", { teile: TEILE })], 1))]);
  r.schreiben_profil = await H.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL([S(1, "verwaltung", { profil: "teamleiter" })], 1))]);
  r.schreiben_lohn = await H.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J({ id: "urlaub_antrag", name: "x", version: 1,
    schritte: PROD.find((a) => a.id === "urlaub_antrag").schritte.map((s, i) => ({ nr: i + 1, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: 1, ...(i === 0 ? { profil: "teamleiter" } : {}) })) })]);
  r.schreiben_bureau = await H.als("teamleiter", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL([S(1, "verwaltung")], 1))]);
  await zustandSetzen(db, { teil2: "erledigt" });
  r.empf_leitung = await H.als("chefin", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE]);
  r.empf_traeger = await H.als("verwaltung", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE]);
  r.empf_teil = await H.als("teamleiter", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE]);
  r.eintragen_traeger = await H.als("verwaltung", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER]);
  r.eintragen_teil = await H.als("teamleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER]);
  r.eintragen_2 = await H.als("einsatzleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 2) r", [DOSSIER]);
  r.eintragen_fremd = await H.als("statistiker", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER]);
  r.profil_empfang = await H.als("verwaltung", "select public.netz_profil_empfang('fahrgemeinschaft') r");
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

/** Une relance (erinnern, palier p) de l'étape nr de banc_p2, exécutée par le « Ja » de la Leitung, mode test levé DANS une
 *  transaction annulée (rien ne reste) → les destinataires des cloches posées. `vorher` : SQL joué d'abord (annulé aussi). */
async function geklingelt(db, palier, nr, vorher = null) {
  const H = helfer(db);
  await db.exec("begin");
  try {
    if (vorher) await H.q(vorher);
    await H.q("create or replace function public.netz_motor_testmodus() returns boolean language sql stable set search_path = '' as $$ select false $$");
    const v = (await H.eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, frist)
      values ('banc_p2', $1, 'banc:p2', 'motor', 'verwaltung', $2::date - 10) returning id`, [nr, HEUTE])).id;
    const a = (await H.eins(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, stufe, zustand)
      values ($1, 'erinnern', $2, 'banc_p2', $3, 'banc:p2', $4, 3, 'vorgeschlagen') returning id`, [`erinnern:banc:${nr}:${palier}`, v, nr, palier])).id;
    const r = (await H.eins("select public.netz_motor_ausfuehren($1, $2) r", [a, sub("chefin")])).r;
    const e = (await H.q("select empfaenger_id from public.notifications where quelle_id = 'netz:motor:' || $1::text order by empfaenger_id", [a])).map((x) => x.empfaenger_id);
    return r === "ausgefuehrt" ? e : `${r}`;
  } finally { await db.exec("rollback"); }
}

let W; let B; let HW; let HB; let aus; let base;
beforeAll(async () => {
  // rot-o (11.12, PIN) : + 20261208034000/034100 (Zwilling « mein Fokus » : exigent 201990, 20261207210500 et netz_schritt_profil_offen des lots écartés de ce monde) — elles sortent avec eux, ajout de liste comme 162200f00f / 6c08d235ae ; aucune assertion touchée
  [W, B] = await Promise.all([weltAufbauen({ ohne: [MOTOR_OHNE_GRENZE, "20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", "20261216400100_jumeau_nr_grenze.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208023000_netz_dossier_profil_aktuell.sql"] }), weltAufbauen({ ohne: [MOTOR_OHNE_GRENZE, "20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", "20261216400100_jumeau_nr_grenze.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", P2_MIGRATION, "20261207210500_netz_schritt_profil.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208023000_netz_dossier_profil_aktuell.sql"] })]);   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste ; W aussi : la liste fermée du lot 2 est comptée ici (9 / 11), la v3 l'élargit (banc netz-profil-verteilung-v3-1208)   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  await seed(W); await seed(B);
  HW = helfer(W); HB = helfer(B);
}, 240_000);
afterAll(async () => { await W?.close(); await B?.close(); });

describe("① le fichier = le générateur", () => {
  it("migration : corps en vigueur (lot 1) + lignes « -- lot P2 » ; inverse : corps et aides d'avant", async () => {
    const { neu, alt } = await p2Bloecke(B);
    expect(MIG).toContain(neu);
    expect(INV).toContain(alt);
    for (const [name, sig] of Object.entries(P2_FUNKTIONEN)) {
      const vorher = (await B.query("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).rows[0].s;
      const nachher = (await W.query("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).rows[0].s;
      expect(nachher, name).toBe(mitP2Zeilen(name, vorher));
      const vz = vorher.split("\n");
      const neuZ = nachher.split("\n").filter((l) => !vz.includes(l));
      expect(neuZ.length, name).toBe(P2_ZEILEN.filter((z) => z.funktion === name).length);
      for (const l of neuZ) expect(l, name).toContain("-- lot P2");
    }
  });
  it("droits identiques sur les cinq corps et les trois aides du lot 1 (create or replace)", async () => {
    for (const sig of [...Object.values(P2_FUNKTIONEN), ...Object.values(P2_LOT1_HELFER)]) {
      const acl = async (db) => (await db.query("select proacl::text a, prosecdef d, proconfig::text c from pg_proc where oid = $1::regprocedure", [sig])).rows[0];
      expect(await acl(W), sig).toEqual(await acl(B));
    }
    for (const r of await HW.q("select p.oid::regprocedure::text f from pg_proc p where p.proname like 'netz_teile_%'")) {
      expect(await HW.roh(`select has_function_privilege('authenticated', '${r.f}', 'execute') r`), r.f).toBe(false);
      expect(await HW.roh(`select has_function_privilege('anon', '${r.f}', 'execute') r`), r.f).toBe(false);
    }
  });
  it("aucune table, 0 DELETE, minute %15 ∈ [2..9], après le lot 1", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\bcreate table\b|\balter table\b|\bdelete from\b|\bdrop\b|\btruncate\b/i);
    expect(Number(P2_MIGRATION.slice(10, 12)) % 15).toBeGreaterThanOrEqual(2);
    expect(Number(P2_MIGRATION.slice(10, 12)) % 15).toBeLessThanOrEqual(9);
    expect(P2_MIGRATION > P1_MIGRATION).toBe(true);
  });
});

describe("② clés AUS = l'arbre d'avant à l'octet", () => {
  it("la batterie rend la même chose avec et sans la migration (md5)", async () => {
    base = await batterie(B);
    aus = await batterie(W);
    expect(aus).toEqual(base);
    expect(md5(aus)).toBe(md5(base));
    zeigen(`[P2] md5 batterie AUS = ${md5(aus)} (sans migration : ${md5(base)})`);
    expect(aus.schreiben_teile).toMatch(/^22023 .*„teile“/);
    expect(aus.schreiben_profil).toMatch(/^22023 .*„profil“/);
    expect(aus.empf_teil).toMatch(/^42501 /);
    expect(aus.eintragen_teil).toMatch(/^42501 /);
    expect(aus.profil_empfang).toMatch(/^55000 /);
  });
  it("lot 1 AN, lot 2 AUS : `teile` refusé comme hier ; la clé du lot 2 seule n'allume rien", async () => {
    await HW.schalter({ [CLE]: "an" });
    expect(await HW.roh("select public.netz_teile_an() r")).toBe(false);
    expect(await HW.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL([S(1, "verwaltung", { teile: TEILE })]))])).toMatch(/^22023 .*„teile“/);
    await HW.ohne(CLE);
    await HW.schalter({ [CLE1]: "an" });
    expect(await HW.roh("select public.netz_teile_an() r")).toBe(false);
    expect(await HW.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL([S(1, "verwaltung", { teile: TEILE })]))])).toMatch(/^22023 .*„teile“/);
    expect(await HW.roh("select public.netz_teile_empfaenger(1, 'urlaub_antrag', 1, $1::date, array[$2::uuid]) r", [HEUTE, sub("verwaltung")])).toEqual([sub("verwaltung")]);
    await HW.ohne(CLE1);
  });
});

describe("③–⑩ clés AN", () => {
  beforeAll(async () => { await HW.schalter({ [CLE]: "an", [CLE1]: "an" }); await HB.schalter({ [CLE1]: "an" }); });
  const schreiben = async (schritte, version, k = "chefin", H = HW) => {
    const v = version ?? (await H.eins("select version from public.tagesbericht_ablaeufe where id = 'banc_p2'"))?.version ?? null;
    return H.als(k, "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(MODELL(schritte, v))]);
  };
  const prodSchreiben = async (id, edit, H = HW, ordnung = null) => {
    const a = await H.eins("select version, name, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
    const quelle = ordnung ? ordnung.map((n) => a.schritte[n - 1]) : a.schritte;
    const schritte = quelle.map((s, i) => { const x = { ...s, nr: i + 1, ...(edit[i + 1] || {}) }; delete x.profil; delete x.teile; return { ...x, ...(edit[i + 1] || {}) }; });
    return H.als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J({ id, name: a.name, version: a.version, schritte })]);
  };

  it("③ teile accepté et gardé ; sans teile l'étape d'avant ; formes refusées", async () => {
    const r = await schreiben([S(1, "verwaltung", { teile: [{ ...TEILE[0], titel: "  Teil Teamleitung " }, TEILE[1]] }), S(2, "einsatzleitung")]);
    expect(r.schritte).toEqual([{ ...S(1, "verwaltung"), teile: TEILE }, S(2, "einsatzleitung")]);
    expect(r.schritte[1]).not.toHaveProperty("teile");
    const falsch = {
      ein_teil: [TEILE[0]], fuenf: ["teamleiter", "verwaltung", "qm", "lnb", "master"].map((p) => ({ ...TEILE[0], profil: p })),
      doppelt: [TEILE[0], { ...TEILE[1], profil: "teamleiter" }], gf: [TEILE[0], { ...TEILE[1], profil: "chefin" }],
      feld: [TEILE[0], { ...TEILE[1], link: "x" }], titel: [TEILE[0], { ...TEILE[1], titel: " " }], frist: [TEILE[0], { ...TEILE[1], frist_werktage: 31 }],
      frist_bruch: [TEILE[0], { ...TEILE[1], frist_werktage: 1.5 }], kein_array: { a: 1 },
    };
    for (const [k, teile] of Object.entries(falsch)) expect(await schreiben([S(1, "verwaltung", { teile })]), k).toMatch(/^22023 /);
    expect(await schreiben([S(1, "verwaltung", { profil: "qm", teile: TEILE })])).toMatch(/^22023 .*nicht beides/);
    expect((await schreiben([S(1, "verwaltung", { teile: null })])).schritte[0]).not.toHaveProperty("teile");
    expect(await schreiben([S(1, "verwaltung", { teile: TEILE })], null, "teamleiter")).toMatch(/^42501 /);
  });

  it("④ garde Lohn par partie : Urlaub 1 et 3 = VW + TL (TL seulement comme partie) ; le reste reste au Lohn", async () => {
    const vwTl = { teile: [{ profil: "verwaltung", titel: "Prüfen", frist_werktage: 1 }, { profil: "teamleiter", titel: "Teamleitung", frist_werktage: 1 }] };
    const ok = await prodSchreiben("urlaub_antrag", { 1: vwTl, 3: vwTl });
    expect(ok.schritte[0].teile.map((t) => t.profil)).toEqual(["verwaltung", "teamleiter"]);
    expect(ok.schritte[2].teile.map((t) => t.profil)).toEqual(["verwaltung", "teamleiter"]);
    expect(await prodSchreiben("urlaub_antrag", { 1: { profil: "teamleiter" } })).toMatch(/^22023 .*bleibt beim Lohn/);   // TL seul : jamais
    expect(await prodSchreiben("urlaub_antrag", { 2: { teile: [{ profil: "einsatzleiter", titel: "a", frist_werktage: 1 }, { profil: "teamleiter", titel: "b", frist_werktage: 1 }] } })).toMatch(/^22023 .*bleibt beim Lohn/);
    expect(await prodSchreiben("urlaub_antrag", { 4: { teile: [{ profil: "lohn", titel: "a", frist_werktage: 1 }, { profil: "verwaltung", titel: "b", frist_werktage: 1 }] } })).toMatch(/^22023 .*bleibt beim Lohn/);
    expect((await prodSchreiben("urlaub_antrag", { 4: { teile: [{ profil: "lohn", titel: "a", frist_werktage: 1 }, { profil: "verwaltung", titel: "b", frist_werktage: 1 }].slice(0, 1).concat([{ profil: "teamleiter", titel: "c", frist_werktage: 1 }]) } }))).toMatch(/^22023 .*bleibt beim Lohn/);
    // Rechnung schreiben (Baustellenende 3, Storno 4, Vom Einsatz 4) = LN + PM : pas une étape Lohn, permis
    const lnPm = { teile: [{ profil: "lnb", titel: "LN", frist_werktage: 1 }, { profil: "projektmanager", titel: "PM", frist_werktage: 1 }] };
    expect((await prodSchreiben("baustellenende", { 3: lnPm })).schritte[2].teile.map((t) => t.profil)).toEqual(["lnb", "projektmanager"]);
    expect((await prodSchreiben("storno_ausgangsrechnung", { 4: lnPm })).schritte[3].teile).toHaveLength(2);
    expect((await prodSchreiben("einsatz_zur_rechnung", { 4: lnPm })).schritte[3].teile).toHaveLength(2);
    // la liste fermée elle-même (identité), comme partie et comme étape
    const darf = (id, nr, p, teil) => HW.roh(`select public.netz_teile_lohn_darf($1, (select s from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s
      where a.id = $1 and (s ->> 'nr')::int = $2), $3, $4) r`, [id, nr, p, teil]);
    expect(await darf("urlaub_antrag", 1, "teamleiter", true)).toBe(true);
    expect(await darf("urlaub_antrag", 1, "teamleiter", false)).toBe(false);
    expect(await darf("urlaub_antrag", 3, "teamleiter", true)).toBe(true);
    expect(await darf("urlaub_antrag", 2, "teamleiter", true)).toBe(false);
    for (const [id, nr, p] of [["monatsabschluss_lohn", 2, "lnb"], ["monatsabschluss_lohn", 3, "kraftstoff"], ["monatsabschluss_lohn", 6, "master"],
      ["monatsabschluss_lohn", 7, "verwaltung"], ["urlaub_antrag", 1, "verwaltung"], ["urlaub_antrag", 2, "einsatzleiter"], ["urlaub_antrag", 3, "verwaltung"],
      ["vorschuss", 2, "master"], ["neueinstellung", 3, "verwaltung"]]) {
      expect(await darf(id, nr, p, false), `${id}#${nr}:${p}`).toBe(true);
    }
    expect((await HW.eins(`select count(*)::int n from unnest(public.netz_profil_liste()) p, public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s
      where public.netz_teile_lohn_darf(a.id, s, p, false) and p <> 'lohn'`)).n).toBe(9);
    expect((await HW.eins(`select count(*)::int n from unnest(public.netz_profil_liste()) p, public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s
      where public.netz_teile_lohn_darf(a.id, s, p, true) and p <> 'lohn'`)).n).toBe(11);
  });

  it("⑤ (a) garde Lohn par IDENTITÉ : un déplacement ne la trompe plus (le lot 1 seul se laissait tromper)", async () => {
    // Urlaub : étape 1 (VW, « Anträge … prüfen ») ← une AUTRE étape mise à sa place, au profil verwaltung
    const fremd = { funktion_id: "verwaltung", titel: "Etwas anderes erledigen", profil: "verwaltung" };
    const lot1 = await prodSchreiben("urlaub_antrag", { 1: fremd }, HB);
    expect(lot1.schritte[0].profil).toBe("verwaltung");   // lot 1 : la position #1 suffisait (le défaut corrigé)
    expect(await prodSchreiben("urlaub_antrag", { 1: fremd })).toMatch(/^22023 .*bleibt beim Lohn/);   // lot 2 : identité inconnue → refus
    // l'étape EL déplacée en tête garde son droit (identité), la VW déplacée en 2 aussi
    const r = await prodSchreiben("urlaub_antrag", { 1: { profil: "einsatzleiter" }, 2: { profil: "verwaltung" } }, HW, [2, 1, 3, 4]);
    expect(r.schritte.map((s) => s.profil || null)).toEqual(["einsatzleiter", "verwaltung", null, null]);
    expect(await prodSchreiben("urlaub_antrag", { 1: { profil: "einsatzleiter" }, 2: { profil: "verwaltung" } }, HB, [2, 1, 3, 4])).toMatch(/^22023 .*bleibt beim Lohn/);   // lot 1 : refus à tort
    // une étape paie DÉPLACÉE reste une étape Lohn (classe retrouvée par son empreinte)
    expect(await prodSchreiben("urlaub_antrag", { 1: { profil: "qm" } }, HW, [4, 1, 2, 3])).toMatch(/^22023 .*bleibt beim Lohn/);
    // remise en ordre
    await prodSchreiben("urlaub_antrag", {});
  });

  it("⑥ relais : un membre d'une partie transmet, quand TOUTES les parties sont faites ; vers une étape à parties", async () => {
    await zustandSetzen(W, { teil2: "zugewiesen" });
    const e = await HW.als("teamleiter", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE]);
    expect(e).toMatchObject({ funktion_id: "einsatzleitung", besetzt: true, empfaenger: [sub("einsatzleiter")] });
    expect(await HW.als("kraftstoff", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE])).toMatchObject({ besetzt: true });
    expect(await HW.als("statistiker", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE])).toMatch(/^42501 /);
    // une partie encore ouverte : rien d'inscrit
    expect(await HW.als("teamleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER])).toMatch(/^22023 .*noch nicht erledigt/);
    expect(await HW.als("statistiker", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER])).toMatch(/^42501 /);
    // toutes faites : le relais (posé depuis la partie 2) s'inscrit — par un membre d'une partie ou par le porteur
    await zustandSetzen(W, { teil2: "erledigt" });
    expect(await HW.als("teamleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER])).toMatchObject({ eingetragen: 2, unveraendert: false });
    // vers l'étape 3 à parties : la tâche de sa partie 1, posée en relais de l'étape 2
    expect(await HW.als("einsatzleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 2) r", [DOSSIER])).toMatchObject({ eingetragen: 3, unveraendert: false });
    await zustandSetzen(W, { teil2: "erledigt", mitTeil3: false });
    expect(await HW.als("teamleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER])).toMatchObject({ eingetragen: 2 });
    expect(await HW.als("einsatzleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 2) r", [DOSSIER])).toMatch(/^22023 .*Weitergabe fehlt/);
    // un relais posé depuis une tâche étrangère : refusé
    await zustandSetzen(W, { teil2: "erledigt" });
    await HW.q(`update public.app_state set value = replace(value, '"abhaengigVon":"${A(1, ":teil_2")}"', '"abhaengigVon":"${A(1, ":teil_9")}"') where key = 'state:koordination'`);
    expect(await HW.als("teamleiter", "select public.tagesbericht_ablauf_weitergabe_eintragen($1, 1) r", [DOSSIER])).toMatch(/^22023 .*Weitergabe fehlt/);
    // le même dossier sans parties : la règle du lot 1 (le porteur seul)
    await zustandSetzen(W, { teile: false });
    expect(await HW.als("teamleiter", "select public.tagesbericht_ablauf_empfaenger('einsatzleitung', $1::date) r", [HEUTE])).toMatch(/^42501 /);
  });

  it("⑦ moteur : paliers 1–2 → les destinataires de CHAQUE partie ; 3–4 inchangés", async () => {
    await schreiben([S(1, "verwaltung", { teile: [TEILE[0], { ...TEILE[1], profil: "qm" }] }), S(2, "verwaltung", { teile: [TEILE[0], { ...TEILE[1], profil: "fahrgemeinschaft" }] }), S(3, "verwaltung")]);
    const vorab = `array['${sub("verwaltung")}']::uuid[]`;
    const te = (p, nr) => HW.roh(`select public.netz_teile_empfaenger($1, 'banc_p2', $2, $3::date, ${vorab}) r`, [p, nr, HEUTE]);
    const tl = [sub("teamleiter"), sub("kraftstoff")];
    const leitung = await HW.roh("select public.netz_motor_empfaenger(3, null, $1::date) r", [HEUTE]);
    expect(leitung).toEqual([sub("einsatzleiter")]);
    expect(await te(1, 1)).toEqual([...tl, sub("qm")].sort());
    expect(await te(2, 1)).toEqual([...tl, sub("qm")].sort());
    expect(await te(1, 2)).toEqual([...tl, ...leitung].sort());   // partie Fahrgemeinschaft vide → la Leitung
    expect(await te(3, 1)).toEqual([sub("verwaltung")]);
    expect(await te(4, 1)).toEqual([sub("verwaltung")]);
    expect(await te(1, 3)).toEqual([sub("verwaltung")]);   // sans parties : tel quel
    expect(await geklingelt(W, 1, 1)).toEqual([...tl, sub("qm")].sort());
    expect(await geklingelt(W, 2, 2)).toEqual([...tl, ...leitung].sort());
    expect(await geklingelt(W, 1, 3)).toEqual([sub("verwaltung")]);
    expect(String(await HW.roh("select public.netz_motor_ticken() r"))).not.toMatch(/^[0-9A-Z]{5} /);
  });

  it("⑧ (b) profil vide : tâche et cloche chez la MÊME personne (porteur Leitung) ; sans porteur : la Geschäftsführung", async () => {
    const { profilEmpfaengerAus } = await import("../ablauf.js");
    await schreiben([S(1, "verwaltung", { profil: "fahrgemeinschaft" }), S(2, "verwaltung")]);
    const antwort = await HW.als("verwaltung", "select public.netz_profil_empfang('fahrgemeinschaft') r");
    expect(antwort).toEqual({ profil: "fahrgemeinschaft", anzahl: 0, besetzt: false, leitung: sub("einsatzleiter") });
    const client = profilEmpfaengerAus(antwort, "fahrgemeinschaft");
    expect(client).toEqual({ id: sub("einsatzleiter"), ohneMitglied: true });
    const glocke = await geklingelt(W, 1, 1);
    expect(glocke).toEqual([client.id]);   // la même personne, des deux côtés
    // le lot 1 seul : tâche au rôle chefin, cloche au porteur — le défaut corrigé
    const lot1 = await HB.als("verwaltung", "select public.netz_profil_empfang('fahrgemeinschaft') r");
    expect(lot1).toEqual({ profil: "fahrgemeinschaft", anzahl: 0, besetzt: false });
    expect(profilEmpfaengerAus(lot1, "fahrgemeinschaft")).toEqual({ rolle: "chefin", ohneMitglied: true });
    // sans porteur de la Leitung : le client pose au rôle chefin, le moteur sonne les comptes GF actifs (jamais l'inactif)
    const ohneTraeger = "delete from public.tagesbericht_zuordnungen where funktion_id = 'einsatzleitung'";
    await W.exec("begin");
    try {
      await HW.q(ohneTraeger);
      await HW.q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub("verwaltung"), role: "authenticated" })]);
      await W.exec("set local role authenticated");
      const a2 = (await HW.q("select public.netz_profil_empfang('fahrgemeinschaft') r"))[0].r;
      expect(a2).toEqual({ profil: "fahrgemeinschaft", anzahl: 0, besetzt: false, leitung: null });
      expect(profilEmpfaengerAus(a2, "fahrgemeinschaft")).toEqual({ rolle: "chefin", ohneMitglied: true });
    } finally { await W.exec("rollback"); }
    expect(await geklingelt(W, 1, 1, ohneTraeger)).toEqual([sub("chefin")]);
    // profil occupé : la réponse du lot 1
    expect(await HW.als("verwaltung", "select public.netz_profil_empfang('teamleiter') r")).toEqual({ profil: "teamleiter", anzahl: 2, besetzt: true });
  });

  it("⑨ mêmes niveaux, parties sur chaque étape, clés AN = clés AUS sans parties", async () => {
    const paare = [["lohn", "verwaltung"], ["einsatzleiter", "teamleiter"], ["master", "qm"], ["lnb", "projektmanager"]];
    await HW.q(`update public.tagesbericht_ablaeufe a set schritte = (select jsonb_agg(s || jsonb_build_object('teile', jsonb_build_array(
        jsonb_build_object('profil', ($1::text[])[1 + 2 * ((s ->> 'nr')::int % 4)], 'titel', 'a', 'frist_werktage', 1),
        jsonb_build_object('profil', ($1::text[])[2 + 2 * ((s ->> 'nr')::int % 4)], 'titel', 'b', 'frist_werktage', 1))) order by (s ->> 'nr')::int)
      from jsonb_array_elements(a.schritte) s) where a.id = any ($2::text[])`, [paare.flat(), PROD.map((a) => a.id)]);
    const n = await HW.eins("select count(*)::int n from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = any ($1::text[]) and s ? 'teile'", [PROD.map((a) => a.id)]);
    expect(n.n).toBe(ELEMENTE.filter((e) => e.n != null).length);
    const r = await batterie(W);
    expect(r.stufen).toEqual(base.stufen);
    expect(r.schutz).toEqual(base.schutz);
    zeigen(`[P2] md5 niveaux (catalogue × 4 actions) AUS = ${md5(base.stufen)} · AN avec parties = ${md5(r.stufen)} ; schutz ${md5(base.schutz)} = ${md5(r.schutz)}`);
    const paie = ELEMENTE.flatMap((e, i) => AKT.map((k, j) => ({ e, k, s: r.stufen[i * 4 + j] }))).filter((x) => x.s.r && ["paie", "geld"].includes(x.s.r.schutz));
    for (const x of paie) expect(x.s.r.stufe, J(x)).toBeLessThanOrEqual(1);
  });

  it("⑩ le jumeau lit une étape à parties sans erreur", async () => {
    await schreiben([S(1, "verwaltung", { teile: TEILE }), S(2, "verwaltung")]);
    const lesen = [
      ["chefin", "select public.netz_zwilling_verlauf(30) r"],
      ["chefin", `select public.netz_leitstand('${HEUTE}'::date) r`],
      [null, "select public.netz_verteilung_zustand() r"],
      ["chefin", "select public.tagesbericht_ablaeufe_lesen() r"],
    ];
    for (const [k, sql] of lesen) {
      const r = k ? await HW.als(k, sql) : await HW.roh(sql);
      if (typeof r === "string") expect(r, sql).toMatch(/^(55000|42501) /);
      else expect(r, sql).not.toBeNull();
    }
    expect(J(await HW.als("chefin", "select public.tagesbericht_ablaeufe_lesen() r"))).toContain('"teile":[{"titel":"Teil Teamleitung","profil":"teamleiter","frist_werktage":1}');
    // la simulation du jumeau (client) rejoue le verlauf du serveur (étapes à parties comprises) sans lever
    const { rejoue } = await import("../../../lib/zwilling/reglerSimulation.js");
    const verlauf = await HW.als("chefin", "select public.netz_zwilling_verlauf(30) r");
    if (verlauf && typeof verlauf === "object") {
      // le jumeau compte une étape à parties comme UNE étape (niveau, échéance, paliers : ⑨) — il ne rend pas les parties
      expect((verlauf.ablaeufe || []).find((a) => a.id === "banc_p2").schritte.map((x) => x.nr)).toEqual([1, 2]);
      const ein = { werte: (verlauf.einstellungen && verlauf.einstellungen.werte) || {}, stufen: verlauf.stufen || [] };
      expect(() => rejoue(verlauf, ein, { stichtag: HEUTE })).not.toThrow();
    }
  });
});

describe("⑪ inverse", () => {
  it("55000 sous la clé ; 55000 tant qu'une partie est posée ; sinon les corps et aides d'avant, netz_teile_* retirées", async () => {
    vi.useRealTimers();
    const spiel = async () => { try { await W.exec(INV); return "ok"; } catch (e) { return `${e.code} ${e.message}`; } };
    expect(await spiel()).toMatch(/^55000 .*an$/);
    await HW.ohne(CLE);
    expect(await spiel()).toMatch(/^55000 .*Teile/);
    await HW.q(`update public.tagesbericht_ablaeufe a set schritte = (select jsonb_agg(s - 'teile' order by (s ->> 'nr')::int) from jsonb_array_elements(a.schritte) s)`);
    expect(await spiel()).toBe("ok");
    for (const sig of [...Object.values(P2_FUNKTIONEN), ...Object.values(P2_LOT1_HELFER)]) {
      const s = async (db) => (await db.query("select prosrc s, proacl::text a from pg_proc where oid = $1::regprocedure", [sig])).rows[0];
      expect(await s(W), sig).toEqual(await s(B));
    }
    expect((await HW.eins("select count(*)::int n from pg_proc where proname like 'netz_teile_%'")).n).toBe(0);
    await W.exec(MIG);
    expect((await HW.eins("select count(*)::int n from pg_proc where proname like 'netz_teile_%'")).n).toBe(12);
  });
});
