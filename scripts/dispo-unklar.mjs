// Toutes les cellules qu'un tour à blanc n'a pas posées dans un champ du plan.
import fs from "node:fs";
import * as XLSX from "xlsx";
import { dispoLesen } from "../src/lib/dispoImport.js";
const [datei, von, bis] = process.argv.slice(2);
const wb = XLSX.read(fs.readFileSync(datei), { type: "buffer" });
const r = dispoLesen(wb, { von, bis });
const arten = new Map();
for (const w of r.wochen) {
  for (const z of w.zellen || []) {
    if (!z) continue;
    const key = `${z.art}|${z.ziel || "-"}|${z.regel || ""}`;
    arten.set(key, (arten.get(key) || 0) + 1);
  }
}
console.log([...arten.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n}\t${k}`).join("\n"));
console.log("---- sans champ (ziel vide ou unbekannt) ----");
const gesehen = new Set();
for (const w of r.wochen) for (const z of w.zellen || []) {
  if (!z || (z.ziel && z.art !== "unbekannt")) continue;
  if (["etikette", "titel", "struktur"].includes(z.art)) continue;
  const t = String(z.wert || "").trim();
  const k = `${z.art}|${t}`;
  if (gesehen.has(k)) continue;
  gesehen.add(k);
  console.log(`${w.blatt.slice(0, 5)} ${z.adresse}\t${z.art}\t${z.regel || ""}\t${JSON.stringify(t).slice(0, 70)}`);
}
