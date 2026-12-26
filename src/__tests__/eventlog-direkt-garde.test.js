// ============================================================
//  GARDE (06.11.2026, décision du coordinateur après R6 ; règle refaite à la
//  relecture « E ») — AUCUN OUTIL DE scripts/ N'ÉCRIT state:eventlog EN DIRECT.
//  En prod et au staging read_from.verlauf = tables : le Verlauf se lit dans
//  event_log ; une trace écrite dans le TEXTE de state:eventlog n'existe pas
//  pour l'app (R6 : 14 traces perdues en prod le 06.11). Une trace passe par
//  verlaufAnhaengen (scripts/reparatur/_rahmen.mjs ; verlaufPorte hors cadre).
//
//  LA RÈGLE, sans détecteur de formes : tout fichier sous scripts/ (.mjs .js
//  .cjs .ts) dont le texte contient « eventlog », sous n'importe quelle forme
//  (casse comprise), est SOIT fermé (historischGesperrt, appel réel, pas en
//  commentaire), SOIT dans la liste des lecteurs ci-dessous, avec sa raison.
//  La liste est exacte dans les deux sens. Un nouveau fichier qui nomme le
//  journal fait rougir le banc tant qu'on ne l'a pas classé.
//  Tour 3 (m-3) : le texte est NORMALISÉ avant la recherche (minuscules, tout
//  sauf [a-z0-9_:] retiré : une clé fendue 'state:event' + 'log' ou
//  `state:event${L}` se recolle), et « state:event » compte aussi. Et un
//  fichier qui IMPORTE une constante nommant le journal (exportée par un
//  fichier de scripts/ ou de src/) doit être classé comme s'il la nommait.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { join, relative, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import process from "node:process"; import { istPaie } from "../../scripts/paie-garde.mjs";   // garde de paie (C 19.12) : un fichier listé de paie est caché, jamais lu

const WURZEL = process.cwd();
function alle(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === "node_modules" ? [] : alle(p);
    return /\.(?:mjs|js|cjs|ts)$/.test(n) ? [p] : [];
  });
}
const rel = (p) => relative(WURZEL, p).split("\\").join("/");
//  m-3 : le texte normalisé, et ce qui y nomme le journal.
export const normiert = (text) => String(text).toLowerCase().replace(/[^a-z0-9_:]/g, "");
export const nenntJournal = (text) => /eventlog|state:event/.test(normiert(text));
//  Les constantes exportées qui nomment le journal, par fichier.
export function journalKonstanten(text) {
  return [...String(text).matchAll(/export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*([^;\n]+)/g)].filter((m) => nenntJournal(m[2])).map((m) => m[1]);
}
//  Ce qu'un fichier importe (ou réexporte) d'un fichier relatif : [[chemin résolu, noms | "*"]].
export function importe(text, datei) {
  return [...String(text).matchAll(/(?:import|export)\s*(\{[^}]*\}|\*\s*as\s+[\w$]+|\*)\s*from\s*["']([^"']+)["']/g)]
    .filter((m) => m[2].startsWith("."))
    .map((m) => [rel(resolve(dirname(datei), m[2])), m[1].startsWith("*") ? "*" : m[1].replace(/[{}]/g, "").split(",").map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean)]);
}
//  Un appel RÉEL : une instruction en début de ligne (un commentaire `//` ou ` *` ne compte pas).
export const geschlossen = (text) => /^[ \t]*historischGesperrt\(\s*["'][^"']+["']\s*\)\s*;/m.test(text);

//  FERMÉS : écrivaient le texte de state:eventlog ; refusent de démarrer.
export const GESCHLOSSEN = [
  "scripts/dispo/kw41-42-ersetzen.mjs", "scripts/dispo/kw41-loeschen.mjs", "scripts/dispo/kw42-name-korrigieren.mjs", "scripts/dispo/kw43-material-artikel.mjs",
  "scripts/v10/balayage/excel-import-zuruecknehmen.mjs", "scripts/v10/balayage/kaskade-von-hand-schliessen.mjs", "scripts/v10/balayage/produktion-putzen.mjs",
  "scripts/v10/balayage/reset-september.mjs", "scripts/v10/balayage/verlauf-zuruecksetzen.mjs", "scripts/v10/balayage/zeugen-wiederherstellen.mjs",
  //  06.11 (coordinateur) : la remise à zéro d'usine efface state:eventlog sans trace ; rouverte le jour d'une décision explicite.
  "scripts/production-factory-reset.mjs",
];
//  STAGING SEULEMENT (06.11, coordinateur) : écrit sans trace, mais ne touche que staging ;
//  refuse toute --welt autre que staging, nommé, rc 2, avant toute connexion (banc ci-dessous).
export const NUR_STAGING = {
  "scripts/v10/balayage/staging-sol.mjs": "copie le sol prod → staging (dont state:eventlog, en bloc) ; la production n'est jamais écrite : --welt≠staging refusé avant toute connexion",
};
const SCHIRM = "sonde d'écran : l'app joue ses propres gestes ; la sonde LIT ou nomme state:eventlog, n'y écrit pas";
//  LECTEURS (et fichiers qui ne font que NOMMER le journal), chacun avec sa raison.
export const LESER = {
  "scripts/db-test.mjs": "banc LOCAL (PGlite) : pose et efface des clés eventlog d'essai dans sa propre base, jamais une base réelle",
  "scripts/dispo/woche-ersetzen-tabellen.mjs": "T44 (16.11) : écrivait sa trace dans le texte de state:eventlog ; la trace passe désormais par verlaufAnhaengen (profil nommé, essai à blanc avant, secours sinon) ; nomme le journal en commentaire seulement — banc src/__tests__/t44/woche-ersetzen-tabellen-verlauf.test.js",
  "scripts/domaenen/bestand.mjs": "mesure : regroupe les clés state:eventlog* par famille (select)",
  "scripts/domaenen/verlauf-messung.mjs": "mesure du Verlauf : compte les clés state:eventlog* (select)",
  "scripts/dossier-audit-1219/fv-faelle.mjs": "banc navigateur faux verts (aa4b24a4ab, 19.12) : le mot n'est qu'un motif de requête à couper (`schnitt: /eventlog|verlauf/`, réponse 500 simulée sur une base PGlite locale) ; aucune écriture du journal",
  "scripts/ext08-tarif/deeplink-druck-bank.mjs": "commentaire : le journal écrit par l'app après un geste",
  "scripts/k3-perf-lohn/lohn-messung.mjs": "commentaire (mot « Eventlog »)",
  "scripts/k4/duplikat-suche.mjs": "recherche en lecture seule (VERBOTEN refuse toute écriture)",
  "scripts/kollision/messung.mjs": "mesure des collisions : classe les préfixes de clés (select)",
  "scripts/lib/historisch.mjs": "le texte du refus des outils fermés",
  "scripts/planspiel-fiche-1222/fiche-app.mjs": "banc d’écran sur une base inventée : le mot n’est qu’un motif qui trie les requêtes observées de l’app (le journal des lectures) ; aucune écriture du journal",
  "scripts/r33/boot-bank/bank.mjs": "banc de démarrage : filtre les requêtes observées par nom de clé",
  "scripts/r3541/duplizieren-betroffen.mjs": "recherche en lecture des entrées kasten_dupliziert (select)",
  "scripts/r355/boot-zeit.mjs": "commentaire (mot « Eventlog »)",
  "scripts/r355/dok-fremd-realtime.mjs": "commentaire : une requête PATCH observée de l'app",
  "scripts/reparatur/_rahmen.mjs": "le cadre des réparations : verlaufAnhaengen passe par verlauf_anhaengen ; nomme state:eventlog en commentaire",
  "scripts/reparatur/r6-verlauf-nachtragen.mjs": "R6 : LIT state:eventlog* et recopie dans event_log par verlauf_anhaengen ; n'écrit jamais state:eventlog",
  "scripts/v10/abdeckung-455/lot-h3-befehl.mjs": "sonde dans le bac à sable mémoire (st.MEM) : lit",
  "scripts/v10/abdeckung-455/lot-h4-postfach.mjs": "sonde dans le bac à sable mémoire : lit (sGet)",
  "scripts/v10/balayage/__tests__/lauf3-namen-formen.test.mjs": "banc : vérifie que le récit (state:eventlog) n'est PAS renommé",
  "scripts/v10/balayage/lauf3-namen-formen.mjs": "renommage des noms : state:eventlog est dans la liste EXCLUE (le récit ne se renomme pas)",
  "scripts/v10/balayage/migrationen-477-audit.mjs": "audit en lecture (select)",
  "scripts/v10/kampagne/diagnose-d0.mjs": "diagnostic : liste des clés techniques connues (lecture)",
  "scripts/v10/lauf4/banc/pruefer.mjs": "banc LAUF 4 : commentaire (l'acte est au journal)",
  "scripts/v10/lauf4/banc/sandkasten.mjs": "bac à sable du banc : compare les journaux avant/après en mémoire",
  "scripts/v10/lauf4/basis-kandidaten.mjs": "banc LAUF 4 : classe les faits du journal",
  "scripts/v10/lauf4/invarianten/beispielwelt.mjs": "monde d'exemple en mémoire (données inventées)",
  "scripts/v10/lauf4/invarianten/pruefungen.mjs": "invariant : lit le journal d'un monde",
  "scripts/v10/lauf4/invarianten/welt.mjs": "invariant : lit les clés du journal d'un monde",
  "scripts/v10/lauf4/kontrollen.mjs": "registre des contrôles (texte)",
  "scripts/v10/lauf4/liens.mjs": "table de jeu : classe les faits du journal",
  "scripts/v10/lauf4/register-spalten.mjs": "registre (texte)",
  "scripts/v10/oeil/r07-a10-medizinisch-loeschen-probe.mjs": "sonde d'œil : lit state:eventlog par window.storage.get",
  "scripts/v10/oeil/r07-transversal-concurrence-probe.mjs": "sonde d'œil : lit state:eventlog",
  "scripts/v10/oeil/r08-n439-kollision-oder-refus-probe.mjs": "sonde d'œil : lit les versions",
  "scripts/v10/schirm/proben/_s100-datensicherung-repere.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/_master-gemeinsam.mjs": SCHIRM, "scripts/v10/schirm/proben/be/einsatzleiter-1.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/einsatzleiter-2.mjs": SCHIRM, "scripts/v10/schirm/proben/be/einsatzleiter-3.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/fuhrpark-4.mjs": SCHIRM, "scripts/v10/schirm/proben/be/gf-1.mjs": SCHIRM, "scripts/v10/schirm/proben/be/gf-2.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/gf-3.mjs": SCHIRM, "scripts/v10/schirm/proben/be/gf-4.mjs": SCHIRM, "scripts/v10/schirm/proben/be/kraftstoff-1.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/lnb-1.mjs": SCHIRM, "scripts/v10/schirm/proben/be/lnb-2.mjs": SCHIRM, "scripts/v10/schirm/proben/be/lnb-3.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/lohn-1.mjs": SCHIRM, "scripts/v10/schirm/proben/be/lohn-4.mjs": SCHIRM, "scripts/v10/schirm/proben/be/master-1.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/master-2.mjs": SCHIRM, "scripts/v10/schirm/proben/be/master-3.mjs": SCHIRM, "scripts/v10/schirm/proben/be/material-3.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/material-4.mjs": SCHIRM, "scripts/v10/schirm/proben/be/mitarbeiter-1.mjs": SCHIRM, "scripts/v10/schirm/proben/be/mitarbeiter-2.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/mitarbeiter-4.mjs": SCHIRM, "scripts/v10/schirm/proben/be/statistiker-1.mjs": SCHIRM, "scripts/v10/schirm/proben/be/teamleiter-2.mjs": SCHIRM,
  "scripts/v10/schirm/proben/be/unterkunft-2.mjs": SCHIRM, "scripts/v10/schirm/proben/be/verwaltung-1.mjs": SCHIRM, "scripts/v10/schirm/proben/be/verwaltung-2.mjs": SCHIRM,
  "scripts/v10/schirm/proben/lohn-bord-taux-virgule.schirm.mjs": SCHIRM, "scripts/v10/schirm/proben/rz-dok-material.schirm.mjs": SCHIRM,
  "scripts/v10/schirm/proben/rz-el-durchfuehrung.schirm.mjs": SCHIRM, "scripts/v10/schirm/proben/rz-frei-verwaltung.schirm.mjs": SCHIRM,
  "scripts/v10/schirm/proben/rz-ks-freigabe.schirm.mjs": SCHIRM, "scripts/v10/schirm/proben/rz-lohn-buero.schirm.mjs": SCHIRM,
  "scripts/v10/schirm/proben/rz-ma-chat-team.schirm.mjs": SCHIRM, "scripts/v10/schirm/proben/rz-ma-kraftstoff-anfrage.schirm.mjs": SCHIRM,
  "scripts/v10/schirm/proben/s100-konf2-voie4.schirm.mjs": SCHIRM, "scripts/v10/schirm/proben/s100-voie5-jouer.schirm.mjs": SCHIRM,
  "scripts/v10/schirm/proben/s16-s17-s18-konf2-voie1.schirm.mjs": SCHIRM, "scripts/v10/schirm/proben/u-dokument-ansicht.schirm.mjs": SCHIRM,
  "scripts/v10/schirm/proben/u-lnw-bearbeiten.schirm.mjs": SCHIRM, "scripts/v10/schirm/proben/u-machbarkeit.schirm.mjs": SCHIRM,
  "scripts/lib/verlaufSecours.mjs": "le fichier de secours du Verlauf (hors base, hors dépôt) ; NOMME state:eventlog pour dire qu'on n'y écrit jamais — la recopie passe par R6 --aus-secours",
  "scripts/w4/archiv-suche-bank.mjs": "banc LOCAL (PGlite) de la recherche dans l'archive",
  "scripts/lenteur/1214/lage-messung.mjs": "banc LOCAL (PGlite, monde r33) de mesure du chargement de la Lage ; NOMME eventlog dans un commentaire seulement (écritures de premier démarrage du monde frais), n'y écrit jamais (V2-RACCORD, #172)",
  "scripts/planspiel-fiche-1222/fiche-app.mjs": "banc LOCAL (monde inventé) : écarte par leur nom les écritures du journal observées de l'app ; n'y écrit jamais",
  "scripts/daten/kunde-infrago-fusion.mjs": "M3 (04.12) : NOMME state:eventlog* pour l'EXCLURE de la fusion (histoire, jamais réécrite) et le compter à l'inventaire (select) ; sa trace passe par verlauf_anhaengen (_daten.mjs)",
  //  24.12 : trois bancs lus un par un. Aucun ne peut atteindre une base réelle.
  "scripts/josan-handeln-1223/bis-zum-ende.mjs": "banc sur base PGlite inventée (planspiel-abnahme-1222/bank.mjs coupe tout hôte hors banc) : `eventlog` n'est qu'un motif de clés ÉCARTÉES de la comparaison ; ses écritures de préparation ne visent jamais le journal",
  "scripts/wily-fehlt-1225/lesefehler-rundgang.mjs": "K7 26.12 : banc sur base PGlite inventée (planspiel-abnahme-1222/bank.mjs coupe tout hôte hors banc) ; `eventlog` n'est nommé que pour être laissé lisible quand les autres lectures tombent (503) ; n'y écrit jamais",
  "scripts/wily-chat-1225/dreissig.mjs": "banc sur base PGlite inventée (planspiel-abnahme-1222/bank.mjs coupe tout hôte hors banc) : `eventlog` n'est qu'un motif de clés ÉCARTÉES de la comparaison avant / après ; n'y écrit jamais",   // 26.12 : lus un par un
  "scripts/wily-chat-1225/dreissig-app.mjs": "banc sur base PGlite inventée (planspiel-abnahme-1222/bank.mjs coupe tout hôte hors banc) : `eventlog` n'est qu'un motif de clés ÉCARTÉES de la comparaison avant / après ; n'y écrit jamais",
  "scripts/z0-smart-v5/saetze.mjs": "banc sur la même base PGlite inventée : `eventlog` n'est qu'un motif qui écarte des écritures observées du compte rendu ; n'écrit rien lui-même",
  "scripts/z1-serveur-1224/gleich17.mjs": "audit des droits sur deux copies PostgreSQL locales (hôte 127.0.0.1 écrit en dur) : `state:eventlog` n'est qu'un nom de clé dont il DEMANDE les droits ; il modifie réglages, profils et droits de ces copies, jamais app_state",
};

describe("garde : tout fichier de scripts/ qui nomme le journal est fermé ou lecteur listé", () => {
  const dateien = alle(join(WURZEL, "scripts"));
  const texte = new Map(dateien.map((p) => [p, readFileSync(p, "utf8")]));
  //  Les fichiers (scripts/ et src/) qui exportent une constante nommant le journal.
  const quellen = new Map();
  for (const p of [...dateien, ...alle(join(WURZEL, "src"))]) {
    const k = journalKonstanten(texte.get(p) ?? readFileSync(p, "utf8"));
    if (k.length) quellen.set(rel(p), k);
  }
  const importeur = (p) => importe(texte.get(p), p).some(([ziel, namen]) => quellen.has(ziel) && (namen === "*" || namen.some((n) => quellen.get(ziel).includes(n))));
  const nennen = dateien.filter((p) => nenntJournal(texte.get(p)) || importeur(p)).map(rel).sort();

  it("la liste est EXACTE dans les deux sens : chaque fichier qui nomme « eventlog » est fermé ou lecteur, et rien d'autre n'est listé", () => {
    const ohne = nennen.filter((p) => !GESCHLOSSEN.includes(p) && !Object.prototype.hasOwnProperty.call(LESER, p) && !Object.prototype.hasOwnProperty.call(NUR_STAGING, p));
    expect(ohne, `non classés (à fermer, ou à lister comme lecteur avec une raison) : ${ohne.join(", ")}`).toEqual([]);
    const ueberfluessig = [...GESCHLOSSEN, ...Object.keys(LESER), ...Object.keys(NUR_STAGING)].filter((p) => !nennen.includes(p) && !istPaie(p));   // paie : cachée au parcours, ni comptée ni lue
    expect(ueberfluessig, `listés mais ne nomment pas le journal (ou n'existent plus) : ${ueberfluessig.join(", ")}`).toEqual([]);
    expect(GESCHLOSSEN.filter((p) => Object.prototype.hasOwnProperty.call(LESER, p))).toEqual([]);
    expect([...GESCHLOSSEN, ...Object.keys(LESER)].filter((p) => Object.prototype.hasOwnProperty.call(NUR_STAGING, p))).toEqual([]);
    for (const [p, grund] of Object.entries(NUR_STAGING)) expect(String(grund).length, p).toBeGreaterThan(10);
    for (const [p, grund] of Object.entries(LESER)) expect(String(grund).length, p).toBeGreaterThan(10);
  });

  it("m-3 · la règle voit la clé fendue, le gabarit, et l'importeur d'une constante ; pas event_log", () => {
    expect(nenntJournal("const K = 'state:event' + 'log'; await cas(welt, K, f);")).toBe(true);
    expect(nenntJournal("const L = 'log'; const K = `state:event${L}`;")).toBe(true);
    expect(nenntJournal('const K = "state:" + "even" + "tlog";')).toBe(true);
    expect(nenntJournal("select * from public.event_log")).toBe(false);
    expect(journalKonstanten('export const JOURNAL = "state:" + "eventlog";\nexport const ANDERS = "plan:index";')).toEqual(["JOURNAL"]);
    const imp = importe('import { JOURNAL as J, x } from "./banc/sandkasten.mjs";\nimport * as V from "../../../src/lib/verlauf.js";\nexport { JOURNAL } from "./banc/sandkasten.mjs";', join(WURZEL, "scripts/v10/lauf4/neu.mjs"));
    expect(imp).toEqual([["scripts/v10/lauf4/banc/sandkasten.mjs", ["JOURNAL", "x"]], ["src/lib/verlauf.js", "*"], ["scripts/v10/lauf4/banc/sandkasten.mjs", ["JOURNAL"]]]);
    //  Des fichiers qui exportent une constante du journal existent (la règle d'import a de quoi mordre).
    expect(quellen.get("src/lib/verlauf.js")).toEqual(expect.arrayContaining(["EVENTLOG_KEY"]));
    expect(quellen.get("scripts/v10/lauf4/banc/sandkasten.mjs")).toEqual(["JOURNAL"]);
  });

  it("chaque fermé porte un appel RÉEL (pas en commentaire) ; aucun lecteur n'en porte", () => {
    expect(GESCHLOSSEN.filter((p) => !istPaie(p) && !geschlossen(readFileSync(join(WURZEL, p), "utf8")))).toEqual([]);
    expect([...Object.keys(LESER), ...Object.keys(NUR_STAGING)].filter((p) => !istPaie(p) && geschlossen(readFileSync(join(WURZEL, p), "utf8")))).toEqual([]);
    expect(geschlossen('// historischGesperrt("x");')).toBe(false);
    expect(geschlossen(' * historischGesperrt("x");')).toBe(false);
    expect(geschlossen('  historischGesperrt("x");')).toBe(true);
  });

  //  Lancés avec un environnement VIDÉ (ni jeton ni chemin de coffre) et le réseau
  //  et les sous-processus BLOQUÉS (--import netz-sperre) : un outil qui régresse ne touche rien.
  const HOME = mkdtempSync(join(tmpdir(), "garde-home-"));
  it.each(GESCHLOSSEN)("%s refuse de démarrer, nommé, rc 2, sans sortie, sans connexion", (datei) => {
    const r = spawnSync(process.execPath, ["--import", join(WURZEL, "src/__tests__/fixtures/netz-sperre.mjs"), join(WURZEL, datei), "--welt=staging"],
      { cwd: HOME, encoding: "utf8", timeout: 60000, env: { PATH: process.env.PATH, HOME } });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(2);
    expect(r.stderr).toMatch(/REFUS : .* — outil historique, écrit state:eventlog en direct, passe par verlaufPorte\. Aucune connexion, rien n'est écrit\./);
    expect(r.stderr).not.toMatch(/NETZ-SPERRE/);
    expect(r.stdout).toBe("");
  });

  //  STAGING SEULEMENT : toute autre --welt refusée, nommée, rc 2, avant toute connexion ;
  //  --welt=staging passe la serrure (et bute ensuite sur le blocage : il voulait se connecter).
  const lancer = (datei, args) => spawnSync(process.execPath, ["--import", join(WURZEL, "src/__tests__/fixtures/netz-sperre.mjs"), join(WURZEL, datei), ...args],
    { cwd: HOME, encoding: "utf8", timeout: 60000, env: { PATH: process.env.PATH, HOME } });
  it.each(Object.keys(NUR_STAGING))("m-4 · %s importé (avec n'importe quels arguments) : ne lit rien, ne lance rien, ne sort pas", (datei) => {
    const imp = join(HOME, "importeur-staging-sol.mjs");
    writeFileSync(imp, `import { stagingPruefen } from ${JSON.stringify(pathToFileURL(join(WURZEL, datei)).href)};\nconsole.log("IMPORT OK", stagingPruefen(["--welt=prod"]) ? "refus" : "ok", stagingPruefen(["--welt=staging"]));\n`);
    for (const args of [[], ["--welt=prod", "--spiegel"], ["--inconnu"]]) {
      const r = spawnSync(process.execPath, ["--import", join(WURZEL, "src/__tests__/fixtures/netz-sperre.mjs"), imp, ...args],
        { cwd: HOME, encoding: "utf8", timeout: 60000, env: { PATH: process.env.PATH, HOME } });
      expect(r.status, `${args.join(" ")}\n${r.stdout}\n${r.stderr}`).toBe(0);
      expect(r.stdout.trim()).toBe("IMPORT OK refus null");
      expect(r.stderr).toBe("");
    }
  });

  it.each(Object.keys(NUR_STAGING))("%s refuse toute --welt autre que staging (prod, production, vide, en second), rc 2, sans connexion", (datei) => {
    for (const args of [["--welt=prod"], ["--welt=production"], ["--welt="], ["--welt", "prod"], ["--spiegel", "--anwenden", "--welt=prod"], ["--welt=staging", "--welt=prod"]]) {
      const r = lancer(datei, args);
      expect(r.status, `${args.join(" ")}\n${r.stdout}\n${r.stderr}`).toBe(2);
      expect(r.stderr.trim().split("\n"), "le refus seul, rien après").toHaveLength(1);
      expect(r.stderr).toMatch(/REFUS : staging-sol — outil « staging seulement » : --welt[= ]\S* refusé .*Aucune connexion, rien n'est écrit\./);
      expect(r.stderr).not.toMatch(/NETZ-SPERRE/);
      expect(r.stdout).toBe("");
    }
    //  m-4 (cosmétique) : la forme espacée nomme sa valeur.
    expect(lancer(datei, ["--welt", "prod"]).stderr).toMatch(/--welt prod refusé \(forme espacée : écrire --welt=staging/);
    const ok = lancer(datei, ["--welt=staging"]);
    expect(ok.stderr).not.toMatch(/REFUS : staging-sol/);
    expect(ok.stderr).toMatch(/NETZ-SPERRE/);
  });
});
