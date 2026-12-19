#!/usr/bin/env node
// scripts/c2-besoins/index.mjs — C2-INDEX-BESOINS-C1 (lot interne I58, compte 2), 19.12.2026.
//
// Refait à la demande la vérification « s'applique » des patchs que le compte 2 livre au compte 1, et réécrit les
// tableaux de statut de docs/plan-1217/compte2/INDEX-BESOINS-C1.md (entre les marques <!-- c2-index:… -->).
//
//   node scripts/c2-besoins/index.mjs            # recense, vérifie, affiche la matrice (rien n'est écrit)
//   node scripts/c2-besoins/index.mjs --fetch    # d'abord : fetch des branches reprise/c2-*, des poses et des bases
//   node scripts/c2-besoins/index.mjs --ecrire   # réécrit les tableaux de l'index
//   node scripts/c2-besoins/index.mjs --check    # code 1 si l'index écrit diffère de la vérification du jour
//
// Ce que fait le script, et rien d'autre :
//   1. recense : `git ls-remote origin 'refs/heads/reprise/c2-*'` + la branche du bus (reprise/plan-1217) ; pour chaque
//      tête, les fichiers sous docs/plan-1217/compte2/{besoins,patchs-*,langue-patches} ; garde, pour chaque chemin, la
//      version du DERNIER commit qui l'a touché (même chemin dans plusieurs branches : la plus récente gagne) ;
//   2. pour chaque patch et chaque tête cible, dans un INDEX JETABLE (GIT_INDEX_FILE dans le dossier temporaire ; ni
//      arbre de travail, ni branche, ni ref ne sont touchés) : base = la tête (+ les branches « avant », fusionnées par
//      `git merge-tree`), puis les patchs « après » posés, puis `git apply --cached --check` ;
//      sinon `-R` (déjà posé) ; sinon `--3way` ; sinon conflit. Un patch qui passe mais dont ≥ 80 % des lignes ajoutées
//      sont DÉJÀ dans le fichier cible est marqué « doublon ? » (cas réel : signalPlan.js de la pose n) ;
//   3. refuse tout patch qui vise un fichier de paie (chemin seul, le fichier n'est jamais ouvert) → DÉFAUT.
// Il ne modifie aucun fichier de code, ne pousse rien, ne touche ni prod ni staging. Les seuls objets écrits dans la base
// git sont des blobs/arbres/commits sans ref (git apply --cached, merge-tree, commit-tree), ramassés par git gc.

import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RACINE = "docs/plan-1217/compte2";
const INDEX_MD = `${RACINE}/INDEX-BESOINS-C1.md`;
const BUS = "reprise/plan-1217";
const SEUIL_DOUBLON = 0.8;

// Les têtes cibles (l = prod).
export const TETES = [
  { id: "l", branche: "reprise/pose-1217-l", nom: "pose-1217-l (prod)" },
  { id: "lh", branche: "reprise/hotfix-lookbehind-1218", nom: "f2434b4a77 (l + hotfix lookbehind)" },
  { id: "m", branche: "reprise/pose-1218-m", nom: "pose-1218-m" },
  { id: "n0", branche: "reprise/pose-1218-n-essai", fixe: "e1a1bffb40", nom: "n @e1a1bffb40 (tête du brief I79)" },
  { id: "n1", branche: "reprise/pose-1218-n-essai", fixe: "436faa2846", nom: "n @436faa2846 (tête d'I108)" },
  { id: "nb", branche: "reprise/pose-1218-n-essai", fixe: "18ee6e1b94", nom: "n @18ee6e1b94 (chaîne I130)" },
  { id: "nd", branche: "reprise/pose-1218-n-essai", fixe: "87de432854", nom: "n @87de432854 (I130 suite)" },
  { id: "nc", branche: "reprise/pose-1218-n-essai", fixe: "492ef8c0d9", nom: "n @492ef8c0d9 (I130c)" },
  { id: "ne", branche: "reprise/pose-1218-n-essai", fixe: "643d9432fd", nom: "n @643d9432fd (I130e)" },
  { id: "nf", branche: "reprise/pose-1218-n-essai", fixe: "ed033a29a9", nom: "n @ed033a29a9 (I130f ; chaîne prouvée aussi sur 7f29601cca)" },
  { id: "n", branche: "reprise/pose-1218-n-essai", fixe: "f6a860c6f8", nom: "n @f6a860c6f8 (tête du jour, I171b)" },
];
const refDe = (t) => t.fixe || `origin/${t.branche}`;

// Fichiers de paie : le chemin seul suffit pour refuser ; jamais ouverts.
const PAIE = [/(^|\/)lohn[^/]*$/i, /(^|\/)lohnsaetze/i, /^src\/lib\/lohn/i, /^src\/modules\/lohn\//i,
  /AbwesenheitenView\.jsx$/, /^src\/lib\/woche\.js$/, /vertretungQuelle\.js$/, /lohnPruefung\.js$/, /^docs\/schalter\/lohn-/];

const DELTA_N = ["reprise/c2-integration-1219", "reprise/c2-rouges-base-1219", "reprise/c2-recette-an-1219",
  "reprise/c2-pilot-p3-1219", "reprise/c2-168-appelant-1219"];

// ---------------------------------------------------------------------------------------------------------------------
// Les paquets. `pose` = la section de l'index (ordre d'application) ; `apres` = patchs (id) posés avant, dans l'index
// jetable ; `avant` = branches fusionnées dans la base jetable ; `sur` = base qui n'est PAS une pose (outil / branche c2) ;
// `force` = statut décidé par lecture (doublon, sans objet), affiché devant le statut mesuré, par tête.
// ---------------------------------------------------------------------------------------------------------------------
const B = "besoins";
export const PATCHS = [
  // ── pose l (prod) ──
  { id: "sql-04l", chemin: `${B}/sql-correctifs/pose-l/04l-F39-B1-ueberwachung-puls-sur-pose-l.patch`, pose: "l", ordre: 1,
    but: "F39 B1 : la surveillance liste un groupe mesuré (pouls écrit) sans fait — migration 20261219506203 + inverse",
    bancs: "f39-b1 (pglite), NACH/SANS_AUCH", dep: "aucune (variante prod de sql-04)", force: { m: "doublon de sql-04 si posé en l", n: "doublon de sql-04 si posé en l" } },
  { id: "sql-05l", chemin: `${B}/sql-correctifs/pose-l/05l-F39-B2-marken-serverzeit-sur-pose-l.patch`, pose: "l", ordre: 2, apres: ["sql-04l"],
    but: "F39 B2 : les 4 marques V2 prennent l'heure du serveur — migration 20261219506204 + inverse",
    bancs: "f39-b2 (pglite)", dep: "après sql-04l", force: { m: "doublon de sql-05 si posé en l", n: "doublon de sql-05 si posé en l" } },
  { id: "sql-07l", chemin: `${B}/sql-correctifs/pose-l/07l-F44-ereignis-frist-vorwaerts-sur-pose-l.patch`, pose: "l", ordre: 2.5, apres: ["sql-04l", "sql-05l"], am: true,
    but: "F44 en prod : la frist ne recule plus, un fait fermé ne se rouvre pas (20261219506206) — SANS clé, visible dès la pose (07l-DECISION-COMPTE-1.md)",
    bancs: "voir 07l-DECISION-COMPTE-1.md", dep: "après 04l, 05l ; l'un OU l'autre avec sql-07 ; y fondre porte-objekt-art-null (D7)",
    force: { m: "doublon de sql-07 si posé en l", n0: "doublon de sql-07 si posé en l", n: "doublon de sql-07 si posé en l" } },
  { id: "js-01", chemin: `${B}/js-correctifs/01-F39-B3-betrag-text.patch`, pose: "l", ordre: 3,
    but: "F39 B3 : « EUR 480 », « € 480 », « 480 Euro » ne passent plus le filtre d'argent (anschluss/sicht.js)",
    bancs: "geld-sicht-relecture (5 it.fails → it), keine-paie, design.klassen", dep: "aucune ; vaut aussi pour m et n" },
  { id: "lg-01", chemin: "langue-patches/01-v2-lage-modell-zitat.patch", pose: "l", ordre: 4, facultatif: true,
    but: "Langue : guillemets allemands „bereit“ (lage/modell.js:147)", bancs: "lage-voll-1218, lage-kopf-details-1218, libellen-1218…", dep: "aucune" },
  { id: "lg-02", chemin: "langue-patches/02-v2-ausfuehren-schnittstelle.patch", pose: "l", ordre: 5, facultatif: true,
    but: "Langue : « Keine Schnittstelle des Moduls » (ausfuehren.js:72)", bancs: "ausfuehren, ausfuehrer-v5", dep: "aucune" },
  { id: "lg-03", chemin: "langue-patches/03-v2-tore-geste.patch", pose: "l", ordre: 6, facultatif: true,
    but: "Langue : « die Geste » (tore.js:44,104,129)", bancs: "tore, zulaessigkeit", dep: "aucune" },
  { id: "lg-04", chemin: "langue-patches/04-app-std-zitat.patch", pose: "l", ordre: 7, facultatif: true,
    but: "Langue : « 24 Std. », « Std./Woche » dans App.jsx (jeton App.jsx)", bancs: "voir lg-05", dep: "AVEC lg-05 (sinon 7 bancs App.jsx rouges)" },
  { id: "lg-05", chemin: "langue-patches/05-banc-rueckbau-app-sprache.patch", pose: "l", ordre: 8, facultatif: true, apres: ["lg-04"],
    but: "Banc : les 7 bancs « App.jsx = base » acceptent les 14 lignes de langue", bancs: "einsatz-ruhig, gewohnheit-ruhig, chiffres-einsatz, hotfix-wochenplan…", dep: "après lg-04 (obligatoire avec)" },

  { id: "sg-l", chemin: `${B}/index-trous/sg-0506l-signalplan-rechnung-auftrag-pose-l.patch`, pose: "l", ordre: 9, facultatif: true,
    but: "rechnung_offen + auftrag_geaendert (still, sans Frist, manuel) sous concept:v2_events_factures_1219 (AUS) + banc ⑨ en liste fermée + ⑨bis (AUS/AN)",
    bancs: "signale1216 76/76 + 2 voisins 25/25, UTC et Berlin (avant : 2 rouges, ⑨ et abdeckung ③)", dep: "puis `node scripts/signale-1216/abdeckung-pruefen.mjs` (K6-abdeckung.md généré)" },

  // ── pose m ──
  { id: "bm-01", chemin: `${B}/pose-m-bloquant/01-stil-aria-disabled.patch`, pose: "m", ordre: 1,
    but: "BLOQUANT prod m : V2E_CSS sans règle hors clé ; règle aria-disabled dans V2Z_CSS", bancs: "warum-dossier-aus-1218 4/4, stil-ohne-schluessel 5/5, zwilling-*-1218, keine-paie 224", dep: "aucune ; OBLIGATOIRE avant la prod de m" },
  { id: "bm-02", chemin: `${B}/pose-m-bloquant/02-gefahr.patch`, pose: "m", ordre: 2, apres: ["bm-01"],
    but: "InnenAnsicht « gefahr » sans lookbehind, égal à l'ancien motif (fuzz 300 000)", bancs: "gefahr-gleich-angeklebt 2/2, lookbehind-gleich-1218, innen-ansicht 37/37", dep: "après bm-01" },
  { id: "bm-03", chemin: `${B}/pose-m-bloquant/03-gen-lookbehind.patch`, pose: "m", ordre: 3, apres: ["bm-01", "bm-02"],
    but: "fiche.gen.json#verboten sans lookbehind (ohne-lookbehind.cjs) — 2,6 Mo", bancs: "fiche 25/25, fiche-ohne-maquette 3/3", dep: "après bm-02" },
  { id: "bm-04", chemin: `${B}/pose-m-bloquant/04-garde-json.patch`, pose: "m", ordre: 4, apres: ["bm-01", "bm-02", "bm-03"],
    but: "Garde hf-ios étendue aux *.gen.json, littéraux joints, \\u003c", bancs: "hf-ios/garde-statique 4/4", dep: "APRÈS bm-03 (sans 03 : rouge voulu)" },
  { id: "sql-01", chemin: `${B}/sql-correctifs/01-F40-S1-dossier-grund.patch`, pose: "m", ordre: 5, avant: ["reprise/dossier-540300-1218"], am: true,
    but: "F40 S1 : motif d'absence sous `grund` refusé dans un dossier stocké — 20261219506200", bancs: "f40-s1 pglite + parité JS/SQL 8 cas", dep: "540300 (reprise/dossier-540300-1218)" },
  { id: "sql-02", chemin: `${B}/sql-correctifs/02-F40-S2-r10-schicht-offen.patch`, pose: "m", ordre: 6, avant: ["reprise/dossier-540300-1218"], apres: ["sql-01"], am: true,
    but: "F40 S2 : schicht_offen refermé même > 12 Std. après la fin — 20261219506201", bancs: "f40-s2 pglite", dep: "EXIGE 540300 ; après sql-01" },
  { id: "sql-03", chemin: `${B}/sql-correctifs/03-F40-S3-l2-konflikt.patch`, pose: "m", ordre: 7, avant: ["reprise/dossier-540300-1218"], apres: ["sql-01", "sql-02"], am: true,
    but: "F40 S3 : un konflikt n'ouvre plus « Funktion ungedeckt » — 20261219506202", bancs: "f40-s3-l2-pglite 3", dep: "EXIGE 540300 ; après sql-02" },
  { id: "sql-04", chemin: `${B}/sql-correctifs/04-F39-B1-ueberwachung-puls.patch`, pose: "m", ordre: 8, avant: ["reprise/dossier-540300-1218"], apres: ["sql-01", "sql-02", "sql-03"], am: true,
    but: "F39 B1 (chaîne m) — même migration que sql-04l", bancs: "f39-b1 pglite", dep: "après sql-03 ; PAS si sql-04l est posé en l" },
  { id: "sql-05", chemin: `${B}/sql-correctifs/05-F39-B2-marken-serverzeit.patch`, pose: "m", ordre: 9, avant: ["reprise/dossier-540300-1218"], apres: ["sql-01", "sql-02", "sql-03", "sql-04"], am: true,
    but: "F39 B2 (chaîne m) — même migration que sql-05l", bancs: "f39-b2 pglite", dep: "après sql-04 ; PAS si sql-05l est posé en l" },
  { id: "sql-01m", chemin: `${B}/sql-correctifs-m/01m-F40-S1-dossier-grund-sur-m.patch`, pose: "m", ordre: 5.5, am: true,
    but: "F40 S1 régénéré sur m par EN-CHAINE-M (lot en cours, non touché ici)", bancs: "voir branche c2-patchs-en-chaine-m-1219", dep: "REMPLACE sql-01 sur m" },
  { id: "js-02", chemin: `${B}/js-correctifs/02-F40-B1B2B4-isotag-berlin.patch`, pose: "m", ordre: 10,
    but: "F40 B1/B2/B4 : lundi ISO UTC rangé au jour de Berlin (Schichten, Wochenplan, Berichte, messages…)", bancs: "relecture-pose-m B1 B2 B4", dep: "aucune" },
  { id: "js-03", chemin: `${B}/js-correctifs/03-F40-B3-compteurs-ma.patch`, pose: "m", ordre: 11,
    but: "F40 B3 : un compte MA ne reçoit plus les compteurs de toute l'équipe", bancs: "relecture-pose-m B3", dep: "m seule ; sur n : js-03b" },
  { id: "js-04", chemin: `${B}/js-correctifs/04-ZUGANG-dossierwarum-0px.patch`, pose: "m", ordre: 12,
    but: "ZUGANG : DossierWarum padding-left « 0rem »", bancs: "zugang-c1-1219-chromium", dep: "aucune" },
  { id: "js-05", chemin: `${B}/js-correctifs/05-ZUGANG-pi-pfad.patch`, pose: "m", ordre: 13,
    but: "ZUGANG : fil « Stadt › … » sans 0px en ligne (classe .pi-pfad)", bancs: "zugang-c1-planspiel-1219-chromium", dep: "aucune" },
  { id: "js-06", chemin: `${B}/js-correctifs/06-ZUGANG-einstellen-kontrast-marge.patch`, pose: "m", ordre: 14,
    but: "ZUGANG : contraste Einstellen #6b6252 (5.10:1) au lieu de #9a9183 (2.64:1) — VISIBLE, sans clé", bancs: "zugang-c1-planspiel, einstellen-1215, einstellen-*-1217", dep: "aucune ; décision D1" },
  { id: "js-07", chemin: `${B}/js-correctifs/07-ZUGANG-pl-zu-2_75rem.patch`, pose: "m", ordre: 15,
    but: "ZUGANG : « × » de la fiche à 2.75rem au téléphone (plan-app.css + planspiel.gen.js régénéré)", bancs: "zugang-c1-planspiel, design-1218 ⑤", dep: "aucune" },
  { id: "js-08", chemin: `${B}/js-correctifs/08-ZWEITABS-dossier-r6-ordre-orphelin.patch`, pose: "m", ordre: 16,
    but: "Dossier R6 : refus serveur du 2e choix → plus d'ordre Vernetzung orphelin", bancs: "dossier-r6-zwei-tabs-pglite ①", dep: "aucune" },
  { id: "pn-01", chemin: `${B}/pose-n/01-r2-lagekopf-nachweise-nenner.patch`, pose: "m", ordre: 17,
    but: "R2 : en-tête Lage « Nachweise 0 Std. von 96 Std. » / « nicht gelesen »", bancs: "c2-r2-nachweise-nenner-1219 (neuf)", dep: "aucune ; vaut m et n" },
  { id: "pn-02", chemin: `${B}/pose-n/02-r3-tranche-telefon.patch`, pose: "m", ordre: 18,
    but: "R3 : « Erste Tranche » en cartes au téléphone (≤ 40rem)", bancs: "c2-r3-tranche-telefon-1219-chromium (neuf)", dep: "aucune ; vaut m et n" },
  { id: "ns-1", chemin: `${B}/nurselbst/1-nurselbst-m1-m9.patch`, pose: "m", ordre: 19,
    but: "nurSelbst : les 9 lecteurs Innen ne montrent à un MA que ce qui est à lui", bancs: "sicht-ma-innen", dep: "aucune" },
  { id: "ns-2", chemin: `${B}/nurselbst/2-nurselbst-p1-b1.patch`, pose: "m", ordre: 20, apres: ["ns-1"],
    but: "nurSelbst : profil/kern.js (P1) et berichte.js (B1)", bancs: "sicht-ma-innen", dep: "après ns-1" },
  { id: "ns-4m", chemin: `${B}/index-trous/ns-4m-bancs-sicht-ma-innen-pose-m.patch`, pose: "m", ordre: 21, apres: ["ns-1", "ns-2"], avant: ["reprise/c2-sicht-ma-1219"],
    but: "Variante m de ns-4 : banc sicht-ma-innen seul (.fails retirés, cas « siens » et « bureau ») ; la partie planspiel est SANS OBJET en m (liste.js = pose n)",
    bancs: "sicht-ma-innen : 18 rouges sans ns-1/ns-2 → 32/32 avec, UTC et Berlin", dep: "branche c2-sicht-ma-1219 (fusion propre avec m) + ns-1 + ns-2" },
  { id: "mv-01", chemin: `${B}/manifeste-v2/01-collecteur-manifeste.patch`, pose: "m", ordre: 22,
    but: "Collecteur du manifeste : +65 clés (1178 → 1243) ; schalterManifest.json régénéré", bancs: "messung-schalter-manifest --pruefen", dep: "aucune ; sur n → fp-00" },
  { id: "mv-02", chemin: `${B}/manifeste-v2/02-fiches-empfehlung-rueckweg.patch`, pose: "m", ordre: 23,
    but: "26 fiches : 21 « Empfehlung: an », 5 « aus », 7 lignes Rückweg", bancs: "—", dep: "indépendant de mv-01 ; sur n → fp-00" },
  { id: "kc-m", chemin: `${B}/verantwortlich-kriseChronik-pose-m.patch`, pose: "m", ordre: 24,
    but: "F37 : branchement de KriseVerantwortlich dans KriseChronik (+6 lignes, clé AUS = base)", bancs: "verantwortlich ① + Chromium (branche c2-audit-revue-1219)", dep: "fichiers ansicht/verantwortlich/ de reprise/c2-audit-revue-1219" },
  { id: "zu-02m", chemin: `${B}/index-trous/zu-02m-ziel-haus-pose-m.patch`, pose: "m", ordre: 25,
    but: "Variante m de zu-01 + zu-02 : ziel/hausregeln.js et haus/hausSchalter.js (repris à l'octet de c2-ziel-haus), fiche concept-v2-ziel-haus-1219 (pose m), zielUebung → sucheFuer(), banc ziel-haus-m-1219",
    bancs: "ziel-haus-m-1219 : 1 rouge (③ branchement) → 5/5 ; + zwilling/__tests__ = 110/110 ; v2 keine-paie, ziel, personal/reinheit, hf-ios = 320/320 ; UTC et Berlin ; lint 0",
    dep: "aucune ; puis régénérer fichenIndex.json (fiche neuve). Vaut aussi pour n (check OK, bancs non joués sur n)" },
  { id: "sg-m", chemin: `${B}/index-trous/sg-0506m-signalplan-rechnung-auftrag-pose-m.patch`, pose: "m", ordre: 26,
    but: "Variante m de sg-05/06 (⑨ de m porte aussi entscheidung_auftrag) : mêmes entrées, banc ⑨ en liste fermée + ⑨bis",
    bancs: "signale1216 + voisins 120/120, UTC et Berlin (avant : 2 rouges)", dep: "puis `node scripts/signale-1216/abdeckung-pruefen.mjs`" },
  { id: "ls-p2", poseN: "1", chemin: `${B}/langsam/P2-ausfuehrung-import.patch`, pose: "m", ordre: 30,
    but: "LANGSAM P2 : Ausführung charge l'exécuteur au premier geste — affiché 17 701 → 2 404 ms", bancs: "mesures/P2-01-*.json, DOM identique", dep: "ordre LANGSAM 1", force: { nd: "CONFLIT sur 18ee6e1b94 : à rebaser par le lot d'origine (fichiers bougés chez C1)", n: "SANS OBJET sur 492ef8c0d9 : A61 (f7ce901c0b) a retiré l'import de lib/vernetzung/ausfuehren.js de V2Ausfuehrung.jsx — gestes par kern/appTor.js (vernetzungGesten) ; 0 import statique (I130c)" } },
  { id: "ls-p1", poseN: "2", chemin: `${B}/langsam/P1-stadt-vorladen.patch`, pose: "m", ordre: 31, apres: ["ls-p2"],
    but: "LANGSAM P1 : Planspiel — ville, données et fiche préchargées au repos (host/vorladen.js) — ZONE PLANSPIEL", bancs: "mesures/P1-*.json", dep: "avec ls-p1g" },
  { id: "ls-p1g", poseN: "3 (avec 2)", chemin: `${B}/langsam/P1-garde-puls.patch`, pose: "m", ordre: 32, apres: ["ls-p2", "ls-p1"],
    but: "LANGSAM P1 : garde du pouls (le préchargement ne part qu'au repos)", bancs: "mesures/P1c-*.json", dep: "OBLIGATOIRE avec ls-p1" },
  { id: "ls-p5", chemin: `${B}/langsam/P5-innen-parallel.patch`, pose: "m", ordre: 33, apres: ["ls-p2", "ls-p1", "ls-p1g"],
    but: "LANGSAM P5 : la vue intérieure part avec son lecteur — Baustelle öffnen 2 853 → 1 704 ms — ZONE PLANSPIEL", bancs: "mesures/P5-4-*.json", dep: "ordre LANGSAM 3 ; sur n → ls-p5n",
    force: { n: "NE PAS POSER : remplacé par ls-p5n (lot I84)" } },
  { id: "ls-p4", chemin: `${B}/langsam/P4-pupitre-gen.patch`, pose: "m", ordre: 34, apres: ["ls-p2", "ls-p1", "ls-p1g", "ls-p5"],
    but: "LANGSAM P4 : Steuerpult — pupitre.gen.json lu pendant la lecture — 19 881 → 10 815 ms — ZONE PLANSPIEL", bancs: "mesures/P4-6-*.json", dep: "ordre LANGSAM 4 ; sur n → ls-p4n",
    force: { n: "NE PAS POSER : remplacé par ls-p4n (lot I84)" } },
  { id: "ls-p7", poseN: "6", chemin: `${B}/langsam/P7-krise-cache.patch`, pose: "m", ordre: 35, apres: ["ls-p2", "ls-p1", "ls-p1g", "ls-p5", "ls-p4"],
    but: "LANGSAM P7 : Krise — comparatif des plans calculé une fois — tâches longues 608 → 449 ms", bancs: "mesures/P7-2-*.json, p7-sorties avant/après", dep: "ordre LANGSAM 5" },
  { id: "zr-01", chemin: `${B}/zugang-rouges/01-V2Krise-ZugangC1Stil.patch`, pose: "m", ordre: 36, avant: ["reprise/c2-zugang-c1-1219"],
    but: "ZUGANG-ROUGES : <ZugangC1Stil /> dans V2Krise (cibles 2.75rem de Krise) + garde warum-fahrten ③ + GEMELDET_KRISE vidée", bancs: "zugang-c1 chromium, warum-fahrten-1218 ③", dep: "avec la fusion de c2-zugang-c1-1219" },
  { id: "pj-m", chemin: `${B}/paie-jsx-m/1-lage-port-sur-m.patch`, pose: "m", ordre: 37,
    but: "1-lage-port reposé sur m (EN-CHAINE-M)", bancs: "lage-rechnen-gleich-1219", dep: "LOT EN-CHAINE-M (non touché ici) ; doublon de pj-1 / pj-t4" },
  { id: "lg-m", chemin: "langue-patches/01-v2-lage-modell-zitat.patch", pose: "m", ordre: 27, renvoi: "lg-01…lg-05",
    but: "Langue 01–05 (si non posés en l)", bancs: "voir pose l", dep: "base de preuve = m @ cea0b203ea" },

  // ── pose n ──
  { id: "dn-00", chemin: null, pose: "n", ordre: 0, but: "PRÉALABLE : fusions de POSE-N-DELTA-C2 (c2-integration, c2-rouges-base, c2-recette-an, c2-pilot-p3, c2-168-appelant ; conflits résolus comme le document)",
    bancs: "voir POSE-N-DELTA-C2.md", dep: "—", branches: DELTA_N },
  { id: "sql-06", chemin: `${B}/sql-correctifs/06-F49-BK1-zweiter-nicht-entscheider.patch`, pose: "n", ordre: 1, am: true,
    but: "F49 B K1 : la personne qui a décidé ne peut pas être « second responsable » — 20261219506205", bancs: "b-k1-zweiter-entscheider-pglite",
    dep: "550000", force: { n: "ABANDONNÉ (décision I151b) : son inverse retirerait la garde 570000 — hors chaîne" } },
  { id: "sql-07", chemin: `${B}/sql-correctifs/07-F44-ereignis-frist-vorwaerts.patch`, pose: "n", ordre: 2, am: true,
    but: "F44 : la frist d'un événement ne recule plus, un fait fermé ne se rouvre pas — 20261219506206 (porte prod 730700)", bancs: "zwei-tabs-c2-server-1219-pglite (2 it.fails)",
    dep: "« après 06 » dans le LISEZ-MOI ; 06 sans objet → à poser seul ; y fondre porte-objekt-art-null" },
  { id: "pa-0", chemin: `${B}/porte-objekt-art-null.patch`, pose: "n", ordre: 3, texte: true,
    but: "Porte 730700 : objekt_art NUL → 22023 (et non 23502) — 2 mots, à FONDRE dans la migration de sql-07", bancs: "relecture-sql-c2-1219-pglite (it.fails)", dep: "sql-07 (même redéfinition)" },
  { id: "pn-03", chemin: `${B}/pose-n/03-f50-dossier-buero-garde.patch`, pose: "n", ordre: 4,
    but: "F50 : garde nichtBuero avant toute RPC du dossier (10 lieux) — plus de 403 latents", bancs: "c2-f50-buero-garde-1219 (neuf)", dep: "n seule (zweiter.js absent de m)" },
  { id: "pn-01n", chemin: `${B}/pose-n/01-r2-lagekopf-nachweise-nenner.patch`, pose: "n", ordre: 5, renvoi: "pn-01, pn-02",
    but: "R2/R3 (mêmes patchs qu'en m, si m n'est pas fusionnée dans n)", bancs: "voir pose m", dep: "aucune" },
  { id: "js-03b", chemin: `${B}/js-correctifs/03b-F40-B3-compteurs-ma-sur-planspiel3.patch`, pose: "n", ordre: 6,
    but: "F40 B3 sur planspiel3 (bureau qui a choisi une personne compris)", bancs: "relecture-pose-m B3", dep: "n (contient planspiel3-f43) ; remplace js-03" },
  { id: "jsn", chemin: `${B}/js-correctifs/02-F40-B1B2B4-isotag-berlin.patch`, pose: "n", ordre: 7, renvoi: "js-01, js-02, js-04…js-08",
    but: "Correctifs JS (mêmes patchs qu'en m, si m n'est pas fusionnée dans n)", bancs: "voir pose m", dep: "aucune" },
  { id: "bmn", chemin: `${B}/pose-m-bloquant/01-stil-aria-disabled.patch`, pose: "n", ordre: 8, renvoi: "bm-01…bm-04",
    but: "Bloquant m (mêmes patchs, s'appliquent aussi sur n)", bancs: "voir pose m", dep: "ordre 01→04" },
  { id: "fp-00", poseN: "14.1", chemin: `${B}/fiches-pose-n/00-manifeste-v2-sur-pose-n.patch`, pose: "n", ordre: 9,
    but: "mv-01 + mv-02 reposés sur n (collecteur + 21 fiches)", bancs: "messung-schalter-manifest --pruefen", dep: "remplace mv-01/mv-02 sur n" },
  { id: "fp-01", poseN: "14.2", chemin: `${B}/fiches-pose-n/01-fiches-neuves.patch`, pose: "n", ordre: 10, apres: ["fp-00"],
    but: "4 fiches neuves (clés lues sans fiche)", bancs: "c2-fichen/pruefen --alle", dep: "après fp-00" },
  { id: "fp-02", poseN: "14.3 (--exclude des 5 fiches conformes)", chemin: `${B}/fiches-pose-n/02-fiches-c2-et-pruefen-alle.patch`, pose: "n", ordre: 11, apres: ["fp-00", "fp-01"],
    but: "pruefen.mjs --alle + 5 fiches c2 complétées", bancs: "c2-fichen/__tests__/alle (neuf)", dep: "après fp-01" },
  { id: "fp-03", poseN: "14.4", chemin: `${B}/fiches-pose-n/03-fiches-compte1.patch`, pose: "n", ordre: 12, apres: ["fp-00", "fp-01", "fp-02"],
    but: "589 lignes **Rückweg** copiées d'une phrase de la même fiche (que des ajouts)", bancs: "controle-patchs.py", dep: "après fp-02" },
  { id: "fp-04", chemin: `${B}/fiches-pose-n/04-generes.patch`, pose: "n", ordre: 13, apres: ["fp-00", "fp-01", "fp-02", "fp-03"],
    but: "Générés : fichenIndex.json, schalterManifest.json, offen-pose-n.json", bancs: "--pruefen des 3 scripts", dep: "après fp-03 ; ou régénérer par script" },
  { id: "rc-04", chemin: `${B}/raccords-pose-n/04-signale-audit12.patch`, pose: "n", ordre: 14, avant: DELTA_N,
    but: "Raccord clé 4 audit_12 : v2Signale → signaleNachAudit12, ereignisseRejeu", bancs: "voir LISEZ-MOI raccords", dep: "APRÈS dn-00" },
  { id: "rc-19", chemin: `${B}/raccords-pose-n/19-echt-neuberechnen.patch`, pose: "n", ordre: 15, avant: DELTA_N, apres: ["rc-04"],
    but: "Raccord clé 19 : laufAbschliessen → neuBewertungMerken (16.8)", bancs: "anschluss/__tests__ neuberechnen", dep: "après rc-04" },
  { id: "rc-21", chemin: `${B}/raccords-pose-n/21-banc-signal-eintraege.patch`, pose: "n", ordre: 16, avant: DELTA_N, apres: ["rc-04", "rc-19"],
    but: "Banc signal-eintraege-1219 : les 4 types SONT dans signalPlan.js (= besoins-02)", bancs: "signal-eintraege-1219 19/19",
    dep: "DOUBLON de c2-rouges-pose-n-1219 @ 882827996b : prendre l'un OU l'autre", force: { n: "DOUBLON avec c2-rouges-pose-n 882827996b" } },
  { id: "rc-22", chemin: `${B}/raccords-pose-n/22-signale-zyklus.patch`, pose: "n", ordre: 17, avant: DELTA_N, apres: ["rc-04", "rc-19"],
    but: "Raccord clé 22 : markenAusSpuren dans v2Signale (= besoins-15 rebasé)", bancs: "zyklus-1219", dep: "après rc-04" },
  { id: "rc-27", chemin: `${B}/raccords-pose-n/27-zusatz-fuehrerscheine.patch`, pose: "n", ordre: 18, avant: DELTA_N,
    but: "Raccord clé 27 : zusatzLesen porte fuhrpark.fuehrerscheine (= besoins-16)", bancs: "zusatz-fuehrerscheine-1219", dep: "aucune" },
  { id: "rc-40", chemin: `${B}/raccords-pose-n/40-tagesbericht-audit104.patch`, pose: "n", ordre: 19, avant: DELTA_N,
    but: "Raccord clé 40 : MeinZwilling via mitAudit104 (« Heute zuerst »)", bancs: "audit-10-4", dep: "APRÈS dn-00" },
  { id: "rc-45", chemin: `${B}/raccords-pose-n/45-appstand-relecture.patch`, pose: "n", ordre: 20, avant: DELTA_N,
    but: "Raccord clé 45 : relecture réussie confirme l'heure (appStand + QuellenBand) (= besoins-13 rebasé)", bancs: "appstand-relecture, maxalter-band", dep: "APRÈS dn-00" },
  { id: "rp-01", chemin: "patchs-rouges-pose-n/01-sicht-reel-anschluss.patch", pose: "n", ordre: 21, avant: DELTA_N,
    but: "sicht-1218 ④ : ansicht/zwilling/reel.js lit par anschluss (V2-RACCORD)", bancs: "sicht-1218 17/17 (avec rp-02)", dep: "APRÈS dn-00 ; avec rp-02" },
  { id: "rp-02", chemin: "patchs-rouges-pose-n/02-sicht-zwilling-echt-montagVon.patch", pose: "n", ordre: 22, avant: DELTA_N, apres: ["rp-01"],
    but: "sicht-1218 ④ : ansicht/zwilling/echt.js montagVon (DOSSIER)", bancs: "sicht-1218", dep: "après rp-01" },
  { id: "sg-05", chemin: `${B}/05-signalplan-rechnung-offen.patch`, pose: "n", ordre: 23,
    but: "signalPlan : rechnung_offen (still, sans Frist, manuel)", bancs: "signalPlan-1216", dep: "décision D12",
    force: { n: "BLOQUÉ : signalPlan-1216 ② « ≥ 90 % des types ont un pas » tombe à 106/119 = 0,891 (0,906 avant) — décision D12" } },
  { id: "sg-06", chemin: `${B}/06-signalplan-auftrag-geaendert.patch`, pose: "n", ordre: 24, apres: ["sg-05"],
    but: "signalPlan : auftrag_geaendert (still, sans Frist, manuel)", bancs: "signalPlan-1216", dep: "après sg-05 ; décision D12",
    force: { n: "BLOQUÉ avec sg-05 (même garde ②) — décision D12" } },
  { id: "pj-1", chemin: `${B}/paie-jsx/1-lage-port.patch`, pose: "n", ordre: 25, avant: ["reprise/c2-integration-1219"],
    but: "Port lageRechnenPort : V2LageKopf/V2LageVoll ne tirent plus leitstandPremium par import", bancs: "lage-rechnen-gleich-1219 (neuf), keine-paie, montages-c2", dep: "c2-integration (dans dn-00)" },
  { id: "pj-2", chemin: `${B}/paie-jsx/2-keine-paie-jsx.patch`, pose: "n", ordre: 26, apres: ["pj-1"],
    but: "Garde keine-paie-jsx stricte", bancs: "keine-paie-jsx-1219", dep: "PLUS TARD : quand keine-paie-jsx-1219 n'a plus d'it.fails (sinon 49 rouges)" },
  { id: "ns-3", chemin: `${B}/nurselbst/3-nurselbst-l1-liste.patch`, pose: "n", ordre: 27, apres: ["ns-1", "ns-2"],
    but: "nurSelbst : liste.js (L1a/L1b) — pose n seulement", bancs: "sicht-ma-planspiel", dep: "après ns-1/ns-2 ; conflits d'en-tête sur la NOUVELLE n (planspiel3) → PLANSPIEL-3" },
  { id: "ns-4", chemin: `${B}/nurselbst/4-bancs-sicht-ma.patch`, pose: "n", ordre: 27.5, apres: ["ns-1", "ns-2", "ns-3"],
    but: "Bancs sicht-ma (innen + planspiel) — pose n, avec ns-3", bancs: "sicht-ma-innen, sicht-ma-planspiel", dep: "après ns-3 ; même sort que ns-1…3 sur la nouvelle n (PLANSPIEL-3)" },
  { id: "f55-01", chemin: `${B}/f55/01-signale-chat-problem.patch`, pose: "n", ordre: 30,
    but: "F55 : planspiel lesen/signale.js EREIGNIS_ALT + chat_problem sous zwilling:chat_ereignis_1219 (AUS → weg) — ZONE PLANSPIEL", bancs: "signale.test 1 rouge → 27/27 ; 28/29 lecteurs (lot6 préexistant)",
    dep: "après 503600 (dans n) ; l'un OU l'autre avec f55-s" },
  { id: "f55-s", chemin: `${B}/f55-signale/01-f55-signale-503600.patch`, pose: "n", ordre: 31, am: true,
    but: "F55 variante banc seul : signale.test nomme 503600 (SPAETER), la référence d'hier reste 170000", bancs: "signale.test",
    dep: "DOUBLON de f55-01 (même rouge) : l'un OU l'autre", force: { n0: "ALTERNATIVE à f55-01", n: "ALTERNATIVE à f55-01" } },
  { id: "pj-n", chemin: `${B}/paie-jsx-n/1-lage-port-sur-n.patch`, pose: "n", ordre: 32,
    but: "1-lage-port reposé sur n (EN-CHAINE-N : montages-c2 contexte 7c62bc90a8, empreintes relevées sur n)", bancs: "lage-rechnen-gleich-1219 (empreintes n)", dep: "LOT EN-CHAINE-N (non touché ici) ; remplace pj-1 sur n" },
  { id: "p168", chemin: `${B}/168-purete/19-echt-neuberechnen-pur.patch`, pose: "n", ordre: 33, avant: DELTA_N,
    but: "Raccord 19 version pure (neuBewertung168 n'importe que vertraege.js ; pose par neuberechnenEinrichten) = rc-19 + 19bis", bancs: "purete-168-1219 (609 cas × 6 × 4), zeit.test",
    dep: "APRÈS dn-00 ; REMPLACE rc-19 (ou : rc-19 puis p168b, même arbre)" },
  { id: "p168b", chemin: `${B}/168-purete/19bis-echt-pose.patch`, pose: "n", ordre: 34, avant: DELTA_N, apres: ["rc-04", "rc-19"],
    but: "La ligne de pose seule, à la suite de rc-19", bancs: "idem", dep: "après rc-19 ; PAS avec p168" },
  { id: "dn-d1", chemin: `${B}/delta-n/d1-pilot-vergleich-tag.patch`, pose: "n", ordre: 35, avant: ["reprise/c2-essai-n-plus-1219"],
    but: "D-1 : la carte Pilot compare V1/V2 par anschluss/vergleichTag.js (lauf + echteVerdikte), LAUF_LESER +1", bancs: "relecture-delta-n-1219 D-1 (it.fails → it), vergleich-r11 ③",
    dep: "sur c2-essai-n-plus-1219 + I64 2e03e0c140 (ou une tête qui les contient)",
    force: { n0: "NE PAS POSER : essais c2-essai-n-plus-* arrêtés (C1 ne prend que des branches « correctif seul »)", n: "NE PAS POSER : essais c2-essai-n-plus-* arrêtés (C1 ne prend que des branches « correctif seul »)" } },
  { id: "de-1", chemin: `${B}/defauts-essai-n/1-fiches-profil-compte1.patch`, pose: "n", ordre: 36,
    but: "Les 2 lignes **Profil** de concept-v2-parallel-1218 et concept-v2-vertraege-echt-1218 (dernier rouge de pilot-173-174 ; D4)", bancs: "pilot-173-174 ①", dep: "aucune" },
  { id: "de-2", chemin: `${B}/defauts-essai-n/2-fiche-bestaetigung-rueckweg-compte1.patch`, pose: "n", ordre: 37,
    but: "Fiche concept-v2-bestaetigung-verantwortlich-1219 : ligne Rückweg", bancs: "c2-fichen/pruefen", dep: "aucune" },
  { id: "de-3", chemin: `${B}/defauts-essai-n/3-porte-zwilling-sicht-compte1.patch`, pose: "n", ordre: 38, avant: DELTA_N,
    but: "sicht-1218 ④ : porte anschluss/zwillingTor.js pour ansicht/zwilling/echt.js et reel.js", bancs: "zwilling-tor-1219 (neuf), sicht-1218",
    dep: "APRÈS dn-00 ; ALTERNATIVE à rp-01 + rp-02 (même rouge) : l'une OU l'autre", force: { n0: "ALTERNATIVE à rp-01/rp-02", n: "ALTERNATIVE à rp-01/rp-02" } },
  { id: "ap-01", poseN: "14.5", chemin: `${B}/annexe-profils/01-profils-A.patch`, pose: "n", ordre: 39, apres: ["fp-00", "fp-01", "fp-02", "fp-03"],
    but: "22 lignes **Profil** prouvées par le code (classe A de l'annexe 1) — que des ajouts, ligne 3 de chaque fiche", bancs: "pruefen --alle --check --offen", dep: "après fp-00…03 (+ générés régénérés)", force: { n: "REMPLACÉ par ap-01b (I130f : conflit sur docs/schalter/konto-name-leer-hinweis.md, la tête a retiré la ligne Rückweg doublée)" } },
  { id: "ap-01b", poseN: "14.5", chemin: `${B}/annexe-profils/01b-profils-A.patch`, pose: "n", ordre: 180, apres: ["fp-00e", "fp-01", "fp-02", "fp-02p"], but: "ap-01 rebasé (I130f) : les 22 lignes **Profil** ; seule la fiche konto-name-leer-hinweis.md recalée sur la tête", bancs: "pruefen --alle --check --offen : 71 fiches, 0 Mängel ; pruefen 8/8 (UTC, Berlin, 7f29601cca)", dep: "remplace ap-01", force: { n: "À POSER (I130f)" } },
  { id: "ap-02", chemin: `${B}/annexe-profils/02-generes.patch`, pose: "n", ordre: 40, apres: ["fp-00", "fp-01", "fp-02", "fp-03", "ap-01"],
    but: "Générés : offen-pose-n.json (22 Profil en moins), fichenIndex.json", bancs: "idem", dep: "après ap-01 ; ou régénérer par script" },
  { id: "sqln-01", chemin: `${B}/sql-correctifs-n/01-F40-S1-dossier-grund.patch`, pose: "n", ordre: 41, am: true,
    but: "F40 S1 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici)", bancs: "voir branche c2-patchs-en-chaine-1219", dep: "REMPLACE sql-01 sur n", force: { n: "ABANDONNÉ (décision I151b) : son inverse retirerait la garde 570000 — hors chaîne" } },
  { id: "sqln-02", chemin: `${B}/sql-correctifs-n/02-F40-S2-r10-schicht-offen.patch`, pose: "n", ordre: 42, am: true, apres: ["sqln-01"],
    but: "F40 S2 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici)", bancs: "voir branche c2-patchs-en-chaine-1219", dep: "REMPLACE sql-02 sur n", force: { n: "ABANDONNÉ (décision I151b) : son inverse retirerait la garde 570000 — hors chaîne" } },
  { id: "sqln-03", chemin: `${B}/sql-correctifs-n/03-F40-S3-l2-konflikt.patch`, pose: "n", ordre: 43, am: true, apres: ["sqln-01", "sqln-02"],
    but: "F40 S3 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici)", bancs: "voir branche c2-patchs-en-chaine-1219", dep: "REMPLACE sql-03 sur n", force: { n: "ABANDONNÉ (décision I151b) : son inverse retirerait la garde 570000 — hors chaîne" } },
  { id: "sqln-04", chemin: `${B}/sql-correctifs-n/04-F39-B1-ueberwachung-puls.patch`, pose: "n", ordre: 44, am: true, apres: ["sqln-01", "sqln-02", "sqln-03"],
    but: "F39 B1 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici)", bancs: "voir branche c2-patchs-en-chaine-1219", dep: "REMPLACE sql-04 sur n", force: { n: "ABANDONNÉ (décision I151b) : son inverse retirerait la garde 570000 — hors chaîne" } },
  { id: "sqln-05", chemin: `${B}/sql-correctifs-n/05-F39-B2-marken-serverzeit.patch`, pose: "n", ordre: 45, am: true, apres: ["sqln-01", "sqln-02", "sqln-03", "sqln-04"],
    but: "F39 B2 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici)", bancs: "voir branche c2-patchs-en-chaine-1219", dep: "REMPLACE sql-05 sur n", force: { n: "ABANDONNÉ (décision I151b) : son inverse retirerait la garde 570000 — hors chaîne" } },
  { id: "sqln-07", chemin: `${B}/sql-correctifs-n/07-F44-ereignis-frist-vorwaerts.patch`, pose: "n", ordre: 46, am: true, apres: ["sqln-01", "sqln-02", "sqln-03", "sqln-04", "sqln-05"],
    but: "F44 régénéré sur n (d740) par EN-CHAINE-N (lot en cours, non touché ici)", bancs: "voir branche c2-patchs-en-chaine-1219", dep: "REMPLACE sql-07 sur n", force: { n: "ABANDONNÉ (décision I151b) : son inverse retirerait la garde 570000 — hors chaîne" } },
  { id: "ls-p5n", poseN: "4", chemin: `${B}/langsam-n/P5n-innen-parallel-sur-n.patch`, pose: "n", ordre: 47,
    but: "Variante n de LANGSAM P5 (même effet : la vue du domaine part avec son lecteur ; table des vues préchargée) — contexte MONTAGES de n — ZONE PLANSPIEL",
    bancs: "innen-1218 13, innen-motor-1218 21, innen-browser-1218 8 (+1 skipIf RELEVES), planspiel-1215 14, planspiel-1215-browser 5, garde-aus-octet ×4, keine-paie 345, garde-statique 4 ; UTC et Berlin ; mesures langsam-n/",
    dep: "ordre LANGSAM sur n : P2 (3way) → P1 + garde → ls-p5n → ls-p4n → P7 (chaîne vérifiée)", force: { nd: "CONFLIT sur 18ee6e1b94 : à rebaser par le lot d'origine (fichiers bougés chez C1)", n: "NE PAS POSER : remplacé par ls-p5nc (rebasé sur 492ef8c0d9, I130c)" } },
  { id: "ls-p4n", poseN: "5", chemin: `${B}/langsam-n/P4n-pupitre-gen-sur-n.patch`, pose: "n", ordre: 48, apres: ["ls-p5n"],
    but: "Variante n de LANGSAM P4 (pupitre.gen.json et ausfuehren.js par import() ; relevé lu en parallèle de pultRohLesen, que la Zentrale E6 garde tel quel) — ZONE PLANSPIEL",
    bancs: "pupitre-1217 10, -motor 13, -regeln 17, -stopp 8, lesen-pur-1218 4, zentrale 9, zentrale-ansicht 5, stufe-v1-pglite 22, keine-paie 345, garde-statique 4 ; stufe-v1 1 rouge PRÉEXISTANT sur n nu (liste identique) ; mesures langsam-n/",
    dep: "après ls-p5n (indépendants, aucun fichier commun)" },
  { id: "sc-0", chemin: `${B}/stil-cle/fusion-zugang-c1-resolution.diff`, pose: "n", ordre: 28, texte: true,
    but: "Résolution de conflit pour fusionner c2-zugang-c1 sur n (pas un patch autonome)", bancs: "zugang-1219 7/7", dep: "à la fusion de reprise/c2-zugang-c1-1219 / c2-stil-cle-1219" },
  { id: "kc-l", chemin: `${B}/verantwortlich-kriseChronik.patch`, pose: "n", ordre: 29, renvoi: "kc-m",
    but: "F37 (version pose-l) — sur n : ni l'une ni l'autre version ne s'applique, à rebaser", bancs: "voir kc-m", dep: "c2-audit-revue-1219" },

  // ── I108 (C2-INDEX-BESOINS-N) : patchs neufs indexés ──
  { id: "sql-08m", chemin: `${B}/sql-correctifs/pose-m/08m-banc-7-ereignis-nach-661000-sur-pose-m.patch`, pose: "m", ordre: 9.5, avant: ["reprise/dossier-540300-1218"], am: true,
    but: "Banc 7-ereignis après 661000 sur m (C2-ESSAI-M-SQL I83) : 200000 seul suffit à ⑥ ; 506203 gardé pour l'ordre inverse strict",
    bancs: "7-ereignis ⑥ 16/16 ; série SQL m 76/76 (UTC, Berlin)", dep: "après la chaîne SQL m (540300, 01m, 02→05)" },
  { id: "gc-01", poseN: "7", chemin: `${B}/garde-cycles/01-fix403-paresseux-stammdatenTabellen.patch`, pose: "n", ordre: 49,
    but: "Cycle lage · init_plausibilitaet → init_logic$17 : stammdatenTabellen importe fix403 paresseusement (await import)",
    bancs: "c2-cycles/cycles-scenes-1219 9/9 (liste des cas connus vidée), fix-403-client, 14 bancs stammdatenTabellen", dep: "aucune (garde de reprise/c2-garde-cycles-1219)" },
  { id: "n2-01", poseN: "8", chemin: `${B}/en-chaine-n2/01-stil-aria-disabled.patch`, pose: "n", ordre: 50,
    but: "EN-CHAINE-N2 01 (= bm-01) : règle aria-disabled hors clé, sur n", bancs: "stil-ohne-schluessel 5/5", dep: "ordre 01 → 02 → 03 (git am) ; doublon de bm-01 sur n", force: { n: "SANS OBJET sur 18ee6e1b94 : déjà dans la tête (apply -R)" } },
  { id: "n2-02", poseN: "9", chemin: `${B}/en-chaine-n2/02-lage-port-sur-n2.patch`, pose: "n", ordre: 51, apres: ["n2-01"],
    but: "EN-CHAINE-N2 02 : lageRechnenPort, empreintes régénérées sur n (HTML avant/après identiques)", bancs: "lage-rechnen-gleich-1219, montages-c2-1219", dep: "après n2-01 ; remplace pj-n / pj-1 sur n" },
  { id: "n2-03", poseN: "10", chemin: `${B}/en-chaine-n2/03-595600-commentaire-r33.patch`, pose: "n", ordre: 52, apres: ["n2-01", "n2-02"], am: true,
    but: "EN-CHAINE-N2 03 : migration 595600, commentaire « sous sa propre clé V2 » (corps et inverse inchangés)", bancs: "r33-recette-pglite 3/5 → 5/5", dep: "après n2-02", force: { n: "SANS OBJET sur 18ee6e1b94 : repris par C1 — 595600:4 dit « clé client v2_zwei_tabs_c2_1219 » ; r33-recette-pglite 5/5 sur la tête nue" } },
  { id: "rpp-01", poseN: "11", chemin: `${B}/rouges-poses-pures/01-zone-interdite-warum-echt-mz.patch`, pose: "n", ordre: 53,
    but: "warum-1218 ⑥, ecrans-echt-1218 ⑤, mz-1218 ⑥ : App.jsx comparé sans ses compléments nommés", bancs: "attendu 14/14, 21/21, 29/29 — NON PROUVÉ par c2 (zone interdite), preuve au compte 1", dep: "aucune", force: { n: "SANS OBJET sur 18ee6e1b94 : repris par C1 — fusion 136 (9f4a02591a) ; warum-1218 15/15, ecrans-echt-1218 22/22, mz-1218 30/30 sur la tête nue" } },
  { id: "rpp-02", poseN: "12", chemin: `${B}/rouges-poses-pures/02-hors-zone-rueckbau-ecrans172.patch`, pose: "n", ordre: 54,
    but: "hotfix-wochenplan-1215/rueckbau.js retire les compléments nommés (6 bancs 1215) + ecrans-172-1217 ⑤", bancs: "PROUVÉ UTC et Berlin (pose n pure et m)", dep: "aucune ; vaut aussi pour m", force: { n: "SANS OBJET sur 18ee6e1b94 : repris par C1 — 276014a48f ; ecrans-172-1217 rouge pour une AUTRE cause (V2Krise.jsx:15 « supabase », A61)" } },
  { id: "rpp-03", poseN: "13", chemin: `${B}/rouges-poses-pures/03-banc-chiffres-einsatz-f16.patch`, pose: "n", ordre: 55, apres: ["rpp-02"],
    but: "chiffres-einsatz-1215 : compléments F16/F29 nommés (useC2Quellen.js 144 lignes)", bancs: "chiffres-einsatz-1215", dep: "après rpp-02, avec la branche c2-rouges-poses-pures (useC2Quellen.js)" },
  { id: "rpp-04", poseN: "14", chemin: `${B}/rouges-poses-pures/04-banc-terrain-app.patch`, pose: "n", ordre: 56,
    but: "terrain-1218 : App.jsx via appOhneErgaenzungen", bancs: "terrain-1218", dep: "avec _appErgaenzungen.js de la branche c2-rouges-poses-pures", force: { n: "SANS OBJET sur 18ee6e1b94 : repris par C1 — c20cacb520 ; terrain-1218 25/25 sur la tête nue" } },
  { id: "ap-03", poseN: "15", chemin: `${B}/annexe-profils/03-profils-B-vers-A.patch`, pose: "n", ordre: 57, apres: ["fp-00", "fp-01", "fp-02", "fp-03", "ap-01", "ap-02"],
    but: "66 lignes **Profil** de la classe B prouvées et passées en A (annexe I75) — que des ajouts aux fiches", bancs: "preuves-pruefen.mjs (7329 preuves), pruefen --alle --check --offen", dep: "après ap-01/ap-02 ; puis RÉGÉNÉRER (messung-schalter-manifest, zwilling-fichen-index, pruefen --offen-schreiben) puis ap-04" },
  { id: "ap-04", poseN: "16 (après régénération)", chemin: `${B}/annexe-profils/04-generes.patch`, pose: "n", ordre: 58, apres: ["fp-00", "fp-01", "fp-02", "fp-03", "ap-01", "ap-02", "ap-03"],
    but: "Générés : offen-pose-n.json, fichenIndex.json (après ap-03)", bancs: "--pruefen des scripts", dep: "après ap-03 et la régénération ; ou régénérer par script" },
  { id: "reg-01", poseN: "17 (avant --tests)", chemin: `${B}/registre/01-fiches-profil-parallel-vertraege.patch`, pose: "n", ordre: 59,
    but: "Lignes **Profil** de concept-v2-parallel-1218 et concept-v2-vertraege-echt-1218 (pilot-173-174 16/17 → 17/17)", bancs: "pilot-173-174 17/17 UTC+Berlin ; registre tests-c2-{utc,berlin}.txt (68 bancs)", dep: "AVANT registre --tests ; même effet que de-1 (l'un OU l'autre)", force: { nd: "CONFLIT sur 18ee6e1b94 : à rebaser par le lot d'origine (fichiers bougés chez C1)", n: "SANS OBJET : les deux lignes **Profil** posées par C1 (276014a48f) ; pilot-173-174 ① rouge pour une AUTRE cause (119 fiches concept-v2 contre 75 clés du plan, compte 1) (I130c)" } },
  { id: "aa-01", force: { n: "DÉJÀ DEDANS (14a34cc7dc)" }, chemin: `${B}/appelants-a/01-assistent-rahmen.patch`, pose: "n", ordre: 60, avant: ["reprise/c2-seul-appelants-a-1219b"],
    but: "A5 : le cadre 15.3 affiché par Josan (anschluss/assistent.js via gedaechtnis/rahmenLeser.js)", bancs: "raccord-rahmen-a5-1219 2/2, lot5-signale-assistent-1218 17/17", dep: "avec la branche c2-appelants-a-1219 (rahmenLeser.js)" },
  { id: "de-4", chemin: `${B}/defauts-essai-n/04-warum-dossier-aus-base.patch`, pose: "n", ordre: 61,
    but: "Base de warum-dossier-aus-1218 : `<style>` + .v2e-knopf[aria-disabled] (+33 octets, 76a0f941e5)", bancs: "warum-dossier-aus-1218", dep: "aucune" },
  { id: "v6-01", chemin: `${B}/vague6/01-innenMotor-quellen-wort.patch`, pose: "n", ordre: 62,
    but: "V6-2 : un mot pour autopilotStufen, netzVerlauf, schalter (QUELLEN de innen/ablauf.js) — ZONE PLANSPIEL", bancs: "montagen-1218 ④", dep: "avec n° 47" },
  { id: "v6-02", chemin: `${B}/vague6/02-banc-it-fails-ohne-ablauf-leser.patch`, pose: "n", ordre: 63,
    but: "V6-1 : banc (it.fails) des 6 types sans Ablauf sans lecteur — ZONE PLANSPIEL", bancs: "vague6-ohne-ablauf-leser-1219", dep: "avant v6-03" },
  { id: "v6-03", chemin: `${B}/vague6/03-sechs-leser-ohne-ablauf.patch`, pose: "n", ordre: 64, apres: ["v6-02"],
    but: "V6-1 : 6 lecteurs pour les types sans Ablauf, sous leurs clés (signalOhneAblauf.js) — ZONE PLANSPIEL", bancs: "signal-ohne-ablauf, vague6-ohne-ablauf-6-1219", dep: "après v6-02" },
  { id: "fe-01", chemin: `${B}/fiches-empfehlung/01-audit-terrain-empfehlung.patch`, pose: "n", ordre: 65,
    but: "Fiche concept:v2_audit_terrain_1218 : « Empfehlung: an » (PROPOSITION à valider par V2-TERRAIN) + Rückweg", bancs: "c2-fichen/pruefen", dep: "si V2-TERRAIN confirme « an »" },
  { id: "rf-01", chemin: `${B}/rueckweg-fiches/01-fiches-fix-compte1.patch`, pose: "n", ordre: 66,
    but: "Fiches fix-* A16, A20, A39 du compte 1 : Rückweg (app identique, rien en base)", bancs: "c2-fichen/pruefen 6/7 → 7/7", dep: "aucune" },
  { id: "rf-02", chemin: `${B}/rueckweg-fiches/02-alarm-vorrang-c2-corrige-delta-n.patch`, pose: "n", ordre: 67,
    but: "Fiche alarm-vorrang-1219 (c2-corrige-delta-n) : « app identique »", bancs: "c2-fichen/pruefen", dep: "avec c2-corrige-delta-n-1219",
    force: { n0: "NE PAS POSER : alarm_vorrang doublon d'I94, accepté par C1 (n°114)", n: "NE PAS POSER : alarm_vorrang doublon d'I94, accepté par C1 (n°114)" } },

  // ── I130 (INDEX-BESOINS-2) : dossiers neufs du 19.12, pose n ──
  { id: "rt-01", poseN: "18", chemin: `${B}/rouges-tete/01-lot6-apptor-chathost.patch`, pose: "n", ordre: 68,
    but: "lot6-konvergenz : supabase.js et FaulerBildschirm.jsx → kern/appTor.js (A61), useC2Quellen → chatHost (banc seul)", bancs: "lot6-konvergenz-1218 9/10 → 10/10, zeit 33/33", dep: "aucune (I126)", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : lot6-konvergenz-1218 10/10 sur la tête nue (UTC, Berlin)" } },
  { id: "rt-02", poseN: "19", chemin: `${B}/rouges-tete/02-zeit-audit13-widerspruchLage.patch`, pose: "n", ordre: 69,
    but: "zeit-audit13 ⑥ : quellen/widerspruchLage.js permis comme importeur d'audit13 (banc seul)", bancs: "zeit-audit13-1219",
    dep: "MÊME LIGNE que reprise/c2-seul-zeitband-1219 (940368998b) : garder les deux exceptions — version fusionnée prouvée : besoins/index-chaine/rt-02-zeitband-fusion.diff (I130)", force: { nd: "à poser (voir rt-02z)", n: "SANS OBJET sur 492ef8c0d9 : C1 575491ec67 a posé widerspruchLage à côté de V2ZeitBand sur la ligne ⑥ ; zeit-audit13-1219 10/10 UTC+Berlin (I130c)" } },
  { id: "dc-01", poseN: "20", chemin: `${B}/defauts-c1/01-paie-code-casse.patch`, pose: "n", ordre: 70,
    but: "chiffres-einsatz ⑤ : la garde de paie devient sensible à la casse ([lL]ohn|LOHN) — signalOhneAblauf n'est pas de la paie", bancs: "chiffres-einsatz-1215 19/20 → 20/20, paie-code-casse-1219 3/3, paie-code-temoin 2/2", dep: "aucune (I123)", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : chiffres-einsatz-1215 20/20 sur la tête nue (UTC, Berlin)" } },
  { id: "rn-01", force: { n: "SANS OBJET : C1 A8 (1d5ee818ea) a réépinglé ergebnis-1218 ① en liste EXACTE des bancs importeurs ; « hors __tests__ » la viderait (4/5). Remplacé par eg-01" }, poseN: "21", chemin: `${B}/rouges-n2-neufs/01-ergebnis-garde-ohne-baenke.patch`, pose: "n", ordre: 71,
    but: "ergebnis-1218 ① (E7/F12) : le garde des importeurs ne descend plus dans __tests__ (zone interdite)", bancs: "ergebnis-1218 4/5 → 5/5, contre-épreuve", dep: "aucune (I101)" },
  { id: "rn-02", poseN: "22", chemin: `${B}/rouges-n2-neufs/02-pt409-statt-40001-entscheidung-selbst.patch`, pose: "n", ordre: 72, am: true,
    but: "wortlaut-532 ⑪ : 3 RPC (580000, 590000) lèvent PT409 au lieu de 40001 (CPU 21.10) — migration 20261219506300 + inverse, clients", bancs: "wortlaut-532-stammdaten-fiche 16/17 → 17/17, pt409-statt-40001 4/4, g6-inverse-gardes 10/10, vertretung-pglite 24/24", dep: "après sqln-01…07 (plage 5063xx)" },
  { id: "sm-01", poseN: "23", chemin: `${B}/saut-m-n/01-inverse-581000-spur.patch`, pose: "n", ordre: 73,
    but: "inverse 581000 : garder les ordres « rueckgaengig_laeuft » dans zwilling_auftraege_laeuft_vorher avant de les rabattre (F48)", bancs: "saut-exerce-pglite (audit/bancs-saut-m-n)", dep: "aucune ; (a)/(b) à trancher par C1 (I118)" },
  { id: "sm-02", poseN: "24 (facultatif)", chemin: `${B}/saut-m-n/02-581000-not-valid.patch`, pose: "n", ordre: 74, facultatif: true,
    but: "581000 : contrainte NOT VALID + lock_timeout, VALIDATE dans 20261218581001 (fichiers .sql du dossier, à copier)", bancs: "saut-exerce-pglite banc V", dep: "AVEC les deux .sql 581001 (migration + inverse) ; listes NACH/SANS_AUCH à suivre" },
  { id: "fr-01", poseN: "27.5 (après ap-05s, refait par reste.py)", chemin: `${B}/fiches-reste/01-fiches-compte1.patch`, pose: "n", ordre: 75,
    but: "18 fiches du compte 1 au format §2bis ; 2 clés fausses (plan-woche-archivieren, autopilot-planung)", bancs: "c2-fichen/pruefen", dep: "avec reprise/c2-seul-fiches-reste-1219 ; relire concept-v2-buero-listen (Empfehlung) (I125)", force: { n: "NE PAS POSER : remplacé par fr-01c (sur 492ef8c0d9, I130c)" } },
  { id: "fr-02", poseN: "27.6 (régénérer les générés)", chemin: `${B}/fiches-reste/02-generes.patch`, pose: "n", ordre: 76, apres: ["fr-01"],
    but: "fichenIndex / schalterManifest régénérés après fr-01", bancs: "c2-fichen/pruefen", dep: "après fr-01 ; en cas de conflit : régénérer par les scripts" },
  { id: "ap-05s", poseN: "27", chemin: `${B}/annexe-profils/05-profils-serveur-stichprobe.patch`, pose: "n", ordre: 77, apres: ["fp-00", "fp-01", "fp-02", "fp-03", "ap-01", "ap-02", "ap-03", "ap-04"],
    but: "10 lignes Profil tirées de la garde SQL (I110)", bancs: "preuves-pruefen", dep: "après ap-04" },
  { id: "ap-05o", poseN: "28 (proposition)", chemin: `${B}/annexe-profils/05-ohne-wirkung-vorschlag.patch`, pose: "n", ordre: 78, facultatif: true, apres: ["fp-00", "fp-01", "fp-02", "fp-03", "ap-01", "ap-02", "ap-03", "ap-04", "ap-05s"],
    but: "7 lignes Profil « ohne Wirkung » / « kein Profil » — PROPOSITION à relire", bancs: "—", dep: "après ap-05s", force: { nd: "CONFLIT sur 18ee6e1b94 (planspiel-ablauf-innen, planspiel-liste, zwilling-verteilung) : proposition à refaire", n: "NE PAS POSER : remplacé par ap-05oc (refait sur 492ef8c0d9, I130c)" } },
  { id: "ap-05g", poseN: "29 (après régénération)", chemin: `${B}/annexe-profils/05-generes.patch`, pose: "n", ordre: 79, apres: ["fp-00", "fp-01", "fp-02", "fp-03", "ap-01", "ap-02", "ap-03", "ap-04", "ap-05s", "ap-05o"],
    but: "offen-pose-n.json régénéré (17 manques Profil en moins)", bancs: "—", dep: "après ap-05s (+ ap-05o)" },
  { id: "af-01", chemin: `${B}/audit-final-reste/01-signale-audit12-zyklus.patch`, pose: "n", ordre: 80, avant: ["reprise/c2-seul-zyklus-traeger-1219"],
    but: "anschluss/signale.js : ereignisseRejeu avant dossiersBilden, signaleNachAudit12, abschluss (sous clé AUS)", bancs: "voir LISEZ-MOI I120", dep: "APRÈS la fusion de reprise/c2-seul-zyklus-traeger-1219", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : signaleNachAudit12 déjà monté par C1 (3f95ea3634, #149 = audit-final-reste/01) ; avec ae-01b seul : audit12-1219 16/16" } },
  { id: "af-02", poseN: "30", chemin: `${B}/audit-final-reste/02-quellenband-zustaendig.patch`, pose: "n", ordre: 81,
    but: "QuellenBand : « Zuständig für den Wochenplan: Einsatzleitung » (un profil, sous clé AUS)", bancs: "voir LISEZ-MOI I120", dep: "aucune", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : banc besoin-i120-quellen-zustaendig déjà dans la tête, 3/3 (UTC, Berlin)" } },
  { id: "a54-01", chemin: `${B}/a54/01-a06-5-lage.patch`, pose: "n", ordre: 82, avant: ["reprise/c2-seul-a54-appelants-1219"],
    but: "A06-5 : V2LageVoll « überfällig seit … · zuständig unbekannt » (clé AN), à l'octet AUS", bancs: "lage-a54-1219 3/3, lage-voll-1218 17/17", dep: "APRÈS reprise/c2-seul-a54-appelants-1219" },
  { id: "a54-02", chemin: `${B}/a54/02-5-3-audit16.patch`, pose: "n", ordre: 83, avant: ["reprise/c2-seul-a54-appelants-1219"], apres: ["a54-01"],
    but: "5.3 : anschluss/audit16.js (zone interdite)", bancs: "audit16-a54-1219 2/2, audit16-1218 11/11", dep: "après a54-01" },
  { id: "a54-03", chemin: `${B}/a54/03-audit54-liste-appelants.patch`, pose: "n", ordre: 84, avant: ["reprise/c2-seul-a54-appelants-1219", "reprise/c2-seul-a06-6-1219"], apres: ["a54-01", "a54-02"],
    but: "audit54.test : la liste des appelants permis gagne audit16 et V2LageVoll", bancs: "audit54 17/17", dep: "après a54-01, a54-02 ; EXIGE aussi reprise/c2-seul-a06-6-1219 (V2Tafel dans la liste)" },
  { id: "a104-01", chemin: `${B}/audit-10-4/01-banc-host.patch`, pose: "n", ordre: 85, facultatif: true, avant: ["reprise/c2-seul-audit-10-4-1219b"],
    but: "banc Chromium 10.4 : la clé suite AN prouvée (facultatif : sans lui le banc reste vert)", bancs: "banc chromium 10.4 7/7", dep: "AVEC reprise/c2-seul-audit-10-4-1219b (I112) — sa fusion sur 18ee6e1b94 est en CONFLIT (HeuteZuerst.jsx:22, akteur.js de C1) : branche à rafraîchir ; I130c : sur 492ef8c0d9, le code de la branche (4cf7d4cb31) EST dans la tête ; ses 2 commits générés (20f47e88bd, 102cf1cfe6) ne se cherry-pickent plus (fichenIndex.json) mais les scripts régénérés sur la tête donnent 0 diff (--pruefen vert) : RIEN à fusionner, poser a104-01 seul", force: { n: "s'applique sur la tête nue (git apply --check) ; audit-10-4 21/21, audit-10-4-suite 13/13 UTC+Berlin (I130c)" } },
  { id: "ct-01", poseN: "31", chemin: `${B}/choix-tor/01-choix-par-anfrageTor.patch`, pose: "n", ordre: 86,
    but: "faisable-1219 l.168 : l'écran choix passe par anfrageTor.js (option 1, liste fermée)", bancs: "faisable-1219, c2-maquette-choix", dep: "décision C1 (option 1) (I105)", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : faisable-1219 19/19, c2-maquette-choix 5/5 sur la tête nue (UTC, Berlin)" } },
  { id: "lbg-01", poseN: "32", chemin: `${B}/lookbehind-gen/01-gen-vor-gruppe.patch`, pose: "n", ordre: 87,
    but: "fiche.gen.json#verboten : préfixe vor-Gruppe au lieu du préfixe consommant (régression de notre patch 03 du n°78)", bancs: "lookbehind-gen-gleich-1219 0/5 → 5/5", dep: "puis régénérer : node scripts/planspiel-1215/fiche-auszug.cjs --nur-verboten (I105)", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : lookbehind-gen-gleich-1219 5/5 sur la tête nue (UTC, Berlin)" } },
  { id: "n2-02b", poseN: "9.1 (avec n2-02)", chemin: `${B}/index-chaine/n2-02b-keine-paie-cliquet.patch`, pose: "n", ordre: 88, apres: ["n2-02"],
    but: "keine-paie : V2LageKopf.jsx et V2LageVoll.jsx retirés de ROUGE_JSX_19_12 (n2-02 les libère de la paie ; le cliquet l'exige)", bancs: "keine-paie 428/431 → 430/431 (reste zweiterStand, préexistant)", dep: "AVEC n2-02 (sans lui : rouge voulu du cliquet) (I130)", force: { n: "NE PAS POSER : remplacé par n2-02bc (sur 492ef8c0d9, I130c)" } },
  { id: "fr-01r", poseN: "27.5 (remplace fr-01 si ap-05s est posé)", chemin: `${B}/index-chaine/fr-01-sur-ap05s.patch`, pose: "n", ordre: 89, apres: ["fp-00", "fp-01", "fp-03", "ap-01", "ap-03", "ap-05s"],
    but: "fr-01 refabriqué par reste.py APRÈS ap-05s : mêmes lignes ajoutées (diff des « + » triés = vide)", bancs: "c2-fichen/pruefen", dep: "après ap-05s ; l'un OU l'autre avec fr-01 (I130)", force: { n: "NE PAS POSER : remplacé par fr-01c (sur 492ef8c0d9, I130c)" } },
  { id: "fr-03", poseN: "27.7", chemin: `${B}/index-chaine/fr-03-a53-rueckweg.patch`, pose: "n", ordre: 90,
    but: "fiche fix-v2-a53-rueckweg-1219 (C1, 283cdf3072) au format §2bis : Rückweg « app identique » + rien en base, valeurs par défaut", bancs: "pruefen 6/7 → 7/7 (avec c2-seul-fiches-reste)", dep: "avec reprise/c2-seul-fiches-reste-1219 (I130)", force: { n: "NE PAS POSER sur 492ef8c0d9 : la fiche a53 est dans i151-01 (I130c)" } },
  { id: "rt-02z", chemin: `${B}/index-chaine/rt-02-zeitband-fusion.diff`, pose: "n", ordre: 91, texte: true,
    but: "Résolution prouvée rt-02 × c2-seul-zeitband : la ligne ⑥ garde widerspruchLage ET V2ZeitBand", bancs: "zeit-audit13-1219 10/10 (UTC, Berlin)", dep: "à la fusion de reprise/c2-seul-zeitband-1219 après rt-02 (I130)", force: { nd: "texte à fondre", n: "SANS OBJET sur 492ef8c0d9 : les deux exceptions déjà sur la ligne ⑥ (C1 575491ec67) (I130c)" } },
  { id: "af-03", chemin: `${B}/audit-final-reste/03-dossier-verlauf-konflikt.patch`, pose: "n", ordre: 92,
    but: "DOSSIER : konfliktAlternative et variantenVerlauf montés depuis l'écran A2 (audit 14-13, 14-18), sous clé AUS", bancs: "besoin-i120b-dossier-verlauf 7/7 + chromium 2/2", dep: "aucune (I120b)" },
  { id: "af-04", chemin: `${B}/audit-final-reste/04-l3-version-server.patch`, pose: "n", ordre: 93, am: true,
    but: "TERRAIN L3 : réponse sur une version dépassée jugée au serveur — migration 20261219506301 + inverse (clé fix:v2_erinnerung_version_1219)", bancs: "erinnerung-version-506301-pglite 11/11", dep: "fiche proposée 04-fiche-… ; NACH via 04a (avec rn-02) ou 04b (seul)" },
  { id: "af-04a", chemin: `${B}/audit-final-reste/04a-nach-apres-i101-02.patch`, pose: "n", ordre: 94, apres: ["rn-02", "af-04"],
    but: "NACH : + 506301 après 506300 (chaîne avec rn-02)", bancs: "vertretung-pglite", dep: "après rn-02 et af-04 ; l'un OU l'autre avec af-04b ; sur 87de : remplacé par index-chaine/rn02-af04-sur-87de" },
  { id: "af-04b", chemin: `${B}/audit-final-reste/04b-nach-seul.patch`, pose: "n", ordre: 95, apres: ["af-04"],
    but: "NACH : + 506301 seul (sans rn-02)", bancs: "vertretung-pglite", dep: "après af-04, SANS rn-02" },
  { id: "nt-01", chemin: `${B}/nach-tete/01-nach-540000-tete.patch`, pose: "n", ordre: 96,
    but: "NACH : + 540000 (tête seule)", bancs: "vertretung-pglite", dep: "l'un OU l'autre avec nt-01b",
    force: { n: "SANS OBJET sur 87de432854 : C1 a posé 540000 dans NACH et SANS_AUCH (fusion 156t, 0867e4b3cb)" } },
  { id: "nt-01b", chemin: `${B}/nach-tete/01b-nach-540000-apres-chaine.patch`, pose: "n", ordre: 97, apres: ["rn-02", "af-04", "af-04a"],
    but: "NACH : + 540000 après la chaîne rn-02 → af-04 → af-04a", bancs: "vertretung-pglite", dep: "après af-04a",
    force: { n: "SANS OBJET sur 87de432854 : C1 a posé 540000 dans NACH et SANS_AUCH (fusion 156t, 0867e4b3cb)" } },
  { id: "rn-02h", poseN: "22 (sur 87de, remplace rn-02 + af-04 + af-04a)", chemin: `${B}/index-chaine/rn02-af04-sur-87de.patch`, pose: "n", ordre: 98, am: true,
    but: "rn-02 + af-04 recalés sur 87de : NACH … 503600, 506300, 506301, 510000 … ; SANS_AUCH + 506300 après 503600", bancs: "wortlaut-532 17/17, pt409 4/4, dossier-r6 6/6, g6 10/10, erinnerung-506301 11/11, vertretung 24/24 avec 610000 (manque de la tête, C1)", dep: "remplace rn-02, af-04, af-04a, nt-01b sur 87de (I130)", force: { n: "NE PAS POSER : remplacé par rn-02c (sur 492ef8c0d9, I130c)" } },
  { id: "rt2-01", force: { n: "SANS OBJET : C1 garde appFaul dans kern (926377d969, sans react) ; kern 20/20 sur la tête nue" }, poseN: "18.5", chemin: `${B}/rouges-tete-2/01-kern-appfaul-hors-kern.patch`, pose: "n", ordre: 99,
    but: "rouges-tete-2 : kern appFaul hors de kern", bancs: "voir LISEZ-MOI rouges-tete-2", dep: "aucune" },
  { id: "lg2-01", poseN: "6.5 (--3way)", chemin: `${B}/langsam-geteilt/01-huelle-ohne-pont-chunk-plan.patch`, pose: "n", ordre: 100,
    but: "LANGSAM-GETEILT : la Hülle sans pont (chunk-plan)", bancs: "mesure build (ETAT-I104.md)", dep: "s'applique en --3way sur la chaîne", force: { nc: "À REBASER par le lot d'origine (I130c) : conflit dans scripts/lib/chunk-plan.mjs après VITESSE 4 MZ (1629017257, perf:mz_schnell_1218)", n: "REMPLACÉ par lg2-01d (I130d : rebasé, dist AUS identique à l'octet)" } },
  { id: "ae-01", chemin: `${B}/allumage-ecrans/01-audit12-signale.patch`, pose: "n", ordre: 101,
    but: "allumage n°4 : signaleNachAudit12 monté dans anschluss/signale.js + garde audit12 « seul signale.js »", bancs: "audit12-1219 16/16", dep: "l'un OU l'autre avec af-01 (même branchement) ; avec af-01, poser seulement ae-01-banc-seul", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : même branchement déjà posé par C1 (3f95ea3634) ; poser ae-01b seul" } },
  { id: "ae-01b", force: { n: "SANS OBJET : C1 88e363ee80 ; audit12-1219 16/16 sur la tête nue" }, chemin: `${B}/index-chaine/ae-01-banc-seul.patch`, pose: "n", ordre: 102, apres: ["af-01"],
    but: "garde audit12-1219 : « seul anschluss/signale.js importe audit12.js » (partie banc d'ae-01)", bancs: "audit12-1219 15/16 → 16/16 avec af-01", dep: "AVEC af-01 (I130)" },
  { id: "rpn-01", chemin: `${B}/rouges-pose-n/01-maxalter-band-quellenband-100.patch`, pose: "n", ordre: 103,
    but: "maxalter-band : QuellenBand compte 100 lignes non vides (base pose m R7)", bancs: "maxalter-band-1219 3/4 → 4/4", dep: "tête SANS c2-int-montages ; avec montages : rpn-01m" },
  { id: "rpn-01m", force: { n: "SANS OBJET : mb-01 posé par C1 (374d95f630) ; maxalter-band-1219 4/4 sur la tête nue" }, chemin: `${B}/index-chaine/rpn-01-apres-montages.patch`, pose: "n", ordre: 104, avant: ["reprise/c2-int-montages-1219"],
    but: "rpn-01 refait APRÈS c2-int-montages @7cd71a8bd9 (la ligne au-dessus a changé : contexte)", bancs: "maxalter-band-1219 3/4 → 4/4 (UTC, Berlin)", dep: "APRÈS c2-int-montages ; l'un OU l'autre avec rpn-01 (I130)" },
  { id: "ls-p5nc", poseN: "4 (sur 492e, remplace ls-p5n) — ZONE PLANSPIEL", chemin: `${B}/index-chaine-c/ls-p5n-sur-492e.patch`, pose: "n", ordre: 105,
    but: "ls-p5n rebasé sur 492ef8c0d9 (appDaten.jsx l.141, innenMotor.jsx import + bloc après le « was(r) ») + banc innen-parallel-p5n-1219 (neuf)", bancs: "innen-parallel-p5n-1219 1/2 → 2/2, innen-1218 13, innen-motor-1218 22, keine-paie 460, garde-statique 4, garde-aus-octet ×4 (6, 6, 5, 5) ; UTC et Berlin", dep: "remplace ls-p5n ; zone planspiel : à poser par C1 (I130c)" },
  { id: "ap-05oc", poseN: "28 (proposition, sur 492e)", chemin: `${B}/index-chaine-c/ap-05o-sur-492e.patch`, pose: "n", ordre: 106, facultatif: true, apres: ["fp-00", "fp-01", "fp-03", "ap-01", "ap-03", "ap-05s", "fr-01c"],
    but: "ap-05o refait sur 492ef8c0d9 : 5 lignes « ohne Wirkung / kein Profil » revérifiées ; planspiel-liste et planspiel-ablauf-innen ONT un lecteur (appDaten.jsx:142, host/innen.js:44) → vraie ligne Profil", bancs: "fiches sans **Profil** 1285 → 1278", dep: "remplace ap-05o ; APRÈS fp-03 (sa ligne **Rückweg** en fin de dispo-import-alias) et ap-05s (I130c)" },
  { id: "kpj-01", chemin: `${B}/keine-paie-jsx/01-rechteKarte.patch`, pose: "n", ordre: 107,
    but: "keine-paie-jsx : hatRecht par lib/rechteKarte.js (lecteur pur posé par rechte.js), zweiterStand sans paie (patch C1, I135)", bancs: "keine-paie (zweiterStand)", dep: "aucune connue (I135) ; recensé par I130c", force: { n: "SANS OBJET (COORDINATION 2, I130c) : remplacé par reprise/c2-seul-keine-paie-jsx-492 @7077bda172 ; keine-paie 460/460 sur la tête" } },
  { id: "pnl-01", chemin: `${B}/paie-code-nicht-lohn/01-nicht-lohn.patch`, pose: "n", ordre: 108,
    but: "paie-code : /lohn/i gardé, 2 chemins exacts exclus (NICHT_LOHN), banc + contre-épreuves (patch C1, I135)", bancs: "voir commit 3961227111", dep: "aucune connue (I135) ; recensé par I130c", force: { n: "SANS OBJET (COORDINATION 2, I130c) : refusé par QUELLEN (#200), qui a retenu #174 à la place" } },
  { id: "fc-01", chemin: `${B}/integration/fermeture-compte/01-tete-n.patch`, pose: "n", ordre: 109,
    but: "fermeture-compte : choixWelt 87 sur n (I144 ORDRE-INTEGRATION)", bancs: "UTC et Berlin (I144)", dep: "l'un OU l'autre avec fc-02 / fc-03 (I144) ; recensé par I130c", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : fermeture-1219 réépinglé par C1 (b7c2aaa57c), 12/12 sur la tête nue (UTC, Berlin)" } },
  { id: "fc-02", chemin: `${B}/integration/fermeture-compte/02-apres-ecran-choix.patch`, pose: "n", ordre: 110,
    but: "fermeture-compte : choixWelt 89 APRÈS c2-int-ecran-choix (I144)", bancs: "UTC et Berlin (I144)", dep: "après l'écran choix ; l'un OU l'autre avec fc-01 / fc-03 (I144) ; recensé par I130c", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : fermeture-1219 réépinglé par C1 (b7c2aaa57c), 12/12 sur la tête nue (UTC, Berlin)" } },
  { id: "fc-03", chemin: `${B}/integration/fermeture-compte/03-tete-f5b5566928.patch`, pose: "n", ordre: 111,
    but: "fermeture-compte : variante pour la tête f5b5566928 (choixWelt 87 + vergleich.js 65) ; rouge « même sortie » signalé (I144)", bancs: "UTC et Berlin (I144)", dep: "tête f5b5566928 seulement ; l'un OU l'autre avec fc-01 / fc-02 ; recensé par I130c", force: { n: "SANS OBJET sur 492ef8c0d9 (I130c) : fermeture-1219 réépinglé par C1 (b7c2aaa57c), 12/12 sur la tête nue (UTC, Berlin)" } },
  { id: "ff-01", force: { n: "SANS OBJET : V2Krise porte fristenDazu dans la tête (contenu de c2-int-fristen-fragil-1219b déjà dedans)" }, chemin: `${B}/integration/fristen-fragil/01-V2Krise.patch`, pose: "n", ordre: 112,
    but: "fristen-fragil, part V2Krise (zone krise : patch) — le reste dans c2-int-fristen-fragil-1219b @30497a3ea6 (I143)", bancs: "voir commit 223f450143", dep: "avec reprise/c2-int-fristen-fragil-1219b (I143) ; recensé par I130c" },
  { id: "mb-01", chemin: `${B}/integration/maxalter-band/01-tete-5943522338.patch`, pose: "n", ordre: 113,
    but: "maxalter-band : réépinglage 84 → 100 (QuellenBand de la tête 5943522338), zone v2/anschluss en lecture seule (I145)", bancs: "maxalter-band-1219 4/4 UTC+Berlin, contre-épreuve rouge (I145)", dep: "MÊME LIGNE que rpn-01 / rpn-01m : l'un OU l'autre — décision I145 ; recensé par I130c" },
  { id: "n2-02bc", poseN: "9.1 (avec n2-02, sur 492e)", chemin: `${B}/index-chaine-c/n2-02b-sur-492e.patch`, pose: "n", ordre: 114, apres: ["n2-02"],
    but: "n2-02b refait sur 492ef8c0d9 : V2LageKopf.jsx et V2LageVoll.jsx retirés de ROUGE_JSX_19_12", bancs: "keine-paie chaîne 460/462 → 462/462 (UTC, Berlin) ; tête nue sans n2-02 : rouge voulu du cliquet", dep: "AVEC n2-02 (I130c)" },
  { id: "rn-02c", force: { n: "REMPLACÉ par rn-02d (506300 = doublon de 640000 C1)" }, poseN: "22 (sur 492e, remplace rn-02h)", chemin: `${B}/index-chaine-c/rn02-af04-sur-492e.patch`, pose: "n", ordre: 115,
    but: "rn-02h sur 492ef8c0d9 : NACH + 506300, 506301 après 503600 ; SelbstFaelle passe par faelle.js#rueckFehlerText (A44) → PT409 y est lu (zone selbst : texte du patch), banc pt409 ③ relu en conséquence", bancs: "wortlaut-532-stammdaten-fiche 16/17 → 17/17, pt409 4/4, dossier-r6 6/6, erinnerung-506301 11/11, vertretung 24/24, selbst-rueck-recht-a44 9/9 (UTC, Berlin) ; g6 9/10 = rouge PRÉEXISTANT de la tête nue (BLEIBEN)", dep: "remplace rn-02 / rn-02h / af-04 / af-04a (I130c)" },
  { id: "fr-01c", poseN: "27.5 (sur 492e, remplace fr-01r)", chemin: `${B}/index-chaine-c/fr-01-sur-492e.patch`, pose: "n", ordre: 116, apres: ["fp-00", "fp-01", "fp-03", "ap-01", "ap-03", "ap-05s"],
    but: "fr-01r sur 492ef8c0d9 : perf-planspiel-vorladen (réécrite par C1) reçoit le bloc en fin de fiche ; planspiel-liste et planspiel-ablauf-innen : vraie ligne Profil (lecteurs appDaten.jsx:142, host/innen.js:44)", bancs: "pruefen : fiches -1219 en manque 16 → 5 (restent ecran-zeit-schnitt, zugang-c1, exklusiv-ressource, rollen-recht, quellen-zustaendig)", dep: "après ap-05s et i151-01, avec --exclude de ses 10 fiches -1219 ; avant ap-05oc (I130c)" },
  { id: "i151-01", poseN: "27.4 (avant fr-01c)", chemin: `${B}/I151/01-fiches-c1.patch`, pose: "n", ordre: 117,
    but: "I151 C2-FICHES-PRUEFEN : 14 fiches -1219 complétées (Profil allemand, Empfehlung, Rückweg app + base, Lohn/Projekte, valeurs par défaut)", bancs: "c2-fichen/pruefen (I151)", dep: "remplace la partie -1219 de fr-01c et fr-03 ; puis fr-01c avec --exclude de ses 10 fiches -1219 (I130c)" },
  { id: "i151b-01", chemin: `${B}/I151b/01-nach-506300-506301-sur-tete.patch`, pose: "n", ordre: 118,
    but: "I151b : NACH + 506300, 506301 (vertretung-pglite) sur la tête", bancs: "c2-migrations-aller-retour-1219 (I151b)", dep: "DOUBLON de la partie NACH de rn-02c : l'un OU l'autre (I130c)", force: { n: "DOUBLON — non posé : 506300 est doublon de 640000 (C1) ; la ligne NACH de 506301 est portée par rn-02d (I130d)" } },
  { id: "i151b-02", chemin: `${B}/I151b/02-abandonne-c2-patchs-en-chaine-1219.patch`, pose: "n", ordre: 119, but: "contre-épreuve I151b (patchs abandonnés)", bancs: "gegenprobe I151b", dep: "—", force: { n: "ABANDONNÉ (contre-épreuve I151b) : ne pas poser" } },
  { id: "i151b-03", chemin: `${B}/I151b/03-abandonne-c2-f44-variante-l-1219.patch`, pose: "n", ordre: 120, but: "contre-épreuve I151b (patchs abandonnés)", bancs: "gegenprobe I151b", dep: "—", force: { n: "ABANDONNÉ (contre-épreuve I151b) : ne pas poser" } },
  { id: "i151b-04", chemin: `${B}/I151b/04-abandonne-c2-patchs-sql-1219.patch`, pose: "n", ordre: 121, but: "contre-épreuve I151b (patchs abandonnés)", bancs: "gegenprobe I151b", dep: "—", force: { n: "ABANDONNÉ (contre-épreuve I151b) : ne pas poser" } },
  { id: "ff-rt2", force: { n: "SANS OBJET : fristenHost importe ../../kern/appFaul.js (appFaul reste dans kern) ; fristen-8-3-8-4 11/11 sur la tête nue" }, chemin: `${B}/index-chaine-c/ff-rt2-fristenhost-appfaul.patch`, pose: "n", ordre: 122, apres: ["rt2-01"], avant: ["reprise/c2-int-fristen-fragil-1219b"],
    but: "raccord rt2-01 × c2-int-fristen-fragil : fristenHost.jsx importe ../appFaul.js (rt2-01 sort appFaul de kern)", bancs: "fristen-8-3-8-4-1219 « no tests » (module introuvable) → 11/11 (UTC, Berlin)", dep: "APRÈS rt2-01 ET la fusion de c2-int-fristen-fragil-1219b (I130c)" },
  { id: "fr-04", force: { n: "REMPLACÉ par fr-04d (ecran-zeit-schnitt déjà « App identique »)" }, poseN: "27.8", chemin: `${B}/index-chaine-c/fr-04-rueckweg-identisch.patch`, pose: "n", ordre: 123,
    but: "Rückweg « app identique » dit en clair dans concept-v2-ecran-zeit-schnitt-1219 et concept-v2-zugang-c1-1219 (1 ligne complétée chacune)", bancs: "c2-fichen/pruefen 6/7 → 7/7 sur la chaîne (UTC, Berlin)", dep: "aucune (I130c)" },
  // ── I130d (C2-INDEX-BESOINS-4) : tête 39748265ab ──
  { id: "rn-02d", poseN: "22 (sur 3974, remplace rn-02c)", chemin: `${B}/index-chaine-d/rn-02d-506301-seul-sur-3974.patch`, pose: "n", ordre: 124, am: true,
    but: "rn-02c réduit à 506301 (A15 ②③ serveur, clé fix:v2_erinnerung_version_1219 AUS) + son banc + NACH de vertretung-pglite (506301 après 503600). La partie 506300 (40001 → PT409 des 3 RPC zwilling_*) est DOUBLON de 20261219640000_v2_kein_40001 (C1 5f1e18144c, mêmes 3 fonctions), déjà dans la tête avec speicher.js/faelle.js/dossier-r6 en PT409", bancs: "erinnerung-version-506301 11/11, vertretung-pglite 24/24, dossier-r6 6/6, wortlaut-532-stammdaten-fiche 17/17 (UTC, Berlin)", dep: "remplace rn-02c (I130d)" },
  { id: "rn-02e", poseN: "22 (sur c551, remplace rn-02d)", chemin: `${B}/index-chaine-d/rn-02e-506301-seul-sur-c551.patch`, pose: "n", ordre: 124.5, am: true,
    but: "rn-02d sur c551ec33fe : même contenu ; seule la ligne NACH de vertretung-pglite change de contexte (650000, 660000, 670000 d'AUDIT-SELBST 8bcd67b81f ajoutés par C1)", bancs: "vertretung-pglite 24/24, erinnerung-version-506301 11/11, g6-inverse-gardes 10/10 (UTC, Berlin)", dep: "remplace rn-02d dès c551ec33fe (I130d)" },
  { id: "fp-02p", poseN: "14.3b (avec fp-02, --exclude pruefen.mjs)", chemin: `${B}/index-chaine-d/fp-02p-pruefen-sur-3974.patch`, pose: "n", ordre: 125, apres: ["fp-00", "fp-01", "fp-02"],
    but: "pruefen.mjs de fp-02 fusionné avec 92274a9a74 (classement par auteur du commit de création, décision COORD) : formMaengel/--alle de fp-02 + autorenVon ; les fiches lohn* ne sont jamais ouvertes", bancs: "c2-fichen/pruefen (chaîne)", dep: "fp-02 posé avec --exclude scripts/c2-fichen/pruefen.mjs (I130d)" },
  { id: "fr-04d", poseN: "27.8 (sur 3974, remplace fr-04)", chemin: `${B}/index-chaine-d/fr-04d-zugang-c1-sur-3974.patch`, pose: "n", ordre: 126,
    but: "fr-04 réduit à concept-v2-zugang-c1-1219 (« app identique » dans le Rückweg) ; ecran-zeit-schnitt-1219 porte déjà « App identique » dans la tête", bancs: "c2-fichen/pruefen (chaîne)", dep: "remplace fr-04 (I130d)" },
  { id: "lg2-01d", poseN: "6.5 (sur 3974, remplace lg2-01)", chemin: `${B}/index-chaine-d/lg2-01d-huelle-ohne-pont-sur-3974.patch`, pose: "n", ordre: 127,
    but: "lg2-01 rebasé sur VITESSE 4 MZ (1629017257) : bootPlan(…, mzWurzeln, huelleOhne) — huelleOhne passe en 8e argument ; fiche perf-huelle-ohne-pont-1219 et banc huelle-ohne-pont de c2-langsam-geteilt-1219 (7e → 8e argument), clé perf:huelle_ohne_pont_1219 AUS", bancs: "huelle-ohne-pont 9/9, geteilt-mz-1219 5/5, huelle-leitstand 6/6 (UTC, Berlin) ; build factice AUS = dist de la tête nue à l'octet (199 fichiers, diff -r vide)", dep: "remplace lg2-01 (I130d)" },
  { id: "fr-05", poseN: "27.9 (après fr-04d)", chemin: `${B}/index-chaine-d/fr-05-fiches-c2-sur-3974.patch`, pose: "n", ordre: 128.5,
    but: "deux fiches du compte 2 complétées : concept-v2-gedaechtnis-1216 (Rückweg : rien n'est écrit en base) ; ma-sicht-nur-ich-1219 (I156, entrée dans la tête : Profil allemand, Empfehlung: an, Rückweg, Lohn/Projekte, valeurs par défaut sourcées)", bancs: "c2-fichen/pruefen 7/8 → 8/8 sur la chaîne (UTC, Berlin)", dep: "aucune (I130d)" },
  { id: "i157-01", force: { n: "À REBASER sur la fondue c289c74294 : c2-seul-ma-nur-id-1219 est ABANDONNÉE (décision C1 05:18Z) — ne pas la fusionner" }, chemin: `${B}/I157/01-einsatzsteuerung-istMeineSchicht.patch`, pose: "n", ordre: 138,
    but: "I157 (ZONE einsatzsteuerung, texte du patch) : istMeineSchicht ne retombe plus sur le nom sous fix:ma_nur_id_1219 (AUS = identique)", bancs: "preuve-patch I157 2/2 (UTC, Berlin) sur la tête de branche ; rouge sans le patch", dep: "à rebaser sur c289c74294 (fondue qui remplace c2-seul-ma-nur-id-1219, ABANDONNÉE C1 05:18Z) — non rejoué ici" },
  { id: "i157-02", force: { n: "À REBASER sur la fondue c289c74294 : c2-seul-ma-nur-id-1219 est ABANDONNÉE (décision C1 05:18Z) — ne pas la fusionner" }, chemin: `${B}/I157/02-bestaetigung-alleSchichtenVon.patch`, pose: "n", ordre: 139, apres: ["i157-01"],
    but: "I157 (ZONE bestaetigung, texte du patch) : « Ganze Woche » ne couvre plus la case sans maId de l'homonyme quand l'appelant passe un maId (fix:ma_nur_id_1219 AUS)", bancs: "preuve-patch I157 2/2", dep: "à rebaser sur c289c74294 (fondue) — non rejoué ici" },
  { id: "i145c-02", chemin: `${B}/I145c/02-zugang-rouges-01-tete.patch`, pose: "n", ordre: 140,
    but: "I145c/02 (I145d) : zugang-rouges/01 rebasé — GEMELDET_KRISE vidée dans zugang-c1-1219-chromium", bancs: "zugang-c1-1219-chromium (non lancé ici)", dep: "à poser AVEC zr-01, APRÈS la feuille <ZugangC1Stil /> dans V2Krise.jsx (absente de la tête : grep = 0) ; seul, il ferait rougir le banc (décision COORD2 06:29)" },
  { id: "mf-01", chemin: `${B}/index-chaine-d/mf-01-montages-fremd-regeneres-sur-3974.patch`, pose: "n", ordre: 128,
    but: "_montagesFremd.js (généré) refait par SON script `node scripts/c2-montages-fremd.mjs` : la paire V2Krise « const werkzeuge » (A61) a changé depuis 229fb3c467. Remplace I150/3/01 (liste nommée, dépassée par le générateur I148c)", bancs: "montages-c2-1219 7/8 → 8/8 (UTC, Berlin)", dep: "à REFAIRE par le script après toute pose qui touche les 6 hôtes, jamais à la main (I130d)", force: { n: "DÉJÀ DEDANS depuis f58f1fbd0e (a040be3819, régénéré par le script, #278)" } },
  { id: "eg-01", force: { n: "DÉJÀ DEDANS depuis 1173fb4080 (C1 b4c4c88306 : même nom ajouté à la liste exacte)" }, chemin: `${B}/index-chaine-d/eg-01-ergebnis-namen-releve-sur-3974.patch`, pose: "n", ordre: 129,
    but: "ergebnis-1218 ① (ZONE v2/ansicht/ergebnis : texte du patch) : la liste exacte des bancs importeurs (A8) reçoit namen-releve-1219 (e4e7df06a9, AUDIT-NOMS) ; l'app garde UN hôte (V2Zwilling.jsx). Remplace I150/4/01 (forme « hors __tests__ », C1 a choisi la liste exacte)", bancs: "ergebnis-1218 4/5 → 5/5 (UTC, Berlin)", dep: "aucune (I130d)" },
  { id: "eg-02", chemin: `${B}/index-chaine-d/eg-02-ergebnis-kopie-stand-null-sur-ca52.patch`, pose: "n", ordre: 129.5,
    but: "ergebnis-1218 ① (ZONE v2/ansicht/ergebnis : texte du patch) : la liste exacte des bancs importeurs reçoit kopie-stand-null-1219 (HOTFIX7 3d928b362c) ; l'app garde UN hôte", bancs: "ergebnis-1218 4/5 → 5/5 sur la tête nue ca52029794 ET sur l'arbre final de la chaîne (UTC, Berlin)", dep: "aucune (I130d) ; rouge de la tête nue, pas de la chaîne" },
  { id: "i150-1a", chemin: `${B}/I150/1/01a-kern-porte-vers-src-app-tor.patch`, pose: "n", ordre: 130, but: "I150 : porte A61 vers src/app-tor/", bancs: "kern 20/20 sur la tête nue", dep: "—", force: { n: "SANS OBJET : kern 20/20 sur 39748265ab (C1 926377d969 : appFaul sans react, kern.test à imports exacts)" } },
  { id: "i150-1b", chemin: `${B}/I150/1/01b-montages-chemins-app-tor-apres-3.patch`, pose: "n", ordre: 131, but: "I150 : addendum de 1/01a pour 3/01", bancs: "—", dep: "—", force: { n: "SANS OBJET : suit 1/01a et 3/01, tous deux sans objet" } },
  { id: "i150-1f", chemin: `${B}/I150/1/02-forme-b-exemption-nommee.patch`, pose: "n", ordre: 132, but: "I150 : exemption nommée kern (forme b, déconseillée)", bancs: "kern 20/20 sur la tête nue", dep: "—", force: { n: "SANS OBJET : kern 20/20 sur 39748265ab (926377d969)" } },
  { id: "i150-3", chemin: `${B}/I150/3/01-montages-liste-nommee.patch`, pose: "n", ordre: 133, but: "I150 : montages, liste nommée _montagesErgaenzungen.js", bancs: "montages-c2-1219", dep: "—", force: { n: "SANS OBJET : le banc lit _montagesFremd.js (générateur I148c cb60fced42) ; remplacé par mf-01" } },
  { id: "i150-4", chemin: `${B}/I150/4/01-ergebnis-hors-bancs.patch`, pose: "n", ordre: 134, but: "I150 : ergebnis-1218, parcours hors __tests__", bancs: "ergebnis-1218", dep: "—", force: { n: "SANS OBJET : C1 (A8) a choisi la liste exacte des bancs ; remplacé par eg-01" } },
  { id: "i150-5", chemin: `${B}/I150/5/01-tafel-8ee063b7cc.patch`, pose: "n", ordre: 135, but: "I150 : tafel-1219 (= 8ee063b7cc)", bancs: "tafel-1219 15/15", dep: "—", force: { n: "DÉJÀ DEDANS (git apply -R --check passe sur 39748265ab)" } },
  { id: "i151c-01", chemin: `${B}/I151c/01-sicht-ma-delta-chefin-recht.patch`, pose: "x", ordre: 9, sur: "reprise/c2-sicht-ma-delta-1219",
    but: "I151c : sicht-ma-delta A32 — la porte lit le droit passé par l'hôte (recht: hatRecht) ; le banc n'existe que sur c2-sicht-ma-delta-1219 (35f811d2b2), hors tête", bancs: "sicht-ma-delta : tête 39748265ab + fusion c2-sicht-ma-delta-1219 → 7/8 ; + i151c-01 → 8/8 (UTC, Berlin)", dep: "seulement si c2-sicht-ma-delta-1219 est fusionnée (I130d)" },
  { id: "i145c-00", chemin: `${B}/I145c/00-signalplan-un-git-log.patch`, pose: "n", ordre: 136, but: "I145c : c2-cles-2bis, un seul git log", bancs: "c2-cles-2bis-1219", dep: "—", force: { n: "DÉJÀ DEDANS (e6de13c931, git apply -R --check passe)" } },
  { id: "i145c-01", chemin: `${B}/I145c/01-signalplan-apres-ziel-haus.patch`, pose: "n", ordre: 137, but: "I145c : c2-cles-2bis, ziel_haus dans la liste", bancs: "c2-cles-2bis-1219", dep: "—", force: { n: "DÉJÀ DEDANS (e6de13c931, git apply -R --check passe)" } },
  // ── I130e (C2-INDEX-BESOINS-5) : tri des patchs du matin, tête 3d0981f0ad ──
  { id: "i149c-01", chemin: `${B}/I149c/01-plan-ergebnis-echt.patch`, pose: "n", ordre: 141, but: "I149c : concept:v2_ergebnis_echt_1219 dans pilot/plan.js", bancs: "plan / c2-cles", dep: "—", force: { n: "DÉJÀ DEDANS (équivalent C1, QUELLEN 19.12 : la même clé est dans plan.js avec sieht: LEITUNG au lieu de PLAN ; le patch n'a plus d'objet)" } },
  { id: "i154c", force: { n: "SANS OBJET depuis bb612c980c : anschluss-lesen-1217 19/19 sur la tête nue (C1 cf79b2922d « Porte Vertretung » : sicht.js reste une feuille) ; le patch s'applique encore mais n'est plus utile" }, chemin: `${B}/I154c/anschluss-lesen.patch`, pose: "n", ordre: 142, poseN: "30.1",
    but: "anschluss-lesen-1217 16.7 : les deux portes A61 (kern/appTor.js, anschluss/vertretungSicht1219.js) admises par chemin exact pour « nennt supabase » ; r.lohn vide exigé en plus", bancs: "anschluss-lesen-1217 18/19 → 19/19 (UTC, Berlin)", dep: "aucune — ROUGE de la tête nue" },
  { id: "i158b-erg", chemin: `${B}/I158b/ergebnis-1218-namen-releve.patch`, pose: "n", ordre: 143, but: "I158b : ergebnis-1218, namen-releve-1219 dans la liste", bancs: "ergebnis-1218", dep: "—", force: { n: "DÉJÀ DEDANS (C1 b4c4c88306 : namen-releve-1219 dans la liste exacte ; reste rouge = sans-kopie-1219 → eg-03)" } },
  { id: "i158b-spr", chemin: `${B}/I158b/sprache-1219-hotfix-0cfa530676.patch`, pose: "n", ordre: 144, but: "I158b : sprache-1219 après le hotfix 0cfa530676", bancs: "sprache-1219 10/10 tête nue", dep: "—", force: { n: "DÉJÀ DEDANS (git apply -R --check passe ; sprache-1219 10/10 tête nue)" } },
  { id: "i150e-01", chemin: `${B}/I150e/01-assistent-abwesend-buero.patch`, pose: "n", ordre: 145, but: "I150e (a) : l'assistant du bureau dit « abwesend » sans motif (fix:assistent_ma_abwesend_1219 étendue)", bancs: "abwesend-buero-1219, assistent-ma-1219", dep: "EXIGE le contenu d'I151c (c2-seul-assistent-ma-1219 f083af401d : fiche fix-assistent-ma-abwesend-1219.md + banc assistent-ma-1219)", force: { n: "DÉJÀ DEDANS depuis bb612c980c (C1 d95023367a « I150e/01 sur la tête 65399fc859 », fusion MZ-assistent-abwesend 1872d2782d). Sur 3d0981f0ad il échouait : fiche et banc d'I151c sortis de la tête par la fusion -s ours e08b156c42 (P-44)" } },
  { id: "i150e-02", chemin: `${B}/I150e/02-maplan-std.patch`, pose: "n", ordre: 146, poseN: "30.6", but: "I150e (b) : en-tête de semaine du Plan MA « Std. » au lieu de « h » (fix:ma_plan_std_1219, neuve, AUS)", bancs: "maplan-std (chromium)", dep: "git am ; REMPLACÉ par I150e/02b puis 02c (I130f)", force: { n: "REMPLACÉ par i150e-02c (I130f) — ne pas poser (fiche c2 git am sans clé LECTEUR : c2-cles-2bis rouge)" } },
  { id: "i163b-02", chemin: `${B}/I163b/02-stunden-std.patch`, pose: "n", ordre: 147, apres: ["i150e-02d"], avant: ["reprise/c2-seul-i161b-1219d"], poseN: "30.7", but: "I163b (2) : Stunden.jsx l.289 « h » → « Std. » sous fix:ma_plan_std_1219 (étendue)", bancs: "stunden-std (chromium)", dep: "git am ; APRÈS I150e/02c (ou 02d après c2-seul-i161b-1219d) : la fiche fix-ma-plan-std-1219.md vient de lui", force: { n: "À POSER APRÈS i150e-02c (I130f : stunden-std chromium 4/4, c2-cles-2bis 162/162, pruefen 8/8 sur 7f29601cca + 02c, UTC et Berlin)" } },
  { id: "i163b-01", chemin: `${B}/I163b/01-ausfuehrung-datum.patch`, pose: "n", ordre: 148, but: "I163b (1) : V2Ausfuehrung « 18.12.2026, 21:05 » via zeit/anzeigeDatum.js (fix:v2_ausfuehrung_datum_1219, AUS)", bancs: "ausfuehrung-datum (chromium)", dep: "git am ; APRÈS I158 09873ecc77 (c2-seul-regles-ecran-1219 : anzeigeDatum.js), HORS tête ; c2-seul-regles-ecran-1219 en conflit avec la tête (aus-octet-global-1219.json, deux listes de clés) → à rebaser", force: { n: "DÉJÀ DEDANS (équivalent C1 ea2ea6ad5d RACCORD I158c : anzeige1219.js, clé fix:ausfuehrung_anzeige_1219 — année + « Ergebnis nicht gelesen » ; i158c-anzeige-1219 10/10 UTC et Berlin) — ne pas poser (I130f)" } },
  { id: "i154f", force: { n: "DÉJÀ DEDANS depuis bb612c980c (C1 e13e9048b1, appliqué tel quel)" }, chemin: `${B}/I154f/fichen-index-lohn.patch`, pose: "n", ordre: 149, poseN: "0.1 (EN PREMIER)", but: "GARDE DE PAIE : zwilling-fichen-index.mjs ne lit plus les 105 fiches lohn* (NIE_LESEN avant lecture ; instantané figé zwilling-fichen-index.gesperrt.json ; arrêt si la liste des noms change)", bancs: "fichenIndex --pruefen aktuell, régénéré identique à l'octet ; leitstand (lecteurs)", dep: "EN PREMIER : tant qu'il n'est pas posé, chaque régénération de fichenIndex lit la paie" },
  { id: "i154h", force: { n: "DÉJÀ DEDANS depuis bb612c980c (C1 50dd612fee : sa variante, « entrées figées replacées » ; messung-alles-1213 25/25 tête nue) — le patch conflit sur sa propre variante" }, chemin: `${B}/I154h/manifest-lohn.patch`, pose: "n", ordre: 150, poseN: "0.2 (EN PREMIER)", apres: ["i154f"], but: "GARDE DE PAIE n°2 : messung-schalter-manifest.mjs saute la paie AVANT lecture (PAIE_PFAD) ; instantané figé messung-schalter-manifest.gesperrt.json", bancs: "messung-alles-1213 25/25 ; manifeste identique à l'octet", dep: "avec i154f, EN PREMIER" },
  { id: "i157-02x", chemin: null, pose: "n", ordre: 151, but: "I157/02 ÉTENDU (alleSchichtenVon atteint par le MA : befehle l.223, cloche, logic l.570)", bancs: "—", dep: "PAS ENCORE POUSSÉ (le I157/02 de toutes les branches est le même blob 3600ae7a) ; i157-01/02 importent src/lib/maNurId1219.js, ABSENT de la tête (fondue : maHeute/nurIch1219.js)", force: { n: "À VENIR + À REBASER sur la fondue (nurIch1219.js)" } },
  { id: "i158e-01", chemin: `${B}/I158e/01-ergebnis-1218-banc-hotfix7-nomme.patch`, pose: "n", ordre: 152, but: "I158e : kopie-stand-null-1219 nommé dans ergebnis-1218", bancs: "ergebnis-1218", dep: "—", force: { n: "DÉJÀ DEDANS (C1 : kopie-stand-null-1219 dans la liste exacte, = eg-02)" } },
  { id: "i161-01", chemin: `${B}/I161/01-quellenband-jetzt.patch`, pose: "n", ordre: 153, poseN: "30.3", but: "I161 : QuellenBand mesure « veraltet » à l'heure courante (jetzt), pas à l'heure figée", bancs: "maxalter-band-1219 (ECHT_R_STRENG=1) 5/5", dep: "aucune" },
  { id: "i161b-01", chemin: `${B}/I161b/01-lage-bestaetigt-ungelesen.patch`, pose: "n", ordre: 154, avant: ["reprise/c2-seul-i161b-1219d"], but: "I161b : la Lage ne dit plus « 100 % bestätigt » sans porte de confirmation lue (V2LageKopf, V2LageVoll, bestaetigung/repository.js → appTor)", bancs: "lage-bestaetigt (7/7 sur sa branche)", dep: "EXIGE c2-seul-i161b-1219 (quoteEcht.js), hors tête ; sa fusion est en conflit (c2-cles-2bis-1219 : 65 vs 63 clés + 1 ligne ; fichenIndex généré) → à rebaser", force: { n: "À POSER APRÈS c2-seul-i161b-1219d (I130f : branche rebasée sur 7f29601cca, patch REFAIT sur la Lage T4 — prop lage ; STRENG 7/7, recette, lot6, zeit, montages-c2, keine-paie-jsx verts UTC et Berlin)" } },
  { id: "i162", chemin: `${B}/I162/ecran-regeln-1219.patch`, pose: "n", ordre: 155, poseN: "30.4 (--exclude fichenIndex.json)", but: "I162 : règles d'écran dans 7 écrans C1 (Std., abwesend) sous hotfix:ecran_std/abwesend_1219 (AUS)", bancs: "ecran-regeln-1219", dep: "fichenIndex.json : régénéré par son script, jamais le morceau du patch (seul conflit)", force: { n: "DÉJÀ DEDANS (C1 42096e8a0b RACCORD I162 ; ecran-regeln-1219 4/4 tête nue 7f29601cca, UTC et Berlin)" } },
  { id: "n1s-01", chemin: `${B}/n1-stand/01-n1-stand-datum.patch`, pose: "n", ordre: 156, but: "N1 variante 01 (sans clé)", bancs: "lage-stand-datum-1219", dep: "ALTERNATIVE de n1s-02", force: { n: "NE PAS POSER : n1s-02 (variante avec clé) est dans la tête (SELBST, I130f)" } },
  { id: "n1s-02", chemin: `${B}/n1-stand/02-n1-stand-datum-cle.patch`, pose: "n", ordre: 157, but: "N1 variante 02 : « Stand » de la Lage en TT.MM.JJJJ sous fix:lage_voll_datum_1219 (AUS)", bancs: "lage-voll-datum-1219", dep: "EXIGE anzeigeDatum.js (I158, c2-seul-regles-ecran-1219), hors tête", force: { n: "DÉJÀ DEDANS (SELBST côté C1 : V2LageVoll l.56 fix:lage_voll_datum_1219 ; prouvé par regles-ecran-1219 sur c2-seul-regles-ecran-1219b, I130f)" } },
  { id: "i141b-01", chemin: `${B}/I141b/01-speicher-r6-ergebnis-echt.patch`, pose: "n", ordre: 158, but: "I141b : speicher-r6", bancs: "speicher-r6 10/10 tête nue", dep: "—", force: { n: "DÉJÀ DEDANS (équivalent C1 : speicher-r6 10/10 sur la tête nue, le patch conflit)" } },
  { id: "i141b-02", chemin: `${B}/I141b/02-liste-karte-hote-de-la-tete.patch`, pose: "n", ordre: 159, but: "I141b : liste-karte", bancs: "liste-karte-1219 9/9 tête nue", dep: "—", force: { n: "DÉJÀ DEDANS (équivalent C1 : liste-karte-1219 9/9 sur la tête nue)" } },
  { id: "i141b-03", chemin: `${B}/I141b/03-zulaessigkeit-banc-a23-exclu.patch`, pose: "n", ordre: 160, but: "I141b : zulaessigkeit exclut le banc a23-1219", bancs: "zulaessigkeit 18/18 tête nue", dep: "—", force: { n: "SANS OBJET : zulaessigkeit 18/18 sur la tête nue (le banc a23-1219 n'est pas dans la tête) ; à reprendre s'il y entre" } },
  { id: "i155f-01", chemin: `${B}/I155f/01/01-quelle-veraltet-buero-traeger.patch`, pose: "n", ordre: 161, but: "I155f : porteur de quelle_veraltet", bancs: "signale-alle-1218 24/24 tête nue", dep: "—", force: { n: "DÉJÀ DEDANS (décision COORD ④ posée par C1 : JEDES_BUERO, banc 29 ; signale-alle-1218 24/24)" } },
  { id: "i155f-02", chemin: `${B}/I155f/02/02-banc-ankertabelle-joue-toujours.patch`, pose: "n", ordre: 162, but: "I155f : banc-ankertabelle joue toujours", bancs: "banc-ankertabelle 2/2", dep: "—", force: { n: "DÉJÀ DEDANS (git apply -R --check passe)" } },
  { id: "sk-01", chemin: `${B}/sans-kopie/01-stadt.patch`, pose: "n", ordre: 163, but: "sans-kopie 01 Stadt", bancs: "sans-kopie-1219", dep: "—", force: { n: "DÉJÀ DEDANS (équivalent C1 HOTFIX7 : kopieGesperrt() ; D/E/F · stadt fermés sur la tête nue)" } },
  { id: "sk-02", chemin: `${B}/sans-kopie/02-szenarien.patch`, pose: "n", ordre: 164, but: "sans-kopie 02 Szenarien", bancs: "sans-kopie-1219", dep: "—", force: { n: "DÉJÀ DEDANS (équivalent C1 HOTFIX7 : <OhneKopie was=\"Szenarien\" /> ; D/E/F · szenarien fermés)" } },
  { id: "sk-03", chemin: `${B}/sans-kopie/03-lage-verdikte.patch`, pose: "n", ordre: 165, but: "sans-kopie 03 useV2Verdikte", bancs: "sans-kopie-1219", dep: "—", force: { n: "SANS OBJET (doublon I160b) : datenWahl HOTFIX7 ne rend plus jamais la copie sous AN ; F · mz fermé sur la tête nue ; posé, il ne change rien (F · lage reste)" } },
  { id: "sk-04", chemin: `${B}/sans-kopie/04-lage-voll.patch`, pose: "n", ordre: 166, but: "sans-kopie 04 Lage complète", bancs: "sans-kopie-1219", dep: "—", force: { n: "SANS OBJET (doublon I160b) : posé, F · lageVoll reste rouge — la vraie cause est experte() (→ sk-07)" } },
  { id: "sk-05", chemin: `${B}/sans-kopie/05-terrain-ma.patch`, pose: "n", ordre: 167, but: "sans-kopie 05 Terrain MA", bancs: "sans-kopie-1219", dep: "—", force: { n: "SANS OBJET (doublon I160b) : aucun écart terrain MA sur la tête nue" } },
  { id: "eg-03", force: { n: "DÉJÀ DEDANS depuis bb612c980c (C1 a774cc0da7 : même nom dans la liste exacte ; ergebnis-1218 5/5 tête nue)" }, chemin: `${B}/index-chaine-e/eg-03-ergebnis-sans-kopie-sur-3d09.patch`, pose: "n", ordre: 168, poseN: "30.2",
    but: "ergebnis-1218 ① (ZONE v2/ansicht/ergebnis : texte du patch) : la liste exacte des bancs importeurs reçoit sans-kopie-1219 (C2-SANS-KOPIE I159, 9512b89275, scène « ergebnis ») ; l'app garde UN hôte", bancs: "ergebnis-1218 4/5 → 5/5 (UTC, Berlin)", dep: "aucune — ROUGE de la tête nue (I130e)" },
  { id: "sk-07", force: { n: "DÉJÀ DEDANS depuis bb612c980c (C1 b46fab2caa ERFUNDEN-1219 : experte({ kopie: v2EchteDatenAn() && q.kopie == null ? false : q.kopie }) ; sans-kopie 7/7 tête nue)" }, chemin: `${B}/index-chaine-e/sk-07-lage-voll-experte-kopie-sur-3d09.patch`, pose: "n", ordre: 169, poseN: "30.5",
    but: "V2LageVoll l.45 : experte({ kopie: q.kopie === true }) — experte() suppose kopie = true par défaut ; sous echte_daten AN et lecture cassée, datenWahl rend daten null (HOTFIX7) et l'expert affichait « Kopie · Referenz 17.2 (erfunden) ». AUS : q vient de la copie (kopie: true), identique", bancs: "sans-kopie-1219 : F · lage et F · lageVoll fermés (contre-épreuve : sans sk-07 → rouge)", dep: "avec sk-06 (I130e)" },
  { id: "sk-06", force: { n: "DÉJÀ DEDANS depuis bb612c980c (BESOIN_C1 = {} dans la tête ; sans-kopie-1219 7/7 tête nue)" }, chemin: `${B}/index-chaine-e/sk-06-sans-kopie-besoin-c1-vide-sur-3d09.patch`, pose: "n", ordre: 170, apres: ["sk-07"], poseN: "30.5b",
    but: "banc c2 sans-kopie-1219 : BESOIN_C1 vidé (01/02 et mz posés par C1 HOTFIX7 ; lage/lageVoll fermés par sk-07)", bancs: "sans-kopie-1219 1/7 rouge → 7/7 (UTC, Berlin) ; SANS_KOPIE_OHNE_FIX=1 → rouge", dep: "APRÈS sk-07 (I130e)" },
  { id: "fp-00e", poseN: "14.1 (sur bb61, remplace fp-00)", chemin: `${B}/index-chaine-e/fp-00e-manifeste-v2-sur-bb61.patch`, pose: "n", ordre: 171,
    but: "fp-00 rebasé sur la garde de paie C1 50dd612fee (I154h) : collecteur E13 (V2_… et NAME = clé dans schalterAn(NAME)) + 21 fiches « Empfehlung » ; méthode de fp-00, valeurs de C1 (part paie figée, aucune paie lue). schalterManifest refait par SON script (1360 Schalter, 16 ohne Fiche, 2 ohne Rückweg)", bancs: "messung-alles-1213 25/25 (UTC, Berlin)", dep: "remplace fp-00 (conflit sur messung-schalter-manifest.mjs avec la variante C1 d'I154h) (I130e)" },
  // ── I130e : I164 (C2-CONSTATS-REPLI, c2-seul-constats-repli-1219-b) et I150e/02b ──
  { id: "i164-00", poseN: "31.1", chemin: `${B}/I164/00-cle-c1.patch`, pose: "n", ordre: 172, but: "I164 00 : clé fix:v2_repli_c1_1219 (AUS) : repli/c1Schalter.js (repliC1An = la clé ET echte_daten) + fiche", bancs: "c1-beweis 13/13 ; verstehen-1219 17/17, motor 27/27, voreinstellung-1219 6/6, ziel/reinheit 25/25, keine-paie 478/478, anschluss-lesen 19/19 (UTC, Berlin, sur a75a845981)", dep: "dans l'ordre 00 → 05 ; s'applique sur a75a845981 SANS la branche c2 (I130e)", force: { n: "DÉJÀ DEDANS sur 643d9432fd (git apply -R --check passe : posé par C1)" } },
  { id: "i164-01", poseN: "31.2", chemin: `${B}/I164/01-neueBaustelle.patch`, pose: "n", ordre: 173, apres: ["i164-00"], but: "I164 01 : neueBaustelle.js : source non lue → « nicht gemessen – Daten nicht gelesen » (plus de « 0 Std. von 19 Std. möglich »)", bancs: "c1-beweis 13/13 ; verstehen-1219 17/17, motor 27/27, voreinstellung-1219 6/6, ziel/reinheit 25/25, keine-paie 478/478, anschluss-lesen 19/19 (UTC, Berlin, sur a75a845981)", dep: "dans l'ordre 00 → 05 ; s'applique sur a75a845981 SANS la branche c2 (I130e)", force: { n: "DÉJÀ DEDANS sur 643d9432fd (git apply -R --check passe : posé par C1)" } },
  { id: "i164-02", poseN: "31.3", chemin: `${B}/I164/02-motor-summe.patch`, pose: "n", ordre: 174, apres: ["i164-00", "i164-01"], but: "I164 02 : personal/motor.js : summe.text sans source → « nicht gelesen » (plus de « 0 Std. von 0 Std. bereit »)", bancs: "c1-beweis 13/13 ; verstehen-1219 17/17, motor 27/27, voreinstellung-1219 6/6, ziel/reinheit 25/25, keine-paie 478/478, anschluss-lesen 19/19 (UTC, Berlin, sur a75a845981)", dep: "dans l'ordre 00 → 05 ; s'applique sur a75a845981 SANS la branche c2 (I130e)", force: { n: "DÉJÀ DEDANS sur 643d9432fd (git apply -R --check passe : posé par C1)" } },
  { id: "i164-03", poseN: "31.4", chemin: `${B}/I164/03-lesen-geschuetzt-funktionen.patch`, pose: "n", ordre: 175, apres: ["i164-00", "i164-01", "i164-02"], but: "I164 03 : anschluss/lesen.js (seul lecteur de la clé, repli: true ; geschuetzt recopié) + personal/lesen/quellen.js (zusatzFunktionen)", bancs: "c1-beweis 13/13 ; verstehen-1219 17/17, motor 27/27, voreinstellung-1219 6/6, ziel/reinheit 25/25, keine-paie 478/478, anschluss-lesen 19/19 (UTC, Berlin, sur a75a845981)", dep: "dans l'ordre 00 → 05 ; s'applique sur a75a845981 SANS la branche c2 (I130e)", force: { n: "DÉJÀ DEDANS sur 643d9432fd (git apply -R --check passe : posé par C1)" } },
  { id: "i164-04", poseN: "31.5", chemin: `${B}/I164/04-banc-preuve.patch`, pose: "n", ordre: 176, apres: ["i164-00", "i164-01", "i164-02", "i164-03"], but: "I164 04 : banc i164-c1-beweis (13 cas : réel, source manquante, Kopie, AUS à l'octet, verstehen)", bancs: "c1-beweis 13/13 ; verstehen-1219 17/17, motor 27/27, voreinstellung-1219 6/6, ziel/reinheit 25/25, keine-paie 478/478, anschluss-lesen 19/19 (UTC, Berlin, sur a75a845981)", dep: "dans l'ordre 00 → 05 ; s'applique sur a75a845981 SANS la branche c2 (I130e)", force: { n: "DÉJÀ DEDANS sur 643d9432fd (git apply -R --check passe : posé par C1)" } },
  { id: "i164-05", poseN: "31.6", chemin: `${B}/I164/05-verstehen.patch`, pose: "n", ordre: 177, apres: ["i164-00", "i164-01", "i164-02", "i164-03", "i164-04"], but: "I164 05 : modell/verstehen.js : option pure nichtGelesenSagen (réserve a)", bancs: "c1-beweis 13/13 ; verstehen-1219 17/17, motor 27/27, voreinstellung-1219 6/6, ziel/reinheit 25/25, keine-paie 478/478, anschluss-lesen 19/19 (UTC, Berlin, sur a75a845981)", dep: "dans l'ordre 00 → 05 ; s'applique sur a75a845981 SANS la branche c2 (I130e)", force: { n: "DÉJÀ DEDANS sur 643d9432fd (git apply -R --check passe : posé par C1)" } },
  { id: "i150e-02b", chemin: `${B}/I150e/02b-maplan-std.patch`, pose: "n", ordre: 178, but: "I150e/02b (I163c) : remplace I150e/02 — fiche fix-ma-plan-std-1219 + clé dans la liste LECTEUR de c2-cles-2bis (alias planStdAn)", bancs: "c2-cles-2bis-1219 (sinon 1 rouge : fiche c2 posée par git am COMPTE2)", dep: "REMPLACE i150e-02 ; puis i163b-02", force: { n: "REMPLACÉ par i150e-02c (I130f) : pas dans la tête (ni fiche ni banc ; -R --check échoue), conflit c2-cles-2bis l.91" } },
  { id: "i150e-02c", chemin: `${B}/I150e/02c-maplan-std.patch`, pose: "n", ordre: 179, poseN: "30.6", but: "I150e/02c (I130f) : 02b rebasé sur 7f29601cca — fiche fix-ma-plan-std-1219, banc maplan-std, Plan.jsx l.177, clé dans LECTEUR de c2-cles-2bis (tête + 1)", bancs: "maplan-std chromium 4/4, c2-cles-2bis 162/162, pruefen 8/8 (UTC, Berlin, sur 7f29601cca)", dep: "git am (auteur COMPTE2) ; puis fichenIndex.json par son script (sinon c2-cles-2bis ④ rouge) ; puis i163b-02 ; le compteur CLES.length = celui de la tête + 1 (conflit d'une ligne avec c2-seul-i161b-1219d : prendre tête + 2)", force: { n: "À POSER si c2-seul-i161b-1219d n'est PAS fusionnée (git am, puis fichenIndex par son script) ; sinon 02d" } },
  { id: "i150e-02d", chemin: `${B}/I150e/02d-maplan-std-apres-i161b.patch`, pose: "n", ordre: 181, poseN: "30.6", avant: ["reprise/c2-seul-i161b-1219d"], but: "I150e/02d (I130f) : 02c pour un arbre où c2-seul-i161b-1219d est déjà fusionnée (compteur c2-cles-2bis = 74)", bancs: "c2-cles-2bis 164/164, pruefen 8/8, maplan-std 4/4, stunden-std 4/4 avec i163b-02 (UTC, Berlin, 7f29601cca + i161b-1219c)", dep: "APRÈS la fusion de c2-seul-i161b-1219d ; git am ; puis fichenIndex par son script ; puis i163b-02", force: { n: "À POSER APRÈS c2-seul-i161b-1219d (git am, puis fichenIndex par son script)" } },
  // ── I171b (index -1219h, tête f6a860c6f8) : PRÊTS du bus depuis 08:45 UTC ──
  { id: "i154n-01", chemin: `${B}/I154n/lage-f12/01-lage-f12-sous-cle.patch`, pose: "n", ordre: 182, but: "I154n : reste de F12 (V2LageVoll) sous clé AUS + banc lage-f12-aus-octet", bancs: "lage-f12-aus-octet, erfunden-experte, liste-karte (I154n)", dep: "EXCLUSIF de i161b-01 tel quel : conflit dans les DEUX ordres (V2LageVoll l.6, imports ; _montagesFremd.js généré) → le second posé doit être REBASÉ par sa fenêtre ; avant i154o-01" },
  { id: "i154o-01", chemin: `${B}/I154o/erfunden/01-erfunden-fix-c1-an.patch`, pose: "n", ordre: 183, but: "I154o : banc erfunden-experte-1219 ③ allume fix:lage_voll_c1_1219 (banc C1 b46fab2caa non adapté à 49c6f42301)", bancs: "erfunden-experte-1219", dep: "après i154n-01 si posé (même fichier)" },
  { id: "i165-03", chemin: `${B}/I165/03-ma-nicht-buero/03-ma-nicht-buero.patch`, pose: "n", ordre: 184, but: "I165 : Ausführung — un MA ne voit pas la vue Büro (V2Ausfuehrung.jsx)", bancs: "prod-r0-1219 (reprise/c2-prod-r0-controle-1219)", dep: "—" },
  { id: "i146e-k436", chemin: `${B}/I146e/k436-gemeldet-planspiel/k436-gemeldet-planspiel.patch`, pose: "n", ordre: 185, avant: ["reprise/c2-seul-rouges-herites-1219"], but: "I146e : k436-gemeldet — 3 lectures « gemeldet » nues du planspiel passent par abgerechnet (zone planspiel1215, patch)", bancs: "k436-gemeldet (banc sans paie de la branche)", dep: "branche reprise/c2-seul-rouges-herites-1219 (banc k436 sans paie)" },
  { id: "i146f-rm", chemin: `${B}/I146f/rechte-matrix-650000/rechte-matrix-650000.patch`, pose: "n", ordre: 186, avant: ["reprise/c2-seul-rouges-droits-1219"], but: "I146f : rechte-matrix — serverRechte.json + RECHTE-MATRIX.md après 650000", bancs: "rechte-matrix (planspiel1215)", dep: "branche reprise/c2-seul-rouges-droits-1219 (prognoseEcht.js alias)" },
  { id: "i161g-hz-01", chemin: `${B}/I161g/heute-zuerst/01-hz-rechte-ungelesen.patch`, pose: "n", ordre: 187, avant: ["reprise/c2-seul-i161g-1219c"], but: "I161g : HeuteZuerst — droits non lus (REMPLACÉ par i169-0102)", bancs: "hz-echt 17/17", dep: "REMPLACÉ par i169-0102 (n'en poser qu'UN)" },
  { id: "i161g-mz-01", chemin: `${B}/I161g/mz/01-mz-rechte-und-kopf.patch`, pose: "n", ordre: 188, avant: ["reprise/c2-seul-i161g-1219c"], but: "I161g : V2MeinZwilling — droits et en-tête (zone mz, patch)", bancs: "hz-echt, 2bis 162/162", dep: "branche reprise/c2-seul-i161g-1219c (ou heute-zuerst-reste-1219 qui l'inclut)" },
  { id: "i169-0102", chemin: `${B}/I169/heute-zuerst-124/01-02-hz-rechte-und-kopf.patch`, pose: "n", ordre: 189, avant: ["reprise/c2-seul-heute-zuerst-reste-1219"], but: "I169 : HeuteZuerst l.124 — schirmMitKopf sous fix:v2_mz_rechte_ungelesen_1219 (REMPLACE i161g-hz-01)", bancs: "hz-echt 17/17, hz-echt-chromium 6/6, audit-10-4-suite 13/13", dep: "branche reprise/c2-seul-heute-zuerst-reste-1219 ; UN seul de i169-0102 / (i161g-hz-01 + i169-02)" },
  { id: "i169-02", chemin: `${B}/I169/heute-zuerst-124/02-hz-kopf-nach-i161g-01.patch`, pose: "n", ordre: 190, avant: ["reprise/c2-seul-heute-zuerst-reste-1219"], apres: ["i161g-hz-01"], but: "I169 : variante de i169-0102 pour un arbre où i161g-hz-01 est déjà posé", bancs: "hz-echt", dep: "APRÈS i161g-hz-01 seulement" },
  { id: "i169b-01", chemin: `${B}/I169b/01-audit-10-4-sans-paie.patch`, pose: "n", ordre: 191, but: "I169b : banc REPRISE audit-10-4 sans paie (filtre PAIE || /lohn/i + vi.mock par nom)", bancs: "audit-10-4 sous wache", dep: "—" },
  { id: "i169b-02", chemin: `${B}/I169b/02-heute-zuerst-host-chromium-sans-paie.patch`, pose: "n", ordre: 192, but: "I169b : banc REPRISE heute-zuerst-host-1219-chromium sans paie", bancs: "heute-zuerst-host chromium sous wache", dep: "—" },
  { id: "i167c-01", chemin: `${B}/I167c/r58-fg/01-fg-vorschlaege-appstand.patch`, pose: "n", ordre: 193, avant: ["reprise/c2-seul-vsk-r45-r58-1219"], but: "I167c : R58 — appStand/zusatz lisent les propositions Fahrgemeinschaft (zone anschluss, patch)", bancs: "r58 (branche vsk-r45-r58)", dep: "branche reprise/c2-seul-vsk-r45-r58-1219 (fgEcht.js)" },
  { id: "i167c-03", chemin: `${B}/I167c/r58-fg/03-hote-fgecht.patch`, pose: "n", ordre: 194, avant: ["reprise/c2-seul-vsk-r45-r58-1219"], apres: ["i167c-01"], but: "I167e : FahrgemeinschaftBereich héberge FgEcht (null si clé AUS ou sans droit)", bancs: "r58-fg-echt-chromium", dep: "APRÈS i167c-01 ; branche reprise/c2-seul-vsk-r45-r58-1219 (FgEcht.jsx)" },
  { id: "i146g-506322", chemin: `${B}/I146g/von-profil-506322/von-profil-506322.patch`, pose: "n", ordre: 195, but: "I146g : migration 20261219506322 von_profil_selbst (trace de l'arrêt, + inverse) — NE PAS poser sans décision C1 (migration)", bancs: "von-profil-selbst-pglite, vertretung-pglite", dep: "décision C1 (migration) ; vertretung-pglite partagé avec la chaîne rn-02e" },
  { id: "i166e-01", chemin: `${B}/I166e/aufenthalt/01-gesamtEcht-aufenthalt-grenze.patch`, pose: "n", ordre: 196, but: "I166e : gesamtEcht/echt — borne du séjour (zone anschluss, patch)", bancs: "aufenthalt-pfad-1219", dep: "avec i166e-banc-01 ; branche reprise/c2-besoins-i166e-1219" },
  { id: "i166e-banc-01", chemin: `${B}/I166e/aufenthalt/banc/01-aufenthalt-pfad-1219.patch`, pose: "n", ordre: 197, avant: ["reprise/c2-besoins-i166e-1219"], apres: ["i166e-01"], but: "I166e : banc aufenthalt-pfad-1219 (copie sans paie _rechteLokal1219.js)", bancs: "aufenthalt-pfad-1219 sous wache", dep: "après i166e-01 ; branche reprise/c2-besoins-i166e-1219 (_rechteLokal1219.js)" },
  { id: "i160j-01", chemin: `${B}/I160j/01-paie-name-casse-C.patch`, pose: "n", ordre: 198, but: "I160j : PAIE_NAME /i + PAIE_AUSSCHLUSS icase (d2-alt-spuren) + copies dans les bancs", bancs: "25 bancs UTC+Berlin, sicht-1218 18/18, ergebnis-1218 sans paie", dep: "MÊME TRAIN que i160j-02 et la branche reprise/c2-seul-paie-name-i-1219 (I160k) ; puis i163j-01 et i163j-03b (pas i163j-03)" },
  { id: "i160j-02", chemin: `${B}/I160j/02-copies-c2-pour-I158i.patch`, pose: "n", ordre: 199, apres: ["i160j-01"], but: "I160j : copies c2 (prognose-host-1219, fahrer-echt-r09) — aussi portées par c2-seul-paie-name-i-1219", bancs: "prognose-host 20/20, fahrer-echt 9/9", dep: "MÊME TRAIN que i160j-01 ; DOUBLON de la branche c2-seul-paie-name-i-1219 si elle est fusionnée" },
  { id: "i160k-eg-01", chemin: `${B}/I160k/ergebnis-1218/01-liste-epinglee-4-bancs.patch`, pose: "n", ordre: 200, apres: ["i160j-01"], but: "I160k : ergebnis-1218 — liste épinglée +4 bancs (allumage-21, moteurs-1216-prod/-tete, r2-kreuz-1219-chromium)", bancs: "ergebnis-1218 6/6 (avec i160j-01)", dep: "après i160j-01 (même train)" },
  { id: "i163i-01", chemin: `${B}/I163i/rolldown-paie/01-chromium-paie-hors-scene.patch`, pose: "n", ordre: 201, but: "I163i : greffon rolldown paieHorsScene dans mod-gemeinsam-1111/_chromium.js", bancs: "bancs chromium sous wache", dep: "—" },
  { id: "i163j-01", chemin: `${B}/I163j/01-vertretung-porte-1219.patch`, pose: "n", ordre: 202, apres: ["i160j-01"], but: "I163j : vertretung-porte vérifiable sous wache (vi.mock BUEHNE-KERN)", bancs: "vertretung-porte 9/9", dep: "après i160j-01 (même banc)" },
  { id: "i163j-02", chemin: `${B}/I163j/02-lot6-konvergenz-1218.patch`, pose: "n", ordre: 203, but: "I163j : lot6-konvergenz sous wache", bancs: "lot6-konvergenz 10/10", dep: "même fichier que i161b-01" },
  { id: "i163j-03", chemin: `${B}/I163j/03-sicht-1218.patch`, pose: "n", ordre: 204, but: "I163j : sicht-1218 sous wache + istPaie sans casse", bancs: "sicht-1218 18/18", dep: "SANS i160j-01 seulement : conflit dans les DEUX ordres avec i160j-01 (sicht-1218) ; avec i160j-01 → i163j-03b" },
  { id: "i163j-03b", chemin: `${B}/index-chaine-h/i163j-03b-sicht-1218-apres-i160j.patch`, pose: "n", ordre: 206.5, apres: ["i160j-01"], but: "I171b : i163j-03 rebasé après i160j-01 — sicht-1218 garde PAIE_NAME /i (I160j) ET le test || /(^|\\/)lohn/i (I163j) : union, garde la plus stricte, aucune retirée", bancs: "sicht-1218 sous wache (voir index-chaine-h/LISEZ-MOI.md)", dep: "APRÈS i160j-01 ; REMPLACE i163j-03 si i160j-01 est posé" },
  { id: "i163j-04", chemin: `${B}/I163j/04-zielvier-echt-1219.patch`, pose: "n", ordre: 205, but: "I163j : zielvier-echt sous wache", bancs: "zielvier-echt 12/12", dep: "—" },
  { id: "i163j-05", chemin: `${B}/I163j/05-rallumage-echt-r02-1219.patch`, pose: "n", ordre: 206, but: "I163j : rallumage-echt-r02 sous wache", bancs: "rallumage-echt-r02 49/49", dep: "—" },
  { id: "i170-lg-01", chemin: `${B}/langsam-geteilt/01-huelle-ohne-pont-chunk-plan.patch`, pose: "n", ordre: 207, but: "I170 : chunk-plan huelle-ohne-pont (branche c2-langsam-geteilt-1219 à REFAIRE sur la tête)", bancs: "—", dep: "branche à refaire par c2 (conflit scripts/lib/chunk-plan.mjs sur f6a860c6f8)" },
  // ── hors pose : outils et branches du compte 2 ──
  { id: "mv-03", chemin: `${B}/manifeste-v2/03-c2-allumage-pruefen.patch`, pose: "x", ordre: 1, sur: "reprise/c2-allumage-ordre-1219",
    but: "Outil ALLUMAGE : compte les clés comme le collecteur patché", bancs: "—", dep: "branche outil c2-allumage-ordre-1219" },
  { id: "zu-01", chemin: `${B}/zielUebung-sucheFuer.patch`, pose: "x", ordre: 3, sur: "reprise/c2-integration-1219",
    but: "zielUebung → sucheFuer() (version prouvée sur c2-integration) — avec la fusion c2 ; sinon zu-02m", bancs: "ziel-haus-1219 12 + zwilling-*", dep: "avec zu-02 ; DOUBLON de zu-02m" },
  { id: "zu-02", chemin: `${B}/ziel-haus-1219-exclusion.patch`, pose: "x", ordre: 4, sur: "reprise/c2-integration-1219", apres: ["zu-01"],
    but: "Banc ziel-haus-1219 : exclusion de zielUebung.js retirée", bancs: "ziel-haus-1219", dep: "après zu-01" },
  { id: "ls-p3", chemin: `${B}/langsam/P3-innen-import-NE-PAS-APPLIQUER.patch`, pose: "x", ordre: 5, sur: "reprise/pose-1218-m",
    but: "LANGSAM P3 : NE PAS APPLIQUER (+0,8 s mesuré) — gardé pour la preuve", bancs: "mesures/P3-34-*.json", dep: "—", force: { sur: "NE PAS POSER : +0,8 s mesuré (LANGSAM P3)", n: "NE PAS POSER : +0,8 s mesuré (LANGSAM P3)" } },
  { id: "pj-s1", chemin: `${B}/paie-jsx/1-c2-sorties-faul-supabase.patch`, pose: "x", ordre: 6, sur: "reprise/c2-paie-jsx-1219",
    but: "paie-jsx : les 6 dernières sorties c2 (FaulerBildschirm, supabaseKarte.js) — 11 écrans libérés", bancs: "supabase-karte-gleich-1219 5/5", dep: "base c2-integration (paie-jsx)" },
  { id: "pj-t4", chemin: `${B}/paie-jsx/2-lage-port-T4.patch`, pose: "x", ordre: 7, sur: "reprise/c2-paie-jsx-1219", apres: ["pj-s1"],
    but: "paie-jsx T4 : lageRechnenPort (V2LageKopf, V2LageVoll) — même port que pj-1 / pj-m / pj-n", bancs: "lage-rechnen-gleich", dep: "après pj-s1 ; DOUBLON de pj-1/pj-m/pj-n : une seule version par pose" },
  { id: "pj-9", chemin: `${B}/paie-jsx/9-keine-paie-jsx-DERNIER.patch`, pose: "x", ordre: 8, sur: "reprise/c2-paie-jsx-1219", apres: ["pj-s1", "pj-t4"],
    but: "paie-jsx DERNIER : keine-paie.test.js étendu aux .jsx", bancs: "keine-paie-jsx-1219", dep: "SEULEMENT quand keine-paie-jsx-1219 n'a plus d'it.fails (remplace pj-2)" },
  { id: "pn-04", chemin: `${B}/pose-n/04-recette-pose-n-bekannt-r2-r3.patch`, pose: "x", ordre: 2, sur: "reprise/c2-recette-pose-n-1219",
    but: "Recette pose n : R2/R3 retirés des constats BEKANNT", bancs: "c2-recette-pose-n-1219-chromium", dep: "avec pn-01 + pn-02 posés" },
];

// I130e (tête 3d0981f0ad) : patchs de la chaîne devenus SANS OBJET — pruefen 8/8 sur la tête nue (C1 a complété les fiches),
// eg-02 déjà dans la tête (kopie-stand-null-1219 dans la liste exacte).
const I130E_N = Object.fromEntries(["fp-03", "ap-05s", "i151-01", "fr-01c", "ap-05oc", "fr-05"].map((id) => [id, "SANS OBJET sur 3d0981f0ad : c2-fichen/pruefen 8/8 sur la tête nue (fiches complétées par C1) ; le patch conflit sur les fiches"]));
I130E_N["n2-02"] = "SANS OBJET sur a75a845981 : C1 T4 (148ef6673c…c5af0e6114) donne à la Lage le RÉSULTAT de la semaine (leitstandPremium/lageWoche.js, lageErgebnis.js) ; le port lageRechnenPort conflit sur V2LageKopf/V2LageVoll";
I130E_N["n2-02bc"] = "DÉJÀ DEDANS sur a75a845981 (C1 dfb92faa45 : V2LageKopf/V2LageVoll sortis de ROUGE_JSX)";
I130E_N["fp-00"] = "REMPLACÉ par fp-00e sur bb612c980c (conflit sur messung-schalter-manifest.mjs avec la variante C1 50dd612fee d'I154h)";
I130E_N["a54-03"] = "SANS OBJET sur bb612c980c : audit54 18/18 sur la tête nue (C1 70d19e6f12 : le garde cherche l'import d'audit54Tor, pas le mot)";
I130E_N["eg-02"] = "DÉJÀ DEDANS sur 3d0981f0ad (kopie-stand-null-1219 dans la liste exacte d'ergebnis-1218 ①)";
for (const p of PATCHS) if (I130E_N[p.id]) p.force = { ...(p.force || {}), n: I130E_N[p.id] };

// Patchs de la série « besoins/00–16 » (C2-BESOINS, F28), écrits sur pose-l + branches c2 : statut seul, dans une
// section à part (la plupart sont déjà dans n ou remplacés par les raccords).
const SERIE_BESOINS = [
  ["00", "00-banc-signalplan-cles-c2", [], "Banc signalPlan ⑨/⑩ : liste fermée des types C2, chacun sous SA clé"],
  ["01", "01-signalplan-c2-signale-vague1", ["00"], "4 types C2 recopiés dans signalPlan.js", "reprise/c2-signale-1219"],
  ["02", "02-banc-c2-signale-apres-01", ["00", "01"], "Banc signal-eintraege : les 4 types y sont", "reprise/c2-signale-1219"],
  ["03", "03-signalplan-v2-pilot-anhalten", ["00"], "v2_pilot_anhalten"],
  ["04", "04-signalplan-v2-vergleich-abweichung", ["00"], "v2_vergleich_abweichung"],
  ["05", "05-signalplan-rechnung-offen", ["00"], "rechnung_offen"],
  ["06", "06-signalplan-auftrag-geaendert", ["00"], "auftrag_geaendert"],
  ["07", "07-signalplan-chat-problem", ["00"], "chat_problem"],
  ["08", "08-signalplan-stammdaten-unvollstaendig", ["00"], "stammdaten_unvollstaendig"],
  ["09", "09-signalplan-quelle-veraltet", ["00"], "quelle_veraltet"],
  ["10", "10-registre-cles-1219", [], "registre.mjs reconnaît les clés _121x"],
  ["11", "11-ansicht-v2SichtbarFuer", [], "schalter.js ré-exporte v2SichtbarFuer", "reprise/c2-pilot-profil-1219"],
  ["12", "12-quellenband-maxalter", [], "QuellenBand lit maxalter.gen.json", "reprise/c2-maxalter-1219"],
  ["13", "13-appstand-relecture", ["12"], "appStand : relecture réussie confirme l'heure", "reprise/c2-maxalter-1219"],
  ["14", "14-lage-stammqualitaet", [], "« Vom Büro zu erfassen » sous la Lage"],
  ["14b", "14b-lage-stammqualitaet-sur-c2-integration", [], "idem, contexte c2-integration", "reprise/c2-integration-1219"],
  ["15", "15-signale-zyklus-marken", [], "v2Signale : markenAusSpuren", "reprise/c2-signale-cycle-1219"],
  ["16", "16-zusatz-fuehrerscheine", [], "zusatzLesen : fuhrpark.fuehrerscheine", "reprise/c2-stammqualitaet-1219"],
];
const REMPLACE_N = { "02": "remplacé par rc-21", "13": "remplacé par rc-45", "15": "remplacé par rc-22", "16": "remplacé par rc-27",
  "05": "BLOQUÉ (D12) ; l/m : sg-l / sg-m", "06": "BLOQUÉ (D12) ; l/m : sg-l / sg-m" };
const SANS_OBJET_14 = "SANS OBJET : montage déjà fait par C2-MONTAGES-C2 F33 @7c62bc90a8 (stammDazu, stammHost.jsx) — dans n et c2-integration ; m n'a ni le module stammqualitaet ni tafelDazu (vient avec la fusion c2)";
for (const [n, nom, apres, but, avant] of SERIE_BESOINS) {
  PATCHS.push({ id: `bs-${n}`, chemin: `${B}/${nom}.patch`, pose: "s", ordre: PATCHS.length, apres: apres.map((a) => `bs-${a}`),
    avant: avant ? [avant] : [], but, serie: true,
    force: /^14/.test(n) ? { l: SANS_OBJET_14, m: SANS_OBJET_14, n: SANS_OBJET_14 } : REMPLACE_N[n] ? { n: REMPLACE_N[n] } : undefined });
}

// ---------------------------------------------------------------------------------------------------------------------
const git = (args, opts = {}) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28, ...opts });
const gitOk = (args, opts = {}) => spawnSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28, ...opts });
const court = (s) => s.slice(0, 10);

export function recenser() {
  const tetes = git(["ls-remote", "origin", "refs/heads/reprise/c2-*"]).trim().split("\n").filter(Boolean)
    .map((l) => l.split("\t")[1].replace("refs/heads/", ""));
  tetes.push(BUS);
  const versions = new Map(); // chemin → { branche, sha, blob, t, commit }
  for (const b of tetes) {
    const ref = `origin/${b}`;
    if (gitOk(["rev-parse", "-q", "--verify", ref]).status !== 0) continue;
    const sha = git(["rev-parse", ref]).trim();
    const fichiers = git(["ls-tree", "-r", sha, "--", `${RACINE}/`]).trim().split("\n").filter(Boolean)
      .map((l) => { const [meta, f] = l.split("\t"); return { f, blob: meta.split(" ")[2] }; })
      .filter(({ f }) => /^docs\/plan-1217\/compte2\/(besoins\/|patchs-[^/]+\/|langue-patches\/)/.test(f));
    for (const { f, blob } of fichiers) {
      const [t, commit] = git(["log", "-1", "--format=%ct %h", sha, "--", f]).trim().split(" ");
      const ancien = versions.get(f);
      if (!ancien || Number(t) > ancien.t) versions.set(f, { branche: b, sha, blob, t: Number(t), commit });
    }
  }
  return versions;
}

function cheminsDuPatch(texte) {
  const res = [];
  for (const m of texte.matchAll(/^diff --git a\/(\S+) b\/(\S+)$/gm)) res.push(m[2]);
  return [...new Set(res)];
}

function ajoutsParFichier(texte) {
  const parFichier = new Map();
  const retraits = new Map();
  let courant = null;
  for (const l of texte.split("\n")) {
    const m = l.match(/^\+\+\+ b\/(.+)$/);
    if (m) { courant = m[1]; parFichier.set(courant, []); retraits.set(courant, []); continue; }
    if (l.startsWith("+++ /dev/null")) { courant = null; continue; }
    if (courant && l.startsWith("+") && !l.startsWith("+++")) {
      const t = l.slice(1).trim();
      if (t.length >= 12) parFichier.get(courant).push(t);
    }
    if (courant && l.startsWith("-") && !l.startsWith("---")) retraits.get(courant).push(l.slice(1).trim());
  }
  parFichier.retraits = retraits;
  return parFichier;
}

// Taux de doublon : part des lignes ajoutées (≥ 12 caractères) déjà présentes dans le fichier cible. Une DÉCLARATION
// déjà présente (entrée `T("type"` de signalPlan, `export const|function NOM`) compte comme doublon même si le corps a
// été retouché par le compte 1 (cas réel : v2_pilot_anhalten dans la pose n).
const DECLARATION = /^(T\("[^"]+"|export (?:const|function|async function) [A-Za-z0-9_$]+)/;
function tauxDoublon(sha, texte) {
  let total = 0, deja = 0, declaration = null;
  const ajouts = ajoutsParFichier(texte);
  for (const [f, lignes] of ajouts) {
    if (!lignes.length) continue;
    const r = gitOk(["cat-file", "-p", `${sha}:${f}`]);
    if (r.status !== 0) continue; // fichier neuf : pas de doublon mesurable
    const present = r.stdout.split("\n").map((x) => x.trim());
    const ensemble = new Set(present);
    total += lignes.length;
    deja += lignes.filter((x) => ensemble.has(x)).length;
    for (const x of lignes) {
      const m = x.match(DECLARATION);
      const retire = (ajouts.retraits.get(f) || []).some((y) => y.startsWith(m ? m[1] : "\0"));
      if (m && !retire && present.some((y) => y.startsWith(m[1]))) declaration = m[1];
    }
  }
  return { taux: total ? deja / total : 0, declaration };
}

const cacheBase = new Map();
function base(sha, avant = []) {
  const cle = [sha, ...avant].join("+");
  if (cacheBase.has(cle)) return cacheBase.get(cle);
  let commit = sha, conflit = null;
  for (const b of avant) {
    const autre = gitOk(["rev-parse", "-q", "--verify", `origin/${b}`]);
    if (autre.status !== 0) { conflit = `branche absente : ${b}`; break; }
    const r = gitOk(["merge-tree", "--write-tree", "--no-messages", commit, autre.stdout.trim()]);
    if (r.status !== 0) { conflit = `fusion en conflit : ${b}`; break; }
    const arbre = r.stdout.split("\n")[0].trim();
    commit = git(["commit-tree", arbre, "-p", commit, "-p", autre.stdout.trim(), "-m", "c2-index jetable"]).trim();
  }
  const res = { commit, conflit };
  cacheBase.set(cle, res);
  return res;
}

function verifier(tete, p, fichiers, tmp) {
  if (!p.chemin) return { code: "—" };
  if (p.texte) return { code: "texte", detail: "pas un patch autonome (à fondre / résolution de fusion)" };
  const f = fichiers.get(p.chemin);
  if (!f) return { code: "absent", detail: "patch introuvable au recensement" };
  const shaTete = git(["rev-parse", refDe(tete)]).trim();
  let { commit, conflit } = base(shaTete, p.avant || []);
  const notes = [];
  if (conflit) { notes.push(`${conflit} → mesuré sur la tête seule`); commit = shaTete; }
  // --3way écrit les fichiers NEUFS dans l'arbre de travail même avec --cached : arbre de travail jetable aussi.
  const wt = join(tmp, `wt-${tete.id}`);
  mkdirSync(wt, { recursive: true });
  const gitDir = git(["rev-parse", "--absolute-git-dir"]).trim();
  const env = { ...process.env, GIT_DIR: gitDir, GIT_INDEX_FILE: join(tmp, `idx-${tete.id}`), GIT_WORK_TREE: wt };
  const o = { env, cwd: wt };
  git(["read-tree", commit], o);
  // Dépendances : posées au mieux ; celles qui ne passent pas sont nommées.
  const depKO = [];
  for (const a of p.apres || []) {
    const pa = PATCHS.find((x) => x.id === a);
    const fa = pa && fichiers.get(pa.chemin);
    if (!fa || gitOk(["apply", "--cached", "--3way", fa.local], o).status !== 0) depKO.push(a);
  }
  if (depKO.length) notes.push(`sans ${depKO.join(", ")} (ne passe pas)`);
  const texte = readFileSync(f.local, "utf8");
  let code;
  const essai = gitOk(["apply", "--cached", "--check", f.local], o);
  // Fichiers fautifs, mesurés AVANT l'essai --3way (qui écrit dans l'index jetable).
  let fautifs = [], resteOk = false;
  if (essai.status !== 0) {
    fautifs = [...new Set([...(essai.stderr || "").matchAll(/error: (?:patch failed: )?([^\n:]+?)(?::\d+)?(?:: |\n|$)/g)].map((m) => m[1].trim()))]
      .filter((x) => x && !/patch does not apply|already exists/.test(x));
    resteOk = fautifs.length > 0 && gitOk(["apply", "--cached", "--check", ...fautifs.map((x) => `--exclude=${x}`), f.local], o).status === 0;
  }
  if (essai.status === 0) code = "ok";
  else if (gitOk(["apply", "--cached", "--check", "-R", f.local], o).status === 0) code = "posé";
  else if (gitOk(["apply", "--cached", "--3way", f.local], o).status === 0) code = "3way";
  else {
    code = "conflit";
    if (resteOk) notes.push(`limité à : ${fautifs.map((x) => x.split("/").pop()).join(", ")} (le reste s'applique)`);
    else if (fautifs.length) notes.push(`fichiers : ${fautifs.map((x) => x.split("/").pop()).join(", ")}`);
  }
  const { taux, declaration } = tauxDoublon(commit, texte);
  if ((code === "ok" || code === "3way") && (taux >= SEUIL_DOUBLON || declaration)) {
    code = "doublon";
    notes.push(declaration ? `déclaration déjà là : ${declaration}` : `${Math.round(taux * 100)} % des lignes ajoutées déjà là`);
  }
  return { code, detail: notes.join(" ; "), depKO: depKO.length > 0, baseKO: !!conflit };
}

const LIBELLE = { ok: "s'applique", "3way": "s'applique (3way)", posé: "sans objet (déjà posé)", doublon: "doublon ?", conflit: "conflit",
  texte: "texte (à fondre)", absent: "absent", "—": "—" };
const court2 = (s) => LIBELLE[s.code] + (s.baseKO ? "†" : "") + (s.depKO ? "‡" : "");

function statutCellule(p, s, tete) {
  const lib = LIBELLE[s.code] + (s.detail ? ` — ${s.detail}` : "");
  const force = p.force && (p.force[tete] ?? (tete === "nd" && !/I130c/.test(p.force.n || "") ? p.force.n : undefined));   // I130c : nd (87de) reprend la décision « n » sauf mention propre
  return force ? `**${force}** (mesuré : ${lib})` : lib;
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (args.has("--fetch")) {
    const refs = ["+refs/heads/reprise/c2-*:refs/remotes/origin/reprise/c2-*", ...[BUS, ...TETES.map((t) => t.branche), "reprise/dossier-540300-1218"]
      .map((b) => `+refs/heads/${b}:refs/remotes/origin/${b}`)];
    git(["fetch", "-q", "origin", ...refs]);
  }
  const tmp = mkdtempSync(join(tmpdir(), "c2-index-"));
  try {
    const fichiers = recenser();
    for (const [f, v] of fichiers) {
      if (!/\.(patch|diff)$/.test(f)) continue;
      v.local = join(tmp, f.replace(/\//g, "_"));
      writeFileSync(v.local, git(["cat-file", "blob", v.blob]));
    }
    // Abréger les chemins de PATCHS (relatifs à RACINE).
    for (const p of PATCHS) if (p.chemin && !p.chemin.startsWith("docs/")) p.chemin = `${RACINE}/${p.chemin}`;

    const defauts = [];
    const connus = new Set(PATCHS.map((p) => p.chemin));
    const nonIndexes = [...fichiers.keys()].filter((f) => /\.(patch|diff)$/.test(f) && !connus.has(f));
    if (process.env.C2_HORS) for (const f of nonIndexes) console.error("HORS " + f + " @" + fichiers.get(f).branche + " " + fichiers.get(f).commit);
    for (const [f, v] of fichiers) {
      if (!v.local) continue;
      const paie = cheminsDuPatch(readFileSync(v.local, "utf8")).filter((c) => PAIE.some((re) => re.test(c)));
      if (paie.length) defauts.push(`${f} vise un fichier de paie : ${paie.join(", ")}`);
    }

    const tetes = TETES.map((t) => ({ ...t, sha: court(git(["rev-parse", refDe(t)]).trim()) }));
    const lignes = [];
    for (const p of PATCHS) {
      const f = p.chemin && fichiers.get(p.chemin);
      const res = {};
      for (const t of tetes) {
        if (p.sur) continue;
        res[t.id] = verifier(t, p, fichiers, tmp);
      }
      if (p.sur) {
        const t = { id: "sur", branche: p.sur };
        res.sur = verifier(t, p, fichiers, tmp);
      }
      lignes.push({ p, f, res });
    }
    const rendu = rendre(lignes, tetes, defauts, nonIndexes);
    if (!args.has("--ecrire") && !args.has("--check")) process.stdout.write(rendu.matrice + "\n");
    if (args.has("--ecrire") || args.has("--check")) {
      let md = readFileSync(INDEX_MD, "utf8");
      for (const [cle, bloc] of Object.entries(rendu.blocs)) {
        const re = new RegExp(`(<!-- c2-index:${cle} -->\\n)[\\s\\S]*?(<!-- /c2-index:${cle} -->)`);
        if (!re.test(md)) throw new Error(`marque absente dans l'index : ${cle}`);
        md = md.replace(re, (_, a, b) => `${a}${bloc}\n${b}`);
      }
      if (args.has("--check")) {
        const ok = md === readFileSync(INDEX_MD, "utf8");
        console.log(ok ? "index à jour" : "index PÉRIMÉ : relancer avec --ecrire");
        process.exitCode = ok ? 0 : 1;
      } else {
        writeFileSync(INDEX_MD, md);
        console.log(`écrit : ${INDEX_MD}`);
      }
    }
    if (defauts.length) { console.error("DÉFAUTS (paie) :\n" + defauts.join("\n")); process.exitCode = 2; }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function source(f) {
  return f ? `${f.branche.replace("reprise/", "")} @${court(f.sha)} (${f.commit})` : "—";
}

function rendre(lignes, tetes, defauts, nonIndexes) {
  const blocs = {};
  // Ordre de pose sur n (LISEZ-MOI) : LANGSAM P2, P1 + garde, P5n, P4n, P7 ; garde-cycles 01 ; en-chaine-n2 01→03 ;
  // rouges-poses-pures 01–04 ; annexe-profils 03, régénération, 04 ; registre/01 avant --tests. Un NE PAS POSER sur n : « — ».
  const ordreN = (p) => (p.force && /^NE PAS POSER/.test(p.force.n || "") ? "— (ne pas poser)" : p.poseN || "—");
  const col = (r, id) => (r[id] ? statutCellule(r.p, r.res[id], id) : "");
  const tableauPose = (pose, ids) => {
    const entete = `| # | ordre de pose sur n | patch | source (branche @ tête (commit du fichier)) | but | bancs | dépendances | ${ids.map((i) => `statut ${tetes.find((t) => t.id === i).nom}`).join(" | ")} |`;
    const sep = `|${"---|".repeat(7 + ids.length)}`;
    const rows = lignes.filter((l) => l.p.pose === pose).sort((a, b) => a.p.ordre - b.p.ordre).map(({ p, f, res }) => {
      const nom = p.renvoi ? `→ ${p.renvoi}` : p.chemin ? `\`${p.chemin.replace(`${RACINE}/`, "")}\`` : (p.branches || []).map((b) => `\`${b}\``).join(", ");
      const st = ids.map((i) => (p.renvoi ? "voir la ligne d'origine" : res[i] ? statutCellule(p, res[i], i) : "—"));
      return `| ${p.ordre}${p.facultatif ? " (fac.)" : ""} | ${ordreN(p)} | ${nom} | ${p.renvoi ? "—" : source(f)} | ${p.but} | ${p.bancs || "—"} | ${p.dep || "—"} | ${st.join(" | ")} |`;
    });
    return [entete, sep, ...rows].join("\n");
  };
  blocs["pose-l"] = tableauPose("l", ["l", "lh"]);
  blocs["pose-m"] = tableauPose("m", ["m"]);
  blocs["pose-n"] = tableauPose("n", ["n0", "n"]);
  blocs["hors-pose"] = ["| # | patch | source | but | base | statut sur la base |", "|---|---|---|---|---|---|",
    ...lignes.filter((l) => l.p.pose === "x").map(({ p, f, res }) =>
      `| ${p.ordre} | \`${p.chemin.replace(`${RACINE}/`, "")}\` | ${source(f)} | ${p.but} | \`${p.sur}\` | ${statutCellule(p, res.sur, "sur")} |`)].join("\n");
  blocs["serie-besoins"] = ["| n° | patch | source | but | branche c2 fusionnée dans la base jetable | l | m | n |", "|---|---|---|---|---|---|---|---|",
    ...lignes.filter((l) => l.p.pose === "s").map(({ p, f, res }) =>
      `| ${p.id.slice(3)} | \`${p.chemin.replace(`${RACINE}/`, "")}\` | ${source(f)} | ${p.but} | ${(p.avant || []).map((b) => `\`${b}\``).join(", ") || "—"} | ${statutCellule(p, res.l, "l")} | ${statutCellule(p, res.m, "m")} | ${statutCellule(p, res.n, "n")} |`)].join("\n");
  blocs["matrice"] = ["| patch | " + tetes.map((t) => `${t.nom} @${t.sha}`).join(" | ") + " |", `|---|${tetes.map(() => "---|").join("")}`,
    ...lignes.filter((l) => l.p.chemin && !l.p.renvoi && !l.p.sur).map(({ p, res }) =>
      `| ${p.id} | ${tetes.map((t) => court2(res[t.id])).join(" | ")} |`),
    "", "† base fusionnée (branches « avant ») en conflit : mesuré sur la tête seule. ‡ une dépendance (« après ») ne passe pas : mesuré sans elle.",
    "", `Têtes vérifiées : ${tetes.map((t) => `\`${t.fixe ? t.fixe : t.branche}\` @${t.sha}`).join(" · ")}.`,
    `Défauts paie : ${defauts.length ? defauts.join(" ; ") : "aucun (aucun patch ne vise un fichier de paie)"}.`,
    `Patchs recensés hors index : ${nonIndexes.length ? nonIndexes.map((x) => `\`${x}\``).join(", ") : "aucun"}.`].join("\n");
  const matrice = lignes.filter((l) => l.p.chemin && !l.p.renvoi).map(({ p, res }) =>
    `${p.id.padEnd(8)} ${Object.entries(res).map(([k, v]) => `${k}=${court2(v)}`).join(" ")}`).join("\n")
    + `\nhors index : ${nonIndexes.length}\ndéfauts paie : ${defauts.length}`;
  return { blocs, matrice };
}

if (!process.env.C2_INDEX_IMPORT) main();   // I130 : importable (liste de la chaîne) sans lancer la vérification
