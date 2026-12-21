// Fusionne les fragments docs/audit-1216/lecture-2/<lot>.json en docs/audit-1216/registre-lecture-2.json.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const D = "docs/audit-1216/lecture-2";
const out = { fichiers: {} };
for (const n of readdirSync(D).filter((x) => /^[A-Z]\d*\.json$/.test(x)).sort()) {
  const R = JSON.parse(readFileSync(`${D}/${n}`, "utf8")).fichiers || {};
  for (const [f, e] of Object.entries(R)) {
    const c = (out.fichiers[f] ||= { lignes: e.lignes, tranches: [] });
    c.tranches.push(...e.tranches);
    c.tranches.sort((a, b) => a[0] - b[0]);
  }
}
writeFileSync("docs/audit-1216/registre-lecture-2.json", JSON.stringify(out, null, 1) + "\n");
console.log(`registre : ${Object.keys(out.fichiers).length} fichiers`);
