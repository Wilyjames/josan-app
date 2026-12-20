// ============================================================
//  M10-A16c (04.12) intégration 6 — L'ORDRE DE POSE RÉEL : M3 pose l'intégration 5 entière, PUIS l'intégration 6. Plusieurs
//  numéros de l'int6 (200300 … 201320) sont plus petits que des numéros de l'int5 (201900, 201910) : ils sont donc posés APRÈS eux,
//  hors de l'ordre numérique que jouent les autres bancs PGlite. Ce banc rejoue les deux ordres et compare l'état final.
//   ① monde A : toutes les migrations dans l'ordre numérique (comme weltAufbauen) ;
//   ② monde B : tout SAUF les 16 migrations de l'int6 (= prod + int5 posées, données de banc semées), puis les 16 de l'int6 dans
//      leur ordre numérique, posées après coup sur ce monde vivant ;
//   ③ les deux mondes ont les MÊMES fonctions publiques : même corps (prosrc) à l'octet, même security definer, même search_path,
//      mêmes droits anon / authenticated / service_role. (201320 repose un instant netz_eskalation_ketten sur le corps de 100050
//      + la ligne T17 ; 201950, posée ensuite dans la même pose, rend le corps de 201910 + la ligne T17 : l'état final est le même.)
//   ④ (M40-I7B, 05.12, int7-bis) : l'intégration 7 se pose après l'int6 ; le monde B est donc « sans [...INT6, ...INT7] », puis INT6,
//      puis INT7 (202210/202220 exigent 200700 de l'int6). Un ajout de liste : aucune assertion retirée, aucune borne relevée.
//  Aucune donnée de personne, aucune donnée de paie.
//  M40-P8 (05.12), décision D78 : 20261205101300 (int6, posée par M3 juste après 201960, dans la même fenêtre) s'ajoute à la pose
//  de l'int6 (INT6_NACH). Dans B, 201960 écrase d'abord les corps du lot 2 de M12, puis 101300 pose M12 + T6a : l'état final
//  doit être celui de A (ordre numérique, où 101300 passe après 100200 / 100910). Ajout seul : INT6 et ses assertions inchangés.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen, migrationsListe } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

// les migrations de l'intégration 6 (absentes de l'intégration 5 finale f30288e3ac), ordre numérique = ordre de pose de l'int6
const INT6 = [
  "20261204200300_netz_paie_schritt.sql", "20261204200310_netz_kunde_stufe3.sql", "20261204200320_netz_stufe3_vorschlag.sql",
  "20261204200500_netz_verteilung.sql", "20261204200600_netz_signal_einmal.sql", "20261204200700_netz_signal_regler.sql",
  "20261204200800_netz_signal_kanal.sql", "20261204200900_netz_funktion_last.sql", "20261204201000_netz_schritt_steuerung.sql",
  "20261204201300_netz_d2_fuehrerschein.sql", "20261204201320_netz_verantwortung.sql", "20261204201950_netz_verantwortung_motor.sql",
  "20261204201960_fuhrpark_signal_regler_waechter.sql", "20261204201970_netz_geld_stufe_setzen.sql",
  "20261204201980_netz_verteilung_paie_vorsicht.sql", "20261204201990_netz_schritt_ende_greffe.sql",
];
// M40-I7B (05.12, int7-bis, R17 point 2 de la refusion) : les 7 migrations de l'intégration 7, posées APRÈS l'int6 (décisions 111, 115).
// Le monde B les écarte AUSSI : sinon 202210 jouerait dans le monde « sans int6 » et refuserait (42883) sans netz_signal_regler_* de 200700,
// et 202220 sans netz_signal_regler_leitung (200700). Monde B = ohne [...INT6, ...INT7], puis INT6, puis INT7. Aucune assertion retirée.
const INT7 = [
  "20261204202100_netz_signale_server_plan.sql", "20261204202110_netz_signale_server_plan_s57.sql",
  "20261204202120_netz_signale_server_plan_s90.sql", "20261204202130_netz_signale_server_plan_s70.sql",
  "20261204202140_netz_signale_server_plan_s80.sql", "20261204202210_netz_signal_regler_waechter_tage.sql",
  "20261204202220_netz_material_rueckgabe_lage.sql",
];

// M40-P8 (06.12, réponse M10 Q3) : S80 objet stable, posée APRÈS l'int7 (elle redéfinit netz_plan_s80_fakten de 202140 et refuse
// 42883 sans elle). Le monde B l'écarte aussi, puis la joue après l'int7. Ajout de liste : aucune assertion retirée.
const INT7_NACH = ["20261206100000_netz_s80_objet_stable.sql", "20261206110300_netz_kunde_stufe3_rechnung.sql", "20261206120500_netz_profil_empfang.sql", "20261207070500_netz_profil_teile.sql", "20261207210500_netz_schritt_profil.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208003400_ln_offenbach_signal.sql", "20261208010500_netz_ende_fakten.sql", "20261208020500_netz_vorgang_eindeutig.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208023000_netz_dossier_profil_aktuell.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208034200_zwilling_meine_schritte_profil_aktiv.sql", "20261213120000_zwilling_alle_sinne.sql", "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261213200000_n3_lv_verbrauch_server.sql"];   // rouge-t4 (13.12) : + 20261208034200 (portée le 13.12, repose tagesbericht_mein_zwilling_profil_schritte de 021500), 20261213120000 (Z1 fix 4, repose netz_motor_stufe de l'int6), 20261213200000 (exige _mat_js_zahl de l'int5) et 20261213122000 (repose netz_motor_stufe après 120000) — ajout de liste, ordre numérique, aucune assertion touchée   // rot-e (10.12) : + 20261208003400 (exige 202100 de l'int7), 20261208034000 (exige 201990 de l'int6 et 20261207210500) et 20261208034100 (exige 034000 et 210500) — ajout de liste, ordre numérique, aucune assertion touchée   // MOTIF train-1208d : + 20261208023000 (lot DP, redéfinit deux corps d'Ablauf et netz_motor_dossiers après le lot 2) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste ;   // PROFIL (06.12) lot 1 : 20261206120500 redéfinit ticken et ausfuehren de l'int6 (201990, 201950) : rejouée après elle ; ajout de liste   // M40-W2 (06.12) : 20261206110300 redéfinit deux corps de 200310 (int6) : posée après l'int7, rejouée après elle ; ajout de liste   // M3-P2 (07.12) lot 2 : + 20261207070500, posée après le lot 1 — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste

// N1 (13.12, ordre Z1 « plus aucun rouge ») : posées APRÈS des fonctions de INT7_NACH, elles les redéfinissent — jouées après, comme
// en Production (ajout de liste, ordre numérique, aucune assertion retirée) : 034200 (tagesbericht_mein_zwilling_profil_schritte de
// 021500), 120000 (netz_motor_stufe de 200310 / 110300), et ce qui redéfinit 120000 : 610000 (zwilling_ablauf_kontrolle),
// 620100 (zwilling_eine_hand_netz), 696400 (zwilling_alle_sinne_an).
const INT7_NACH_MAX = [...INT7_NACH].filter((f) => f < "20261213").sort().at(-1);   // Z1 fusion N1 × HF1 (13.12) : la borne de SPAETER = la dernière pose d'avant le 13.12 ; tout ce qui est daté du 13.12 (120000, 122000, 140000, 200000, puis les ajouts de N1, 620200, 650100…) vient APRÈS, dans l'ordre numérique, comme en Production
INT7_NACH.push(...["20261208034200_zwilling_meine_schritte_profil_aktiv.sql", "20261213120000_zwilling_alle_sinne.sql",
  "20261213610000_zwilling_nur_hauptprofil_ueberall.sql", "20261213620100_n1_eine_hand_regler_einmal.sql", "20261213696400_n1_alle_sinne_einmal.sql"]
  .filter((f) => fs.existsSync(path.join(process.cwd(), "supabase/migrations", f))));

// D78 : posée juste après 201960, dans la même fenêtre (ordre de pose réel)
const INT6_NACH = ["20261205101300_fuhrpark_signal_regler_nach_lot2.sql"];

const STAND = `select p.oid::regprocedure::text sig, md5(p.prosrc) k, p.prosecdef d, coalesce(p.proconfig::text, '') c,
  has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') u,
  has_function_privilege('service_role', p.oid, 'execute') s
  from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;

// Z1 HF1 (13.12, « zéro rouge ») : les migrations datées APRÈS la dernière de INT7_NACH ont été posées après toute cette pose.
// Le monde B les jouait AVANT la pose de l'int6/int7 ; la pose les écrasait alors avec un corps plus ancien (20261213120000 redéfinit
// netz_motor_stufe, que 200310 de l'int6 repose ; 20261208034200 redéfinit tagesbericht_mein_zwilling_profil_schritte, que 021500 de
// INT7_NACH repose) — deux fonctions différentes entre A et B, un rouge du banc, pas de la base. Ordre de pose réel : elles viennent
// APRÈS, dans leur ordre numérique. Ajout de liste : aucune assertion retirée, aucune borne changée.
const SPAETER = () => migrationsListe().filter((f) => f > INT7_NACH_MAX);   // Z1 fusion N1 × HF1 : tout ce qui suit la pose, y compris les ajouts de N1, dans l'ordre numérique

let A, B;
beforeAll(async () => {
  A = await weltAufbauen();
  const spaeter = SPAETER();
  B = await weltAufbauen({ ohne: [...INT6, ...INT6_NACH, ...INT7, ...INT7_NACH, ...spaeter] });   // D78 : et sans 101300 ; M40-I7B : l'int7 aussi, posée après l'int6 ; M40-P8 : et 20261206100000 ; Z1 HF1 : et tout ce qui est posé après
  for (const f of [...INT6, ...INT6_NACH]) await spielen(B, f);
  for (const f of [...INT7, ...INT7_NACH.filter((x) => x <= INT7_NACH_MAX)]) await spielen(B, f);
  for (const f of spaeter) await spielen(B, f);
}, 3_600_000);
afterAll(async () => { await A?.close(); await B?.close(); });

describe("ordre de pose réel (int5 entière, puis int6) = ordre numérique", () => {
  it("les 16 migrations de l'int6 existent et sont dans l'ordre numérique", () => {
    expect(INT6).toHaveLength(16);
    expect([...INT6].sort()).toEqual(INT6);
  });
  it("mêmes fonctions publiques, mêmes corps à l'octet, mêmes réglages et mêmes droits", async () => {
    const a = (await A.query(STAND)).rows; const b = (await B.query(STAND)).rows;
    const ka = new Map(a.map((r) => [r.sig, r])); const kb = new Map(b.map((r) => [r.sig, r]));
    expect([...kb.keys()].filter((s) => !ka.has(s)), "seulement dans l'ordre de pose").toEqual([]);
    expect([...ka.keys()].filter((s) => !kb.has(s)), "seulement dans l'ordre numérique").toEqual([]);
    const diff = a.filter((r) => JSON.stringify(r) !== JSON.stringify(kb.get(r.sig))).map((r) => r.sig);
    expect(diff).toEqual([]);
    expect(a.length).toBeGreaterThan(500);
  });
  it("netz_eskalation_ketten posé = le corps de 201910 + la ligne T17 dans les deux mondes", async () => {
    const q = "select prosrc s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure";
    const sa = (await A.query(q)).rows[0].s; const sb = (await B.query(q)).rows[0].s;
    expect(sb).toBe(sa);
    expect(sa.split("\n").filter((z) => z.includes("-- lot T17")).length).toBe(1);
  });
});
