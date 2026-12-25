// 25.12.2026 (S2) — « \b » vor ä, ö, ü greift in JavaScript nie nach einem Leerzeichen : « Änder das Kennzeichen » wurde von /\b(?:setz|änder)/ nicht erkannt.
// Der Umbau : \b(?:…|änder) → (?:\b|\B(?=[äöüÄÖÜ]))(?:…|änder). Nullbreit, ohne Lookbehind. Wiederholbar : schon umgebaute Stellen bleiben.
// Aufruf : node scripts/wily-tafel-1225/umlaut.mjs [--pruefen] ; die Ordner stehen unten.
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
export const ORDNER = ["src/modules/assistent", "src/lib/assistent"];
const UML = /[äöüÄÖÜ]/;
/** Kann das, was ab i steht, mit einem Umlaut beginnen? Steigt in Gruppen und Klassen hinab. */
function beginnt(s, i) {
  if (UML.test(s[i] || "")) return true;
  if (s[i] === "[") { const e = s.indexOf("]", i); return e > 0 && s[i + 1] !== "^" && UML.test(s.slice(i, e)); }
  if (s[i] !== "(") return false;
  let j = i + 1; if (s[j] === "?") { if (s[j + 1] !== ":") return false; j += 2; }
  let tiefe = 0, neu = true;
  for (; j < s.length; j += 1) { const c = s[j]; if (c === "\n") return false;
    if (neu && tiefe === 0) { neu = false; if (beginnt(s, j)) return true; }
    if (c === "\\") { j += 1; continue; } if (c === "[") { const e = s.indexOf("]", j); if (e < 0) return false; j = e; continue; }
    if (c === "(") tiefe += 1; else if (c === ")") { if (tiefe === 0) return false; tiefe -= 1; } else if (c === "|" && tiefe === 0) neu = true; }
  return false;
}
export function umbauen(s) {
  let aus = "", n = 0;
  for (let i = 0; i < s.length; i += 1) {
    if (s[i] !== "\\") { aus += s[i]; continue; }
    const zwei = s[i + 1] === "\\", b = i + (zwei ? 2 : 1);
    if (s[b] === "b" && s[b + 1] !== "|" && beginnt(s, b + 1)) { const q = zwei ? "\\\\" : "\\"; aus += `(?:${q}b|${q}B(?=[äöüÄÖÜ]))`; n += 1; i = b; continue; }
    aus += s.slice(i, b + (zwei ? 0 : 1)); i = zwei ? b - 1 : b;
  }
  return { text: aus, n };
}
export function dateien(o) { return fs.readdirSync(o, { withFileTypes: true }).flatMap((d) => { const p = path.join(o, d.name); return d.isDirectory() ? (d.name === "__tests__" ? [] : dateien(p)) : /\.jsx?$/.test(d.name) && !/\.gen\.js$/.test(d.name) ? [p] : []; }); }
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const nur = process.argv.includes("--pruefen"); let n = 0, f = 0;
  for (const p of ORDNER.flatMap(dateien)) { const s = fs.readFileSync(p, "utf8"), r = umbauen(s); if (!r.n) continue; n += r.n; f += 1; if (nur) console.log(`${p}: ${r.n}`); else fs.writeFileSync(p, r.text); }
  console.log(`${n} Stellen in ${f} Dateien${nur ? "" : " umgebaut"}`); if (nur && n) process.exitCode = 1;
}
