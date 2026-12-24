// Usage : node scripts/wily-1224/umbenennen.mjs [src/…]  — change le nom de l'assistant dans les TEXTES (chaînes, gabarits, JSX), jamais dans le code ni les commentaires.
import fs from "node:fs"; import path from "node:path"; import { wily } from "./regel.mjs"; import { texte } from "./texte.mjs";
const ROOT = path.resolve(import.meta.dirname, "../.."), AB = path.resolve(ROOT, process.argv[2] || "src"), NUR_TESTS = process.argv.includes("--tests"), PROBE = process.argv.includes("--probe");
const roh = (t, datei) => wily(t.replace(/\\n(?=Josan)/g, "\\n\u0001"), datei).replace(/\u0001/g, "");
let zahl = 0; const dateien = [];
const lauf = (p) => {
  if (fs.statSync(p).isDirectory()) { for (const n of fs.readdirSync(p)) if (n !== "node_modules") lauf(path.join(p, n)); return; }
  if (!/\.(jsx?|mjs)$/.test(p) || /\.gen\.js$/.test(p)) return; const rel = path.relative(ROOT, p).replace(/\\/g, "/"), test = /__tests__|\.test\./.test(rel); if (test !== NUR_TESTS) return;
  const alt = fs.readFileSync(p, "utf8"); if (!alt.includes("Josan")) return; let t = alt;
  for (const [a, e] of texte(alt)) { const x = alt.slice(a, e), y = x.includes("Josan") ? roh(x, rel) : x; if (y !== x) { t = t.slice(0, a) + y + t.slice(e); zahl += 1; } }
  if (t !== alt) { dateien.push(rel); if (!PROBE) fs.writeFileSync(p, t); }
};
lauf(AB); console.log(`${zahl} Texte in ${dateien.length} Dateien`); if (PROBE) console.log(dateien.join("\n"));
