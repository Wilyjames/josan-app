// ============================================================
//  NETZ — LE MOTEUR CÔTÉ SERVEUR, RÉSERVES M3 SUR motor-2 (M9, lot « netz-motor-3 », 01.12.2026) :
//  20261201001500 (D motif AU, C réglage, A réouverture) et 20261201001600 (A Einspruch sur une fermeture, B coupure,
//  C plafond par destinataire et par jour / palier 4 / lissage, F relais simulé, G palier sans porte, H simulation).
//  Monde de la matrice RLS (toutes les migrations). DONNÉES INVENTÉES. Chaque cas est ROUGE sur motor-2 (sans 001500 /
//  001600) et VERT avec.
//   ⓪ diff des corps motor-2 → motor-3 (marqués), mêmes droits, 28 fonctions netz_motor_%, rien d'effacé ;
//   A « nein » sur une fermeture : l'étape reste ouverte ; reproposée sur un fait nouveau seulement ; arrêt explicite
//     (nicht_mehr_verfolgen) ; réouverture sans conflit d'unicité ;
//   B coupure de 3 h : l'Einspruch tient, le relais part, aucune cloche ressuscitée (quelle_id stables) ;
//   C 30 étapes en arriéré, GF de 2 puis 5 personnes : cloches par destinataire et par jour ≤ 3, palier 4 atteint ;
//   D table de libellés AU / HU/AU ; F relais simulé hors du plafond ; G palier sans porte repart ; H würde vorgeschlagen
//     ≠ würde läuten ; inverses.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";   // (le rouge se prouve en sortant 001500/001600 de l'arbre)
};
const N13 = lies("migrations", "20261201001300_netz_motor_schutz_stufen.sql");
const N14 = lies("migrations", "20261201001400_netz_motor_lauf_reserven.sql");
const T32 = lies("migrations", "20261201003200_netz_steuerung_tor.sql");
const T34 = lies("migrations", "20261201003400_netz_steuerung_4.sql");   // M9 (01.12) netz-steuerung-4 : les setters, garde par jeton (hier : absent)
const N35 = lies("migrations", "20261201003500_netz_motor_schutz_4.sql");   // M9 (01.12) netz-steuerung-4 (7) : schutz HU-AU / HU+AU (hier : absent)
const N36 = lies("migrations", "20261201003600_netz_motor_lauf_4.sql");   // M9 (01.12) netz-steuerung-4 (8) : ticken (hier : absent)
const N40 = lies("migrations", "20261201004000_netz_motor_lauf_6.sql");   // M9 (01.12) netz-steuerung-6 (3) : ticken, départage sans uuid (hier : absent)
const T39 = lies("migrations", "20261201003900_netz_steuerung_6.sql");
const E0510 = lies("migrations", "20261202000510_netz_echt_anwenden_2.sql");   // M9 (02.12) netz-echt-anwenden R2 : le setter redéfini en dernier (fusion de stufen_standard sous la décision) (hier : absent)   // M9 (01.12) netz-steuerung-6 (1)/(2) : le setter, refus uuid et testmodus=false (hier : absent)
/** M9 (01.12) netz-steuerung-4 : le corps en vigueur d'une fonction que motor-3 a posée, redéfinie depuis par 003500 / 003600 */
const N480 = lies("migrations", "20261202000480_netz_schutz_erweitert.sql");   // M9 (02.12) netz-schutz-erweitert : schutz reposée en dernier (hier : absent)
const P400 = lies("migrations", "20261202000400_netz_perf_lauf.sql");   // M9 (02.12) netz-perf : ticken, vorgang_oeffnen, ausfuehren redéfinies après (hier : absent)
const E0520 = lies("migrations", "20261202000520_netz_echt_alles.sql");   // M9 (02.12) netz-echt-alles : stufen_schutz, vorgang_oeffnen redéfinies en dernier (hier : absent)
const G2 = lies("migrations", "20261204100050_netz_eskalation.sql");   // (ligne suivante : M10 (04.12) lot T1)
const T1 = lies("migrations", "20261204200400_netz_schritt_ende.sql");   // M10 (04.12) lot T1 : ticken (corps G2 + lignes « -- lot T1 ») et netz_motor_dossiers reposés en dernier, clé netz:schritt_ende_1204 AUS (hier : absent)   // M10 (04.12) lot G2 : ticken reposé en dernier (corps de 000400 + lignes « -- lot G2 », clé zwilling:eskalation_1204 AUS) (hier : absent)
const T17M = lies("migrations", "20261204201950_netz_verantwortung_motor.sql");   // M10-A16 (04.12) intégration 6 : ticken et ausfuehren reposés en dernier (+ lignes « -- lot T17 ») (hier : absent)
const T14 = ["20261204200310_netz_kunde_stufe3.sql", "20261204200300_netz_paie_schritt.sql"].filter((f) => fs.existsSync(path.join(process.cwd(), "supabase/migrations", f))).map((f) => lies("migrations", f));   // M10-A3 (04.12) lot T14 : netz_motor_stufe et netz_motor_schutz reposées en dernier (hier : absent)
const T1G = lies("migrations", "20261204201990_netz_schritt_ende_greffe.sql");   // M40-T1G (04.12) lot T1-greffe : ticken, fakt_da, aktion_anlegen reposés en dernier (+ lignes « -- lot T1-greffe ») (hier : absent)
const K800 = lies("migrations", "20261204200800_netz_signal_kanal.sql");   // M10-A14 (04.12) lot t6b : netz_motor_ausfuehren redéfinie en dernier (hier : absent)
const P1 = lies("migrations", "20261206120500_netz_profil_empfang.sql");   // PROFIL (06.12) lot 1 : ticken et ausfuehren reposés en dernier (+ lignes « -- lot P1 ») (hier : absent)
const P2 = lies("migrations", "20261207070500_netz_profil_teile.sql");   // M3-P2 (07.12) lot 2 : ticken et ausfuehren reposés après le lot 1 (+ lignes « -- lot P2 ») — ajout à la chaîne (hier : absent)
const EF = lies("migrations", "20261208010500_netz_ende_fakten.sql");   // rot-c (10.12) : lot EF (08.12) — ticken et ausfuehren reposés après le lot 2 (+ lignes « -- lot EF ») — ajout à la chaîne (hier : absent)
const VE = lies("migrations", "20261208020500_netz_vorgang_eindeutig.sql");   // rot-c (10.12) : lot VE (08.12) — vorgang_oeffnen reposée en dernier (+ lignes « -- lot VE ») (hier : absent)
const DF = lies("migrations", "20261208022000_netz_dossier_frist_vorgaenger.sql");   // rot-c (10.12) : lot DF (08.12) — ticken reposé en dernier (corps EF + lignes « -- lot DF ») (hier : absent)
const DP = lies("migrations", "20261208023000_netz_dossier_profil_aktuell.sql");   // rot-c (10.12) : lot DP (08.12) — netz_motor_dossiers reposée en dernier (+ lignes « -- lot DP ») (hier : absent)
const posiert = (name, neu) => korpus(lies("migrations", "20261214121000_netz_schutz_einmal.sql"), name) ?? korpus(DP, name) ?? korpus(DF, name) ?? korpus(VE, name) ?? korpus(EF, name) ?? korpus(P2, name) ?? korpus(P1, name) ?? korpus(T1G, name) ?? korpus(T17M, name) ?? korpus(K800, name) ?? korpus(T1, name) ?? T14.map((t) => korpus(t, name)).find((k) => k != null) ?? korpus(G2, name) ?? korpus(E0520, name) ?? korpus(N480, name) ?? korpus(P400, name) ?? korpus(N40, name) ?? korpus(N36, name) ?? korpus(N35, name) ?? korpus(neu, name);   // M9 (01.12) netz-steuerung-6 : 004000 redéfinit ticken après 003600 (hier : sans N40)   // M9 (01.12) lot E : la garde de la Steuerung, posée après motor-3 (hier : absent)   // M9 (02.12) netz-perf × netz-schutz-erweitert : 000480 (schutz, stufe) puis 000400 (ticken, vorgang_oeffnen, ausfuehren), par numéro décroissant   // M10-A16c (04.12) intégration 6 : T14 (200310, 200300) entre T1 (200400) et G2 (100050), par numéro décroissant   // M10-A16c (04.12) intégration 6 : 201990 (T1-greffe) en tête, par numéro décroissant   // M10-A16c (04.12) intégration 6 : 200800 (t6b) entre 201950 et 200400
const N15 = lies("migrations", "20261201001500_netz_motor_schutz_einstellungen_3.sql");
const N16 = lies("migrations", "20261201001600_netz_motor_lauf_reserven_3.sql");
const I15 = lies("rollback", "20261201001500_netz_motor_schutz_einstellungen_3_inverse.sql");
const I16 = lies("rollback", "20261201001600_netz_motor_lauf_reserven_3_inverse.sql");
/** le corps (prosrc) d'une fonction tel qu'un fichier le pose */
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};
const NEU = {
  netz_motor_standard: [N13, N15], netz_motor_schutz: [N13, N15], netz_motor_vorgang_oeffnen: [N13, N15], netz_motor_ausfuehren: [N14, N16], netz_motor_ticken: [N14, N16],
  netz_motor_entscheiden: [N14, N16],
};

const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const GF = KONTEN.chefin.sub;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const heute = (t) => q("select set_config('tb.heute', $1, false)", [t]);
const ticken = async () => (await eins("select public.netz_motor_ticken() r")).r;
const glocken = async (an) => (await eins("select count(*)::int n from public.notifications where typ = 'netz_motor'" + (an ? " and empfaenger_id = $1" : ""), an ? [an] : [])).n;
const zaehle = async (t, w = "true", p) => (await eins(`select count(*)::int n from public.${t} where ${w}`, p)).n;
const ketten = (liste) => q(`insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value`,
  [JSON.stringify(liste.map(([modell, anlass, staende]) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge", abgebrochen: null,
    kontext: { anlass: "GEHEIM", folge: { modell: { id: modell, name: "x", version: 1 } } },
    schritte: staende.map((s, i) => ({ code: `folge_${i + 1}`, stand: s })) })))]);
const start = (ts, echt) => q(`update public.netz_motor_uhr set an_seit = $1, echt_seit = $2, letzter_lauf = now(),
  letzter_modus = $3 where id = 1`, [ts, echt ? ts : null, echt ? "echt" : "test"]);
const wt = async (tag, n) => (await eins("select public.netz_motor_werktage_plus($1::date, $2)::text d", [tag, n])).d;
const berlinHeute = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const vorgang = async (ablauf, anlass, nr = 1, frist = "2026-10-01") => (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
  values ($1, $2, $3, 'motor', 'verwaltung', $4, $5, now()) returning id`, [ablauf, nr, anlass, VW, frist])).id;
const rappels = (id, sim = false) => q(`select palier, zustand, empfaenger, stufe from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'erinnern' and simuliert = $2
  order by erstellt_am, palier`, [id, sim]);
const version = async () => (await eins("select version from public.netz_motor_einstellungen")).version;
const setzen = async (werte) => als("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', $2) r", [JSON.stringify(werte), await version()]);
async function ausgang(o) {
  await schalter({ "netz:motor_1201": "an", "netz:echtbetrieb_freigabe": "an", ...o });   // M9 (01.12) netz-steuerung-6 (1') : un passage réel exige la décision écrite depuis 004100 (hier : motor seule)
  await q(`update public.netz_motor_vorgaenge set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = $1, grund = 'banc' where stand = 'offen'`, [GF]);
  await q("update public.netz_motor_aktionen set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = now() where zustand in ('wartet', 'vorgeschlagen')");
  await q("update public.netz_motor_einstellungen set werte = werte - 'max_aktionen_pro_lauf' - 'max_glocken_pro_lauf' - 'max_glocken_pro_empfaenger_tag' where id = 1");
}
/** un passage « au jour simulé » : les gestes qu'il crée ou exécute portent l'heure de midi de ce jour (Berlin), comme en
 *  production où l'horloge et le jour avancent ensemble ; sans cela un deuxième passage le même jour simulé verrait le
 *  rappel de la veille réelle et monterait d'un palier de plus */
async function tickenAm(tag) {
  const t0 = (await eins("select clock_timestamp()::text t")).t;
  const r = await ticken();
  const t1 = (await eins("select clock_timestamp()::text t")).t;
  const mittag = (await eins("select (($1::date + time '12:00') at time zone 'Europe/Berlin')::text m", [tag])).m;
  await q("update public.netz_motor_aktionen set erstellt_am = $3 where erstellt_am between $1 and $2", [t0, t1, mittag]);
  await q("update public.netz_motor_aktionen set erledigt_am = $3 where erledigt_am between $1 and $2", [t0, t1, mittag]);
  return r;
}
/** la GF du banc : exactement n personnes (comptes inventés de la matrice, drole « chefin ») */
const POOL = ["chefin", "statistiker", "projektmanager", "kraftstoff", "material", "qm"];
async function gfSetzen(n) {
  for (const [i, k] of POOL.entries()) await q("update public.profiles set drole = $2 where id = $1", [KONTEN[k].sub, i < n ? "chefin" : k]);
  return (await eins("select public.netz_motor_empfaenger(4, 'verwaltung', $1::date) e", [berlinHeute()])).e;
}

beforeAll(async () => {
  // P1 (24.12) : + quatre migrations qui greffent en place une ligne dans les corps que ce banc compare au fichier : le délai réglé (900000), la mémoire en
  // cases (625000), le Stopp (206000), la garde du Planspiel (661000)
  db = await weltAufbauen({ ohne: ["20261216400100_jumeau_nr_grenze.sql", "20261221900000_planspiel_eingestellt_real.sql", "20261222125200_perf_netz_schutz_wort_1222.sql", "20261223625000_netz_schutz_memo_in_faechern_1223.sql", "20261223206000_zwilling_stopp_netz.sql", "20261223661000_planspiel_rechte_1223.sql"] });   // C1 (17.12) : 400100 (ADAPT-JUMEAU-2) réécrit EN PLACE (pg_get_functiondef) la borne « nr < 8 » de ausfuehren et ticken : hors de la règle « posé = le fichier », écartée du monde ; assertions inchangées
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await heute(berlinHeute());
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  const ab = (id, name, schritte) => q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing",
    [id, name, JSON.stringify(schritte)]);
  await ab("arbeitsunfall", "Arbeitsunfall", [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall aufnehmen", frist_werktage: 0 },
    { nr: 2, funktion_id: "verwaltung", titel: "BG melden", frist_werktage: 1 }]);
  await ab("bauabnahme", "Bauabnahme", [{ nr: 1, funktion_id: "verwaltung", titel: "Abnahme vorbereiten", frist_werktage: 1 }]);
  await ab("geraete_pruefung", "Geräteprüfung", [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 1 }]);
  await ab("fuhrpark_tuev", "Fuhrpark HU/AU", [{ nr: 1, funktion_id: "verwaltung", titel: "HU/AU-Termin vereinbaren", frist_werktage: 2 }]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · moteur, réserves M3 sur motor-2 (20261201001500, 001600)", () => {
  it("⓪ diff motor-2 → motor-3 : fonctions redéfinies marquées « netz-motor-3 », mêmes droits, 28 fonctions, rien d'effacé", async () => {
    const liste = {};
    for (const [name, [alt, neu]] of Object.entries(NEU)) {
      const jetzt = (await eins("select prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [name])).s;
      expect(jetzt, name).toBe(posiert(name, neu));   // M9 (01.12) netz-steuerung-4 : 003500 / 003600 redéfinissent après (hier : korpus(neu, name))
      const a = korpus(alt, name).split("\n"); const j = korpus(neu, name).split("\n");   // le diff motor-2 → motor-3 se lit dans les fichiers (hier : le corps posé)
      const weg = a.filter((l) => !j.includes(l)); const dazu = j.filter((l) => !a.includes(l));
      liste[name] = [weg.length, dazu.length];
      expect(dazu.some((l) => l.includes("M9 (01.12) netz-motor-3")), name).toBe(true);
      if (weg.length) expect(dazu.some((l) => /netz-motor-3[^\n]*\(hier : /.test(l)), name).toBe(true);
    }
    expect(Object.values(liste).every(([w, d]) => w + d > 0)).toBe(true);
    const fns = await q(`select p.oid::regprocedure::text s, p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname like 'netz\\_motor\\_%'`);
    // P1 (24.12) : 20261223141000 (« niemand ohne Person ») garde le corps d'avant de netz_motor_empfaenger sous un nom à part ; nommée ici, le compte de 28 reste
    const DAZU = ["netz_motor_empfaenger_basis"];
    expect(fns.filter((f) => DAZU.includes(f.s.split("(")[0])).length).toBe(1);
    expect(fns.filter((f) => !DAZU.includes(f.s.split("(")[0])).length).toBe(28);
    const rpc = ["netz_motor_lesen()", "netz_motor_entscheiden(uuid,text)", "netz_motor_stufe_setzen(text,text,text,integer,text)", "netz_motor_einstellungen_setzen(jsonb,text,integer)"];
    for (const f of fns) {
      expect(f, f.s).toMatchObject({ d: true, c: ['search_path=""'], anon: false });
      expect(f.auth, f.s).toBe(rpc.includes(f.s));
    }
    for (const m of [N15, N16]) {
      const code = m.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+|cron\.schedule|alter table [^\n]* (drop|alter) |tabellen_klassen|read_from/i);
      expect(code).not.toMatch(/(from|join|into|update)\s+public\.(lohn|urlaub|abwesen|zeitbefund|stundenzettel)/i);
    }
    expect((await eins(`select count(*)::int n from information_schema.columns where table_name = 'netz_motor_aktionen'
      and column_name in ('glocken_tag', 'fakt_weg_am')`)).n).toBe(2);
    expect(await ticken()).toEqual({ lauf: "aus" });   // clé AUS : rien ne tourne
    expect(await zaehle("netz_motor_vorgaenge")).toBe(0);
  });

  it("D · motif AU : « AU » seul = paie, « HU/AU » / « HU / AU » = pas paie ; l'Ablauf Fuhrpark HU/AU est suivi", async () => {
    await schalter({ "netz:motor_1201": "an", "netz:testmodus_1201": "an" });
    const kat = async (s) => (await eins("select public.netz_motor_schutz(null, null, $1) k", [s])).k;
    const TABELLE = [
      ["HU/AU fällig", null], ["HU / AU Termin", null], ["Fuhrpark HU/AU", null], ["HU/AU-Termin vereinbaren", null], ["hu /au", null],
      ["AU fehlt", "paie"], ["AU-Bescheinigung anfordern", "paie"], ["Arbeitsunfähigkeit melden", "paie"], ["glocke:au_fehlt", "paie"],
      ["Krankmeldung des Mitarbeiters erfassen und AU-Bescheinigung anfordern", "paie"], ["HU/AU und AU-Bescheinigung", "paie"],
      ["Bauabnahme", null], ["Ausgabe PSA", null], ["Baustelle aufräumen", null],
    ];
    const ist = [];
    for (const [l] of TABELLE) ist.push([l, await kat(l)]);
    expect(ist).toEqual(TABELLE);   // motor-2 : les cinq HU/AU en « paie »
    expect(await eins("select public.netz_motor_schutz('fuhrpark_tuev', 1, 'ereignis:fuhrpark:tuev_faellig') k")).toEqual({ k: null });
    expect((await eins("select public.netz_motor_stufe('erinnern', 'fuhrpark_tuev', 1, null, true) r")).r).toMatchObject({ stufe: 1, schutz: null });
    await start(new Date(Date.now() - 60_000).toISOString(), false);
    await ketten([["fuhrpark_tuev", "t1", ["offen"]]]);
    await ticken();
    expect(await zaehle("netz_motor_vorgaenge", "ablauf_id = 'fuhrpark_tuev'")).toBe(1);   // motor-2 : 0 (paie, pas même suivi)
    await ketten([]);
  });

  it("A · « nein » sur une fermeture : l'étape reste ouverte, reproposée sur un fait nouveau seulement ; arrêt explicite ; réouverture", async () => {
    await ausgang({ "netz:testmodus_1201": "aus", "netz:stufen_1201": "aus" });
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"testmodus\": false}'::jsonb where id = 1");
    await heute(berlinHeute());
    await start(new Date(Date.now() - 10 * 86_400_000).toISOString(), true);
    await ketten([["bauabnahme", "a1", ["offen"]]]);
    await ticken();
    const v = (await eins("select id, frist::text f from public.netz_motor_vorgaenge where anlass = 'a1'"));
    await ketten([["bauabnahme", "a1", ["erledigt"]]]);
    await ticken();
    const c1 = await eins("select id, zustand, schluessel from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'schliessen'", [v.id]);
    expect(c1).toMatchObject({ zustand: "vorgeschlagen", schluessel: `schliessen:vorgang:${v.id}` });
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'nein') r", [c1.id])).toEqual({ id: c1.id, zustand: "abgelehnt" });
    expect(await eins("select stand, grund from public.netz_motor_vorgaenge where id = $1", [v.id])).toEqual({ stand: "offen", grund: null });   // motor-2 : geschlossen, abgelehnt
    // le même fait, toujours là : rien de reproposé ; l'étape reste suivie (rappel au porteur après l'échéance)
    await heute(await wt(v.f, 1));
    await ticken();
    expect(await zaehle("netz_motor_aktionen", "vorgang_id = $1 and aktion = 'schliessen'", [v.id])).toBe(1);
    expect((await rappels(v.id)).map((a) => [a.palier, a.zustand])).toEqual([[1, "vorgeschlagen"]]);
    // FAIT NOUVEAU : l'étape rouverte au dossier (le fait est vu absent), puis refaite → la fermeture est reproposée
    await ketten([["bauabnahme", "a1", ["offen"]]]);
    await ticken();
    expect((await eins("select fakt_weg_am is not null w from public.netz_motor_aktionen where id = $1", [c1.id])).w).toBe(true);
    await ketten([["bauabnahme", "a1", ["erledigt"]]]);
    await ticken();
    const c2 = await eins("select id, zustand, schluessel, grund from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'schliessen' and id <> $2", [v.id, c1.id]);
    expect(c2).toEqual({ id: c2.id, zustand: "vorgeschlagen", schluessel: `schliessen:vorgang:${v.id}:1`, grund: "erledigt" });
    // ARRÊT EXPLICITE : nicht_mehr_verfolgen (le seul geste qui ferme sans fait observé)
    expect(await als("lnb", "select public.netz_motor_entscheiden($1, 'nicht_mehr_verfolgen') r", [c2.id])).toMatch(/^42501 /);
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'nicht_mehr_verfolgen') r", [c2.id]))
      .toEqual({ id: c2.id, zustand: "hinfaellig", vorgang: "geschlossen", grund: "nicht_verfolgt" });   // motor-2 : 22023
    expect(await eins("select stand, grund, geschlossen_von from public.netz_motor_vorgaenge where id = $1", [v.id]))
      .toEqual({ stand: "geschlossen", grund: "nicht_verfolgt", geschlossen_von: GF });
    expect(await zaehle("netz_motor_aktionen", "vorgang_id = $1 and zustand in ('vorgeschlagen', 'wartet')", [v.id])).toBe(0);
    expect(await eins("select zustand, grund, erledigt_von from public.netz_motor_aktionen where schluessel like $1", [`halt:vorgang:${v.id}:%`]))
      .toEqual({ zustand: "ausgefuehrt", grund: "nicht_verfolgt", erledigt_von: GF });
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'nicht_mehr_verfolgen') r", [c1.id])).toMatchObject({ vorgang: "geschlossen", grund: "nicht_verfolgt" });   // rejouable
    // l'observation ne rouvre pas une étape arrêtée
    await ketten([["bauabnahme", "a1", ["offen"]]]);
    await ticken(); await ticken();
    expect(await eins("select stand from public.netz_motor_vorgaenge where id = $1", [v.id])).toEqual({ stand: "geschlossen" });
    // RÉOUVERTURE (départ, relais) : la même ligne, sans conflit d'unicité ; un nouvel épisode (escalade, fermeture)
    expect(await eins("select public.netz_motor_vorgang_oeffnen('bauabnahme', 1, 'a1', null, 'dossier', null) id")).toEqual({ id: v.id });   // motor-2 : null
    expect(await eins("select stand, grund, geschlossen_am from public.netz_motor_vorgaenge where id = $1", [v.id])).toEqual({ stand: "offen", grund: "wieder_offen", geschlossen_am: null });
    expect(await zaehle("netz_motor_vorgaenge", "anlass = 'a1'")).toBe(1);
    await ketten([["bauabnahme", "a1", ["erledigt"]]]);
    await ticken();
    expect(await eins("select zustand, schluessel from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'schliessen' and zustand = 'vorgeschlagen'", [v.id]))
      .toMatchObject({ zustand: "vorgeschlagen", schluessel: expect.stringMatching(new RegExp(`^schliessen:vorgang:${v.id}:\\d+$`)) });
    await ketten([]);
  });

  it("B · coupure de 3 h : rien n'est remis à zéro — l'Einspruch tient, le relais part, aucune cloche ressuscitée", async () => {
    await ausgang({ "netz:testmodus_1201": "aus", "netz:stufen_1201": "an" });
    for (const [el, ak, st] of [["geraete_pruefung", "erinnern", 2], ["bauabnahme", "erinnern", 3], ["arbeitsunfall", "weitergeben", 2]]) {
      expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, $3, 'banc') r", [el, ak, st])).toMatchObject({ stufe: st });
    }
    const T = await wt(berlinHeute(), 1);
    await heute(T);
    const alt = new Date(Date.now() - 10 * 86_400_000).toISOString();
    await start(alt, true);
    await q("update public.netz_motor_uhr set stufen_seit = $1 where id = 1", [alt]);
    const v1 = await vorgang("geraete_pruefung", "b1");   // Einspruch sur son rappel
    const v3 = await vorgang("bauabnahme", "b3");   // rappel sonné puis retiré
    const k1 = (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am, stand, geschlossen_am, geschlossen_von, grund)
      values ('arbeitsunfall', 1, 'k1', 'motor', 'einsatzleitung', $1, '2026-10-01', now() - interval '2 days', 'geschlossen', now(), 'motor', 'erledigt') returning id`, [EL])).id;
    const rel = (await eins(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, stufe, zustand, faellig_ab)
      values ($1, 'weitergeben', $2, 'arbeitsunfall', 2, 'k1', 2, 'wartet', now() + interval '1 hour') returning id`, [`weitergeben:${k1}`, k1])).id;
    await tickenAm(T);
    const p1 = await eins("select id, zustand from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'erinnern'", [v1]);
    expect(p1.zustand).toBe("wartet");
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'nein') r", [p1.id])).toEqual({ id: p1.id, zustand: "eingespruch" });
    const r3 = await eins("select id, zustand, empfaenger from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'erinnern'", [v3]);
    expect(r3).toMatchObject({ zustand: "ausgefuehrt", empfaenger: [VW] });
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id = $1", [`netz:motor:${r3.id}`]);   // la cloche retirée
    const uhr0 = await eins("select an_seit::text a, echt_seit::text e, stufen_seit::text s from public.netz_motor_uhr");
    // LA COUPURE : 3 h sans passage
    await q("update public.netz_motor_uhr set letzter_lauf = now() - interval '3 hours' where id = 1");
    expect(await tickenAm(T)).toMatchObject({ lauf: "echt" });
    expect(await eins("select an_seit::text a, echt_seit::text e, stufen_seit::text s from public.netz_motor_uhr")).toEqual(uhr0);   // motor-2 : an_seit, echt_seit = maintenant
    expect(await eins("select zustand from public.netz_motor_aktionen where id = $1", [rel])).toEqual({ zustand: "wartet" });   // motor-2 : hinfaellig
    // le jour ouvré suivant : le relais (délai d'Einspruch passé) ouvre l'étape 2 et sonne son porteur ; l'Einspruch tient ;
    // v3 monte au palier 2 (remplaçant) — le porteur n'est pas resonné sous une autre quelle_id
    const T2 = await wt(T, 1);
    await heute(T2);
    await q("update public.netz_motor_aktionen set faellig_ab = now() - interval '1 minute' where id = $1", [rel]);
    await tickenAm(T2);
    expect(await eins("select zustand, empfaenger from public.netz_motor_aktionen where id = $1", [rel])).toEqual({ zustand: "ausgefuehrt", empfaenger: [VW] });
    expect(await zaehle("netz_motor_vorgaenge", "anlass = 'k1' and nr = 2 and stand = 'offen'")).toBe(1);
    expect((await rappels(v1)).map((a) => [a.palier, a.zustand])).toEqual([[1, "eingespruch"]]);   // motor-2 : un palier 1 neuf
    expect((await rappels(v3)).map((a) => [a.palier, a.zustand, a.empfaenger])).toEqual([[1, "ausgefuehrt", [VW]], [2, "ausgefuehrt", [VT]]]);   // motor-2 : [1], [1] (échelle remise à zéro)
    const qVW = await q(`select n.quelle_id from public.notifications n join public.netz_motor_aktionen a on n.quelle_id = 'netz:motor:' || a.id::text
      where a.vorgang_id = $1 and n.empfaenger_id = $2`, [v3, VW]);
    expect(qVW.map((x) => x.quelle_id)).toEqual([`netz:motor:${r3.id}`]);   // une seule cloche au porteur, celle qui a été retirée — pas ressuscitée
  });

  it("C · 30 étapes en arriéré, GF de 2 puis 5 personnes : ≤ 3 cloches par destinataire et par jour, l'arriéré lissé, le palier 4 sonne", async () => {
    await schalter({ "netz:motor_1201": "an" });
    expect((await eins("select public.netz_motor_werte() ->> 'max_glocken_pro_empfaenger_tag' n")).n).toBe("3");
    // le réglage passe par la RPC existante (corps de motor-2, non redéfini : la clé est connue de netz_motor_standard)
    expect(await setzen({ max_glocken_pro_empfaenger_tag: 3 })).toMatchObject({ werte: { max_glocken_pro_empfaenger_tag: 3 } });
    expect(await setzen({ max_glocken_pro_empfaenger_tag_x: 3 })).toMatch(/^22023 /);
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_einstellungen_setzen(jsonb,text,integer)'::regprocedure")).s)
      .toBe(korpus(E0510, "netz_motor_einstellungen_setzen") || korpus(T39, "netz_motor_einstellungen_setzen") || korpus(T34, "netz_motor_einstellungen_setzen") || korpus(T32, "netz_motor_einstellungen_setzen") || korpus(N13, "netz_motor_einstellungen_setzen"));   // M9 (01.12) netz-steuerung-4 : 003400 repose le setter, garde par jeton (hier : T32 || N13)   // M9 (01.12) lot E sur motor-3 : 003200 (s'il est là) pose le corps de 001300 + sa ligne de garde ; motor-3 ne le redéfinit pas (hier : korpus(N13, …) seul)
    const messung = {};
    for (const [nGF, maxLauf, ab] of [[2, 10, 20], [5, 4, 40]]) {   // (des jours à part : les compteurs du jour des autres cas ne s'y mêlent pas)
      await ausgang({ "netz:testmodus_1201": "aus", "netz:stufen_1201": "aus" });
      await q("update public.netz_motor_einstellungen set werte = werte || '{\"testmodus\": false}'::jsonb where id = 1");
      await ticken();   // stufen AUS : stufen_seit oublié
      const gf = await gfSetzen(nGF);
      expect(gf.length).toBe(nGF);
      expect(await setzen({ max_glocken_pro_lauf: maxLauf })).toMatchObject({ werte: { max_glocken_pro_lauf: maxLauf } });
      expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'bauabnahme', 'erinnern', 3, 'banc') r")).toMatchObject({ stufe: 3 });
      await heute(berlinHeute());
      const ids = [];
      for (let i = 0; i < 30; i += 1) ids.push(await vorgang("bauabnahme", `c${nGF}x${i}`));
      await schalter({ "netz:stufen_1201": "an" });
      await ticken();   // stufen passe AN : l'échelle part d'ici (R3c), rien ne sonne aujourd'hui
      const d0 = await wt(berlinHeute(), ab);   // le jour du passage AN, dans le calendrier simulé
      await q("update public.netz_motor_uhr set stufen_seit = (($1::date + time '12:00') at time zone 'Europe/Berlin') where id = 1", [d0]);
      const pro = {};   // destinataire → [cloches du jour 1, jour 2, …]
      let erstTag = null;
      const leute = [VW, VT, EL, ...gf];
      for (let tag = 1; tag <= 6; tag += 1) {
        const d = await wt(berlinHeute(), ab + tag);
        await heute(d);
        const vor = Object.fromEntries(await Promise.all(leute.map(async (p) => [p, await glocken(p)])));
        for (let pass = 0; pass < 6; pass += 1) await tickenAm(d);   // 6 passages = 90 min
        if (tag === 1) erstTag = await zaehle("netz_motor_aktionen", "aktion = 'erinnern' and vorgang_id = any($1::uuid[])", [ids]);
        for (const p of leute) (pro[p] ||= []).push(await glocken(p) - vor[p]);
      }
      const max = Math.max(...Object.values(pro).flat());
      messung[nGF] = { max, VW: pro[VW], VT: pro[VT], EL: pro[EL], GF: gf.map((p) => pro[p]) };
      expect(max, JSON.stringify(messung[nGF])).toBeLessThanOrEqual(3);   // motor-2 : 10 à 30 le premier jour
      expect(pro[VW][0]).toBe(3);
      expect(erstTag).toBe(3);   // l'arriéré démarre par tranches de 3 étapes par jour ouvré (motor-2 : 25, le plafond des créations)
      // le palier 4 sonne toute la GF, même plus grande que max_glocken_pro_lauf (5 > 4)
      const p4 = await q("select empfaenger from public.netz_motor_aktionen where aktion = 'erinnern' and palier = 4 and zustand = 'ausgefuehrt' and vorgang_id = any($1::uuid[])", [ids]);
      expect(p4.length, JSON.stringify(messung[nGF])).toBeGreaterThan(0);   // motor-2 (GF 5, plafond 4) : jamais
      expect([...p4[0].empfaenger].sort()).toEqual([...gf].sort());
      for (const p of gf) expect(pro[p].reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
      await schalter({ "netz:stufen_1201": "aus" });
    }
    if (process.env.NETZ_MESSUNG) fs.writeFileSync(process.env.NETZ_MESSUNG, JSON.stringify(messung));   // (mesure lue par M9)
    await gfSetzen(1);
  }, 600_000);

  it("F · le relais simulé ne compte pas dans le plafond des créations (n_neu)", async () => {
    await ausgang({ "netz:testmodus_1201": "an", "netz:stufen_1201": "aus" });
    await heute(await wt(berlinHeute(), 0));
    await start(new Date(Date.now() - 60_000).toISOString(), false);
    await ketten([["arbeitsunfall", "f1", ["offen", "offen"]], ["arbeitsunfall", "f2", ["offen", "offen"]]]);
    await ticken();
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"max_aktionen_pro_lauf\": 2}'::jsonb where id = 1");
    await ketten([["arbeitsunfall", "f1", ["erledigt", "offen"]], ["arbeitsunfall", "f2", ["erledigt", "offen"]]]);
    const r = await ticken();
    expect(r).toMatchObject({ lauf: "test", neu: 2, gekappt: 0 });   // motor-2 : neu 2 (une fermeture + son relais), gekappt 1
    expect(await zaehle("netz_motor_aktionen", "simuliert and aktion = 'schliessen' and anlass in ('f1', 'f2')")).toBe(2);
    expect(await zaehle("netz_motor_aktionen", "simuliert and aktion = 'weitergeben' and anlass in ('f1', 'f2')")).toBe(2);
    await ketten([]);
  });

  it("G · un palier dont la cloche n'a pas été posée (porte absente) repart au passage suivant", async () => {
    await ausgang({ "netz:testmodus_1201": "aus", "netz:stufen_1201": "an" });
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"testmodus\": false}'::jsonb where id = 1");
    await heute(await wt(berlinHeute(), 60));   // un jour à part (plafond par destinataire et par jour)
    const alt = new Date(Date.now() - 10 * 86_400_000).toISOString();
    await start(alt, true);
    await q("update public.netz_motor_uhr set stufen_seit = $1 where id = 1", [alt]);
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'bauabnahme', 'erinnern', 3, 'banc') r")).toMatchObject({ stufe: 3 });
    const v = await vorgang("bauabnahme", "g1");
    await q("alter function public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean) rename to notification_upsert_banc");
    try {
      await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, stufe, zustand, faellig_ab)
        values ('banc:g1', 'erinnern', $1, 'bauabnahme', 1, 'g1', 1, 3, 'wartet', now() - interval '1 minute')`, [v]);
      await ticken();
      await ticken();   // toujours sans porte : aucun rappel de plus
    } finally {
      await q("alter function public.notification_upsert_banc(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean) rename to notification_upsert");
    }
    expect((await rappels(v)).map((a) => [a.palier, a.zustand])).toEqual([[1, "kein_empfaenger"]]);
    const g = await glocken(VW);
    await ticken();   // la porte est revenue : le même palier repart
    expect((await rappels(v)).map((a) => [a.palier, a.zustand, a.empfaenger])).toEqual([[1, "kein_empfaenger", [VW]], [1, "ausgefuehrt", [VW]]]);   // motor-2 : rien, puis palier 2 le lendemain
    expect(await glocken(VW)).toBe(g + 1);
  });

  it("H · simulation : « würde vorgeschlagen » (niveau 1) bloque la montée et se compte à part des cloches", async () => {
    await ausgang({ "netz:testmodus_1201": "an", "netz:stufen_1201": "aus" });
    await start(new Date(Date.now() - 10 * 86_400_000).toISOString(), false);
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'geraete_pruefung', 'erinnern', 3, 'banc') r")).toMatchObject({ stufe: 3 });
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'bauabnahme', 'erinnern', 1, 'banc') r")).toMatchObject({ stufe: 1 });
    const v1 = await vorgang("bauabnahme", "h1");   // niveau 1 : würde vorgeschlagen
    const v3 = await vorgang("geraete_pruefung", "h3");   // niveau 3 : würde läuten
    const d1 = await wt(berlinHeute(), 1);
    await heute(d1);
    const g0 = await glocken();
    const r = await tickenAm(d1);
    expect(r).toMatchObject({ lauf: "test", glocken: 0, vorgeschlagen: 1, wuerde_laeuten: 1 });   // motor-2 : sans ces compteurs
    expect((await eins("select letzte_zaehler z from public.netz_motor_uhr")).z).toMatchObject({ vorgeschlagen: 1, wuerde_laeuten: 1, glocken: 0 });
    expect((await rappels(v3, true)).map((a) => [a.palier, a.stufe, a.empfaenger])).toEqual([[1, 3, [VW]]]);
    const d2 = await wt(berlinHeute(), 2);
    await heute(d2);
    await tickenAm(d2);
    expect((await rappels(v1, true)).map((a) => [a.palier, a.stufe])).toEqual([[1, 1]]);   // motor-2 : [1, 1], [2, 1] — monté sans humain
    expect((await rappels(v3, true)).map((a) => [a.palier, a.empfaenger])).toEqual([[1, [VW]], [2, [VT]]]);
    expect(await glocken()).toBe(g0);   // la simulation ne sonne jamais
  });

  it("inverses : refus 55000 sous une clé netz:* AN ; puis corps de motor-2 à l'octet ; re-aller rejouable", async () => {
    for (const inv of [I16, I15]) {
      let e = null;
      try { await db.exec(inv); } catch (x) { e = x; }
      expect(e?.code).toBe("55000");
    }
    await schalter({ "netz:motor_1201": "aus", "netz:stufen_1201": "aus", "netz:testmodus_1201": "aus", "netz:echtbetrieb_freigabe": "aus" });   // M9 (01.12) netz-steuerung-6 (1') : + freigabe (hier : trois clés)
    // M9 (01.12) netz-steuerung-4 (5) : clés éteintes, les inverses refusent ENCORE tant qu'existent des étapes « nein » / arrêtées /
    // rouvertes (ce monde en a : cas A) — motor-2 ne sait pas les lire ; le banc les neutralise ensuite (données inventées) (hier : joués)
    for (const inv of [I16, I15]) {
      let e = null;
      try { await db.exec(inv); } catch (x) { e = x; }
      expect(e?.code).toBe("55000");
      expect(e?.message).toMatch(/nein/);
    }
    await q(`update public.netz_motor_aktionen set fakt_weg_am = null, schluessel = case when schluessel like 'halt:%' then 'banc-' || schluessel else schluessel end,
      zustand = case when aktion = 'schliessen' and zustand in ('eingespruch', 'abgelehnt') then 'hinfaellig' else zustand end`);
    await q("update public.netz_motor_vorgaenge set grund = 'banc' where grund in ('nicht_verfolgt', 'wieder_offen')");
    for (const inv of [N480 && lies("rollback", "20261202000480_netz_schutz_erweitert_inverse.sql"), lies("rollback", "20261202000400_netz_perf_lauf_inverse.sql"), lies("migrations", "20261201004000_netz_motor_lauf_6.sql") && lies("rollback", "20261201004000_netz_motor_lauf_6_inverse.sql"), lies("rollback", "20261201003600_netz_motor_lauf_4_inverse.sql"), lies("rollback", "20261201003500_netz_motor_schutz_4_inverse.sql")]) if (inv) await db.exec(inv);   // M9 (01.12) netz-steuerung-4 : leurs inverses d'abord   // M9 (02.12) netz-perf : l'inverse de 20261202000400 en tête (hier : 004000 en tête)   // M9 (02.12) netz-schutz-erweitert : celui de 000480 en tête, puis 000400 (numéro décroissant)
    await db.exec(I16); await db.exec(I15);
    for (const [name, [alt]] of Object.entries(NEU)) {
      expect((await eins("select prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [name])).s, name)
        .toBe(korpus(alt, name));
    }
    expect((await eins(`select count(*)::int n from information_schema.columns where table_name = 'netz_motor_aktionen'
      and column_name in ('glocken_tag', 'fakt_weg_am')`)).n).toBe(2);   // les colonnes restent
    const n = await zaehle("netz_motor_aktionen");
    await db.exec(N15); await db.exec(N16);
    expect(await zaehle("netz_motor_aktionen")).toBe(n);
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_ticken()'::regprocedure")).s).toBe(korpus(N16, "netz_motor_ticken"));
    expect(await ticken()).toEqual({ lauf: "aus" });
  });
});
