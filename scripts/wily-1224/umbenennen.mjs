// Usage : node scripts/wily-1224/umbenennen.mjs [src/…]  — change le nom de l'assistant dans les TEXTES (chaînes, gabarits, JSX), jamais dans le code ni les commentaires.
import fs from "node:fs"; import path from "node:path"; import { parse } from "@babel/parser"; import { wily } from "./regel.mjs";
const ROOT = path.resolve(import.meta.dirname, "../.."), AB = path.resolve(ROOT, process.argv[2] || "src"), NUR_TESTS = process.argv.includes("--tests"), PROBE = process.argv.includes("--probe");
/** Les textes d'un fichier : [début, fin, texte brut]. */
export function texte(src) {
  const aus = [], st = [parse(src, { sourceType: "module", plugins: ["jsx"], errorRecovery: true }).program];
  while (st.length) {
    const n = st.pop(); if (!n || typeof n !== "object") continue; if (Array.isArray(n)) { st.push(...n); continue; }
    if (["StringLiteral", "TemplateElement", "JSXText"].includes(n.type)) aus.push([n.start, n.end]);
    for (const k in n) if (!/^(loc|extra|errors|.*[cC]omments)$/.test(k) && n[k] && typeof n[k] === "object") st.push(n[k]);
  }
  return aus.sort((a, b) => b[0] - a[0]);
}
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
