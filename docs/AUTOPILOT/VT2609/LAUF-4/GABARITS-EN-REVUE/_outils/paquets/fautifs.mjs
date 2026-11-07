// LES GESTES EN FAUTE D'UNE PORTE — le bon dénominateur d'un gabarit.
// Un gabarit ne sert pas « tous les gestes » d'une porte : il sert ceux qui sont EN FAUTE
// (« aucune recette d'écran », « essai interdit sans ancre »). Juger une clef sur l'union de tous
// les gestes est trop laxiste ; la juger sur leur intersection est trop sévère — les variantes de
// refus portent une eingabe minimale par dessein. On mesure donc sur les fautifs, et sur eux seuls.
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href).then(async (m) => ({ ...(await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href)), katalogLesen: m.katalogLesen }));
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const kat = katalogLesen(`${R}/scripts/v10/lauf4/ecran/rezepte`);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const parGeste = new Map(gesten.map((g) => [g.id, g]));
const res = pruefeFenster(DREHBUCH_DIR, { katalog: kat.rezepte });
const out = {};
for (const t of res.tage) for (const e of t.fehler) {
  const g = parGeste.get(e.id); if (!g || !g.tor) continue;
  if (!e.fehler.some((m) => /^aucune recette d'écran|^essai interdit sans ancre/.test(m))) continue;
  (out[g.tor] = out[g.tor] || []).push({ id: g.id, eingabe: g.eingabe || {}, attendu: (g.erwartet || {}).ergebnis });
}
writeFileSync(`${process.argv[2]}/fautifs.json`, JSON.stringify(out));
console.log(`${Object.keys(out).length} portes · ${Object.values(out).reduce((a, b) => a + b.length, 0)} gestes en faute`);
