// Sonde jetable : ou se trouvent, dans le code, les textes affiches sans tt() ?
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join, relative } from "node:path";

const LISTE = readFileSync(process.argv[2], "utf8").split("\n").map((s) => s.trim()).filter(Boolean);
const fichiers = [];
(function marche(d) {
  for (const n of readdirSync(d)) {
    if (n === "__tests__" || n === "assets" || n === "node_modules") continue;
    const p = join(d, n);
    if (statSync(p).isDirectory()) marche(p);
    else if (/\.(jsx?|mjs)$/.test(n) && !/i18n/.test(n)) fichiers.push(p);
  }
})(resolve(process.cwd(), "src"));

const parFichier = new Map();
let introuvables = 0;
for (const s of LISTE) {
  let trouve = false;
  for (const f of fichiers) {
    const lignes = readFileSync(f, "utf8").split("\n");
    for (let i = 0; i < lignes.length; i++) {
      const l = lignes[i];
      if (!l.includes(s.slice(0, Math.min(38, s.length)))) continue;
      trouve = true;
      const cle = relative(process.cwd(), f);
      if (!parFichier.has(cle)) parFichier.set(cle, []);
      parFichier.get(cle).push([i + 1, s.slice(0, 52)]);
      break;
    }
    if (trouve) break;
  }
  if (!trouve) introuvables++;
}
for (const [f, l] of [...parFichier.entries()].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`\n${f}  (${l.length})`);
  for (const [n, s] of l.slice(0, 6)) console.log(`   ${String(n).padStart(6)} · ${s}`);
  if (l.length > 6) console.log(`   … et ${l.length - 6} autres`);
}
console.log(`\n${introuvables} introuvables dans le code (textes composes)`);
