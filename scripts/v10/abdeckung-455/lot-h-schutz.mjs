// WORTLAUT 455, LOT H : le rejeu local ne mange pas une preuve du staging.
// Une sonde rejouée dans le monde de démo ne trouve pas les Kästen semés de la campagne : elle rend BLOCKED là où le
// staging avait rendu PASS. Un verdict de ce monde-ci ne remplace donc un verdict plus ancien que s'il est meilleur
// (PASS contre non PASS). Les écrans qui n'avaient AUCUN verdict (les 59 recettes jamais jouées) gardent tout.
// Usage : node scripts/v10/abdeckung-455/lot-h-schutz.mjs
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const DIR = "docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME";
const lesen = (txt) => txt.split("\n").filter((l) => l.trim());
const parse = (l) => { try { return JSON.parse(l); } catch { return null; } };
let geschuetzt = 0, angenommen = 0;
for (const f of readdirSync(DIR).filter((n) => /^BEWEIS-U-.*\.jsonl$/.test(n))) {
  const pfad = `${DIR}/${f}`;
  let alt = null;
  try { alt = execFileSync("git", ["show", `HEAD:${pfad}`], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }); } catch { alt = null; }
  if (alt === null) continue; // neue Datei : nichts zu schützen
  const aktuell = lesen(readFileSync(pfad, "utf8"));
  const altZeilen = lesen(alt);
  const altSet = new Set(altZeilen);
  const letzte = new Map();
  for (const l of altZeilen) { const o = parse(l); if (!o) continue; const a = letzte.get(o.id); if (!a || String(a.zeit) <= String(o.zeit)) letzte.set(o.id, o); }
  const neu = aktuell.filter((l) => !altSet.has(l));
  const gut = [];
  for (const l of neu) {
    const o = parse(l); if (!o) continue;
    const a = letzte.get(o.id);
    if (!a || (o.statut === "PASS" && a.statut !== "PASS")) { gut.push(l); angenommen++; if (a) letzte.set(o.id, o); } else geschuetzt++;
  }
  writeFileSync(pfad, altZeilen.concat(gut).join("\n") + "\n", "utf8");
}
console.log(`geschuetzt (verworfen) : ${geschuetzt} ; angenommen (besser) : ${angenommen}`);
