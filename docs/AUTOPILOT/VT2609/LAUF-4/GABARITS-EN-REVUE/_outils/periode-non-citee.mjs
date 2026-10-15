#!/usr/bin/env node
// LA QUESTION : un gabarit POSÉ sert-il un geste qui demande une PÉRIODE que sa recette ne règle
// jamais ? — node _outils/periode-non-citee.mjs   (depuis la racine du dépôt)
//
// NÉ D'UN DÉFAUT QUE J'AI FAILLI POSER (15.10.2026). La proposition de CET-S2 pour
// `lohnRepository.freigeben` visait la bonne ancre et gagnait un geste `ok` sans faute nouvelle.
// Mais le mois qui part dans cette porte est celui de l'ÉCRAN (`monat: mk`, LohnBereich.jsx:680) et
// l'atterrissage vaut le mois de l'horloge S'IL PORTE DES DONNÉES, sinon le dernier qui en porte
// (:340-341). Le 2026-12-03 l'écran atterrit donc sur DÉCEMBRE, et deux gestes `refus` demandent
// NOVEMBRE : un clic nu y partait écrire un mois que le geste n'a pas demandé, et un refus attendu
// sur novembre pouvait être ACCEPTÉ sur décembre. **Le juge statique ne voit rien de tout cela** :
// la recette est complète, l'ancre existe, le compte monte. Seul le banc le verrait, et il le verrait
// en rouge. D'où cet instrument : il cherche la même forme ailleurs, AVANT le banc.
//
// IL NE REND PAS UN VERDICT, IL REND UNE LISTE À LIRE. Une période nommée dans l'`eingabe` n'est un
// danger que si l'APP la lit sur l'écran. Trois cas, et seule la source les distingue :
//   (a) la période VOYAGE AVEC L'OBJET cliqué — `monat: monatVon(e)` / `e.dd`
//       (ln/hooks.js:370, :530, :333) : la bonne ligne donne le bon mois, rien à garder ;
//   (b) la période est CALCULÉE par l'app — `...entwurf` de checklisteEntwurf
//       (PhaseCSchirme.jsx:332) : aucune recette ne pourrait la poser, et rien ne la choisit ;
//   (c) la période est TENUE PAR L'ÉCRAN — un pager, un PeriodSwitch, un défaut mémorisé : LÀ, un
//       gabarit qui ne la règle ni ne la VÉRIFIE écrit une autre période que celle du geste.
// Le cas (c) se garde comme la maison le fait déjà : un PREMIER PAS de relecture sur l'élément qui
// porte la CLÉ de la période (`rz-abschluss-schliessen.json`, `rz-abschluss-oeffnen.json`,
// `tor-lohnRepository-freigeben.json` : `{ lies: ".mp .mp-l[title=\"${eingabe.monat}\"]" }`). Période
// fausse = faute BRUYANTE au lieu d'un vert silencieux : règle 3 du PLAN-COMBLEMENT.
//
// SON PREMIER JET ÉTAIT TROP ÉTROIT D'UN CRAN, ET C'EST ÉCRIT ICI. La regexp ne reconnaissait que
// `^(monat|woche|periode|zeitraum|kw|jahr)$` : elle a manqué les SIX gestes `#kontrolle` de
// `lohnkostenRepository.hinterlegen`, qui nomment leur période `periodeKey`. Un nom de clef n'est pas
// un vocabulaire fermé : le test porte désormais sur le nom qui CONTIENT un mot de période.
import { pathToFileURL } from "node:url";
const R = process.cwd();
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { katalogLesen, rezeptFuerGeste } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const kat = katalogLesen(`${R}/scripts/v10/lauf4/ecran/rezepte`);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);

const PER = /(monat|woche|periode|zeitraum|jahr|^kw$|kwKey)/i;
const par = new Map();
let servis = 0;
for (const g of gesten) {
  const rz = rezeptFuerGeste(g, kat.rezepte);
  if (!rz || !rz.rezept || (rz.fehlt && rz.fehlt.length)) continue;
  servis++;
  const e = g.eingabe || {};
  const clefs = Object.keys(e).filter((k) => PER.test(k) && e[k] !== undefined && e[k] !== null);
  if (!clefs.length) continue;
  const txt = JSON.stringify(rz.rezept.schritte);
  // la période voyage dans la recette dès qu'un pas la cite, sous n'importe laquelle de ses clefs
  if (clefs.some((k) => txt.includes("eingabe." + k))) continue;
  const f = rz.rezept.familie;
  if (!par.has(f)) par.set(f, { n: 0, vals: new Set(), ex: [] });
  const o = par.get(f);
  o.n++;
  for (const k of clefs) o.vals.add(`${k}=${typeof e[k] === "object" ? "{…}" : e[k]}`);
  if (o.ex.length < 2) o.ex.push(g.id);
}
const tri = [...par].sort((a, b) => b[1].n - a[1].n);
console.log(`${servis} geste(s) servis par un gabarit du catalogue · ${tri.length} gabarit(s) servent des gestes`);
console.log(`qui nomment une période que la recette ne cite JAMAIS — à lire un par un dans la source de l'appelant :\n`);
for (const [f, o] of tri) {
  console.log(`  ${String(o.n).padStart(3)} geste(s)  ${f}`);
  console.log(`        ${[...o.vals].slice(0, 5).join(" · ")}`);
  console.log(`        ex: ${o.ex.join(" ; ")}`);
}
console.log(`\nJAMAIS UN VERDICT : seul l'appelant dit si la période est tenue par l'écran (cas c, à garder),`);
console.log(`portée par l'objet cliqué (cas a) ou calculée par l'app (cas b). Les trois se lisent dans la source.`);
