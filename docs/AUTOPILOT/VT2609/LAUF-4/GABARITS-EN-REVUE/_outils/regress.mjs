// Compare deux catalogues geste par geste : node regress.mjs <avant> <après>
import { pathToFileURL } from "node:url";
const R = process.cwd();
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const { DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const lauf = (dir) => { const kat = katalogLesen(dir); const m = new Map(); const r = pruefeFenster(DREHBUCH_DIR, { katalog: kat.rezepte });
  for (const t of r.tage) for (const e of t.fehler) m.set(e.id, e.fehler); return { m, spielbar: r.spielbar }; };
const A = lauf(process.argv[2]), B = lauf(process.argv[3]);
const cat = (x) => x.replace(/[«(:].*$/, "").trim().slice(0, 40);
const neu = [], mehr = [], gewonnen = [];
for (const [id, f] of B.m) { if (!A.m.has(id)) neu.push(`${id} : ${f.join(" | ")}`); else { const a = new Set(A.m.get(id).map(cat)); const n = f.filter((x) => !a.has(cat(x))); if (n.length) mehr.push(`${id} : ${n.join(" | ")}`); } }
for (const id of A.m.keys()) if (!B.m.has(id)) gewonnen.push(id);
console.log(`jouables ${A.spielbar} -> ${B.spielbar} ; devenus jouables ${gewonnen.length} ; DEVENUS FAUTIFS ${neu.length} ; fautes nouvelles sur gestes déjà fautifs ${mehr.length}`);
for (const x of neu) console.log("  REGRESSION " + x);
for (const x of mehr) console.log("  nouvelle faute " + x);
