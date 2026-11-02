// ============================================================
//  13.10.2026 · LAUF 4 — LA CONTRE-ÉPREUVE DES 46 « GARDE ABSENTE », À LA MAIN.
//
//  POURQUOI CET INSTRUMENT EXISTE. Le classement des 859 (`_859-klassieren.mjs`) a rendu « garde
//  absente : 46 », une famille qui valait ZÉRO sur les 424 lignes du VERGLEICH. La coordination
//  avait écrit que si elle était non nulle ce serait le fait le plus important de la campagne. Elle
//  l'était. Et elle est fausse.
//
//  CE QUE LE CLASSEMENT MESURAIT. Le motif que le BANC a écrit : « l'écriture passe », « accepté
//  sous X », « droit retiré, l'écriture passe encore ». Un motif est un SYMPTÔME. Il dit ce que le
//  banc a cru voir, pas ce que l'app a fait.
//
//  CE QUE CET INSTRUMENT MESURE, EN DEUX ÉCHELONS QUE LE MOTIF NE PORTE PAS :
//   1. `geschrieben` — la liste des clés MEM que le banc a vues bouger. Une garde se regarde à son
//      GESTE, pas à son nom : une garde franchie LAISSE UNE ÉCRITURE. `geschrieben: []` veut dire
//      que la porte a rendu « ok » et n'a RIEN écrit : il n'y a pas d'écriture à protéger, donc pas
//      de garde franchie — autre chose, à nommer autrement.
//   2. LE DROIT QUE LA GARDE LIT VRAIMENT. `seriellesRepository(…, { wache: torWache(<domaine>,
//      { je: { <méthode>: <droit> }, ohneWache: […] }) })` : la carte `je` donne à CERTAINES portes
//      un droit NOMMÉ, différent du domaine. Le banc retire le domaine et conclut « la garde ne
//      mord plus » ; la garde, elle, lisait l'autre droit, et elle a eu raison de laisser passer.
//
//  LES AFFIRMATIONS PORTENT LEUR TÊTE. Les chiffres valent pour le `gate-sweep.json` de la tête
//  qu'on passe en TETE, les preuves pour les BEWEIS-BANC du dépôt à la tête courante, et les
//  gardes pour les sources de la tête courante. Trois têtes, dites séparément.
//
//  Usage : node src/__tests__/vt2609/welt/_46-gegenprobe.mjs <classement-859.json> <sortie.json>
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";

const [, , klassement, ziel] = process.argv;
const RACINE = new URL("../../../../", import.meta.url).pathname;
const D = `${RACINE}docs/AUTOPILOT/VT2609/LAUF-4/`;
const K = JSON.parse(readFileSync(klassement, "utf8"));

// ---- Les preuves du banc, pour leur champ `geschrieben`. ----
const zeilen = new Map();
const beweisLesen = (datei, zeile) => {
  if (!zeilen.has(datei)) {
    try { zeilen.set(datei, readFileSync(D + datei, "utf8").split("\n")); }
    catch { zeilen.set(datei, null); }
  }
  const L = zeilen.get(datei);
  if (!L) return null;
  try { return JSON.parse(L[zeile - 1]); } catch { return null; }
};

// ---- Les gardes, lues dans la source de l'app. ----
// On extrait chaque `export const <nom> = seriellesRepository(…)` avec son bloc `torWache(…)`, par
// comptage d'accolades : un `je:` imbriqué ne se lit pas à la regex sans compter.
const dateien = new Map();
function wachenLesen(datei) {
  if (dateien.has(datei)) return dateien.get(datei);
  let src;
  try { src = readFileSync(RACINE + datei, "utf8"); } catch { dateien.set(datei, null); return null; }
  const aus = new Map();
  const re = /export const (\w+) = seriellesRepository\(/g;
  let m;
  while ((m = re.exec(src))) {
    // bloc d'arguments, par comptage d'accolades et de parenthèses
    let i = re.lastIndex, p = 1;
    while (i < src.length && p > 0) { const c = src[i]; if (c === "(") p++; else if (c === ")") p--; i++; }
    const bloc = src.slice(re.lastIndex, i - 1);
    const tw = bloc.match(/torWache\(\s*"([^"]+)"/);
    const je = {};
    const jm = bloc.match(/\bje:\s*\{/);
    if (jm) {
      let j = bloc.indexOf("{", jm.index + jm[0].length - 1) + 1, q = 1;
      while (j < bloc.length && q > 0) { const c = bloc[j]; if (c === "{") q++; else if (c === "}") q--; j++; }
      const innen = bloc.slice(bloc.indexOf("{", jm.index + jm[0].length - 1) + 1, j - 1);
      for (const e of innen.matchAll(/(\w+)\s*:\s*"([^"]+)"/g)) je[e[1]] = e[2];
    }
    const ow = [];
    const om = bloc.match(/ohneWache:\s*\[([^\]]*)\]/);
    if (om) for (const e of om[1].matchAll(/"([^"]+)"/g)) ow.push(e[1]);
    aus.set(m[1], { domaene: tw ? tw[1] : null, je, ohneWache: ow, hatWache: !!tw });
  }
  dateien.set(datei, aus);
  return aus;
}

const je = [];
for (const x of K.je.filter((y) => y.famille === "refus attendu, « ok » obtenu")) {
  const b = beweisLesen(x.beweisDatei, x.beweisZeile);
  const ctl = b ? (b.kontrollen || []).find((c) => c.kontrolle === x.controle && c.verdict === "FAIL") : null;
  const mes = ctl ? ctl.mesure : null;
  const geschrieben = mes && Array.isArray(mes.geschrieben) ? mes.geschrieben : null;

  const [repo, methode] = String(x.porte).split(".");
  const w = wachenLesen(x.datei);
  const wache = w ? (w.get(repo) || null) : null;
  const gardeDroit = wache
    ? (wache.ohneWache.includes(methode) ? "(hors garde)" : (wache.je[methode] || wache.domaene))
    : null;
  const gepruefterDroit = mes ? (mes.bereich || mes.entzogen || null) : null;
  const bereich = mes ? (mes.bereich || null) : null;

  // LE VERDICT, en trois échelons successifs.
  let urteil, warum;
  if (!geschrieben) { urteil = "non mesurable"; warum = "la preuve ne porte pas de champ `geschrieben` : le banc n'a pas relevé le geste"; }
  else if (geschrieben.length === 0) { urteil = "ni refus ni écriture"; warum = "la porte rend « ok » et n'écrit RIEN : aucune écriture à protéger, donc aucune garde franchie"; }
  else if (!wache) { urteil = "garde introuvable en source"; warum = `aucun \`seriellesRepository\` nommé \`${repo}\` dans ${x.datei}`; }
  else if (x.controle === "CLOSED MONTH") { urteil = "verrou de mois à trancher"; warum = "la garde de rôles est là ; le verrou de MOIS de cette porte reste à établir"; }
  else if (bereich && gardeDroit && gardeDroit !== bereich) { urteil = "le banc a éprouvé le mauvais droit"; warum = `la garde lit « ${gardeDroit} » (carte \`je\`), le banc a éprouvé « ${bereich} »`; }
  else if (gardeDroit === "(hors garde)") { urteil = "porte hors garde, assumée en source"; warum = `\`${methode}\` est dans \`ohneWache\``; }
  else { urteil = "ÉCRITURE SOUS DROIT ABSENT"; warum = `la garde lit « ${gardeDroit} », le banc a éprouvé « ${bereich} » : même droit, et l'écriture a eu lieu`; }

  je.push({ porte: x.porte, controle: x.controle, datei: x.datei, zeile: x.zeile, geste: x.geste,
    motifDuBanc: x.motif, registreStand: x.registreStand,
    geschrieben, gardeDomaene: wache ? wache.domaene : null, gardeDroit,
    droitEprouve: gepruefterDroit, urteil, warum });
}

const cpt = (f) => je.reduce((o, x) => { const v = f(x) ?? "(sans)"; o[v] = (o[v] || 0) + 1; return o; }, {});
const reste = je.filter((x) => x.urteil === "ÉCRITURE SOUS DROIT ABSENT" || x.urteil === "verrou de mois à trancher");
const sortie = {
  _: "La contre-épreuve à la main des 46 lignes que le classement des 859 avait rangées en « garde absente ». Deux échelons que le motif du banc ne porte pas : l'écriture mesurée (`geschrieben`), et le droit que la garde lit vraiment (carte `je` de `torWache`). Ce n'est pas un classement de plus : c'est la vérification de celui d'avant, avant publication.",
  teteDuRegistre: K.tete, teteDesSources: process.env.TETE_SOURCES || "(passer TETE_SOURCES=<sha>)",
  anzahl: je.length,
  parUrteil: cpt((x) => x.urteil),
  parControle: cpt((x) => x.controle),
  ecrituresMesurees: je.filter((x) => x.geschrieben && x.geschrieben.length).length,
  resteATrancher: reste.map((x) => ({ porte: x.porte, controle: x.controle, datei: `${x.datei}:${x.zeile}`,
    geschrieben: x.geschrieben, gardeDroit: x.gardeDroit, droitEprouve: x.droitEprouve, warum: x.warum })),
  je,
};
writeFileSync(ziel, JSON.stringify(sortie, null, 1));
console.log("lignes reprises      :", je.length);
console.log("écritures mesurées   :", sortie.ecrituresMesurees);
console.log("par verdict          :", JSON.stringify(sortie.parUrteil, null, 1));
console.log("reste à trancher     :", reste.length);
for (const r of sortie.resteATrancher) console.log(`   · [${r.controle}] ${r.porte} ${r.datei} — ${r.warum}`);
