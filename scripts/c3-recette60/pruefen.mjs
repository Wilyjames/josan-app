#!/usr/bin/env node
// ============================================================
//  C3 · K-RECETTE60 — relit docs/c3/RECETTE-60.md et vérifie que chaque banc cité existe :
//    · les 60 cas R01…R60, chacun une fois, dans l'ordre ;
//    · chaque `chemin:ligne` de la colonne « banc » : chemin hors paie, fichier présent, ligne dans le fichier,
//      et la ligne porte bien un appel de test (it / test / describe) ;
//    · un cas « absent » n'a aucun banc, un cas d'un autre état en a au moins un.
//  Usage : node scripts/c3-recette60/pruefen.mjs [--datei <md>] [--gegenprobe]
//  --gegenprobe (contre-épreuve) : abîme une copie EN MÉMOIRE (un chemin inexistant, une ligne hors fichier, un cas retiré)
//  et exige que chaque dégât soit vu ; sort 0 seulement si les trois sont refusés.
//  Le chemin est testé contre la paie AVANT toute lecture ; un chemin de paie est une erreur, jamais lu.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const PAIE = /(^|\/)lohn|AbwesenheitenView|vertretungQuelle|lohnPruefung|maLohnSicht|(^|\/)woche\.js$|LohnAusgleich|Lohnkosten/i;
const WURZEL = resolve(new URL("../..", import.meta.url).pathname);
const IDS = Array.from({ length: 60 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`);
const TESTRUF = /\b(it|test|describe)(\.[A-Za-z]+)*\s*\(/;

/** Contrôle d'un texte de registre ; `lesen(pfad)` rend le contenu d'un fichier du dépôt (ou null). Rend la liste des fautes. */
export function pruefen(md, lesen) {
  const fehler = [];
  const zeilen = md.split("\n").filter((z) => /^\| R\d\d \|/.test(z));
  const ids = zeilen.map((z) => z.slice(2, 5));
  if (ids.join() !== IDS.join()) fehler.push(`les cas ne sont pas R01…R60 une fois chacun, dans l'ordre (${ids.length} lignes)`);
  let baenke = 0;
  for (const z of zeilen) {
    const zellen = z.split(" | ");
    const id = z.slice(2, 5), bank = zellen[2] || "", etat = zellen[3] || "";
    const refs = [...bank.matchAll(/`([^`:]+):(\d+)`/g)].map((m) => ({ pfad: m[1], zeile: Number(m[2]) }));
    if (/\*\*absent\*\*/.test(etat) && refs.length) fehler.push(`${id} : « absent » mais ${refs.length} banc(s) cité(s)`);
    if (!/\*\*absent\*\*/.test(etat) && !refs.length) fehler.push(`${id} : aucun banc cité pour un état « ${etat.trim()} »`);
    for (const { pfad, zeile } of refs) {
      baenke++;
      if (PAIE.test(pfad)) { fehler.push(`${id} : chemin de paie refusé (non lu)`); continue; }
      const inhalt = lesen(pfad);
      if (inhalt == null) { fehler.push(`${id} : ${pfad} n'existe pas`); continue; }
      const l = inhalt.split("\n");
      if (zeile < 1 || zeile > l.length) { fehler.push(`${id} : ${pfad}:${zeile} hors du fichier (${l.length} lignes)`); continue; }
      if (!TESTRUF.test(l[zeile - 1])) fehler.push(`${id} : ${pfad}:${zeile} ne porte pas d'appel de test`);
    }
  }
  return { fehler, faelle: zeilen.length, baenke };
}

export const dateiLesen = (pfad) => {
  if (PAIE.test(pfad)) return null;
  const p = join(WURZEL, pfad);
  return existsSync(p) ? readFileSync(p, "utf8") : null;
};

/** Contre-épreuve : trois dégâts, chacun doit être vu. */
export function gegenprobe(md, lesen) {
  const erste = md.match(/`([^`:]+):(\d+)`/);
  if (!erste) return { ok: false, gesehen: [] };
  const schaeden = {
    "chemin inexistant": md.replace(erste[0], "`" + erste[1].replace(/\.test\./, ".gibt-es-nicht.test.") + ":" + erste[2] + "`"),
    "ligne hors fichier": md.replace(erste[0], "`" + erste[1] + ":999999`"),
    "cas retiré": md.split("\n").filter((z) => !z.startsWith("| R30 |")).join("\n"),
  };
  const gesehen = Object.entries(schaeden).map(([k, m]) => [k, pruefen(m, lesen).fehler.length > 0]);
  return { ok: gesehen.every(([, v]) => v), gesehen };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--datei");
  const datei = i >= 0 ? resolve(args[i + 1]) : join(WURZEL, "docs/c3/RECETTE-60.md");
  const md = readFileSync(datei, "utf8");
  const r = pruefen(md, dateiLesen);
  console.log(`pruefen : ${r.faelle} cas, ${r.baenke} renvois chemin:ligne, ${r.fehler.length} faute(s)`);
  for (const f of r.fehler) console.log("  ✗ " + f);
  let code = r.fehler.length ? 1 : 0;
  if (args.includes("--gegenprobe")) {
    const g = gegenprobe(md, dateiLesen);
    for (const [k, v] of g.gesehen) console.log(`  contre-épreuve « ${k} » : ${v ? "vue" : "NON VUE"}`);
    if (!g.ok) code = 1;
  }
  process.exit(code);
}
