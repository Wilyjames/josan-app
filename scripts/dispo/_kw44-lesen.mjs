//  Lecture à blanc du classeur Dispo (9), onglet KW 44 — AUCUNE écriture.
import { readFileSync, statSync } from "node:fs";
import * as XLSX from "xlsx";
import { dispoLesen } from "../../src/lib/dispoImport.js";
import { wocheZaehlen } from "../../src/lib/dispo/wocheErsetzenPlan.js";

const klassor = process.argv[2];
const mtime = statSync(klassor).mtime;
const wb = XLSX.read(readFileSync(klassor), { type: "buffer" });
console.log(`classeur : ${klassor}\nenregistré le ${mtime.toISOString()}`);
console.log(`onglets (${wb.SheetNames.length}) : ${wb.SheetNames.join(" | ")}`);

const lese = dispoLesen(wb, { von: "2026-10-26", bis: "2026-11-01" });
const wochen = (lese.wochen || []).filter((w) => w.montag === "2026-10-26");
console.log(`\nonglets rendus pour le lundi 2026-10-26 : ${wochen.length}`);
for (const w of wochen) {
  console.log(`\nonglet « ${w.blatt} » — statistik : ${JSON.stringify(w.statistik)}`);
  const z = wocheZaehlen(w.week ? JSON.parse(JSON.stringify(w.week)) : {}, true);
  console.log(`  ${z.kaesten} Kästen, ${z.schichten} Schichten, ${z.personen} affectations, ${z.material} matériels`);
  console.log(`  Baustellen : ${z.baustellen.join(" · ")}`);
  for (const a of w.absenzen || []) console.log(`  ABSENCE lue : ${a.roh}`);
}
