// rouges.mjs <dossier plein/<etiquette>> : liste des fichiers rouges (toutes tranches présentes)
import fs from "node:fs"; import path from "node:path";
const d = process.argv[2]; const out = [];
let tot = 0, ok = 0, ko = 0;
for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".json")).sort()) {
  const r = JSON.parse(fs.readFileSync(path.join(d, f), "utf8"));
  tot += r.numTotalTests; ok += r.numPassedTests; ko += r.numFailedTests;
  for (const t of r.testResults) if (t.status !== "passed") out.push({ tranche: f, fichier: t.name.replace(process.cwd() + "/", ""), n: t.assertionResults.filter((a) => a.status === "failed").length, msg: (t.message || "").slice(0, 150) });
}
console.error(`tests=${tot} verts=${ok} rouges=${ko} fichiersRouges=${out.length}`);
for (const o of out) console.log(o.fichier);
