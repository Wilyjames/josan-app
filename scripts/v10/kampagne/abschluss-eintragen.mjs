// ============================================================
//  VT2609 · L'INSCRIPTION DU GESTE « 2026-10-04|lohn|0 » (Monatsabschluss
//  septembre) AU REGISTRE — une ligne composée de toutes ses parties.
//
//  Le geste se joue en six lancements (contrat §8.4 : « un geste libre qui
//  décrit plusieurs faits se joue en entier ou pas du tout ») :
//    VT2609-RZ-abschluss-schliessen.json   (lohn)        #schliessen
//    VT2609-RZ-abschluss-sperren.json      (lohn)        #sperren  (Büro, Lohnabzug, Ist)
//    VT2609-RZ-abschluss-statistik.json    (statistiker) #statistik, #rechnung
//    VT2609-RZ-abschluss-unterkunft.json   (unterkunft)  #unterkunft
//    VT2609-RZ-abschluss-wieder.json       (lohn)        #wieder
//  plus deux lectures du sol (lecture seule) : la comparaison des instantanés
//  autour des corrections tentées (0 changement, 0 faux Verlauf,
//  0 notification) et la porte Fuhrpark (le monde porte-t-il un protocole de
//  septembre à révoquer ?).
//
//    node scripts/v10/kampagne/abschluss-eintragen.mjs --dossier <dossier des instantanés> [--trocken]
//
//  Le statut obéit au §8.3 : PASS seulement si TOUT est posé et relu ; FAIL
//  si une partie contredit ; BLOCKED si une partie n'est pas jouable, et le
//  motif dit laquelle. Un geste déjà inscrit avec le même statut n'est pas
//  réécrit.
// ============================================================
import { readFileSync, appendFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { REPO_WURZEL } from "../repo-wurzel.mjs";

// 24.09.2026 : la racine se TROUVE (scripts/v10/repo-wurzel.mjs) — elle ne
// s'écrit plus en dur, sinon l'outil ne tourne que sur un seul poste.
const REPO = REPO_WURZEL;
const ID = "2026-10-04|lohn|0";
const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const DOSSIER = arg("--dossier", "");
const TROCKEN = process.argv.includes("--trocken");
if (!DOSSIER) { console.error("--dossier requis"); process.exit(2); }

const DREHBUCH = JSON.parse(readFileSync(join(REPO, "docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json"), "utf8"));
const TEXT = (((DREHBUCH.tage.find((t) => t.datum === "2026-10-04") || {}).profile || {}).lohn || [])[0].text;

function mesuresVon(rapport) {
  const p = join(REPO, "docs/AUTOPILOT/V10", rapport);
  if (!existsSync(p)) return { fehlt: true, mesures: {} };
  const r = JSON.parse(readFileSync(p, "utf8"));
  return { fehlt: false, mesures: ((r.sondes || [])[0] || {}).mesures || {}, verdict: ((r.sondes || [])[0] || {}).verdict, joue_le: r.joue_le };
}
const geste = (m, suffix) => m.mesures[`geste:${ID}#${suffix}`] || null;

const teile = {};
const rSchl = mesuresVon("VT2609-RZ-abschluss-schliessen.json");
teile.schliessen = geste(rSchl, "schliessen");
const rSperr = mesuresVon("VT2609-RZ-abschluss-sperren.json");
const sperren = geste(rSperr, "sperren");
for (const k of ["buero", "lohnabzug", "ist"]) teile[k] = sperren && sperren.lu && sperren.lu[k] ? { statut: sperren.lu[k].statut, lu: sperren.lu[k].lu, grund: "" } : null;
if (sperren && sperren.statut !== "PASS") for (const k of ["buero", "lohnabzug", "ist"]) if (teile[k] && teile[k].statut !== "PASS") teile[k].grund = sperren.grund;
const rStat = mesuresVon("VT2609-RZ-abschluss-statistik.json");
teile.statistik = geste(rStat, "statistik");
teile.rechnung = geste(rStat, "rechnung");
const rUk = mesuresVon("VT2609-RZ-abschluss-unterkunft.json");
teile.unterkunft = geste(rUk, "unterkunft");
const rWieder = mesuresVon("VT2609-RZ-abschluss-wieder.json");
teile.wieder = geste(rWieder, "wieder");

// Le sol : ce qui a bougé pendant les corrections tentées.
const vergleichPfad = join(DOSSIER, "vergleich-sperre.json");
const vergleich = existsSync(vergleichPfad) ? JSON.parse(readFileSync(vergleichPfad, "utf8")) : null;
const journalNeu = (vergleich && vergleich.journal_neu) || [];
const clochesNeu = (vergleich && vergleich.cloches_neu) || [];
// Un journal qui dit « refusé/verweigert/abgelehnt » n'est pas un faux Verlauf ; tout autre verbe en est un —
// SAUF l'approvisionnement de la recette Unterkunft elle-même (rz-uk-monatssperre fabrique son Vertrag d'essai et
// son échéancier « bis heute » avant de tenter la suppression : `zahlung_geplant` et ses cloches « Miete überfällig »
// / « Noch aktuell? » sont le prix de la porte, mesuré le 11.09 à 21 h 38, jamais l'effet d'une correction acceptée).
const VERSORGUNG_AKTION = /^(zahlung_geplant|notifications_gesendet)$/;
const VERSORGUNG_CLOCHE = /^(unterkunft_nachfass|unterkunft_zahlung_ueberfaellig)$/;
const faux = journalNeu.filter((e) => !/verweiger|abgelehnt|refus|gesperrt|blockiert/i.test(String(e.aktion || "")) && !VERSORGUNG_AKTION.test(String(e.aktion || "")));
const fauxCloches = clochesNeu.filter((c) => !VERSORGUNG_CLOCHE.test(String(c.typ || "")));
teile.sol = vergleich ? {
  statut: faux.length === 0 && fauxCloches.length === 0 && !vergleich.buero_diff && !vergleich.lohnabzuege_diff && !vergleich.statistik_positionen_diff ? "PASS" : "FAIL",
  lu: { journal_neu: journalNeu.map((e) => `${e.domaene}/${e.aktion}`), cloches_neu: clochesNeu.map((c) => `${c.typ}→${c.an}`), versorgung_unterkunft: journalNeu.filter((e) => VERSORGUNG_AKTION.test(String(e.aktion || ""))).length + clochesNeu.filter((c) => VERSORGUNG_CLOCHE.test(String(c.typ || ""))).length, keys_geaendert: vergleich.keys_geaendert, buero_diff: vergleich.buero_diff, lohnabzuege_diff: vergleich.lohnabzuege_diff, statistik_positionen_diff: vergleich.statistik_positionen_diff },
  grund: faux.length || fauxCloches.length ? `le sol a bougé pendant les corrections tentées : journal ${JSON.stringify(faux.map((e) => e.aktion))}, cloches ${JSON.stringify(fauxCloches.map((c) => c.typ))}` : (vergleich.buero_diff || vergleich.lohnabzuege_diff || vergleich.statistik_positionen_diff ? "une donnée visée a changé (Büro / Lohnabzüge / positions)" : ""),
} : { statut: "BLOCKED", lu: null, grund: "aucune comparaison d'instantanés (vergleich-sperre.json absent)" };

// Fuhrpark : la seule porte du Fuhrpark que la clôture de paie verrouille est le Protokoll-Widerruf (fuhrpark/repository.js l.1107) ; il faut un protocole de septembre.
const fuhrparkPfad = join(DOSSIER, "fuhrpark.json");
const fuhrpark = existsSync(fuhrparkPfad) ? JSON.parse(readFileSync(fuhrparkPfad, "utf8")) : null;
teile.fuhrpark = fuhrpark ? {
  statut: fuhrpark.statut, lu: fuhrpark.lu, grund: fuhrpark.grund || "",
} : { statut: "BLOCKED", lu: null, grund: "lecture Fuhrpark absente (fuhrpark.json)" };

const manquant = Object.entries(teile).filter(([, t]) => !t).map(([k]) => k);
for (const k of manquant) teile[k] = { statut: "BLOCKED", lu: null, grund: "rapport absent : cette partie n'a pas été jouée" };

const statuts = Object.values(teile).map((t) => t.statut);
const statut = statuts.includes("FAIL") ? "FAIL" : statuts.includes("BLOCKED") ? "BLOCKED" : "PASS";
const grund = Object.entries(teile).filter(([, t]) => t.statut !== "PASS").map(([k, t]) => `${k} : ${t.statut}${t.grund ? " — " + String(t.grund).slice(0, 400) : ""}`).join(" · ");

const lu = Object.fromEntries(Object.entries(teile).map(([k, t]) => [k, { statut: t.statut, lu: t.lu }]));
const ligne = {
  id: ID, tag: "2026-10-04", profil_geste: "lohn", spieler: "lohn", rezept: "rz-lohn-monatsabschluss", familie: "frei",
  teile: { statistiker: "rz-abschluss-sperre", unterkunft: "rz-uk-monatssperre", sol: "_vt2609-schnappschuss.mjs (lecture seule)" },
  text: TEXT, statut, grund, lu, assertions: [], zeit: new Date().toISOString(),
};
// 08.10.2026 (LAUF 3, §4 de l'orchestre) — le registre du 04.10 appartient au
// lauf 2 (clos) ; il a été archivé par git mv dans PROBE/LAUF-2-2026-09-11/.
// Cet outil visait un geste déjà clos de ce lauf-là ; son chemin suit
// l'archive pour qu'un relancement accidentel n'invente pas un second
// fichier BEWEIS-2026-10-04.jsonl à la racine, confondu avec le lauf 3.
const registre = join(REPO, "docs/AUTOPILOT/VT2609/PROBE/LAUF-2-2026-09-11/BEWEIS-2026-10-04.jsonl");
const bisher = existsSync(registre) ? readFileSync(registre, "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) : [];
const letzte = [...bisher].reverse().find((l) => l.id === ID);
console.log(`parties : ${Object.entries(teile).map(([k, t]) => `${k}=${t.statut}`).join(" ")}`);
console.log(`statut : ${statut}${grund ? " — " + grund : ""}`);
if (letzte && letzte.statut === statut && letzte.rezept === ligne.rezept) { console.log("déjà inscrit avec ce statut — rien à réécrire"); process.exit(0); }
if (TROCKEN) { console.log(JSON.stringify(ligne).slice(0, 1500)); process.exit(0); }
appendFileSync(registre, JSON.stringify(ligne) + "\n");
console.log(`inscrit → ${registre}`);
