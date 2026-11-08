#!/usr/bin/env node
// CHAQUE COULEUR ÉCRITE DEVIENT UN JETON (08.11.2026, B1 — ajout à l'outil commun).
// Règle de la maison : aucune couleur en dur dans une règle ni dans le JSX. Une feuille
// convertie (css-praefix) et ses JSX bruts (html-zu-jsx) gardent les couleurs du
// prototype ; ce script les remplace, occurrence par occurrence, par `var(--<p>-<rôle>-<n>)`
// et écrit la table des jetons, avec leur valeur CLAIRE (la couleur d'origine, à l'identique)
// et leur valeur SOMBRE ([data-theme=dark]).
//
// Le rôle vient de la propriété : texte (color, fill, stroke…), flaeche (background,
// variables locales de fond), linie (border, outline), schatten (box/text-shadow), fest
// (variables posées en JSX : teintes d'avatar et d'icône, les mêmes dans les deux modes).
// Valeur sombre, par règle (jamais à la main) :
//  · texte  : la teinte gardée, la luminosité inversée, puis éclaircie jusqu'à un contraste
//             ≥ 4,5 sur la surface sombre la plus claire (--flaeche-hoch) ; le blanc reste blanc
//             (il est posé sur une couleur) ;
//  · flaeche: un fond clair (L > 0,85) devient la surface sombre teintée de 12 % ; #fff = --flaeche ;
//             un fond coloré reste ;
//  · linie  : une ligne claire devient --linie teintée ; un voile sombre devient un voile clair ;
//  · schatten, fest : inchangés.
// Une couleur qui existe déjà dans la palette (ma-app-tokens.json, même hex) prend SON jeton.
//
// Usage : node scripts/maquette/farben-zu-jetons.cjs --css <feuille.css> --jsx <a.jsx,b.jsx>
//           --praefix mx-tm --scope ".maapp .mx-tm" --palette <ma-app-tokens.json>
//           --tokens-css <sortie.css> --tokens-json <sortie.json>
const fs = require("fs");
const postcss = require(require("path").join(__dirname, "../../node_modules/postcss"));

const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, "")] = process.argv[i + 1];
for (const k of ["css", "praefix", "scope", "tokens-css", "tokens-json"]) if (!A[k]) { console.error("manque --" + k); process.exit(2); }
const DUNKEL = { flaeche: [27, 34, 45], flaecheHoch: [35, 44, 57], linie: [40, 50, 63], tinte: [228, 234, 242] };

// ---------- couleurs ----------
const NAMEN = { white: [255, 255, 255, 1], black: [0, 0, 0, 1] };
const FARBE_RE = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^)]*\)|(?<![\w-])(?:white|black)(?![\w-])/g;
function lesen(s) {
  s = s.toLowerCase();
  if (NAMEN[s]) return NAMEN[s].slice();
  if (s[0] === "#") {
    let h = s.slice(1); if (h.length <= 4) h = [...h].map((c) => c + c).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
  }
  const n = s.replace(/rgba?\(|\)/g, "").split(/[,\s/]+/).filter(Boolean).map(Number);
  return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1];
}
const hex2 = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0");
const schreiben = ([r, g, b, a]) => a >= 1 ? `#${hex2(r)}${hex2(g)}${hex2(b)}` : `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${+a.toFixed(3)})`;
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  return [h, s, l];
}
function rgb([h, s, l]) {
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
const mischen = (c, d, w) => [0, 1, 2].map((i) => c[i] * w + d[i] * (1 - w));
const istVoileDunkel = (c) => c[3] < 1 && lum(c) < 0.05;

function dunkel(c, rolle) {
  const [r, g, b, a] = c, L = hsl(c)[2];
  if (rolle === "fest" || rolle === "schatten") return c;
  if (rolle === "texte") {
    if (L > 0.92) return c;                                   // blanc posé sur une couleur
    const [h, s] = hsl(c); let l = Math.max(1 - L, 0.55), x = rgb([h, s, l]);
    while (kontrast(x, DUNKEL.flaecheHoch) < 4.5 && l < 0.98) { l += 0.02; x = rgb([h, s, l]); }
    return [...x, a];
  }
  if (istVoileDunkel(c)) return [...DUNKEL.tinte, a];          // voile d'encre → voile clair
  if (rolle === "flaeche") {
    if (r === 255 && g === 255 && b === 255) return [...DUNKEL.flaeche, a];
    if (L > 0.85) return [...mischen([r, g, b], DUNKEL.flaeche, 0.12), a];
    return c;
  }
  if (rolle === "linie") return L > 0.7 ? [...mischen([r, g, b], DUNKEL.linie, 0.15), a] : c;
  return c;
}

function rolleVon(prop) {
  const p = prop.toLowerCase();
  if (/^(color|fill|stroke|caret-color|-webkit-text-fill-color|text-decoration-color|column-rule-color)$/.test(p)) return "texte";
  if (/shadow/.test(p)) return "schatten";
  if (/^(border|outline)/.test(p)) return "linie";
  return "flaeche";
}

// ---------- palette ----------
const palette = new Map();
if (A.palette) {
  const t = JSON.parse(fs.readFileSync(A.palette, "utf8"));
  for (const f of [...(t.farben || [])]) if (f.hex && f.jeton) palette.set(f.hex.toLowerCase(), { jeton: f.jeton, gruppe: f.gruppe });
}
//  La palette prête SES teintes fixes (nuit, or, statut : ordre de B, « quand l'équivalent existe ») ;
//  les surfaces et l'encre (Text, Fläche) restent des jetons Team : #fff y est tantôt un fond,
//  tantôt le texte blanc posé sur une pastille, et ne doit pas suivre --flaeche en sombre.
const PALETTE_GRUPPEN = ["Schale", "Gold", "Status"];
const palettePasst = (p) => p && PALETTE_GRUPPEN.includes(p.gruppe);

// ---------- remplacement ----------
const jetons = new Map();   // clé rôle|couleur → { name, hell, dunkel, rolle, palette }
let n = 0;
function jeton(roh, rolle) {
  const c = lesen(roh), hell = schreiben(c), key = rolle + "|" + hell;
  if (!jetons.has(key)) {
    const p = c[3] >= 1 && palette.get(hell), pal = palettePasst(p) && p.jeton;
    jetons.set(key, { name: pal || `--${A.praefix}-${rolle}-${++n}`, hell, dunkel: pal ? null : schreiben(dunkel(c, rolle)), rolle, palette: !!pal, quelle: roh });
  }
  return `var(${jetons.get(key).name})`;
}

const root = postcss.parse(fs.readFileSync(A.css, "utf8"));
//  Une variable CSS (--ink, --green…) prend le rôle de ses USAGES : var(--x) dans une propriété
//  de texte → texte ; sinon le rôle le plus fréquent ; jamais utilisée → flaeche.
const nutzung = new Map();
root.walkDecls((d) => {
  for (const m of d.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
    const r = d.prop.startsWith("--") ? null : rolleVon(d.prop); if (!r) continue;
    const z = nutzung.get(m[1]) || {}; z[r] = (z[r] || 0) + 1; nutzung.set(m[1], z);
  }
});
const varRolle = (name) => {
  const z = nutzung.get(name); if (!z) return "flaeche";
  if (z.texte) return "texte";
  return Object.entries(z).sort((x, y) => y[1] - x[1])[0][0];
};
root.walkDecls((d) => {
  const rolle = d.prop.startsWith("--") ? varRolle(d.prop) : rolleVon(d.prop);
  d.value = d.value.replace(FARBE_RE, (m) => jeton(m, rolle));
});
fs.writeFileSync(A.css, root.toString());

for (const f of (A.jsx || "").split(",").filter(Boolean)) {
  const src = fs.readFileSync(f, "utf8").replace(/("--[\w-]+": )"(#[0-9a-fA-F]{3,8})"/g, (_, k, v) => `${k}"${jeton(v, "fest")}"`)
    .replace(/(\b(?:color|background|backgroundColor|borderColor): )"(#[0-9a-fA-F]{3,8})"/g, (_, k, v) => `${k}"${jeton(v, k.startsWith("color") ? "texte" : "flaeche")}"`);
  fs.writeFileSync(f, src);
}

const eigene = [...jetons.values()].filter((j) => !j.palette);
const css = `/* AUTO — jetons Team (scripts/maquette/farben-zu-jetons.cjs). Valeur claire = couleur d'origine ; sombre = règle du script. */\n`
  + `${A.scope}{${eigene.map((j) => `${j.name}:${j.hell}`).join(";")}}\n`
  + `[data-theme=dark] ${A.scope}{${eigene.map((j) => `${j.name}:${j.dunkel}`).join(";")}}\n`;
fs.writeFileSync(A["tokens-css"], css);
fs.writeFileSync(A["tokens-json"], JSON.stringify([...jetons.values()], null, 1) + "\n");
console.log(`OK ${jetons.size} jetons (${eigene.length} Team, ${jetons.size - eigene.length} de la palette)`);
