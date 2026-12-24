// ============================================================
//  M40-G6 (05.12) intégration 6 — DÉCISION M10 120 (= R1 de M40-R17), banc frère de a16c-inverse-gardes (décision 108) :
//  les inverses de l'intégration 5 20261204100050⁻¹ (netz_motor_ticken), 201900⁻¹ et 201910⁻¹ (netz_eskalation_ketten)
//  REFUSENT 55000 tant que le corps en vigueur porte une marque de l'int6 (ticken : « -- lot T17 », « -- lot T1-greffe » ;
//  ketten : « -- lot T17 », les marques que R17 cite). Sans ces marques, ils font ce qu'ils faisaient hier.
//  PGlite, TOUTE la chaîne de migrations (aucune exclue), clés absentes. Aucune donnée de personne ni de paie.
//  ① chaque inverse joué hors ordre (chaîne entière) → 55000 (« intégration 6 »), le corps en place inchangé ;
//  ② la chaîne entière à rebours (les 34 inverses de l'int6 puis de l'int5, ordre inverse strict de la pose) passe ; les fonctions
//     publiques sont alors celles du monde SANS (le même monde construit sans les 34 migrations), à l'octet ;
//  ③ re-aller (les 34 migrations rejouées dans l'ordre de pose) : chaque fonction publique = celle d'avant, à l'octet.
//  (Avant la garde, ① était rouge : les trois inverses passaient sans erreur et effaçaient les marques — sonde R17, rapport §120.)
//  M40-P8 (05.12), décision D77 : la prod 20261205100000 (train19, M12) s'est posée ENTRE l'int5 et l'int6 et redéfinit
//  material_bestand_ticken (née en 20261204200140, int5). ② suit donc l'ordre RÉEL de pose (int5, 100000, int6) : à rebours,
//  l'inverse de 100000 se joue entre ceux de l'int6 et ceux de l'int5, et le monde SANS est aussi sans 100000 (ajout seul :
//  aucune assertion retirée, aucune borne changée). ④ (D77 b) : 200140⁻¹ refuse 55000 tant que le corps n'est pas celui de 200140.
//  M40-P8 (05.12), décision D78 (M3 11:24Z / 11:40Z) : l'ordre réel s'allonge — le train20 (lot 2 de M12 : 100100…100500,
//  100900…100920) est posé entre 100000 et l'int6, et 20261205101300 (int6) juste après 201960. À rebours : 101300⁻¹, l'int6,
//  le train20 (100920 → 100100), 100000⁻¹, puis l'int5. Ajout seul.
//  M40-P8 (05.12), K1-1 / décision de M3 14:35Z : la garde de 201960⁻¹ a la forme D77 b (55000 tant qu'un des 4 _fz_* n'est pas
//  le corps posé par 201960). Dans l'ordre réel, après 101300⁻¹ ces corps sont ceux du lot 2 de M12 : à sa place dans la chaîne,
//  201960⁻¹ REFUSE (55000, rien d'écrit) et la chaîne continue ; 100910⁻¹ et 100200⁻¹ (train20, joués ensuite) rendent les corps
//  d'avant M12. ② et ④ exigent ce refus à cette place ; le monde SANS et le re-aller restent exigés à l'octet.
//  M3 16:04Z (ordre de retrait réel, par ajout) : ② rejoue 201960⁻¹ après le train20 (avant 100000⁻¹) — il passe, sans changer
//  un octet (voie a : corps rendus).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const datei = (n) => fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).find((f) => f.startsWith(`${n}_`)).replace(/\.sql$/, "");
const inv = (n) => lies(`supabase/rollback/${datei(n)}_inverse.sql`);
const mig = (n) => lies(`supabase/migrations/${datei(n)}.sql`);

// ordre de pose (POSE-DEUX-COMPTES-1204.md §5) : l'int5 entière, puis l'int6, puis l'int7 (M40-I7B)
const INT5 = ["20261204100050", "20261204200000", "20261204200010", "20261204200100", "20261204200110", "20261204200120", "20261204200130",
  "20261204200140", "20261204200150", "20261204200200", "20261204200210", "20261204200220", "20261204200230", "20261204200400",
  "20261204201100", "20261204201110", "20261204201900", "20261204201910"];
const INT6 = ["20261204200300", "20261204200310", "20261204200320", "20261204200500", "20261204200600", "20261204200700", "20261204200800",
  "20261204200900", "20261204201000", "20261204201300", "20261204201320", "20261204201950", "20261204201960", "20261204201970",
  "20261204201980", "20261204201990"];
// M40-I7B (05.12, int7-bis, refusion de l'int7 sur l'int6) : l'intégration 7 se pose APRÈS l'int6 (décisions 111, 115). Sans elle dans
// POSE, le monde « SANS » jouait 202210 sans 200700 (refus) et la chaîne à rebours défaisait l'int6 sous l'int7. Ajout de liste :
// la pose réelle est int5, int6, int7 ; aucune assertion retirée, aucune borne relevée.
const INT7 = ["20261204202100", "20261204202110", "20261204202120", "20261204202130", "20261204202140", "20261204202210", "20261204202220"];
// D77 (a) : hier POSE = [...INT5, ...INT6] ; les migrations de prod posées entre l'int5 et l'int6 s'y insèrent (ordre de pose réel)
const PROD_ZWISCHEN = ["20261205100000",
  // D78 : le train20 (lot 2 de M12), posé après 100000 et avant l'int6
  "20261205100100", "20261205100200", "20261205100300", "20261205100400", "20261205100500", "20261205100900", "20261205100910", "20261205100920",
  // K1-13 / M3 14:47Z : le lot Admin (102200, 13:59–14:11Z) puis le train23 (lot 3 de M12 : 100930, 100940, 14:11–14:33Z), posés
  //  avant l'int6 ; 100940 redéfinit _mat_miete_soll, née dans l'int5 (200130) : son inverse se joue avant ceux de l'int5
  "20261205102200", "20261205100930", "20261205100940"];
const INT6_NACH = ["20261205101300"];   // D78 : posée juste après 201960, dans la même fenêtre
// M40-P8 (06.12, réponse M10 Q3) : S80 objet stable, posée APRÈS l'int7 (elle redéfinit netz_plan_s80_fakten de 202140). Ajout de liste :
// absente du monde SANS, inverse jouée avant celles de l'int7, rejouée après ; aucune assertion retirée, aucune borne relevée.
const INT7_NACH = ["20261206100000", "20261206110300", "20261206120500", "20261207070500", "20261207210500", "20261208000500", "20261208000700", "20261208003400", "20261208010500", "20261208020500", "20261208021000", "20261208021500", "20261208022000", "20261208023000", "20261208034000", "20261208034100"];   // rot-o (11.12, PIN) : + 20261208003400 (exige 202100 de l'int7), 20261208034000 (exige 201990 de l'int6 et 20261207210500) et 20261208034100 (exige 034000 et 210500) — ajout de liste, ordre numérique, comme 8714e20720 ; aucune assertion touchée   // MOTIF train-1208d : + 20261208023000 (lot DP, son inverse en premier, rejouée en dernier) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste ;   // PROFIL (06.12) lot 1 : 20261206120500 (repose ticken et ausfuehren de l'int6) posée après ; son inverse se joue en premier ; ajout de liste   // M40-W2 (06.12) : 20261206110300 (redéfinit deux corps de 200310) posée après ; son inverse se joue en premier ; ajout de liste   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les corps du lot 1), posée après, son inverse avant — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
// N1 (13.12, ordre Z1 « plus aucun rouge ») : posées après le 04.12, elles redéfinissent des fonctions des 34 (ou de celles de
// cette liste) ou exigent leurs aides (42883 sinon) ; le monde « sans les 34 » les écarte aussi (ajout de liste ; aucune assertion
// retirée). Défaites d'abord dans la chaîne à rebours (ordre inverse strict de pose = numérique), rejouées après.
// 20261208034200 (profil_schritte de 021500), 120000 / 122000 (netz_motor_stufe), 200000 (_mat_js_*), 610000, 620100, 696400,
// 661000 (netz_motor_ereignisse de 200230).
// INV (13.12, ordre Z1) : + 20261213650100 (repose zwilling_eine_hand_messen de 120000 : sans elle le re-aller rendait le corps de
// 120000 au lieu du sien), + 20261213730000 et 20261213730700 (reposent zwilling_ereignis_melden de 661000 : sans elles 661000⁻¹
// rendait le corps de 110500 sous celui de 730700, et le monde SANS gardait 730700) — même règle, ajout de liste.
// F55 C2-R10-503600 (19.12) : + 20261219503600 (redéfinit zwilling_ereignis_profile / _titel de 170000 pour « chat_problem » ; son inverse les rend à l'octet et retire zwilling_chat_ereignis_an) — même règle, ajout de liste.
// QUELLEN (19.12) : + 20261219550000 (greffe app_state_ma_kvd_nk_sicht : l'objet vide = liste vide ; son inverse retire la ligne, corps d'avant à l'octet) — même règle, ajout de liste.
// C1 (17.12) : + 20261216400100 (ADAPT-JUMEAU-2, redéfinit netz_eskalation_anwenden, une des 34 : 42883 dans le monde SANS) — même règle, ajout de liste.
const SANS_AUCH = ["20261208034200_zwilling_meine_schritte_profil_aktiv.sql", "20261213120000_zwilling_alle_sinne.sql", "20261213200000_n3_lv_verbrauch_server.sql", "20261213610000_zwilling_nur_hauptprofil_ueberall.sql",
  "20261213620100_n1_eine_hand_regler_einmal.sql", "20261213696400_n1_alle_sinne_einmal.sql",
  "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261213661000_n3_ereignis_start.sql",   // Z1 fusion : + 122000 (rouge-t4) et 661000 (N3 A5)
  "20261213650100_q7b_messung_nur_server_leitung.sql", "20261213730000_n4_zwilling_objekt_material.sql", "20261213730700_n4_zwilling_ereignis_n3_material.sql",   // INV
  "20261213740400_zwilling_band_eine_hand.sql", "20261213740500_zwilling_band_ln_anfordern.sql", "20261214120100_autopilot_netz.sql", "20261214120200_autopilot_autonomie.sql", "20261214120300_autopilot_mein_zwilling.sql", "20261214120400_autopilot_lecteur.sql", "20261214120500_autopilot_glocken.sql", "20261214120600_autopilot_je_bereich.sql", "20261214120700_autopilot_nk_netz.sql", "20261214130000_autopilot_planung.sql", "20261214130100_autopilot_planung_tausch.sql", "20261214140000_autopilot_terrain.sql", "20261214140100_autopilot_terrain_lot2.sql", "20261214160000_geld_autopilot_lexoffice.sql", "20261214160100_geld_autopilot_lot2.sql", "20261214160200_geld_lexoffice_nie_automatisch.sql", "20261214170100_res_psa_netz.sql", "20261214180000_autopilot_verwaltung_sicherheitsrisiko.sql", "20261214180100_autopilot_verwaltung_nk_fristen.sql", "20261214180200_autopilot_verwaltung_dokument_anfordern.sql", "20261214120900_netz_wortliste_schnell.sql", "20261214121000_netz_schutz_einmal.sql", "20261214121100_netz_woerter_schnell.sql", "20261215121500_chiffres_regler_autopilot_einmal.sql", "20261216400100_jumeau_nr_grenze.sql",
  "20261217120100_vernetzung_leser.sql", "20261217120200_vernetzung_schutz_regler.sql", "20261217120300_vernetzung_kette.sql", "20261217410100_c14_krank_datum.sql", "20261217410200_c14_hand_beweis.sql",
  "20261217202000_auto_max.sql", "20261217202100_auto_max_katalog.sql", "20261217202200_auto_max_nachzug.sql", "20261217202300_vernetzung_paie.sql", "20261217202400_vernetzung_paie_setzen.sql", "20261218200000_v2_ueberwachung.sql", "20261218450000_bereich_stopp.sql", "20261218540000_v2_dossier_wohnort.sql", "20261218540200_v2_dossier_vorpruefung.sql", "20261218540300_v2_ticks_datum_sicher.sql", "20261218560000_fix_403_rest.sql", "20261218570000_v2_dossier_zweiter_entscheider.sql", "20261218580000_selbst_rueckgaengig_version.sql", "20261218590000_v2_dossier_zwei_tabs.sql", "20261218595000_v2_dossier_grund.sql", "20261218595100_v2_r10_schicht_offen_schliessen.sql", "20261218595200_v2_l2_konflikt_gedeckt.sql", "20261218595300_v2_ueberwachung_puls_gruppen.sql", "20261218595600_zwilling_ereignis_frist_vorwaerts.sql", "20261219503600_v2_chat_ereignis.sql", "20261219540000_zwilling_fakt_fuer_mich.sql", "20261219550000_kv_a10_nk_leeres_objekt.sql", "20261219620000_zwilling_vertretung_bis.sql", "20261219640000_v2_kein_40001.sql", "20261219650000_selbst_recht_1219.sql", "20261219660000_selbst_eigene_1219.sql", "20261219670000_selbst_stopp_deckel_1219.sql"]   // ROUGES 1218 : LOT 51/53 AUTO-MAX exigent zwilling_ablauf_kette (120300, déjà ici), 202300 redéfinit vernetzung_stufe (corps de 120200/120300) et 202400 zwilling_ablauf_stufe_setzen (née en 120300) : elles sortent avec elle (inverses présents)
    // C14 (17.12) : 410100 renomme le corps de zwilling_ablauf_kontrolle (610000) et 410200 redéfinit zwilling_eine_hand_messen (650100) — défaites avec elles ; VERNETZUNG V2/V3 (17.12, B5) : redéfinissent autopilot_darf, zwilling_autonomie_darf (120400, 090000) et zwilling_autonomie_grenze (120200) — défaites avec eux (ajout de liste) ; V4 : redéfinit vernetzung_stufe sur le corps de V3   // chiffres-regler (15.12) : + 121500, qui repose les deux lecteurs de 120600 (ajout de liste) ; FUSION POSE 3 (14.12, ordre DOK) : + 130000/130100 (PLAN), 140000/140100 (TERRAIN), 160000/160100 (GELD), 170100 (RES) — lisent autopilot_darf/autopilot_an de 120400, défaites avec lui ; Z1 fusion : + 740400 (F5b, bande) — redéfinit zwilling_eine_hand_lesen() (née de 120000) ; + 740500, qui s'appuie sur le contrôle art='band' de 740400
  .filter((f) => fs.existsSync(path.join(process.cwd(), "supabase/migrations", f))).sort();
const POSE_REEL = [...INT5, ...PROD_ZWISCHEN, ...INT6, ...INT6_NACH, ...INT7, ...INT7_NACH];   // M40-I7B : l'int7 après l'int6 ; M40-P8 : puis 20261206100000
// INV (13.12, ordre Z1) — LES TROIS INTENTIONS, ENSEMBLE, CHACUNE DANS SON MONDE (aucune assertion retirée, aucune affaiblie) :
//  H — Z1 HF1 : la chaîne à rebours se joue sur le monde tel qu'il était à la FIN de la pose (BIS_H = la dernière de POSE_REEL),
//      contre le monde SANS arrêté au même point. Là, aucune exception : ② = SANS à l'octet, sans fonction écartée ; ③ = vorher.
//  V — N1 : le monde ENTIER d'aujourd'hui (aucune borne). Les migrations de SANS_AUCH sont défaites d'abord, rejouées après ;
//      netz_verteilung_an (garde de 200500, re-posée mot pour mot par 696150, présente dans SANS) jugée à part, à l'octet.
//      N3 : les fonctions que les inverses de SANS_AUCH n'effacent pas (règle) sont NOMMÉES une à une (BLEIBEN) — ni plus, ni
//      moins — chacune née d'une migration de SANS_AUCH, avec le corps de sa naissance à l'octet (les redéfinitions plus tardives,
//      toutes dans SANS_AUCH, sont défaites) et ses attributs d'avant (résultat, config, definer, volatilité).
//  ① et ④ sont exigés dans les DEUX mondes.
// P1 (24.12) : la chaîne entière à rebours (②, V) se joue sur le monde tel qu'il était à la dernière migration nommée dans SANS_AUCH : les 169 venues après
// (22 et 23.12) ont chacune leur fichier de retour, mais ne sont pas de cette chaîne. ① et ④ jugent toujours le monde ENTIER d'aujourd'hui.
const BIS_V = () => SANS_AUCH.at(-1);
const BIS_H = () => `${datei([...POSE_REEL].sort().at(-1))}.sql`;
// F55 (C2-F55-RESTE, 19.12) : zwilling_chat_ereignis_an() née par 20261219503600 (dans SANS_AUCH). I149c : depuis I35 (aa05938a83), son inverse la RETIRE (« l'inverse ne laisse rien ») → elle sort de BLEIBEN ; une restée de plus serait rouge.
const BLEIBEN = ["zwilling_alle_sinne_an()", "zwilling_alle_sinne_tx()", "zwilling_eine_hand_garde()", "zwilling_eine_hand_lesen()",
  "zwilling_eine_hand_messen(p_element text, p_schluessel text, p_ergebnis text)", "zwilling_eine_hand_netz(p_ablauf text)", "zwilling_eine_hand_stufe(p_id text)",
  "zwilling_hp_hauptprofil(p_uid uuid)",   // 120000 / 122000 (rouge-t4) ; 610000 (HF2, Z1 N3)
  "zwilling_regler_tx()",   // 620100 (N1)
  "zwilling_kette_woche_korrigieren(p_montag date, p_glieder jsonb, p_grund text)", "zwilling_messung_hand()", "autopilot_bereich(p_domaene text)", "autopilot_mz_ergaenzen(p jsonb, p_meine text[], p_vertr text[], p_ketten jsonb, p_tmap jsonb)", "autopilot_stufe(p_domaene text)", "netz_autopilot_aufraeumen()", "netz_autopilot_glocken_erloeschen()", "netz_autopilot_heute(p_von timestamp with time zone, p_bis timestamp with time zone)", "netz_autopilot_nachziehen()", "netz_autopilot_projekte(p_ablauf text)", "zwilling_autopilot_frei(p_id text)", "zwilling_autopilot_projekte(p_id text)", "zwilling_autopilot_seit()", "zwilling_selbst_bereich(p_id text)", "zwilling_selbst_stufe_mit(p_id text, p_global integer)", "zwilling_selbst_vorschau()", "zwilling_selbst_wert(p_bereich text)", "zwilling_selbststaendigkeit_lesen()", "zwilling_selbststaendigkeit_setzen(p_stufe integer, p_domaene text, p_grund text)", "hotfix_chiffres_regler_1215_an()"];   // 650100 (INV)
const TICKEN = "public.material_bestand_ticken(timestamptz)";
const MD5_200140 = "941feaa8110d330275720c205f29c491";   // corps posé par 20261204200140 (D77 b)
const R201960 = "20261204201960";   // K1-1 : dans l'ordre réel, son inverse refuse (corps = M12 après 101300⁻¹)

const FAELLE = {
  "20261204100050": { f: "netz_motor_ticken", marken: ["-- lot T17", "-- lot T1-greffe"] },
  "20261204201900": { f: "netz_eskalation_ketten", marken: ["-- lot T17"] },
  "20261204201910": { f: "netz_eskalation_ketten", marken: ["-- lot T17"] },
};

const W = { H: {}, V: {} };   // { db, sans } par monde
const FUNKTIONEN = `select p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || ')' k,
  pg_catalog.pg_get_function_result(p.oid) r, p.prosrc s, p.proconfig::text c, p.prosecdef d, p.provolatile v
  from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;
const funktionen = async (w) => Object.fromEntries((await w.query(FUNKTIONEN)).rows.map(({ k, ...rest }) => [k, rest]));
const FZ = ["_fz_tuev_soll", "_fz_tuev60_soll", "_fz_fs_soll", "_fz_fs60_soll"];
const body = async (db, f) => (await db.query("select string_agg(p.prosrc, E'\\n--\\n' order by p.oid) s from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1", [f])).rows[0].s;
/** K1-1 : 201960⁻¹ après 101300⁻¹ (corps de M12) → 55000, les 4 corps inchangés */
async function refusM12(db) {
  const vorher = []; for (const f of FZ) vorher.push(await body(db, f));
  await db.exec("savepoint k1");
  let code = null;
  try { await db.exec(inv(R201960)); } catch (e) { code = e.code; }
  await db.exec("rollback to savepoint k1");
  expect(code, "201960⁻¹ dans l'ordre réel, après 101300⁻¹ : refus 55000").toBe("55000");
  const nachher = []; for (const f of FZ) nachher.push(await body(db, f));
  expect(nachher).toEqual(vorher);
}
/** M3 16:04Z, ordre de retrait jusqu'avant le train20 : 101300⁻¹, 100910⁻¹ et 100200⁻¹, PUIS 201960⁻¹ — il passe (voie a : les
 *  corps sont ceux qu'il rend) et ne change aucun octet */
async function passeRendu(db) {
  const vorher = []; for (const f of FZ) vorher.push(await body(db, f));
  await db.exec(inv(R201960));
  const nachher = []; for (const f of FZ) nachher.push(await body(db, f));
  expect(nachher).toEqual(vorher);
}
/** La chaîne de la pose à rebours (ordre inverse strict de POSE_REEL), puis aucune marque de l'int6. */
async function poseRueckwaerts(db) {
  for (const n of [...POSE_REEL].reverse()) {   // D77 (a) : 100000⁻¹ entre l'int6 et l'int5
    if (n === R201960) { await refusM12(db); continue; }   // K1-1 : 55000 à sa place, rien d'écrit ; le train20 rend ensuite
    if (n === "20261205100000") await passeRendu(db);   // M3 16:04Z : après 100910⁻¹ et 100200⁻¹, 201960⁻¹ passe (corps = ceux qu'il rend)
    try { await db.exec(inv(n)); } catch (e) { throw new Error(`inverse ${n} refusé dans l'ordre inverse strict : ${e.code} ${e.message}`, { cause: e }); }
  }
  for (const { f, marken } of Object.values(FAELLE)) {
    const b = await body(db, f);
    expect({ f, marke: !!b && marken.some((m) => b.includes(m)) }).toEqual({ f, marke: false });
  }
}
/** Une copie de `o` sans la clé `k`. */
const ohne = (o, k) => Object.fromEntries(Object.entries(o || {}).filter(([x]) => x !== k));
/** Le corps posé par la PREMIÈRE migration de SANS_AUCH qui crée `name` (sa dernière définition dans ce fichier), ou null. */
function geburt(name) {
  for (const f of SANS_AUCH) {
    const t = lies(`supabase/migrations/${f}`);
    const re = new RegExp(String.raw`create or replace function public\.${name}\(`, "gi");
    let m, i = -1; while ((m = re.exec(t))) i = m.index;
    if (i < 0) continue;
    const a = /\bas\s+(\$[a-z_]*\$)/i.exec(t.slice(i));
    const von = i + a.index + a[0].length;
    return { f, s: t.slice(von, t.indexOf(a[1], von)) };
  }
  return null;
}

beforeAll(async () => {
  const ohnePose = POSE_REEL.map((n) => `${datei(n)}.sql`);
  // H (HF1) : les deux mondes arrêtés à la fin de la pose
  let w = await weltAufbauen({ ohne: ohnePose, bis: BIS_H() });   // le monde SANS les 34 migrations (D77 : et sans 100000)
  W.H.sans = await funktionen(w); await w.close();
  W.H.db = await weltAufbauen({ bis: BIS_H() });
  // V (N1, N3) : le monde entier ; SANS = sans les 34 ni SANS_AUCH
  w = await weltAufbauen({ ohne: [...ohnePose, ...SANS_AUCH], bis: BIS_V() });
  W.V.sans = await funktionen(w); await w.close();
  W.V.db = await weltAufbauen(); W.V.kette = await weltAufbauen({ bis: BIS_V() });
}, 3_600_000);
afterAll(async () => { await W.H.db?.close(); await W.V.db?.close(); await W.V.kette?.close(); });

describe("décision M10 120 : 100050⁻¹, 201900⁻¹, 201910⁻¹ gardés contre l'effacement des lignes de l'intégration 6", () => {
  for (const welt of ["H", "V"]) {
    for (const [n, { f, marken }] of Object.entries(FAELLE)) {
      it(`① [${welt}] ${n}⁻¹ hors ordre (${f}, marques ${marken.join(" / ")}) : 55000, corps inchangé`, async () => {
        const { db } = W[welt];
        const jetzt = await body(db, f);
        expect(marken.some((m) => jetzt.includes(m)), "le corps en place porte une marque de l'int6").toBe(true);
        await db.exec("begin");
        try {
          await expect(db.exec(inv(n))).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("intégration 6") });
        } finally { await db.exec("rollback"); }
        expect(await body(db, f)).toBe(jetzt);
      }, 600_000);
    }
  }

  it("② [H, HF1] monde arrêté à la fin de la pose : la chaîne entière à rebours passe et rend le monde SANS à l'octet, sans exception ; ③ le re-aller rend chaque fonction à l'octet", async () => {
    const { db, sans } = W.H;
    const vorher = await funktionen(db);
    await db.exec("begin");
    try {
      await poseRueckwaerts(db);
      expect(await funktionen(db)).toEqual(sans);   // ② monde SANS, à l'octet (fonctions publiques)
      for (const n of POSE_REEL) await db.exec(mig(n));   // ③ re-aller, dans l'ordre de pose réel (D77)
      expect(await funktionen(db)).toEqual(vorher);
    } finally { await db.exec("rollback"); }
  }, 1_800_000);

  it("② [V, N1 + N3] monde entier : SANS_AUCH⁻¹ puis la chaîne à rebours passent ; SANS à l'octet, sauf netz_verteilung_an (jugée à part) et BLEIBEN (nommées, corps de naissance) ; ③ le re-aller rend chaque fonction à l'octet", async () => {
    const { kette: db, sans } = W.V;
    const vorher = await funktionen(db);
    await db.exec("begin");
    try {
      for (const f of [...SANS_AUCH].reverse()) {   // N1 (13.12) : posées après les 34, défaites d'abord (ordre inverse strict)
        try { await db.exec(lies(`supabase/rollback/${f.replace(/\.sql$/, "")}_inverse.sql`)); } catch (e) { throw new Error(`inverse ${f} refusé dans l'ordre inverse strict : ${e.code} ${e.message}`, { cause: e }); }
      }
      await poseRueckwaerts(db);
      // N1 (13.12, ordre Z1) : netz_verteilung_an() est la garde de 200500 (int6) ; 20261213696150 la RE-POSE avec ce corps, mot pour mot
      // (correctif de 696000). Dans le monde SANS (sans 200500), c'est donc 696150 qui la crée ; dans la chaîne à rebours, 200500⁻¹ l'ôte.
      // Exigé ici à la place de l'égalité pour cette seule fonction : absente après la chaîne ; dans SANS, le corps de 200500 à l'octet.
      const nachKette = await funktionen(db);
      expect(nachKette["netz_verteilung_an()"]).toBeUndefined();
      const t16 = lies(`supabase/migrations/${datei("20261204200500")}.sql`);
      const t16Korpus = t16.slice(t16.indexOf("as $$", t16.indexOf("create or replace function public.netz_verteilung_an()")) + 5, t16.indexOf("$$;", t16.indexOf("create or replace function public.netz_verteilung_an()")));
      expect(sans["netz_verteilung_an()"]?.s).toBe(t16Korpus);
      const sansOhneT16 = ohne(sans, "netz_verteilung_an()");
      // N3 : les restées = BLEIBEN, exactement ; N1 : chacune créée par une migration de SANS_AUCH
      const NEU_NACH = new Set(SANS_AUCH.flatMap((f) => [...lies(`supabase/migrations/${f}`).matchAll(/create or replace function public\.([a-z_0-9]+)\(/gi)].map((m) => m[1])));
      const uebrig = Object.keys(nachKette).filter((k) => !(k in sans));
      expect(uebrig.filter((k) => !NEU_NACH.has(k.slice(0, k.indexOf("(")))), "restées après la chaîne sans venir de SANS_AUCH").toEqual([]);
      expect(uebrig.sort(), "restées après la chaîne = BLEIBEN, nommées une à une").toEqual([...BLEIBEN].sort());
      for (const k of BLEIBEN) {
        const g = geburt(k.slice(0, k.indexOf("(")));
        expect(g, `${k} : née d'une migration de SANS_AUCH`).not.toBeNull();
        expect(nachKette[k].s, `${k} : le corps posé par ${g.f}, à l'octet`).toBe(g.s);
        expect(ohne(nachKette[k], "s"), `${k} : attributs d'avant`).toEqual(ohne(vorher[k], "s"));
        delete nachKette[k];
      }
      expect(nachKette).toEqual(sansOhneT16);   // ② monde SANS, à l'octet (fonctions publiques)
      for (const n of POSE_REEL) await db.exec(mig(n));   // ③ re-aller, dans l'ordre de pose réel (D77)
      for (const f of SANS_AUCH) await db.exec(lies(`supabase/migrations/${f}`));   // N1 (13.12) : puis rejouées après les 34
      expect(await funktionen(db)).toEqual(vorher);
    } finally { await db.exec("rollback"); }
  }, 1_800_000);

  // ④ D77 (b) : 200140⁻¹ gardé contre l'effacement d'un corps postérieur de material_bestand_ticken
  const tickenMd5 = async (db) => (await db.query("select md5(p.prosrc) m from pg_catalog.pg_proc p where p.oid = to_regprocedure($1)", [TICKEN])).rows[0]?.m ?? null;
  for (const welt of ["H", "V"]) {
    it(`④ [${welt}] D77 : 20261204200140⁻¹ refuse 55000 avec 100000 posée (corps inchangé), passe après 100000⁻¹ qui rend le corps de 200140`, async () => {
      const { db } = W[welt];
      const jetzt = await tickenMd5(db);
      expect(jetzt, "le corps en place est celui de 100000, pas celui de 200140").not.toBe(MD5_200140);
      await db.exec("begin");
      try {
        await expect(db.exec(inv("20261204200140"))).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("20261205100000") });
      } finally { await db.exec("rollback"); }
      expect(await tickenMd5(db)).toBe(jetzt);
      await db.exec("begin");
      try {
        for (const n of [...INT6, ...INT6_NACH].reverse()) { if (n === R201960) await refusM12(db); else await db.exec(inv(n)); }   // l'ordre de pose : l'int6 d'abord (gardes 120 ; D78 : 101300⁻¹ en tête ; K1-1 : 201960⁻¹ refuse)
        for (const n of [...PROD_ZWISCHEN].reverse()) await db.exec(inv(n));   // D78 : le train20 (100920 → 100100), puis 100000⁻¹
        expect(await tickenMd5(db)).toBe(MD5_200140);
        await db.exec(inv("20261204200140"));
        expect(await tickenMd5(db)).toBe(null);
      } finally { await db.exec("rollback"); }
      expect(await tickenMd5(db)).toBe(jetzt);
    }, 1_800_000);
  }
});
