// Référence stable : ce qui est dans TOUS les relevés donnés (les objets nés des données du moment tombent). node bestand-schnitt.mjs <sortie> <relevé…>
import fs from "node:fs";
const [aus, ...ein] = process.argv.slice(2); const L = ein.map((f) => JSON.parse(fs.readFileSync(f, "utf8"))); const erg = {}; let weg = 0;
const schnitt = (l) => { const s = (l[0] || []).filter((x) => l.every((y) => (y || []).includes(x))); weg += (l[0] || []).length - s.length; return s; };
for (const d of new Set(L.flatMap((x) => Object.keys(x)))) { const M = L.map((x) => x[d]).filter(Boolean); const e = { orte: {}, reiter: {}, leiste: schnitt(M.map((x) => x.leiste)), sichtbar: schnitt(M.map((x) => x.sichtbar).filter(Boolean)) };
  for (const a of ["orte", "reiter"]) for (const id of schnitt(M.map((x) => Object.keys(x[a])))) { const B = M.map((x) => x[a][id]); e[a][id] = B.every(Boolean) ? { titel: schnitt(B.map((b) => b.titel)), knoepfe: schnitt(B.map((b) => b.knoepfe)) } : null; }
  erg[d] = e; const n = Object.values(e.orte).reduce((s, o) => s + (o ? o.titel.length + o.knoepfe.length : 0), 0); console.log(`${d}: ${M.length} relevés, ${Object.keys(e.orte).length} lieux, ${e.sichtbar.length} visibles, ${n} titres et boutons de fiche`); }
console.log(`${weg} libellés écartés (pas dans tous les relevés)`); fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
