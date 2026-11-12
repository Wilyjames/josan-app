// ============================================================
//  M1.ba-02 · 12.11.2026 — FILTRE TRANSITIF DES BANCS NAVIGATEUR.
//  Règle (M1, 09:32Z) : l'exclusion « playwright, chromium, puppeteer,
//  executablePath, CHROME_PATH » suit aussi les imports relatifs TRANSITIFS
//  (un banc peut passer par un aide, par exemple _welt.mjs).
//  Usage : depuis la racine de l'arbre, une liste de fichiers sur stdin :
//    git ls-files 'src/**/*.test.*' | node travail/outils/filtre-transitif.mjs
//  Sortie : une ligne « NAV: <banc> → <chaîne d'imports> » par banc touché,
//  puis le total. Options :
//    --propres  n'écrit QUE les fichiers non touchés (à passer à vitest run).
//  Suit : import … from "./x", import("./x"), require("./x"), import "./x" ;
//  résout .js, .mjs, .jsx, /index.js ; ignore node_modules (le motif est
//  cherché dans NOS fichiers). Faux positifs possibles (le mot seul, par
//  exemple un nom de champ) : on les lit, on ne les court pas sans le piège.
//  12.11.2026 · M2.chef-serveur-2 (trou t34-a, bus …wrzp) : suit AUSSI les SOUS-PROCESSUS. Un fichier
//  qui charge child_process (ou execa) et PASSE à spawn/exec/execFile/fork/execa (ou à une fonction
//  qui les enveloppe) un chemin .mjs/.js/.cjs/.sh existant — en littéral, par constante, path.join/
//  resolve de littéraux, ou par la liste d'un it.each / for…of — est jugé par ce script, transitivement.
//  Un script seulement LU (readFileSync) ne compte pas. La chaîne s'affiche « ⇒ » (spawn) au lieu de
//  « → » (import). Motif élargi : pw-browsers, google-chrome, headless_shell.
//  Toujours lancer la suite elle-même sous le lanceur-piège de M2 (N=0).
// ============================================================
import fs from "node:fs"; import path from "node:path";
const RE = /playwright|chromium|puppeteer|executablePath|CHROME_PATH|pw-browsers|google-chrome|headless_shell/;
const IMP = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\s*\(\s*|^\s*import\s*)["'`](\.{1,2}\/[^"'`]+)["'`]/gm;
const SUB = /(?:from\s*|require\s*\(\s*|import\s*\(\s*)["'](?:node:)?child_process["']|(?:from\s*|require\s*\(\s*|import\s*\(\s*)["']execa["']/;
const LIT = /["'`]([^"'`\s$]*?\.(?:mjs|cjs|js|sh))["'`]/g;
const SKRIPT_ENDE = /\.(?:mjs|cjs|js|sh)$/;
const JOIN = /(?:join|resolve)\s*\(([^()]*)\)/g;
const ANRUF = /\b(spawn|spawnSync|exec|execSync|execFile|execFileSync|fork|execa|execaSync|execaNode)\s*\(/;
const memo = new Map();
/** Le texte équilibré qui suit la parenthèse ouvrante à l'index i (chaînes et commentaires respectés, en gros). */
function klammer(src, i) {
  let t = 0, z = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (z) { if (c === "\\") j++; else if (c === z) z = null; continue; }
    if (c === '"' || c === "'" || c === "`") { z = c; continue; }
    if (c === "(" || c === "[" || c === "{") t++;
    else if (c === ")" || c === "]" || c === "}") { t--; if (t === 0) return src.slice(i, j + 1); }
  }
  return src.slice(i, i + 2000);
}
/** La définition d'un nom : « const X = … » jusqu'au ; ou au saut de ligne de profondeur 0, ou « function X(…){…} ». */
function definitionen(src) {
  const d = new Map();
  for (const m of src.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*/g)) {
    let j = m.index + m[0].length, t = 0, z = null;
    for (; j < src.length; j++) {
      const c = src[j];
      if (z) { if (c === "\\") j++; else if (c === z) z = null; continue; }
      if (c === '"' || c === "'" || c === "`") { z = c; continue; }
      if ("([{".includes(c)) t++; else if (")]}".includes(c)) { if (t === 0) break; t--; }
      else if (t === 0 && (c === ";" || c === "\n") && !/[=,(\[{+?:&|]\s*$/.test(src.slice(m.index, j))) break;
    }
    d.set(m[1], (d.get(m[1]) || "") + "\n" + src.slice(m.index + m[0].length, j));
  }
  for (const m of src.matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(/g)) {
    const kopf = klammer(src, m.index + m[0].length - 1); const k = src.indexOf("{", m.index + m[0].length - 1 + kopf.length);
    d.set(m[1], (d.get(m[1]) || "") + "\n" + kopf + (k >= 0 ? klammer(src, k) : ""));
  }
  return d;
}
/** Le texte « suivi » : arguments des appels de sous-processus (et des fonctions qui les enveloppent), plus la définition de
 *  chaque nom qui y paraît, et les listes parcourues par it.each / for…of dont la variable y paraît (4 tours). */
function verfolgt(src) {
  const def = definitionen(src);
  const rufe = new Set(["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork", "execa", "execaSync", "execaNode"]);
  for (let w = 0; w < 4; w++) for (const [n, t] of def) if (!rufe.has(n) && [...rufe].some((r) => new RegExp("\\b" + r.replace(/\$/g, "\\$") + "\\s*\\(").test(t))) rufe.add(n);
  let teile = [];
  const RUF = new RegExp("(?<![\\w$.])(" + [...rufe].map((r) => r.replace(/\$/g, "\\$")).join("|") + ")\\s*\\(|\\.(spawn|spawnSync|exec|execSync|execFile|execFileSync|fork)\\s*\\(", "g");
  for (const m of src.matchAll(RUF)) teile.push(klammer(src, m.index + m[0].length - 1));
  const schleifen = [];
  for (const m of src.matchAll(/\.each\(\s*([^()]*(?:\([^()]*\))?[^()]*?)\s*\)\s*\(\s*[^,]*,\s*(?:async\s*)?\(?\s*([A-Za-z_$][\w$]*)/g)) schleifen.push([m[2], m[1]]);
  for (const m of src.matchAll(/for\s*\(\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s+of\s+([^)]*)\)/g)) schleifen.push([m[1], m[2]]);
  const gesehen = new Set();
  for (let w = 0; w < 4; w++) {
    const text = teile.join("\n"); const neu = [];
    for (const [n, t] of def) if (!gesehen.has(n) && new RegExp("(?<![\\w$])" + n.replace(/\$/g, "\\$") + "(?![\\w$])").test(text)) { gesehen.add(n); neu.push(t); }
    for (const [v, liste] of schleifen) if (!gesehen.has("each:" + v + liste) && new RegExp("(?<![\\w$])" + v + "(?![\\w$])").test(text)) { gesehen.add("each:" + v + liste); neu.push(liste); }
    if (!neu.length) break; teile = teile.concat(neu);
  }
  return teile.join("\n");
}
function skripte(von, src) {   // les scripts qu'un fichier peut LANCER (chemins littéraux suivis jusqu'à un appel de sous-processus)
  const text = /\.sh$/.test(von) ? src : verfolgt(src);
  const roh = new Set();
  for (const m of text.matchAll(LIT)) roh.add(m[1]);
  if (/\.sh$/.test(von)) for (const m of text.matchAll(/(?:^|[\s"'=(])((?:\.{0,2}\/)?[\w.\/-]+\.(?:mjs|cjs|js|sh))(?=[\s"';|&)]|$)/gm)) roh.add(m[1]);   // shell : chemins nus
  for (const m of text.matchAll(JOIN)) { const teile = [...m[1].matchAll(/["'`]([^"'`$]+)["'`]/g)].map((x) => x[1]); if (teile.length) { const p = path.join(...teile); if (SKRIPT_ENDE.test(p)) roh.add(p); } }
  const aus = new Set();
  for (const r of roh) for (const basis of [path.dirname(von), process.cwd()]) {
    const c = path.resolve(basis, r);
    if (/node_modules/.test(c) || c === von) continue;
    if (fs.existsSync(c) && fs.statSync(c).isFile()) aus.add(c);
  }
  return [...aus];
}
function res(von, spec) { const b = path.resolve(path.dirname(von), spec); for (const c of [b, b + ".js", b + ".mjs", b + ".jsx", b + "/index.js"]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c; return null; }
function touche(f, weg = new Set()) {
  if (memo.has(f)) return memo.get(f); if (weg.has(f)) return null; weg.add(f);
  let src = ""; try { src = fs.readFileSync(f, "utf8"); } catch { return null; }
  if (RE.test(src)) { memo.set(f, [f]); return [f]; }
  for (const m of src.matchAll(IMP)) { const z = res(f, m[1]); if (!z || /node_modules/.test(z)) continue; const t = touche(z, weg); if (t) { memo.set(f, [f, ...t]); return memo.get(f); } }
  if (SUB.test(src) || /\.sh$/.test(f)) for (const z of skripte(f, src)) { const t = touche(z, weg); if (t) { memo.set(f, [f, "⇒", ...t]); return memo.get(f); } }
  memo.set(f, null); return null;
}
const propres = process.argv.includes("--propres");
const files = fs.readFileSync(0, "utf8").split(/\s+/).filter(Boolean);
let n = 0; for (const f of files) { const t = touche(path.resolve(f)); if (propres) { if (!t) console.log(f); continue; } if (t) { n++; console.log("NAV:", f, "→", t.map((x) => (x === "⇒" ? x : path.relative(process.cwd(), x))).join(" → ").replace(/ → ⇒ → /g, " ⇒ ")); } }
if (!propres) console.log(`${files.length} fichiers, ${n} touchent un navigateur`);
