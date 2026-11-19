// T44.9 — zones mortes : jetons visibles (ancres, testid, titres Sec, tt("…")) du code mort, cherchés dans le code vivant.
import fs from "node:fs"; import path from "node:path";
const R = process.argv[2]; const APP = fs.readFileSync(path.join(R, "src/legacy/App.jsx"), "utf8").split("\n");
const fin = (a) => { // fin d'une fonction : première ligne "}" en colonne 0 après a
  for (let i = a; i < APP.length; i++) if (/^}/.test(APP[i])) return i + 1; return APP.length; };
const deb = (re) => APP.findIndex((l) => re.test(l)) + 1;
const Z = [
  ["Z1 MaProfil", deb(/^export function MaProfil\(/)],
  ["Z3 MaUnterkunftPanel", deb(/^function MaUnterkunftPanel\(/)],
  ["Z4 MaFahrgemeinschaftPanel", deb(/^function MaFahrgemeinschaftPanel\(/)],
  ["Z6 MaStunden", deb(/^function MaStunden\(/)],
].map(([n, a]) => [n, a, fin(a)]);
// Z2 : partie {sichtbar&&…} de MaFahrzeugPanel ; Z8 : AntragModal pour krank/gespraech/sonstige/vorschuss
const fz = deb(/^function MaFahrzeugPanel\(/); const s2 = APP.findIndex((l, i) => i >= fz && /\{sichtbar&&<Sec/.test(l)) + 1;
Z.push(["Z2 MaFahrzeugPanel (sichtbar)", s2, fin(fz)]);
const am = deb(/^function AntragModal\(/); const k8 = APP.findIndex((l, i) => i >= am && /\{typ==="krank"&&<>/.test(l)) + 1; const t8 = APP.findIndex((l, i) => i >= am && /\{typ==="tausch"&&<>/.test(l)); Z.push(["Z8 AntragModal (branches krank/gespraech/sonstige/vorschuss)", k8, t8]);
const tot = new Set(); for (const [, a, b] of Z) for (let i = a; i <= b; i++) tot.add(i);
const vivApp = APP.filter((_, i) => !tot.has(i + 1)).join("\n");
const liste = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === "__tests__" || e.name === "node_modules" ? [] : liste(path.join(d, e.name))) : /\.(jsx?|mjs)$/.test(e.name) && !/\.test\./.test(e.name) ? [path.join(d, e.name)] : []);
const vivant = liste(path.join(R, "src")).filter((f) => !f.endsWith("legacy/App.jsx")).map((f) => fs.readFileSync(f, "utf8")).join("\n") + "\n" + vivApp;
const jetons = (txt) => { const out = new Map(); const add = (k, v) => { if (v && v.length > 2) out.set(k + v, [k, v]); };
  for (const m of txt.matchAll(/data-anker=["{`']+([^"'`}]+)/g)) add("anker:", m[1]);
  for (const m of txt.matchAll(/data-testid=["{`']+([^"'`}]+)/g)) add("testid:", m[1]);
  for (const m of txt.matchAll(/<Sec[^>]*?\bt=(?:\{tt\()?["'`]([^"'`]+)/g)) add("titre:", m[1]);
  for (const m of txt.matchAll(/\btt\(\s*["'`]([^"'`$]{6,})["'`]\s*\)/g)) add("texte:", m[1]);
  return [...out.values()]; };
const res = {};
for (const [n, a, b] of Z) { const t = APP.slice(a - 1, b).join("\n");
  const j = jetons(t); const morts = j.filter(([k, v]) => !vivant.includes(v));
  res[n] = { lignes: `${a}-${b}`, jetons: j.length, absentsDuVivant: morts.map(([k, v]) => k + v) }; }
console.log(JSON.stringify(res, null, 1));
