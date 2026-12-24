// ============================================================
//  NETZ — LE MOTEUR CÔTÉ SERVEUR, RÉSERVES M3 (M9, lot « netz-motor-2 », 01.12.2026) :
//  20261201001300 (R4 garde-fous, R5 niveaux), 20261201001400 (R2 simulation, R3 escalade, mineures).
//  Le lot B (001000 … 001200) est posé TEL QUEL ; ces migrations redéfinissent certaines de ses fonctions
//  (create or replace, même signature). Monde de la matrice RLS (toutes les migrations). DONNÉES INVENTÉES.
//   ⓪ diff des corps contre ceux de B : les lignes changées listées, chacune des fonctions redéfinies marquée
//      « M9 (01.12) » ; les autres fonctions de B identiques à l'octet ;
//   R4 garde-fous élargis ; la paie = niveau 0 (rien, pas même suivi) ;
//   R5 défaut global 1 ; 2/3 élément par élément seulement ;
//   R2 mode test : fermeture À BLANC, relais et escalade simulés, aucune écriture réelle ;
//   R3a départ réel repris : rien de l'arriéré ne sonne, l'échelle repart de zéro ;
//   R3b le palier compte les rappels réellement faits ; R3c stufen AN en cours d'échelle → palier 1 ;
//   R3d Einspruch sur un rappel = l'échelle s'arrête ; R3e plafond en DESTINATAIRES ;
//   mineures : cloche non posée ≠ ausgefuehrt ; fermeture refusée = étape fermée « abgelehnt » (M9 (01.12) netz-motor-3 A : restée ouverte, hier : fermée) ;
//   inverses : refus 55000 sous une clé netz:* AN ; ensuite corps de B à l'octet.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const B = lies("migrations", "20261201001000_netz_motor_grund.sql") + lies("migrations", "20261201001100_netz_motor_lauf.sql");
const N13 = lies("migrations", "20261201001300_netz_motor_schutz_stufen.sql");
const N14 = lies("migrations", "20261201001400_netz_motor_lauf_reserven.sql");
// M9 (01.12) lot E : 003200 repose les deux setters (corps de 001300 + une ligne de garde) ; le corps vivant est le sien (hier : 001300)
const T32 = fs.existsSync(path.join(process.cwd(), "supabase", "migrations", "20261201003200_netz_steuerung_tor.sql"))
  ? lies("migrations", "20261201003200_netz_steuerung_tor.sql") : null;
const I13 = lies("rollback", "20261201001300_netz_motor_schutz_stufen_inverse.sql");
const I14 = lies("rollback", "20261201001400_netz_motor_lauf_reserven_inverse.sql");
const N15 = lies("migrations", "20261201001500_netz_motor_schutz_einstellungen_3.sql");   // M9 (01.12) netz-motor-3 : les fonctions redéfinies depuis (hier : sans)
const N16 = lies("migrations", "20261201001600_netz_motor_lauf_reserven_3.sql");   // M9 (01.12) netz-motor-3 (hier : sans)
const I15 = lies("rollback", "20261201001500_netz_motor_schutz_einstellungen_3_inverse.sql");   // M9 (01.12) netz-motor-3 (hier : sans)
const I16 = lies("rollback", "20261201001600_netz_motor_lauf_reserven_3_inverse.sql");   // M9 (01.12) netz-motor-3 (hier : sans)
/** M9 (01.12) netz-motor-3 : le corps en vigueur = celui du dernier fichier qui le pose (hier : NEU[name]) */
// M10-A16c (04.12) intégration 6 : 20261204200800 (lot t6b, ausfuehren) après 201950 et avant 200400, par numéro décroissant
// M40-T1G (04.12) lot T1-greffe : 20261204201990 en tête de N34 (ticken, fakt_da, aktion_anlegen reposés en dernier avec les lignes « -- lot T1-greffe ») (hier : 201950 en tête)
// M10-A16 (04.12) intégration 6 : 20261204201950 en tête de N34 (ticken et ausfuehren reposés en dernier avec les lignes « -- lot T17 ») (hier : 200400 en tête)
// M10 (04.12) lot T1 : 20261204200400 en tête de N34 (ticken et netz_motor_dossiers reposés en dernier) (hier : 100050 en tête)   // M10-A1 intégration 5 : T1 (200400) puis T2 (200230), par numéro décroissant
const N34 = (() => { const p = path.join(process.cwd(), "supabase", "migrations"); return ["20261204201990_netz_schritt_ende_greffe.sql", "20261204201950_netz_verantwortung_motor.sql", "20261204200800_netz_signal_kanal.sql", "20261204200400_netz_schritt_ende.sql", "20261204200230_netz_motor_t2.sql", "20261204100050_netz_eskalation.sql", "20261204100000_netz_signal_schwelle.sql", "20261202000480_netz_schutz_erweitert.sql", "20261202000400_netz_perf_lauf.sql", "20261202000310_netz_perf_lesen.sql", "20261201004100_netz_testmodus_freigabe.sql", "20261201004000_netz_motor_lauf_6.sql", "20261201003900_netz_steuerung_6.sql", "20261201003600_netz_motor_lauf_4.sql", "20261201003500_netz_motor_schutz_4.sql", "20261201003400_netz_steuerung_4.sql"]
  .filter((f) => fs.existsSync(path.join(p, f))).map((f) => lies("migrations", f)); })();   // M9 (01.12) netz-steuerung-4 : ticken, schutz, les deux setters reposés après (hier : sans)   // M9 (01.12) netz-steuerung-6 : 004000 (ticken) et 003900 (le setter) d'abord (hier : 003600 en tête)   // M9 (02.12) netz-perf : 20261202000400 / 000310 en tête (ticken, aktion_anlegen, vorgang_oeffnen, ausfuehren, fakt_da) (hier : 004100 en tête)   // M9 (02.12) netz-schutz-erweitert : 000480 repose schutz et stufe en dernier, devant 000400 (hier : 004100 en tête)   // M9 (02.12) netz-schutz-erweitert × netz-perf : 000480 (schutz, stufe) devant 000400 / 000310, par numéro décroissant   // M10 (04.12) lot S : 20261204100000 repose netz_motor_aktion_anlegen en dernier (hier : 000480 en tête)   // M10 (04.12) lot T2 : 20261204200230 repose netz_motor_ereignisse et netz_motor_fakt_da en dernier (hier : 100000 en tête)   // M10 (04.12) intégration T2 × G2 : 100050 repose ticken et zwilling_verlauf (fonctions distinctes de 200230), par numéro décroissant
const E0500 = ["20261202000510_netz_echt_anwenden_2.sql", "20261202000500_netz_echt_anwenden.sql"].filter((f) => fs.existsSync(path.join(process.cwd(), "supabase/migrations", f))).map((f) => lies("migrations", f))[0] || "";   // M9 (02.12) R3 : 000510 redéfinit netz_motor_stufe après 000500 (hier : 000500 seule)   // M9 (02.12) netz-echt-anwenden : redéfinit netz_motor_stufe en dernier (une ligne, le défaut sous la décision écrite)
const E0520 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261202000520_netz_echt_alles.sql")) ? lies("migrations", "20261202000520_netz_echt_alles.sql") : "";   // M9 (02.12) netz-echt-alles : stufe, stufen_schutz, stufe_setzen, vorgang_oeffnen redéfinies en dernier (hier : absent)
const T0 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261204200000_netz_geld_stufe1.sql")) ? lies("migrations", "20261204200000_netz_geld_stufe1.sql") : "";   // M10 (04.12) lot T0 : netz_motor_stufe reposée en dernier (corps de 000520 + lignes « -- lot T0 », jugées par netz-geld-stufe1-1204-pglite) (hier : absent)
const D28 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261204201970_netz_geld_stufe_setzen.sql")) ? lies("migrations", "20261204201970_netz_geld_stufe_setzen.sql") : "";   // M10-A16 (04.12) intégration 6, décision 28 : netz_motor_stufe_setzen reposée en dernier (+ une ligne « -- lot T0 (décision M10 28) ») (hier : absent)
const T14 = ["20261204200310_netz_kunde_stufe3.sql", "20261204200300_netz_paie_schritt.sql"].filter((f) => fs.existsSync(path.join(process.cwd(), "supabase/migrations", f))).map((f) => lies("migrations", f));   // M10-A3 (04.12) lot T14 : netz_motor_stufe (200310) et netz_motor_schutz (200300) reposées en dernier (corps d'avant + lignes « -- lot T14 », jugées par netz-paie-schritt-1204-pglite) (hier : absent)
// N1 (13.12, ordre Z1 « plus aucun rouge ») : le corps en vigueur = celui du DERNIER fichier de supabase/migrations (ordre numérique)
// qui le pose et que ce monde joue (hors OHNE) — la règle même de ce banc ; la chaîne écrite à la main ci-dessous ne connaissait pas les fichiers posés après le 04.12
// (ex. 20261213620200 netz_motor_schalter). Si aucun fichier ne le pose sous cette forme : la chaîne d'hier.
// P1 (24.12) : + 20261223625000, qui range la mémoire du verdict en cases et pose netz_motor_schutz par un « execute » (corps lu ici : le dernier fichier qui l'écrit en clair), et 20261223206000, qui greffe le Stopp dans netz_motor_stufe, et 20261221900000, qui greffe le délai réglé dans netz_motor_vorgang_oeffnen
const OHNE = ["20261221900000_planspiel_eingestellt_real.sql", "20261223625000_netz_schutz_memo_in_faechern_1223.sql", "20261223636000_netz_schutz_urteil_behalten_1223.sql", "20261223206000_zwilling_stopp_netz.sql", "20261216400100_jumeau_nr_grenze.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208020500_netz_vorgang_eindeutig.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208023000_netz_dossier_profil_aktuell.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql"];   // N1 (13.12) : sortie telle quelle de weltAufbauen({ ohne: … }) plus bas   // C8 17.12 : sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps comparés ici)
const LETZTE = (() => { const d = path.join(process.cwd(), "supabase", "migrations"); const fs_ = fs.readdirSync(d).filter((f) => f.endsWith(".sql") && !OHNE.includes(f)).sort().reverse();
  return (name) => { for (const f of fs_) { const k = korpus(fs.readFileSync(path.join(d, f), "utf8"), name); if (k != null) return k; } return null; }; })();
const zuletzt = (name, alt) => LETZTE(name) ?? (D28 && korpus(D28, name)) ?? T14.map((t) => korpus(t, name)).find((k) => k != null) ?? (T0 && korpus(T0, name)) ?? (E0520 && korpus(E0520, name)) ?? (E0500 && korpus(E0500, name)) ?? N34.map((t) => korpus(t, name)).find((k) => k != null) ?? (T32 && korpus(T32, name)) ?? korpus(N16, name) ?? korpus(N15, name) ?? alt;   // M9 (01.12) netz-steuerung-4 : 003400/003500/003600 d'abord (hier : T32 ?? N16 ?? N15 ?? alt)   // M9 (02.12) netz-echt-anwenden : 000500 d'abord (hier : N34 d'abord)   // M9 (01.12) lot E sur motor-3 : 003200 pose en dernier les deux setters (hier : N16 ?? N15 ?? alt)   // M10-A16c (04.12) intégration 6 : T14 (200310, 200300) après 201970 et avant T0 (200000), par numéro décroissant
/** le corps (prosrc) d'une fonction tel qu'un fichier le pose */
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};
const NAMEN_B = [...B.matchAll(/create or replace function public\.(netz_motor_\w+)\(/g)].map((m) => m[1]);
const NEU = {
  netz_motor_standard: N13, netz_motor_schutz: N13, netz_motor_stufe: N13, netz_motor_stufen_schutz: N13,
  netz_motor_stufe_setzen: N13, netz_motor_einstellungen_setzen: N13, netz_motor_vorgang_oeffnen: N13,
  netz_motor_ausfuehren: N14, netz_motor_ticken: N14, netz_motor_entscheiden: N14,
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
/** une étape suivie, déjà en retard (échéance passée), au porteur VW (verwaltung) */
const vorgang = async (ablauf, anlass, nr = 1) => (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
  values ($1, $2, $3, 'motor', 'verwaltung', $4, '2026-10-01', now()) returning id`, [ablauf, nr, anlass, VW])).id;
/** les rappels réels d'une étape (palier, état, destinataires) */
const rappels = (id) => q(`select palier, zustand, empfaenger from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'erinnern' and not simuliert
  order by erstellt_am, palier`, [id]);
/** recule d'un jour les rappels d'une étape (un palier par jour : on « passe » au lendemain sans toucher au calendrier) */
const gestern = (id) => q(`update public.netz_motor_aktionen set erstellt_am = erstellt_am - interval '1 day', erledigt_am = erledigt_am - interval '1 day'
  where vorgang_id = $1 and aktion = 'erinnern'`, [id]);
/** chaque cas part d'un état connu (un cas rouge ne contamine pas le suivant) : clés posées, étapes ouvertes fermées à la main */
async function ausgang(o) {
  await schalter({ "netz:motor_1201": "an", "netz:echtbetrieb_freigabe": "an", ...o });   // M9 (01.12) netz-steuerung-6 (1') : un passage réel exige la décision écrite depuis 004100 (hier : motor seule)
  await q(`update public.netz_motor_vorgaenge set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = $1, grund = 'banc' where stand = 'offen'`, [GF]);
  await q("update public.netz_motor_aktionen set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = now() where zustand in ('wartet', 'vorgeschlagen')");
}
const zu = (id) => q(`update public.netz_motor_vorgaenge set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = $2, grund = 'banc'
  where id = $1 and stand = 'offen'`, [id, GF]);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: OHNE });   // N1 (13.12) : la liste est la constante OHNE (même contenu, à l'octet), lue aussi par LETZTE   // PROFIL (06.12) lot 1 : sans 20261206120500 (repose ticken et ausfuehren après l'intégration 6, en dépend ; jugée par netz-profil-empfang-1206-pglite) — assertions inchangées (hier : weltAufbauen())   // MOTIF train-1208d : + 20261208020500 (lot VE, repose netz_motor_vorgang_oeffnen + ligne « -- lot VE ») et 20261208023000 (lot DP, repose netz_motor_dossiers + ligne « -- lot DP », exige T1/lots 1-2) — ajout de liste   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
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
  await ab("krankmeldung_eingang", "Krankmeldung", [{ nr: 1, funktion_id: "verwaltung", titel: "AU prüfen", frist_werktage: 1 }]);
  await ab("geraete_pruefung", "Geräteprüfung", [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 1 }]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · moteur, réserves M3 (20261201001300, 001400)", () => {
  it("⓪ diff des corps contre B : seules les fonctions redéfinies changent, chaque changement marqué « M9 (01.12) »", async () => {
    const liste = {};
    for (const name of NAMEN_B) {
      const inDb = (await eins("select prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [name])).s;   // M9 (01.12) netz-motor-3 : le corps posé (hier : « jetzt »)
      const alt = korpus(B, name);
      if (!NEU[name]) { expect(inDb, name).toBe(zuletzt(name, alt)); continue; }   // M9 (01.12) netz-motor-3 (hier : toBe(alt))
      expect(inDb, name).toBe(zuletzt(name, korpus(NEU[name], name)));   // M9 (01.12) netz-motor-3 : 001500/001600 redéfinissent après motor-2 (hier : toBe(korpus(NEU[name], name)))
      const jetzt = korpus(NEU[name], name);   // M9 (01.12) netz-motor-3 : le diff B → motor-2 se lit dans les fichiers (le diff motor-2 → motor-3 : netz-motor-3-1201-pglite) (hier : le corps posé)
      const a = alt.split("\n"); const j = jetzt.split("\n");
      const weg = a.filter((l) => !j.includes(l)); const dazu = j.filter((l) => !a.includes(l));
      liste[name] = [weg.length, dazu.length];
      expect(dazu.some((l) => l.includes("M9 (01.12)")), name).toBe(true);
      // toute ligne retirée de B a sa remplaçante marquée « (hier : …) » dans la même fonction
      if (weg.length) expect(dazu.some((l) => /\(hier : /.test(l)), name).toBe(true);
    }
    // les lignes changées, fonction par fonction : [retirées de B, ajoutées]
    expect(liste).toEqual({
      netz_motor_standard: [1, 1], netz_motor_schutz: [1, 3], netz_motor_stufe: [2, 4], netz_motor_stufen_schutz: [2, 2],
      netz_motor_stufe_setzen: [2, 2], netz_motor_einstellungen_setzen: [1, 1], netz_motor_vorgang_oeffnen: [0, 1],   // M9 (01.12) lot E sur motor-3 : le diff se lit dans les fichiers B → motor-2 ; la ligne de garde de 003200 est prouvée par le corps posé (zuletzt) et par netz-steuerung-1201-pglite
      netz_motor_ausfuehren: [1, 5], netz_motor_ticken: [13, 75], netz_motor_entscheiden: [0, 5],
    });
    // mêmes droits que B (rien de neuf pour anon/authenticated)
    for (const [f, auth] of [["netz_motor_ticken()", false], ["netz_motor_entscheiden(uuid,text)", true], ["netz_motor_stufe_setzen(text,text,text,integer,text)", true],
      ["netz_motor_schutz(text,integer,text)", false]]) {
      const r = await eins(`select has_function_privilege('anon', $1::regprocedure, 'execute') anon, has_function_privilege('authenticated', $1::regprocedure, 'execute') auth,
        p.prosecdef d, p.proconfig c from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
      expect(r, f).toEqual({ anon: false, auth, d: true, c: ['search_path=""'] });
    }
    for (const m of [N13, N14]) {
      const code = m.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+|cron\.schedule|alter table [^\n]* (drop|alter) /i);
      expect(code).not.toMatch(/(from|join|into|update)\s+public\.(lohn|urlaub|abwesen|zeitbefund|stundenzettel)/i);
    }
    // clé AUS : rien ne tourne
    expect(await ticken()).toEqual({ lauf: "aus" });
    expect(await zaehle("netz_motor_vorgaenge")).toBe(0);
  });

  it("R4 · garde-fous élargis (krank/AU, Überstunden, Spesen, Vorschuss, Lieferschein, Wochenplan/Plansperre/KW) ; la paie = niveau 0, pas même suivie", async () => {
    await schalter({ "netz:motor_1201": "an", "netz:testmodus_1201": "an" });
    const kat = async (a, s) => (await eins("select public.netz_motor_schutz($1, null, $2) k", [a, s])).k;
    expect(await kat(null, "glocke:krankmeldung_neu")).toBe("paie");
    expect(await kat(null, "glocke:au_fehlt")).toBe("paie");
    expect(await kat("krankmeldung_eingang", null)).toBe("paie");
    expect(await kat(null, "ereignis:verwaltung:ueberstunden")).toBe("paie");
    expect(await kat("spesen_abrechnen", null)).toBe("paie");
    expect(await kat(null, "regel:vorschuss_antrag")).toBe("paie");
    expect(await kat(null, "glocke:lieferschein_fehlt")).toBe("kunde");
    expect(await kat("wochenplan_senden", null)).toBe("plan");
    expect(await kat(null, "frist:plansperre")).toBe("plan");
    expect(await kat(null, "kalender:kw49")).toBe("plan");
    expect(await kat("arbeitsunfall", "glocke:arbeitsunfall")).toBeNull();   // « aufnehmen », « bauabnahme » : pas de faux AU
    expect(await kat("bauabnahme", null)).toBeNull();
    for (const sim of [false, true]) {
      expect((await eins("select public.netz_motor_stufe('erinnern', 'krankmeldung_eingang', 1, null, $1) r", [sim])).r).toMatchObject({ stufe: 0, schutz: "paie" });
      expect((await eins("select public.netz_motor_stufe('erinnern', null, null, 'glocke:lieferschein_fehlt', $1) r", [sim])).r).toMatchObject({ stufe: 1, schutz: "kunde" });
    }
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('signal', 'glocke:au_fehlt', 'alle', 1, null) r")).toMatch(/^22023 Schutz \(paie\).*Stufe 0/);
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'wochenplan_senden', 'alle', 2, null) r")).toMatch(/^22023 Schutz \(plan\)/);
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('signal', 'regel:vorschuss_antrag', 'alle', 2)");
    expect(await eins("select stufe, gewollt, schutz from public.netz_motor_stufen where element = 'regel:vorschuss_antrag'")).toEqual({ stufe: 0, gewollt: 2, schutz: "paie" });
    // un dossier de paie : ni suivi, ni geste (hier : suivi, fermeture proposée)
    await start(new Date(Date.now() - 60_000).toISOString(), false);
    await ketten([["krankmeldung_eingang", "k1", ["offen"]]]);
    await ticken();
    await ketten([["krankmeldung_eingang", "k1", ["erledigt"]]]);
    await ticken();
    expect(await zaehle("netz_motor_vorgaenge", "ablauf_id = 'krankmeldung_eingang'")).toBe(0);
    expect(await zaehle("netz_motor_aktionen", "ablauf_id = 'krankmeldung_eingang'")).toBe(0);
  });

  it("R5 · défaut global 1 ; un réglage global 2/3 refusé ou inerte ; 2/3 seulement élément par élément", async () => {
    await schalter({ "netz:stufen_1201": "an" });
    expect((await eins("select public.netz_motor_werte() -> 'stufen_standard' r")).r).toEqual({ schliessen: 1, erinnern: 1, starten: 1, weitergeben: 1 });
    expect((await eins("select public.netz_motor_stufe('schliessen', 'bauabnahme', 1, null, false) r")).r).toMatchObject({ stufe: 1, gewollt: 1 });
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"stufen_standard\": {\"schliessen\": 3}}'::jsonb, 'banc', 1) r")).toMatch(/^22023 /);
    // une valeur globale écrite en direct (ex. d'avant ce correctif) reste inerte
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"stufen_standard\": {\"schliessen\": 3, \"starten\": 2}}'::jsonb where id = 1");
    for (const sim of [false, true]) expect((await eins("select public.netz_motor_stufe('schliessen', 'bauabnahme', 1, null, $1) r", [sim])).r).toMatchObject({ stufe: 1 });
    await q("update public.netz_motor_einstellungen set werte = werte - 'stufen_standard' where id = 1");
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'bauabnahme', 'schliessen', 3, 'banc') r")).toMatchObject({ stufe: 3 });
    expect((await eins("select public.netz_motor_stufe('schliessen', 'bauabnahme', 1, null, false) r")).r).toMatchObject({ stufe: 3 });
    expect((await eins("select public.netz_motor_stufe('erinnern', 'bauabnahme', 1, null, false) r")).r).toMatchObject({ stufe: 1 });   // l'élément, pas l'action voisine
    await schalter({ "netz:stufen_1201": "aus" });
  });

  it("R2 · mode test : l'étape suivie se ferme À BLANC, relais et escalade simulés, rien de réel", async () => {
    await ausgang({ "netz:testmodus_1201": "an", "netz:stufen_1201": "aus" });
    const J = await wt(await wt(berlinHeute(), 10), 0);
    await heute(J);
    await start(new Date(Date.now() - 60_000).toISOString(), false);
    const g0 = await glocken();
    await ketten([["arbeitsunfall", "x1", ["offen", "offen"]]]);
    expect(await ticken()).toMatchObject({ lauf: "test" });
    const v1 = await eins("select id from public.netz_motor_vorgaenge where ablauf_id = 'arbeitsunfall' and anlass = 'x1' and nr = 1");
    await ketten([["arbeitsunfall", "x1", ["erledigt", "offen"]]]);
    await ticken();
    // fermée à blanc : le geste simulé est l'état ; l'étape réelle reste ouverte
    expect(await eins("select zustand, grund from public.netz_motor_aktionen where schluessel = $1", [`sim:schliessen:vorgang:${v1.id}`]))
      .toEqual({ zustand: "simuliert", grund: "erledigt" });
    expect(await eins("select stand, geschlossen_am from public.netz_motor_vorgaenge where id = $1", [v1.id])).toEqual({ stand: "offen", geschlossen_am: null });
    // relais simulé : au porteur du jour de l'étape suivante (verwaltung = VW), aucune cloche
    expect(await eins("select zustand, nr, empfaenger from public.netz_motor_aktionen where schluessel = $1", [`sim:weitergeben:${v1.id}`]))
      .toEqual({ zustand: "simuliert", nr: 2, empfaenger: [VW] });
    // l'étape suivante est observée au passage suivant, et son escalade simulée
    await ticken();
    const v2 = await eins("select id, frist::text f, stand from public.netz_motor_vorgaenge where ablauf_id = 'arbeitsunfall' and anlass = 'x1' and nr = 2");
    expect(v2).toMatchObject({ stand: "offen" });
    await heute(await wt(v2.f, 1));
    await ticken();
    expect(await eins("select zustand, palier, empfaenger from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'erinnern'", [v2.id]))
      .toEqual({ zustand: "simuliert", palier: 1, empfaenger: [VW] });
    expect(await glocken()).toBe(g0);
    expect(await zaehle("netz_motor_aktionen", "not simuliert")).toBe(0);
    expect(await zaehle("netz_motor_vorgaenge", "stand <> 'offen'")).toBe(0);
    for (const v of await q("select id from public.netz_motor_vorgaenge where stand = 'offen'")) await zu(v.id);
  });

  it("R3b · le palier suivant se compte sur les rappels RÉELLEMENT faits (une proposition non confirmée bloque la montée)", async () => {
    await ausgang({ "netz:testmodus_1201": "aus", "netz:stufen_1201": "aus" });
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"testmodus\": false}'::jsonb where id = 1");   // (la Leitung l'éteint ; ici en direct : la version reste)
    await heute(berlinHeute());
    await start(new Date(Date.now() - 10 * 86_400_000).toISOString(), true);
    const v = await vorgang("bauabnahme", "b3b");
    expect(await ticken()).toMatchObject({ lauf: "echt" });
    expect((await rappels(v)).map((a) => [a.palier, a.zustand])).toEqual([[1, "vorgeschlagen"]]);   // stufen AUS : niveau 1
    await gestern(v);
    await ticken();
    expect((await rappels(v)).map((a) => [a.palier, a.zustand])).toEqual([[1, "vorgeschlagen"]]);   // hier : palier 2 proposé
    const p1 = await eins("select id from public.netz_motor_aktionen where vorgang_id = $1 and palier = 1", [v]);
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'ja') r", [p1.id])).toEqual({ id: p1.id, zustand: "ausgefuehrt" });
    await gestern(v);
    await ticken();
    expect((await rappels(v)).map((a) => [a.palier, a.zustand])).toEqual([[1, "ausgefuehrt"], [2, "vorgeschlagen"]]);
  });

  it("R3c · netz:stufen_1201 passe AN en cours d'échelle : on repart du palier 1", async () => {
    // suite de R3b : palier 1 fait, palier 2 proposé (niveau 1)
    const v = (await eins("select id from public.netz_motor_vorgaenge where anlass = 'b3b'")).id;
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'bauabnahme', 'erinnern', 3, 'banc') r")).toMatchObject({ stufe: 3 });
    await schalter({ "netz:stufen_1201": "an" });
    await ticken();   // le jour même : rien ne sonne ; le palier 2 proposé d'avant tombe
    expect((await rappels(v)).map((a) => [a.palier, a.zustand])).toEqual([[1, "ausgefuehrt"], [2, "hinfaellig"]]);
    const gEL = await glocken(EL); const gVT = await glocken(VT); const gVW = await glocken(VW);
    await heute(await wt(berlinHeute(), 1));
    await ticken();
    const r = await rappels(v);
    expect(r.at(-1)).toEqual({ palier: 1, zustand: "ausgefuehrt", empfaenger: [VW] });   // hier : palier 3 (Leitung)
    expect([await glocken(VW) - gVW, await glocken(VT) - gVT, await glocken(EL) - gEL]).toEqual([1, 0, 0]);
    await zu(v);
  });

  it("R3d · un Einspruch sur un rappel arrête l'échelle", async () => {
    await ausgang({ "netz:testmodus_1201": "aus", "netz:stufen_1201": "an" });
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'geraete_pruefung', 'erinnern', 2, 'banc') r")).toMatchObject({ stufe: 2 });
    const v = await vorgang("geraete_pruefung", "g3d");
    await heute(await wt(berlinHeute(), 1));
    await ticken();
    const p1 = await eins("select id, zustand from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'erinnern'", [v]);
    expect(p1.zustand).toBe("wartet");
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'nein') r", [p1.id])).toEqual({ id: p1.id, zustand: "eingespruch" });
    for (const n of [3, 5, 8]) { await heute(await wt(berlinHeute(), n)); await ticken(); }
    expect((await rappels(v)).map((a) => [a.palier, a.zustand])).toEqual([[1, "eingespruch"]]);   // hier : paliers 2, 3, 4
    await zu(v);
  });

  it("R3e · le plafond par passage compte les DESTINATAIRES (le palier 4 sonne toute la GF)", async () => {
    await ausgang({ "netz:testmodus_1201": "aus", "netz:stufen_1201": "an" });
    await q("update public.profiles set drole = 'chefin' where id = $1", [KONTEN.statistiker.sub]);   // une 2e personne de la GF (inventée)
    const nGF = (await eins("select cardinality(public.netz_motor_empfaenger(4, 'verwaltung', $1::date)) n", [berlinHeute()])).n;
    expect(nGF).toBeGreaterThanOrEqual(2);
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', $2) r", [JSON.stringify({ max_glocken_pro_lauf: 1 }), (await eins("select version from public.netz_motor_einstellungen")).version])).toMatchObject({ werte: { max_glocken_pro_lauf: 1 } });   // M9 (01.12) netz-motor-3 C : le palier 4 compte UNE unité « GF » ; plafond 1 = un seul des deux gestes passe (hier : max_glocken_pro_lauf = nGF)
    const v = await vorgang("bauabnahme", "b3e");
    for (const [k, p] of [["banc:r3e:4", 4], ["banc:r3e:1", 1]]) {
      await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, stufe, zustand, faellig_ab, erstellt_am)
        values ($1, 'erinnern', $2, 'bauabnahme', 1, 'b3e', $3, 3, 'wartet', now() - interval '1 minute', now() - interval '1 minute')`, [k, v, p]);
    }
    const g0 = await glocken();
    const r = await ticken();
    expect(await glocken() - g0).toBeLessThanOrEqual(nGF);   // hier : 1 + nGF — M9 (01.12) netz-motor-3 C : un geste sur deux, le palier 4 (nGF cloches, une unité) ou le palier 1
    expect(r.glocken).toBe(await glocken() - g0);
    expect(r.gekappt).toBeGreaterThan(0);
    await q("update public.netz_motor_aktionen set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = now() where schluessel like 'banc:r3e:%' and zustand = 'wartet'");
    await zu(v);
  });

  it("mineures · cloche non posée (porte absente) ≠ ausgefuehrt ; fermeture refusée = étape restée ouverte", async () => {   // M9 (01.12) netz-motor-3 A (hier : « fermeture refusée = étape fermée « abgelehnt », tracée »)
    await ausgang({ "netz:testmodus_1201": "aus", "netz:stufen_1201": "an" });
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'arbeitsunfall', 'weitergeben', 3, 'banc') r")).toMatchObject({ stufe: 3 });
    const w = (await eins(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, faellig_ab)
      values ('banc:ohne_glocke', 'weitergeben', 'arbeitsunfall', 2, 'm1', 3, 'wartet', now() - interval '1 minute') returning id`)).id;
    await q("alter function public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean) rename to notification_upsert_banc");
    let r;
    try { r = await ticken(); } finally {
      await q("alter function public.notification_upsert_banc(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean) rename to notification_upsert");
    }
    expect(await eins("select zustand, grund from public.netz_motor_aktionen where id = $1", [w])).toEqual({ zustand: "kein_empfaenger", grund: "ohne_glocke" });   // hier : ausgefuehrt
    expect(r.glocken).toBe(0);
    // une fermeture proposée (niveau 1), refusée par la Leitung
    await schalter({ "netz:stufen_1201": "aus" });
    await ketten([["bauabnahme", "m2", ["offen"]]]);
    await ticken();
    await ketten([["bauabnahme", "m2", ["erledigt"]]]);
    await ticken();
    const a = await eins("select a.id, a.zustand, a.vorgang_id from public.netz_motor_aktionen a where a.aktion = 'schliessen' and a.anlass = 'm2'");
    expect(a.zustand).toBe("vorgeschlagen");
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'nein') r", [a.id])).toEqual({ id: a.id, zustand: "abgelehnt" });
    expect(await eins("select stand, grund, geschlossen_von from public.netz_motor_vorgaenge where id = $1", [a.vorgang_id]))
      .toEqual({ stand: "offen", grund: null, geschlossen_von: null });   // M9 (01.12) netz-motor-3 A : « nein » = l'étape reste ouverte et suivie ; arrêter = nicht_mehr_verfolgen (hier : geschlossen, abgelehnt, GF)
  });

  it("R3a · départ réel repris (après le mode test) : l'arriéré ne sonne pas, l'échelle repart de zéro à echt_seit", async () => {
    await ausgang({ "netz:testmodus_1201": "aus", "netz:stufen_1201": "an" });
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'bauabnahme', 'erinnern', 3, 'banc') r")).toMatchObject({ stufe: 3 });
    await heute(berlinHeute());
    await start(new Date(Date.now() - 10 * 86_400_000).toISOString(), true);
    if ((await eins("select count(*)::int n from information_schema.columns where table_name = 'netz_motor_uhr' and column_name = 'stufen_seit'")).n) {   // (B seul : pas de colonne)
      await q("update public.netz_motor_uhr set stufen_seit = $1 where id = 1", [new Date(Date.now() - 10 * 86_400_000).toISOString()]);
    }
    const v = await vorgang("bauabnahme", "b3a");   // bauabnahme : erinnern niveau 3 (R3c)
    await ticken();
    await gestern(v);
    await ticken();
    expect((await rappels(v)).map((a) => [a.palier, a.zustand])).toEqual([[1, "ausgefuehrt"], [2, "ausgefuehrt"]]);
    // un rappel en attente (niveau 2) d'une autre étape, dû
    const v2 = await vorgang("geraete_pruefung", "g3a");
    await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, stufe, zustand, faellig_ab)
      values ('banc:r3a', 'erinnern', $1, 'geraete_pruefung', 1, 'g3a', 1, 2, 'wartet', now() + interval '1 hour')`, [v2]);
    // le mode test, puis le retour au réel
    await schalter({ "netz:testmodus_1201": "an" });
    await ticken();
    await schalter({ "netz:testmodus_1201": "aus" });
    await q("update public.netz_motor_aktionen set faellig_ab = now() - interval '1 minute' where schluessel = 'banc:r3a'");
    const g0 = await glocken();
    expect(await ticken()).toMatchObject({ lauf: "echt", glocken: 0 });
    expect(await glocken()).toBe(g0);   // hier : le rappel en attente sonnait au passage en réel
    expect(await eins("select zustand, erledigt_von from public.netz_motor_aktionen where schluessel = 'banc:r3a'")).toEqual({ zustand: "hinfaellig", erledigt_von: "motor" });
    // le jour ouvré suivant : palier 1 (porteur), pas 3 (Leitung)
    await heute(await wt(berlinHeute(), 1));
    const gEL = await glocken(EL);
    await ticken();
    expect((await rappels(v)).at(-1)).toEqual({ palier: 1, zustand: "ausgefuehrt", empfaenger: [VW] });   // hier : rien, puis palier 3
    expect(await glocken(EL)).toBe(gEL);
  });

  it("inverses : refus 55000 sous une clé netz:* AN ; puis corps de B à l'octet ; re-aller rejouable", async () => {
    for (const inv of [I14, I13]) {
      let e = null;
      try { await db.exec(inv); } catch (x) { e = x; }
      expect(e?.code).toBe("55000");
    }
    await schalter({ "netz:motor_1201": "aus", "netz:stufen_1201": "aus", "netz:testmodus_1201": "aus", "netz:echtbetrieb_freigabe": "aus" });   // M9 (01.12) netz-steuerung-6 (1') : + freigabe (hier : trois clés)
    await db.exec(lies("rollback", "20261202000400_netz_perf_lauf_inverse.sql"));   // M9 (02.12) netz-perf : aktion_anlegen rendue à 001100 (hier : sans)
    await db.exec(I16); await db.exec(I15);   // M9 (01.12) netz-motor-3 : les inverses de 001600/001500 d'abord (hier : sans)
    await db.exec(I14); await db.exec(I13);
    for (const name of Object.keys(NEU)) {
      expect((await eins("select prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [name])).s, name)
        .toBe(korpus(B, name));
    }
    expect((await eins("select count(*)::int n from information_schema.columns where table_name = 'netz_motor_uhr' and column_name = 'stufen_seit'")).n).toBe(1);   // la colonne reste
    const n = await zaehle("netz_motor_aktionen");
    await db.exec(N13); await db.exec(N14);
    expect(await zaehle("netz_motor_aktionen")).toBe(n);
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_ticken()'::regprocedure")).s).toBe(korpus(N14, "netz_motor_ticken"));
    expect(await ticken()).toEqual({ lauf: "aus" });
  });
});
