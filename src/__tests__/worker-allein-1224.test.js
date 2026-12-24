// MA-1 (24.12.2026) — ein Rechen-Worker ist EINE Datei : alles, was er erreicht, liegt darin, auch jeder import() « auf Verlangen ». Im Zug 34 las nurIch1219.js einen Filter,
// neben dem ein import("./repository.js") stand : die ganze App in jedem Worker, der Bau brauchte 14 Go und starb. Diese Garde sagt es in Sekunden, mit dem Weg dorthin.
import { it, expect } from "vitest"; import fs from "node:fs"; import path from "node:path";
import { ERSATZ, LIEST } from "../../scripts/lib/worker-ohne-netz.mjs";
const SRC = path.resolve(__dirname, ".."), rel = (p) => path.relative(SRC, p).split(path.sep).join("/");
const ohneWorte = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[\s;{}(,])\/\/[^\n]*/g, "$1");
const datei = (p) => [p, `${p}.js`, `${p}.jsx`, `${p}/index.js`].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()) || null;
const speicher = new Map();
function importe(p) {
  if (speicher.has(p)) return speicher.get(p); const t = ohneWorte(fs.readFileSync(p, "utf8")), aus = [];
  for (const m of t.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["'](\.{1,2}\/[^"'?]+)["']/g)) { const z = datei(path.resolve(path.dirname(p), m[1])); if (z && /\.jsx?$/.test(z)) { const e = ERSATZ[rel(z)]; aus.push(e ? path.join(SRC, e) : z); } }
  speicher.set(p, aus); return aus;
}
/** Der kürzeste Weg von `start` zu einer Datei der App : Datenschicht (repository.js) oder Schirm (.jsx). */
function weg(start) { const von = new Map([[start, null]]), offen = [start]; while (offen.length) { const p = offen.shift(); if (/(?:^|\/)repository\.js$|\.jsx$/.test(rel(p))) { const w = []; for (let x = p; x; x = von.get(x)) w.unshift(rel(x)); return w.join(" → "); } for (const z of importe(p)) if (!von.has(z)) { von.set(z, p); offen.push(z); } } return null; }
const alle = []; (function lies(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") lies(p); } else if (/[a-z]\.worker\.js$|Worker\.js$/.test(e.name)) alle.push(p); } })(SRC);
const rechnen = alle.filter((p) => rel(p) !== LIEST && /\bonmessage\b|addEventListener\(\s*["']message/.test(fs.readFileSync(p, "utf8")));
it("jeder Rechen-Worker bleibt allein : keine Datenschicht, kein Schirm, auch nicht auf Verlangen", () => { expect(rechnen.length).toBeGreaterThanOrEqual(6); expect(rechnen.map(weg).filter(Boolean)).toEqual([]); });
it("die Lohnrechnung auch : sie steckt in den Workern", () => { expect(["modules/lohn/logic.js", "lib/lohn.js"].map((p) => weg(path.join(SRC, p))).filter(Boolean)).toEqual([]); });
it("die Garde sieht ein import() auf Verlangen", () => { expect(weg(path.join(SRC, "modules/unterkunft/stilleBetten.js"))).toMatch(/^modules\/unterkunft\/stilleBetten\.js → modules\/unterkunft\/repository\.js$/); });
