// ALLUMAGE 1218 — banc de scripts/allumage-1218/allumer.mjs (node:test, lecture seule).
// Lancer : npx vitest run scripts/allumage-1218/allumer.test.mjs
// Chaque clé de chaque document docs/plan-1217/allumage-pose-*.md produit ses cinq blocs : bloc 0, contrôle avant,
// UPDATE, contrôle après, retour. Les contrôles et le bloc 0 n'écrivent rien ; l'UPDATE allume exactement la clé ;
// le retour la retire. Le script n'exécute rien (aucun client SQL, aucun processus).
import { test } from "vitest";   // C2-ROUGES-SUITE (21.12) : la suite du dépôt est vitest (node:test y donnait « No test suite found », même règle que C24)
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokumentLesen, bloecke, text } from "./allumer.mjs";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DOCS = fs.readdirSync(path.join(RACINE, "docs/plan-1217")).filter((f) => /^allumage-pose-.*\.md$/.test(f)).sort();
const lies = (f) => fs.readFileSync(path.join(RACINE, "docs/plan-1217", f), "utf8");
const schreibt = (sql) => sql.split("\n").filter((l) => !l.trim().startsWith("--"))
  .some((l) => /\b(update\s+public\.|insert\s+into|delete\s+from|drop\s+(table|function|trigger)|alter\s+(table|function)|truncate\b|grant\s|revoke\s)/i.test(l));

test("les quatre documents sont lus", () => {
  for (const d of ["allumage-pose-l.md", "allumage-pose-m.md", "allumage-pose-l-reste.md", "allumage-pose-n.md"]) assert.ok(DOCS.includes(d), d);
});

test("pose l : les 4 clés ; pose l — reste : les 28 clés ; pose n : les 60 clés ; pose m : au moins les 11 clés « Empfehlung: an »", () => {
  const k = (d) => [...dokumentLesen(lies(d)).keys.keys()];
  assert.deepEqual(k("allumage-pose-l.md"), ["fix:leser_akteur_1218", "fix:material_gsmr_1218", "concept:v2_ueberwachung_1218", "concept:v2_signal_zustaende_1218"]);
  assert.equal(k("allumage-pose-l-reste.md").length, 28);
  assert.deepEqual(k("allumage-pose-n.md"), ["concept:v2_lage_umfang_1218", "concept:v2_liste_karte_1219", "concept:v2_stammqualitaet_1219",
    "concept:v2_vertraege_echt_1218", "concept:v2_maxalter_1219", "concept:v2_ressource_rueckkehr_1219", "concept:v2_pilot_1218",
    "concept:v2_pilot_profil_1219", "concept:v2_population_1219", "concept:v2_warum_1218",
    // § 11 : le bloc Zwilling D-2 de la fenêtre P, finition EN PREMIER (les € d'exemple hors profils Geld)
    "concept:v2_krise_finition_1218", "concept:v2_ecran_steuerung_1218", "concept:v2_ecran_szenarien_1218", "concept:v2_ecran_modi_1218",
    "concept:v2_zwilling_suite_1218", "concept:v2_audit_zwilling_1218", "concept:v2_zwilling_echt_1218",
    // § 12 : VITESSE 3
    "perf:start_schlank_1218",
    // § 13 : les clés des audits du compte 2 (AUDIT-FINAL-V2, T6)
    "concept:v2_audit_04_05_1219", "concept:v2_ressourcen_1219", "concept:v2_audit_10_4_1219", "concept:v2_chiffres_1219",
    "concept:v2_ecran_tafel_1219", "concept:v2_wahrheit06_1219",
    "concept:v2_versprechen_1219", "concept:v2_bildschirme_1219", "concept:v2_antwort_1219", "concept:v2_ziel_rahmen_1219",
    "concept:v2_audit11_1219", "concept:v2_arbeit_1219", "concept:v2_audit_terrain_1218",
    // § 14 : les corrections hors de tout allumage (A12, A19, A28) ; les « attend » sont au § E (aucune clé)
    "concept:v2_zeit_genau_1219", "concept:v2_ecran_zeit_1219", "concept:v2_zeit_audit13_1219", "concept:v2_messen_1219",
    "concept:v2_niveau4_1219", "concept:v2_ecran_nutzen_1219", "concept:v2_vergleich_1219", "concept:v2_audit_14_15_1219",
    "concept:v2_signal_zyklus_1219", "concept:v2_events_factures_1219", "concept:v2_signal_eintraege_1219",
    "v2audit:g7_vorpruefung_1218", "v2audit:k1_zweiter_1218", "fix:v2_dossier_zwei_tabs_1218",
    "zwilling:chat_ereignis_1219", "fix:v2_sprache_1219",
    // § 15 : vagues 6 à 8 (COORD 01:42) ; clés de P (n° 100), fermeture C, dossier_garde, audit_12 (après n° 114) en 15.13–15.18 ; perf:lauf_worker en tout dernier
    "concept:v2_entscheidung_anlegen_1219", "concept:v2_glossar_1219", "concept:v2_auftrag_ein_fakt_1219",
    "concept:v2_projekte_deckel_1219", "fix:planspiel_namen_recht_1219", "fix:schluss_veraltet_1219", "fix:quellen_widerspruch_1219",
    "planspiel:zeit_1218", "planspiel:innen_quellen_1218", "fix:planspiel_null_1218", "fix:vernetzung_rueckgaengig_1218",
    "fix:selbst_rueckgaengig_1218",
    "fix:v2_eskalation_katalog_1219", "fix:v2_signal_was_text_1219", "fix:v2_signal_domaenen_1219", "fix:v2_fermeture_1219", "fix:v2_dossier_garde_1219", "concept:v2_audit_12_1219",
    "fix:zeit_berlin_ma_1218", "fix:planungspanel_1218", "netz:app_config_wache",
    "perf:lauf_worker_1218"]);
  for (const x of ["fix:v2_geld_sicht_1218", "concept:v2_quellen_1218", "concept:v2_bedingungen_libell_1218", "concept:v2_lage_kopf_details_1218",
    "concept:v2_lage_gesten_1218", "concept:v2_vergleich_tranche_1218", "concept:v2_dossier_1218", "v2audit:g6_wohnort_1218",
    "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218", "v2audit:g3_messung_1218"]) assert.ok(k("allumage-pose-m.md").includes(x), x);
});

test("chaque clé de chaque document produit ses cinq blocs, prêts à coller", () => {
  let n = 0;
  for (const d of DOCS) {
    const t = lies(d);
    for (const k of dokumentLesen(t).keys.keys()) {
      const b = bloecke(t, k);
      for (const f of ["null", "vorher", "update", "nachher", "retour"]) assert.ok(String(b[f]).trim().length > 20, `${d} ${k} : bloc ${f} vide`);
      assert.match(b.null, /public\.app_config/, `${d} ${k} : bloc 0`);
      assert.equal(b.update.split("\n").filter((l) => !l.startsWith("--")).join("\n"),
        `update public.app_config set value = value || jsonb_build_object('${k}', 'an') where key = 'read_from';`, `${d} ${k} : UPDATE`);
      assert.ok(b.retour.includes(`value - '${k}'`), `${d} ${k} : le retour retire la clé`);
      for (const f of ["null", "vorher", "nachher"]) assert.equal(schreibt(b[f]), false, `${d} ${k} : le bloc ${f} écrit`);
      const out = text(b, d);
      for (const m of ["① BLOC 0", "② CONTRÔLE AVANT", "③ UPDATE", "④ CONTRÔLE APRÈS", "⑤ RETOUR"]) assert.ok(out.includes(m), `${d} ${k} : ${m}`);
      n++;
    }
  }
  assert.ok(n >= 4 + 11 + 28 + 60, `${n} clés`);
});

test("les clés exclues (paie, build, sans clé) ne sont jamais proposées", () => {
  for (const d of DOCS) {
    const k = [...dokumentLesen(lies(d)).keys.keys()];
    for (const x of ["vernetzung:wirkung_lohn_1217", "bestaetigung:woche_ablehnung_kommend", "perf:vendor_export_1216", "netz:echt_anwenden_1202", "concept:v2_audit_18_20_1219"])
      assert.ok(!k.includes(x), `${d} propose ${x}`);
    assert.throws(() => bloecke(lies(d), "vernetzung:wirkung_lohn_1217"), /absente du document/);
  }
});

test("un contrôle propre à une ligne ne passe pas à sa voisine ; les contrôles d'une clé à section sont les siens", () => {
  const t = lies("allumage-pose-l-reste.md");
  assert.match(bloecke(t, "concept:v2_selbst_faelle_1217").vorher, /v2_selbst_faelle/);
  assert.ok(!bloecke(t, "concept:v2_ecran_selbst_1217").vorher.includes("proname = 'v2_selbst_faelle'"), "B.10 a reçoit le contrôle de B.10 b");
  assert.match(bloecke(t, "planspiel:pupitre_regeln_1217").nachher, /zwilling_regler_verlauf/);
  assert.match(bloecke(t, "planspiel:pupitre_motor_1217").nachher, /zwilling_regler_verlauf/);
  assert.match(bloecke(t, "planspiel:pupitre_stopp_1217").vorher, /zwilling_bereich_stopp_an/);
  assert.match(bloecke(t, "fix:abwesenheit_fremd_maid_1218").vorher, /470000 ABW-MAID/);
  const m = lies("allumage-pose-m.md");
  assert.match(bloecke(m, "v2audit:g6_wohnort_1218").vorher, /v2_dossier_verbotene_schluessel/);
  assert.match(bloecke(m, "v2audit:g6_wohnort_1218").nachher, /v2_dossier_verbotene_schluessel/);
  assert.match(bloecke(lies("allumage-pose-l.md"), "fix:leser_akteur_1218").nachher, /edge_logs/);
  const n = lies("allumage-pose-n.md");
  assert.match(bloecke(n, "concept:v2_population_1219").nachher, /concept:v2_population_1219:%/);
  assert.match(bloecke(n, "concept:v2_pilot_profil_1219").vorher, /concept:v2_pilot_profil_1219:%/);
  assert.match(bloecke(n, "concept:v2_maxalter_1219").vorher, /concept:v2_quellen_zeit_1218/);
  assert.equal(bloecke(n, "concept:v2_pilot_profil_1219").prereq.includes("concept:v2_pilot_1219"), true);
});

test("pose n § 11 : aucune clé lue « FAIT » par erreur ; finition avant les écrans à € ; echt EN ATTENTE avec sa migration", () => {
  const n = lies("allumage-pose-n.md");
  for (const k of dokumentLesen(n).keys.keys()) assert.equal(bloecke(n, k).fait, false, `${k} : « FAIT » lu dans sa section ou sa ligne`);
  const ord = [...dokumentLesen(n).keys.keys()];
  for (const k of ["concept:v2_zwilling_suite_1218", "concept:v2_audit_zwilling_1218", "concept:v2_ecran_steuerung_1218"])
    assert.ok(ord.indexOf("concept:v2_krise_finition_1218") < ord.indexOf(k), k);
  const e = bloecke(n, "concept:v2_zwilling_echt_1218");
  assert.match(e.prereq, /EN ATTENTE/);
  assert.match(e.vorher, /to_regprocedure\('public\.v2_zwilling_echt_an\(\)'\)/);
  assert.match(bloecke(n, "concept:v2_krise_finition_1218").vorher, /fix:v2_geld_sicht_1218/);
  for (const k of ord.slice(10, 17)) assert.equal(bloecke(n, k).retour, `update public.app_config set value = value - '${k}' where key = 'read_from';`);
  const ps = bloecke(n, "perf:start_schlank_1218");
  assert.match(ps.prereq, /perf:start_nach_laden/);
  assert.match(ps.vorher, /'perf:start_nach_laden'/);
  assert.equal(ps.retour, "update public.app_config set value = value - 'perf:start_schlank_1218' where key = 'read_from';");
  // § 13 : chaque clé a son contrôle propre et son retour exact ; les hôtes d'écran sont des prérequis ; audit_terrain n'est pas allumée
  for (const k of ord.slice(18)) {
    const b = bloecke(n, k);
    assert.ok(!b.vorher.startsWith("-- pas de contrôle propre"), `${k} : contrôle propre`);
    assert.equal(b.retour, `update public.app_config set value = value - '${k}' where key = 'read_from';`, k);
  }
  assert.match(bloecke(n, "concept:v2_ressourcen_1219").prereq, /concept:v2_ecran_krise_1217/);
  assert.match(bloecke(n, "concept:v2_audit_10_4_1219").prereq, /concept:v2_ecran_mz_1217/);
  assert.match(bloecke(n, "concept:v2_wahrheit06_1219").prereq, /concept:v2_ecran_tafel_1219/);
  assert.match(bloecke(n, "concept:v2_audit_terrain_1218").prereq, /Ne PAS allumer/);
  assert.match(lies("allumage-pose-l-reste.md"), /krise_voll : B\.8 a, et B\.1 \*\*AUS\*\* \(copie\), et `concept:v2_krise_finition_1218` \*\*an\*\* avant/);
});

test("pose m (relue contre d25b2dccd9) : seul geld_sicht est FAIT ; les clés serveur ont leurs contrôles ; retours exacts", () => {
  const m = lies("allumage-pose-m.md");
  const ks = [...dokumentLesen(m).keys.keys()];
  assert.deepEqual(ks.slice(0, 11), ["fix:v2_geld_sicht_1218", "concept:v2_quellen_1218", "concept:v2_bedingungen_libell_1218",
    "concept:v2_lage_kopf_details_1218", "concept:v2_lage_gesten_1218", "concept:v2_vergleich_tranche_1218", "concept:v2_dossier_1218",
    "v2audit:g6_wohnort_1218", "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218", "v2audit:g3_messung_1218"]);
  for (const k of ks) {
    const b = bloecke(m, k);
    assert.equal(b.fait, k === "fix:v2_geld_sicht_1218", `${k} : FAIT`);
    // le retour commence par le retrait exact ; ce qui suit (vérification) n'écrit rien
    const [erste, ...rest] = b.retour.split("\n");
    assert.equal(erste, `update public.app_config set value = value - '${k}' where key = 'read_from';`, k);
    assert.equal(schreibt(rest.join("\n")), false, `${k} : le retour n'écrit rien d'autre`);
  }
  for (const k of ["concept:v2_dossier_1218", "v2audit:g6_wohnort_1218", "v2audit:g3_messung_1218", "concept:v2_ausfuehrung_1218"]) {
    assert.ok(!bloecke(m, k).vorher.startsWith("-- pas de contrôle propre"), `${k} : contrôle avant propre`);
    assert.ok(!bloecke(m, k).nachher.startsWith("-- pas de contrôle propre"), `${k} : contrôle après propre`);
  }
});

test("« FAIT » est signalé, et le script n'exécute rien", () => {
  assert.equal(bloecke(lies("allumage-pose-l-reste.md"), "fix:abwesenheit_fremd_maid_1218").fait, true);
  assert.equal(bloecke(lies("allumage-pose-m.md"), "fix:v2_geld_sicht_1218").fait, true);
  assert.equal(bloecke(lies("allumage-pose-m.md"), "concept:v2_quellen_1218").fait, false);
  const src = fs.readFileSync(path.join(RACINE, "scripts/allumage-1218/allumer.mjs"), "utf8");
  assert.doesNotMatch(src, /from\s+["'](pg|postgres|@supabase\/[^"']+|node:child_process|child_process|node:net|node:http|node:https)["']/);
  assert.doesNotMatch(src, /writeFileSync|fetch\(/);
});
