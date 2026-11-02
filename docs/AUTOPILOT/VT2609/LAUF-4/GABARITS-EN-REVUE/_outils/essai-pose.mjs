// CE QUE LA POSE D'UN GABARIT FERAIT — node _outils/essai-pose.mjs <gabarit.json>...
//
// Avant de poser, on mesure. L'outil copie le catalogue, y ajoute les candidats, rejoue le juge
// et dit, geste par geste : qui devient jouable, qui devient fautif, et SURTOUT ce que chaque
// geste gagné ATTEND (`erwartet.ergebnis`). Un geste qui attend « refus » et qui devient jouable
// est le danger nommé par la règle 3 du PLAN-COMBLEMENT : un faux vert. L'outil ne décide pas,
// il montre — la décision de poser reste à l'écrivain du catalogue.
import { readFileSync, readdirSync, mkdtempSync, copyFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, basename } from "node:path";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const CAT = `${R}/scripts/v10/lauf4/ecran/rezepte`;

const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const parId = new Map(gesten.map((g) => [g.id, g]));
const lauf = (dir) => {
  const kat = katalogLesen(dir);
  const r = pruefeFenster(DREHBUCH_DIR, { katalog: kat.rezepte });
  const m = new Map();
  for (const t of r.tage) for (const e of t.fehler) m.set(e.id, e.fehler);
  return { m, spielbar: r.spielbar, fehler: kat.fehler };
};

const tmp = mkdtempSync(join(tmpdir(), "katalog-"));
for (const f of readdirSync(CAT).filter((n) => n.endsWith(".json"))) copyFileSync(join(CAT, f), join(tmp, f));
const avant = lauf(CAT);
for (const p of process.argv.slice(2)) {
  const r = JSON.parse(readFileSync(p, "utf8"));
  writeFileSync(join(tmp, `${r.familie}.json`), readFileSync(p));
  console.log(`candidat : ${basename(p)} — familie ${r.familie}, toren ${JSON.stringify(r.toren)}`);
}
const apres = lauf(tmp);
for (const f of apres.fehler) console.log(`  GABARIT REFUSÉ PAR LE CATALOGUE : ${f}`);

const gagnes = [...avant.m.keys()].filter((id) => !apres.m.has(id));
const perdus = [...apres.m.keys()].filter((id) => !avant.m.has(id));
console.log(`\njouables ${avant.spielbar} -> ${apres.spielbar} ; devenus jouables ${gagnes.length} ; DEVENUS FAUTIFS ${perdus.length}`);
const att = (id) => { const g = parId.get(id); return (g && g.erwartet && g.erwartet.ergebnis) || "?"; };
for (const id of gagnes) console.log(`  + ${att(id) === "ok" ? "ok    " : att(id).toUpperCase().padEnd(6)} ${id}`);
for (const id of perdus) console.log(`  REGRESSION ${id} : ${(apres.m.get(id) || []).join(" | ").slice(0, 160)}`);
const refus = gagnes.filter((id) => att(id) !== "ok");
console.log(`\nGESTES GAGNÉS QUI N'ATTENDENT PAS « ok » : ${refus.length}`
  + (refus.length ? " — chacun est un faux vert POSSIBLE : il faut montrer que le refus viendrait bien de la PORTE, pas d'un bouton désactivé" : ""));
