#!/usr/bin/env node
// Team MA (B1) — ordre de B (08.11, décision de A x6bc) : la feuille Team MA reste le module propre,
// sous .maapp, classes `mx-team-*` (le préfixe `mx-tm` est pris par la palette MA : ma-app.js
// `.maapp .mx-tm`), et ses jetons sont RAMENÉS AUX JETONS MA.
//  · une couleur Team prend le jeton MA le plus proche quand chaque canal est à ≤ TOL (24, la
//    tolérance de la porte ecart.cjs : la capture ne bouge pas) ET que sa valeur sombre tient :
//      texte  : blanc posé sur une couleur → jeton fixe (sombre = clair) ; sinon contraste ≥ 4,5
//               sur les deux surfaces sombres (#1B222D, #232C39) ;
//      fest, schatten, et une surface colorée qui ne bascule pas → jeton fixe ;
//      surface ou ligne qui bascule → n'importe quel jeton MA ;
//    les couleurs translucides (rgba) ne se ramènent pas ;
//  · sinon une couleur DÉDIÉE `--mx-team-<rôle>-<n>`, DÉDOUBLONNÉE : une valeur claire + une
//    valeur sombre = un seul jeton (règle de Wilfrid, 03:40Z), quel que soit le rôle.
// Entrées : team-tokens.json (sortie de farben-zu-jetons.cjs, préfixe mx-tm) et ma-jetons-werte.json
// (ma-jetons-werte.cjs). Réécrit sur place : la feuille, les JSX, team-tokens.css/.json,
// team-abteilungen.css, gesendetGruppen.js, les tests du module. Idempotent (sans `mx-tm` rien ne change).
// Usage : node src/modules/maTeamB1/werkzeug/auf-ma-jetons.cjs
const fs = require("fs"); const path = require("path");
const M = path.resolve(__dirname, ".."); const TOL = 24;
const lies = (f) => fs.readFileSync(path.join(M, f), "utf8");
const alt = JSON.parse(lies("team-tokens.json"));
if (!alt.some((j) => j.name.startsWith("--mx-tm-") || j.alt)) { console.log("déjà fait"); process.exit(0); }
const MA = Object.entries(JSON.parse(lies("werkzeug/ma-jetons-werte.json"))).filter(([n]) => n !== "--voile-fin");
const rgba = (s) => { s = s.toLowerCase(); if (s[0] === "#") { let h = s.slice(1); if (h.length <= 4) h = [...h].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1); }
  const n = s.replace(/rgba?\(|\)/g, "").split(/[,\s/]+/).filter(Boolean).map(Number); return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1]; };
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const abst = (a, b) => Math.max(...[0, 1, 2].map((i) => Math.abs(a[i] - b[i])));
const fix = (w) => abst(w.hell, w.dunkel) <= TOL;
function maJeton(j) {
  const h = rgba(j.hell), d = rgba(j.dunkel); if (h[3] < 1) return null;
  const bleibt = abst(h, d) === 0;
  const ok = (w) => {
    if (j.rolle === "texte") return lum(h) >= 0.85 ? fix(w) : [[27, 34, 45], [35, 44, 57]].every((f) => kontrast(w.dunkel, f) >= 4.5);
    if (j.rolle === "fest" || j.rolle === "schatten" || bleibt) return fix(w);
    return true;
  };
  const k = MA.filter(([, w]) => w.hell[3] === 1 && abst(h, w.hell) <= TOL && ok(w)).sort((a, b) => abst(h, a[1].hell) - abst(h, b[1].hell));
  return k.length ? k[0][0] : null;
}
const neu = new Map(); const umbenennen = {}; let n = 0;
for (const j of alt) {
  const ziel = j.palette ? j.name : maJeton(j);
  const key = ziel || `${j.hell}|${j.dunkel}`;
  if (!neu.has(key)) neu.set(key, { name: ziel || `--mx-team-${j.rolle}-${++n}`, hell: j.hell, dunkel: ziel ? null : j.dunkel, rolle: j.rolle, palette: !!ziel, alt: [] });
  neu.get(key).alt.push(j.name); umbenennen[j.name] = neu.get(key).name;
}
const NAMEN = Object.keys(umbenennen).sort((a, b) => b.length - a.length);
const RE = new RegExp(`(${NAMEN.map((x) => x.replace(/[-]/g, "\\-")).join("|")})(?![\\w-])`, "g");
const umschreiben = (s) => s.replace(RE, (m) => umbenennen[m]).replace(/--mx-tm-abt-/g, "--mx-team-abt-")
  .replace(/(?<![\w-])mx-tm-(?=[\w])/g, "mx-team-").replace(/(?<![\w-])mx-tm(?![\w-])/g, "mx-team");
const DATEIEN = ["team-maquette.css", "team-abteilungen.css", "gesendetGruppen.js", "TeamGesendet.jsx", "KONVERSION.md",
  ...fs.readdirSync(path.join(M, "brut")).map((f) => "brut/" + f), ...fs.readdirSync(path.join(M, "__tests__")).map((f) => "__tests__/" + f)];
for (const f of DATEIEN) { const s = lies(f), t = umschreiben(s); if (s !== t) fs.writeFileSync(path.join(M, f), t); }
const eigene = [...neu.values()].filter((j) => !j.palette);
fs.writeFileSync(path.join(M, "team-tokens.css"), "/* Team MA (B1) — couleurs DÉDIÉES (absentes des jetons MA), dédoublonnées : une valeur claire + une sombre = un jeton.\n"
  + "   Produit par werkzeug/auf-ma-jetons.cjs ; les autres couleurs de la feuille sont des jetons MA (team-tokens.json, palette: true). */\n"
  + `.maapp .mx-team{${eigene.map((j) => `${j.name}:${j.hell}`).join(";")}}\n`
  + `[data-theme=dark] .maapp .mx-team{${eigene.map((j) => `${j.name}:${j.dunkel}`).join(";")}}\n`);
fs.writeFileSync(path.join(M, "team-tokens.json"), JSON.stringify([...neu.values()], null, 1) + "\n");
const ma = [...neu.values()].filter((j) => j.palette);
console.log(`OK ${alt.length} jetons Team → ${ma.length} jetons MA (${ma.reduce((s, j) => s + j.alt.length, 0)} couleurs) + ${eigene.length} dédiés`);
