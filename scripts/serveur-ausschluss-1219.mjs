// ============================================================
//  K-SERVEUR-BOUCHON (ordre n°52 de COORD2, 21:15Z) — CLASSEMENT STATIQUE des bancs qui créent un SERVEUR, et liste
//  d'exclusion des bancs NON CONFORMES. Même mécanisme que scripts/pglite-ausschluss-1219.mjs (liste générée, lue par
//  vite.config.js test.exclude), dans un fichier À PART (précision COORD3 21:20Z). Générée, jamais écrite à la main :
//    node --import <wache> scripts/serveur-ausschluss-1219.mjs --graphe   → docs/c3/serveur-bouchon-1219-bancs.txt (classement)
//    node --import <wache> scripts/serveur-ausschluss-1219.mjs            → scripts/serveur-ausschluss-1219.json (A+B+C+D+N moins AUSNAHMEN, depuis le .txt)
//    node --import <wache> scripts/serveur-ausschluss-1219.mjs --pruefen  → rc 0 si .txt = classement ET .json = .txt ; sinon rc 1
//  Garde de paie : la liste des fichiers vient de dateien() (git ls-files, pathspec n°47, positifs de 1er niveau) ; un nom de paie
//  est écarté PAR LE NOM avant toute lecture (PAIE_NAME). Ne lance AUCUN banc, ne crée aucun serveur. Lancé sous la wache.
//
//  Un banc « crée un serveur » si lui-même ou un fichier de sa fermeture d'imports relatifs (comme le générateur PGlite) appelle :
//    · createServer de vite ; · http(s).createServer (ou createServer importé de node:http(s)) ;
//  ou s'il LANCE un processus (spawn / exec / fork) qui démarre vite / npx / npm run, ou un script de la fermeture serveur.
//  Classes (une par banc, priorité B > D > C > A) :
//    (A) serveur vite DANS le processus gardé, avec la config du dépôt (vite.config.js chargé : paieBouchonVite y est monté) ;
//    (B) configFile:false sans paieBouchonVite, ou une racine/config qui n'est pas celle du dépôt (ou indécidable) → NON conforme ;
//    (C) serveur lancé dans un processus FILS (liste de K-WACHE-FILS, nom seulement) ;
//    (D) http(s).createServer qui sert src/ ou dist/ (ou des fichiers, du code assemblé, un gestionnaire indécidable) → NON conforme, sauf preuve.
//  Un http(s).createServer dont le gestionnaire, écrit en place, ne rend que du contenu du banc (texte, JSON) n'est PAS un serveur de l'app : compté à part (N).
//  LIMITE (statique) : une racine calculée à l'exécution n'est pas suivie → classe B (indécidable = non prouvé).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { istPaie } from "./paie-garde.mjs";
import { dateien, codeZeilen, prozessZiele } from "./pglite-ausschluss-1219.mjs";

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const LISTE_TXT = "docs/c3/serveur-bouchon-1219-bancs.txt";
export const LISTE_JSON = "scripts/serveur-ausschluss-1219.json";
const PAIE_NAME = (f) => istPaie(f) || /lohn/i.test(f) || /(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|maLohnSicht\.js|lohnPruefung\.js)$/i.test(f);
const BANC = /\.(test|spec)\.(m?js|jsx|cjs|ts|tsx)$/;
const SPEZ = /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|\bimport\s+|\bvi\.(?:mock|doMock|importActual)\s*\(\s*)["'`]([^"'`\n]+)["'`]/g;

/** L'expression parenthésée qui commence à `ab` (« ( … ) », chaînes respectées, 6000 car. au plus). */
export const klammer = (text, ab) => {
  let t = 0, k = ab, s = null;
  for (; k < text.length && k < ab + 6000; k++) {
    const c = text[k];
    if (s) { if (c === "\\") { k++; continue; } if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === "`") { s = c; continue; }
    if ("([{".includes(c)) t++; else if (")]}".includes(c)) { t--; if (t === 0) { k++; break; } }
  }
  return text.slice(ab, k);
};
/** La valeur (texte) d'une clé d'objet de premier niveau dans « ({ … }) », ou null. */
const wert = (arg, schluessel) => {
  const m = new RegExp(`[{,]\\s*${schluessel}\\s*:\\s*`).exec(arg); if (!m) { return new RegExp(`[{,]\\s*${schluessel}\\s*[,}]`).test(arg) ? schluessel : null; }
  let t = 0, k = m.index + m[0].length, s = null; const ab = k;
  for (; k < arg.length; k++) {
    const c = arg[k];
    if (s) { if (c === "\\") { k++; continue; } if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === "`") { s = c; continue; }
    if ("([{".includes(c)) t++; else if (")]}".includes(c)) { if (t === 0) break; t--; } else if (c === "," && t === 0) break;
  }
  return arg.slice(ab, k).trim();
};
/** Valeur STATIQUE d'une expression de chemin : dossier relatif à la racine du dépôt ("." = la racine), ou null (indécidable).
 *  Formes suivies : process.cwd() (= racine : les bancs sont lancés depuis la racine), __dirname, path.dirname(fileURLToPath(import.meta.url)),
 *  fileURLToPath(new URL("rel", import.meta.url)), path.join/resolve(X, "seg", …) (segments LITTÉRAUX), et une variable
 *  `const X = …` (4 niveaux). Toute autre forme, ou tmpdir/mkdtemp/worktree/argv/env/opt → null. */
const FREMD = /tmpdir|mkdtemp|worktree|process\.argv|process\.env|\bopt\b|\bargs?\b|\bargv\b/i;
const DATEI_URL = /^(?:url\.)?fileURLToPath\(import\.meta\.url\)$/;
export function pfadWert(text, f, ausdr, tiefe = 0) {
  if (ausdr == null || tiefe > 4) return null;
  const a = String(ausdr).replace(/\s+/g, "").replace(/;$/, "");
  if (FREMD.test(a)) return null;
  const dir = path.posix.dirname(f);
  const norm = (x) => path.posix.normalize(x).replace(/\/$/, "") || ".";
  if (a === "process.cwd()") return ".";
  if (a === "__dirname") return dir;
  let m = /^(?:url\.)?fileURLToPath\(newURL\(["'`]([^"'`$]*)["'`],import\.meta\.url\)\)$/.exec(a);
  if (m) return norm(path.posix.join(dir, m[1] || "."));
  m = /^path\.dirname\((.+)\)$/.exec(a);
  if (m) return DATEI_URL.test(m[1]) ? dir : null;
  m = /^path\.(?:join|resolve)\(([^,()]+|process\.cwd\(\)|path\.dirname\([^)]*\)\)),(.+)\)$/.exec(a);
  if (m) {
    const basis = pfadWert(text, f, m[1], tiefe + 1); if (basis == null) return null;
    const teile = m[2].split(","); const seg = teile.map((t) => (/^["'`]([^"'`$]*)["'`]$/.exec(t) || [])[1]);
    if (seg.some((x) => x == null)) return null;
    return norm(path.posix.join(basis, ...seg));
  }
  if (/^[A-Za-z_$][\w$]*$/.test(a)) {
    const b = new RegExp(`\\b(?:const|let|var)\\s+${a.replace(/[$]/g, "\\$")}\\s*=\\s*([^;\\n]+)`).exec(text);
    return b ? pfadWert(text, f, b[1], tiefe + 1) : null;
  }
  return null;
}
/** Racine servie : "repo" | "fremd" (autre dossier ou indécidable). Sans root : process.cwd() = racine du dépôt. */
const wurzelArt = (text, f, ausdr) => (ausdr == null ? "repo" : pfadWert(text, f, ausdr) === "." ? "repo" : "fremd");
/** Config chargée : "repo" (vite.config.js du dépôt) | "aucune" (configFile:false) | "fremd". */
const configArt = (text, f, cf, root) => {
  if (cf == null) return root === "repo" ? "repo" : "fremd";   // vite cherche vite.config.* dans la racine servie
  const a = cf.replace(/\s+/g, "");
  if (a === "false") return "aucune";
  if (/^["'`](\.\/)?vite\.config\.js["'`]$/.test(a)) return "repo";   // relatif à process.cwd() = racine du dépôt
  const j = /^path\.(?:join|resolve)\((.+),["'`]vite\.config\.js["'`]\)$/.exec(a);
  if (j) return pfadWert(text, f, j[1]) === "." ? "repo" : "fremd";
  return "fremd";
};

const VITE_IMPORT = /import\s*\{[^}]*\bcreateServer\b[^}]*\}\s*from\s*["']vite["']|\{\s*createServer\s*\}\s*=\s*(?:await\s+)?import\(\s*(?:["']vite["']|[\w.]+\.resolve\(\s*["']vite["']\s*\)|createRequire\()|\{\s*createServer\s*\}\s*=\s*require\(\s*["']vite["']\s*\)/;
const HTTP_IMPORT = /import\s*\{[^}]*\bcreateServer\b[^}]*\}\s*from\s*["'](?:node:)?https?["']/;
const SERT_APP = /["'`](?:\.{1,2}\/)*(?:dist|src)(?:\/[^"'`]*)?["'`]/;
// D « sauf preuve » : un serveur http qui sert des FICHIERS (lecture dans le gestionnaire), du code ASSEMBLÉ (vite build, rolldown,
// esbuild dans le fichier), qui nomme src/ ou dist/, ou dont le gestionnaire n'est pas écrit en place (variable : indécidable).
// N : gestionnaire en place qui ne rend que du contenu écrit dans le banc (texte fixe, JSON, page littérale).
const LIT_DATEI = /readFile|createReadStream|sendFile|statSync|existsSync|\.pipe\(/;
const BUNDLER = /\b(?:build|rolldown|esbuild|bundle)\s*\(|from\s*["'](?:rolldown|esbuild)["']/;
const httpSertDateien = (arg, text) => {
  const innen = arg.replace(/^\(\s*|\s*\)$/g, "");
  if (/^[A-Za-z_$][\w$.]*$/.test(innen)) return true;   // gestionnaire nommé ailleurs : indécidable
  return SERT_APP.test(arg) || LIT_DATEI.test(arg) || BUNDLER.test(text);
};
// RÈGLE NATIF (C3 21:37Z) : marque, dans la classe D seulement, les bancs dont la fermeture d'imports assemble en NATIF (rolldown,
// esbuild, rollup, vite build, buendeln). Marque par le NOM, sans traitement (lot K-NATIF-GARDE).
const NATIF = /\bfrom\s*["'](?:rolldown|esbuild|rollup)["']|\bimport\(\s*["'](?:rolldown|esbuild|rollup)["']\s*\)|\brequire\(\s*["'](?:rolldown|esbuild|rollup)["']\s*\)|\bbuendeln\s*\(|vite\s+build|npm\s+run\s+build|\{[^}]*\bbuild\b[^}]*\}\s*from\s*["']vite["']|\{[^}]*\bbuild\b[^}]*\}\s*=\s*(?:await\s+)?(?:import|require)\(\s*["']vite["']|\bvite\.build\s*\(/;
const FILS = /\b(?:execFileSync|spawnSync|execSync|execFile|exec|spawn|fork)\s*\(/g;
const FILS_SERVEUR = /["'`](?:[^"'`]*\/)?(?:vite|npx)(?:\.js|\.cmd)?["'`]|["'`]npm["'`]|npm\s+run\s+(?:dev|preview|serve)|\bvite\s+(?:dev|preview|serve)\b|node_modules\/\.bin\/vite\b|vite\/bin\/vite/;

// ============================================================
// K-REVUE-4 D1 (23:31Z) — ANALYSE DES LANCEMENTS DE PROCESSUS (remplace l'« emballage » de 23:10Z, plus large, jamais plus étroite).
// Un LANCEMENT = exec / execSync / execFile / execFileSync / spawn / spawnSync / fork (appel nu, ou membre « x.spawn(… » ; « .exec( »
// seul est une RegExp, écarté). Sa COMMANDE (1er argument) est classée :
//   · node : process.execPath, tout identifiant lié à execPath (import { execPath [as X] } from "node:process"|"process",
//     const { execPath [: X] } = process, const X = process.execPath), "node", une variable liée à l'un d'eux ; fork = node ;
//   · outil : "npm" | "npx" | "pnpm" | "yarn" | "bun" | "deno" | "vite" (avec .cmd/.exe), une variable liée à l'un d'eux (même dans
//     un ternaire), un chemin de bin (node_modules/.bin, vite/bin, viteBin()) ; exec("chaîne") : le 1er mot de la chaîne ;
//   · autre : un autre littéral (git, grep…) → ignoré ;
//   · paramètre d'une fonction d'EMBALLAGE → suivi à chaque appel de l'emballage (aussi importé d'une aide par chemin relatif) ;
//   · sinon : INDÉCIDABLE → « serveur possible » (classe P, exclue).
// Pour node : les CIBLES = chemins du dépôt nommés dans les arguments (littéral, gabarit « ${…}/scripts/x.mjs », segments littéraux
// de path.join/resolve, variable liée — 4 niveaux). Arguments non suivis (identifiant inconnu, gabarit sans chemin) ET aucune cible
// → P. Un SERVEUR FILS (classe C) : outil avec « vite » ou « dev|preview|serve », ou node avec « preview|serve|dev » + vite.
// ============================================================
const LANCE_RE = /(?:^|[^\w$.])(execFileSync|spawnSync|execSync|execFile|exec|spawn|fork)\s*\(|\.\s*(execFileSync|spawnSync|execSync|execFile|spawn|fork)\s*\(/g;
const TOOL = /^(npm|npx|pnpm|yarn|bun|deno|vite)(\.cmd|\.exe)?$/i;
const NODE_LIT = /^node(\.exe)?$/i;
const RELAIS = /^(env|sh|bash|zsh|dash|cmd|cmd\.exe|powershell|pwsh|xargs|timeout|nohup|sudo|nice|time|exec|stdbuf|setsid)$/i;   // lance UNE AUTRE commande : indécidable
const PFAD_IN = /(?:["'`]|\}\/)([^"'`\s$]*\/[^"'`\s$]*?\.(?:m?js|cjs|jsx|tsx?))(?=["'`])/g;   // tout chemin de script écrit (avec « / ») ; introuvable → non suivi (P)
const SERVEUR_ARG = /["'`\s](?:preview|serve|dev)["'`\s]/;
const STRINGS_RE = /(["'`])((?:\\.|(?!\1)[^\\])*?)\1/g;
/** Teile de premier niveau d'une liste d'arguments « (a, b, c) » (sans les parenthèses). */
const teile = (arg) => {
  const inner = arg.replace(/^\(/, "").replace(/\)$/, ""); const out = []; let t = 0, s = null, cur = "";
  for (let k = 0; k < inner.length; k++) { const c = inner[k];
    if (s) { cur += c; if (c === "\\") { cur += inner[++k] || ""; continue; } if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === "`") { s = c; cur += c; continue; }
    if ("([{".includes(c)) t++; else if (")]}".includes(c)) t--;
    if (c === "," && t === 0) { out.push(cur.trim()); cur = ""; continue; } cur += c; }
  if (cur.trim()) out.push(cur.trim()); return out;
};
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const paramNamen = (txt) => [...String(txt).replace(/=[^,{}]*/g, "").matchAll(/[A-Za-z_$][\w$]*/g)].map((m) => m[0]).filter((x) => !/^(async|await|of|in)$/.test(x));
const bindungen = (text) => { const m = new Map();
  for (const b of text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*/g)) { if (!m.has(b[1])) { const rhs = klammer(text.slice(b.index + b[0].length) + "", 0); m.set(b[1], rhs && "([{".includes(rhs[0]) ? rhs + ((text.slice(b.index + b[0].length + rhs.length).match(/^[^;\n]*/) || [""])[0]) : (text.slice(b.index + b[0].length).split(/;|\n/)[0])); } }
  return m; };
const execPathNamen = (text) => { const n = new Set();
  for (const m of text.matchAll(/import\s*(?:[A-Za-z_$][\w$]*\s*,\s*)?\{([^}]*)\}\s*from\s*["'](?:node:)?process["']/g)) for (const x of m[1].split(",")) { const [a, b] = x.split(/\s+as\s+/).map((y) => y.trim()); if (a === "execPath") n.add(b || a); }
  for (const m of text.matchAll(/\b(?:const|let|var)\s*\{([^}]*)\}\s*=\s*(?:process|globalThis\.process)\b/g)) for (const x of m[1].split(",")) { const [a, b] = x.split(":").map((y) => y.trim()); if (a === "execPath") n.add(b || a); }
  for (const m of text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*process\.execPath\b/g)) n.add(m[1]);
  return n; };
/** Commande : "node" | "tool:<nom>" | "andere" | "param:<i>" | "?" */
function befehl(expr, ctx, tiefe = 0) {
  const e = String(expr || "").trim();
  if (!e || tiefe > 4) return "?";
  if (ctx.execPath.has(e)) return "node";   // import { execPath as NODE } from "node:process"
  if (/^(?:[A-Za-z_$][\w$]*\.)?execPath$/.test(e) && (e.startsWith("process.") || ctx.execPath.has(e) || /\.execPath$/.test(e))) return "node";   // process.execPath, proc.execPath (alias de node:process), execPath importé
  const lit = /^(["'`])([^"'`$]*)\1$/.exec(e);
  if (lit) { const w = lit[2].trim().split(/\s+/)[0].split("/").pop(); if (RELAIS.test(w)) return "?"; return NODE_LIT.test(w) ? "node" : TOOL.test(w) ? `tool:${w.toLowerCase().replace(/\.(cmd|exe)$/, "")}` : /node_modules\/\.bin|vite\/bin/.test(lit[2]) ? "tool:vite" : "andere"; }
  if (ctx.params && ctx.params.includes(e)) return `param:${ctx.params.indexOf(e)}`;
  const tpl = /^`([^`$\s]+)[\s`]/.exec(e);   // gabarit « `git log … ${x}` » : le 1er mot est littéral
  if (tpl) { const w = tpl[1].split("/").pop(); if (RELAIS.test(w)) return "?"; return NODE_LIT.test(w) ? "node" : TOOL.test(w) ? `tool:${w.toLowerCase().replace(/\.(cmd|exe)$/, "")}` : "andere"; }
  if (/^[A-Za-z_$][\w$]*$/.test(e) && ctx.bind.has(e)) {
    const rhs = ctx.bind.get(e);
    if (/process\.execPath/.test(rhs) || [...ctx.execPath].some((x) => new RegExp(`\\b${x}\\b`).test(rhs))) return "node";
    if (/viteBin\s*\(|node_modules\/\.bin|vite\/bin/.test(rhs)) return "tool:vite";
    const lits = [...rhs.matchAll(STRINGS_RE)].map((x) => x[2].trim().split(/\s+/)[0].split("/").pop());
    const t = lits.find((w) => TOOL.test(w)); if (t) return `tool:${t.toLowerCase().replace(/\.(cmd|exe)$/, "")}`;
    if (lits.some((w) => NODE_LIT.test(w))) return "node";
    if (lits.length && !/[A-Za-z_$][\w$]*\s*\(/.test(rhs.replace(STRINGS_RE, ""))) return "andere";
    return befehl(rhs, ctx, tiefe + 1);
  }
  if (/viteBin\s*\(/.test(e)) return "tool:vite";
  return "?";
}
/** Cibles (chemins du dépôt) nommées dans un morceau d'arguments ; suivi : false si un identifiant n'a pas pu être suivi. */
function ziele(stueck, f, set, ctx, tiefe = 0) {
  const z = new Set(); let suivi = true;
  // D1 : chemin relatif au fichier OU à la racine (cwd des bancs) ; un chemin de script écrit mais introuvable n'est pas « rien » : non suivi
  const add = (s0) => {
    if (/^(?:https?:|node:|file:)/.test(s0) || /node_modules\//.test(s0)) return;
    const kand = [...new Set([path.posix.normalize(s0.replace(/^\.\//, "")), path.posix.normalize(path.posix.join(path.posix.dirname(f), s0))])].filter((k) => !k.startsWith("../"));
    const t = kand.find((k) => set.has(k)); if (t && t !== f && !PAIE_NAME(t)) z.add(t); else if (!t && !PAIE_NAME(s0) && !ctx.selbstSkripte) suivi = false;
  };
  for (const m of stueck.matchAll(PFAD_IN)) add(m[1]);
  for (const m of stueck.matchAll(/\bpath\.(?:join|resolve)\s*\(|\b(?:join|resolve)\s*\(/g)) {
    const seg = teile(klammer(stueck, m.index + m[0].length - 1)).map((x) => (/^(["'`])([^"'`$]*)\1$/.exec(x) || [])[2]).filter((x) => x != null && x !== "");
    // D1 : segments littéraux joints ; le plus long suffixe trouvé dans l'arbre est la cible ; un script joint introuvable → non suivi
    if (seg.length && /\.(?:m?js|cjs|jsx|tsx?)$/.test(seg[seg.length - 1])) {
      let hit = null;
      for (let i = 0; i < seg.length && !hit; i++) { const j = path.posix.normalize(seg.slice(i).join("/")); for (const k of [j, path.posix.normalize(path.posix.join(path.posix.dirname(f), j))]) if (!hit && set.has(k)) hit = k; }
      if (hit && hit !== f && !PAIE_NAME(hit)) z.add(hit); else if (!hit && !ctx.selbstSkripte) suivi = false;
    }
  }
  // L1 : [« a », « b.mjs »].join("/") = un chemin ; un littéral de script SANS « / » (« srv.mjs ») aussi : trouvé → cible, sinon non suivi
  const finde = (j) => { for (const k of [path.posix.normalize(j), path.posix.normalize(path.posix.join(path.posix.dirname(f), j))]) if (set.has(k)) return k; return null; };
  for (const m of stueck.matchAll(/\[([^\[\]]*)\]\s*\.\s*join\s*\(\s*(["'`])\/\2\s*\)/g)) {
    const seg = teile(m[1]).map((x) => (/^(["'`])([^"'`$]*)\1$/.exec(x) || [])[2]);
    if (seg.some((x) => x == null)) { suivi = false; continue; }
    const j = seg.join("/"); if (!/\.(?:m?js|cjs|jsx|tsx?)$/.test(j)) continue;
    const hit = finde(j); if (hit && hit !== f && !PAIE_NAME(hit)) z.add(hit); else if (!hit && !ctx.selbstSkripte) suivi = false;
  }
  for (const m of stueck.matchAll(/(["'`])([^"'`\s$\/]+\.(?:m?js|cjs|jsx|tsx?))\1/g)) {
    if (/\.config\.[cm]?[jt]s$/.test(m[2])) continue;   // fichier de config passé en option (--config x.config.js) : pas le script lancé
    const hit = finde(m[2]); if (hit && hit !== f && !PAIE_NAME(hit)) z.add(hit); else if (!hit && !ctx.selbstSkripte && !PAIE_NAME(m[2])) suivi = false;
  }
  const ohneStr = stueck.replace(STRINGS_RE, (m0, q, body) => (q === "`" ? body.replace(/[^$]*?\$\{([^}]*)\}/g, " $1 ") : " "));
  for (const id of ohneStr.match(/(?<![.\w$])[A-Za-z_$][\w$]*(?=\s*[,\]\)}]|\s*$|\s*\.\.\.|)/g) || []) {
    if (/^(true|false|null|undefined|process|path|join|resolve|dirname|fileURLToPath|import|meta|url|encoding|cwd|env|stdio|timeout|maxBuffer|shell|input|windowsHide|detached|args|String|Number|JSON|Object|Array|new|await|async|return|of|in|const|let|var|function)$/.test(id)) continue;
    if (ctx.params && ctx.params.includes(id)) continue;   // paramètre d'emballage : suivi à l'appel
    if (ctx.bind.has(id) && /\b(?:mkdtempSync|mkdtemp|tmpdir)\s*\(/.test(ctx.bind.get(id))) continue;   // dossier/fichier temporaire : hors dépôt, pas un script
    if (ctx.bind.has(id) && tiefe < 4) { const r = ziele(ctx.bind.get(id), f, set, ctx, tiefe + 1); for (const x of r.z) z.add(x); if (!r.suivi) suivi = false; continue; }
    if (ctx.funcs && ctx.funcs.has(id)) continue;
    if (ctx.selbstSkripte) continue;   // le fichier écrit lui-même ses scripts dans un dossier temporaire : leur texte est DANS ce fichier, analysé avec lui
    suivi = false;
  }
  return { z, suivi };
}
/** Fonctions d'emballage d'un fichier : nom → { cmd (befehl dans le corps, param:i possible), params }. */
function emballages(text, ctx) {
  const w = new Map();
  const defs = [];
  for (const m of text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))\s*=>/g)) {
    const rest = text.slice(m.index + m[0].length); const body = rest.trimStart().startsWith("{") ? klammer(rest, rest.indexOf("{")) : rest.split(/\n(?=(?:const|let|var|function|export|describe|it|beforeAll|afterAll)\b)/)[0];
    defs.push([m[1], paramNamen(m[2] ?? m[3] ?? ""), body]);
  }
  for (const m of text.matchAll(/\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g)) defs.push([m[1], paramNamen(m[2]), klammer(text, m.index + m[0].length - 1)]);
  w.alleParams = new Set(defs.flatMap((d) => d[1]));
  for (const [name, params, body] of defs) {
    if (!params.length) continue;
    LANCE_RE.lastIndex = 0; if (!LANCE_RE.test(body)) continue; LANCE_RE.lastIndex = 0;
    const bleer = nurCode(body, true);
    for (const l of body.matchAll(LANCE_RE)) {
      const art = l[1] || l[2];
      { const w0 = l.index + l[0].indexOf(art); if (bleer.slice(w0, w0 + art.length) !== art) continue; }   // dans une chaîne / une regex
      const tt = teile(klammer(body, l.index + l[0].length - 1));
      const nutzt = params.some((p) => new RegExp(`(?<![\\w$.])${esc(p)}(?![\\w$])`).test(tt.join(",")));
      if (!nutzt) continue;
      const cmd = art === "fork" ? "node" : befehl(tt[0], { ...ctx, params });
      w.set(name, { cmd, params, art, rest: (art === "fork" ? tt : tt.slice(1)).join(",") }); break;
    }
  }
  // emballage d'emballage (ex. stumm(cmd, args) → sh(cmd, args)) : 3 passes
  for (let pass = 0; pass < 3; pass++) for (const [name, params, body] of defs) {
    if (!params.length || w.has(name)) continue;
    for (const [inner, iw] of [...w]) {
      if (inner === name) continue;
      for (const m of body.matchAll(new RegExp(`(?<![\\w$.])${esc(inner)}\\s*\\(`, "g"))) {
        const tt = teile(klammer(body, m.index + m[0].length - 1));
        if (!params.some((p) => new RegExp(`(?<![\\w$.])${esc(p)}(?![\\w$])`).test(tt.join(",")))) continue;
        const cmd = iw.cmd.startsWith("param:") ? befehl(tt[Number(iw.cmd.slice(6))] || "", { ...ctx, params }) : iw.cmd;
        w.set(name, { cmd, params, art: iw.art, rest: `${iw.rest || ""},${tt.join(",")}` }); break;
      }
      if (w.has(name)) break;
    }
  }
  return w;
}
/** Analyse des lancements d'un fichier : { ziele: [], fils: bool, moeglich: [raisons] }. importW : emballages importés (nom local → def). */
// les 12 derniers caractères utiles (sans espaces de fin) : un slice d'une très longue chaîne construite par « += » la recopie (coût quadratique)
const schwanz = (out) => { let k = out.length; while (k > 0 && /\s/.test(out[k - 1])) k--; return out.substring(Math.max(0, k - 12), k); };
/** Le code sans commentaires, en respectant chaînes, gabarits et regex littérales (un « /** » dans une chaîne n'ouvre rien).
 *  Les commentaires deviennent des espaces (les sauts de ligne restent). */
export function ohneKommentare(src) {
  let out = "", i = 0, s = null, tpl = 0; const n = src.length; let letzte = "";
  const regexDarf = () => /[(,=:[!&|?{};+\-*%<>~^]$|^$|\b(?:return|typeof|case|in|of|delete|void|throw|new|else)$/.test(schwanz(out));
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (s) { out += c; if (c === "\\") { out += d || ""; i += 2; continue; } if (s === "`" && c === "$" && d === "{") { out += "{"; i += 2; tpl++; s = null; continue; } if (c === s) s = null; i++; continue; }
    if (c === "}" && tpl > 0) { tpl--; out += c; s = "`"; i++; continue; }
    if (c === "/" && d === "/") { while (i < n && src[i] !== "\n") i++; continue; }
    if (c === "/" && d === "*") { const e = src.indexOf("*/", i + 2); const stueck = src.slice(i, e < 0 ? n : e + 2); out += stueck.replace(/[^\n]/g, " "); i = e < 0 ? n : e + 2; continue; }
    if (c === '"' || c === "'" || c === "`") { s = c; out += c; i++; continue; }
    if (c === "/" && regexDarf()) { let k = i + 1, kl = false; while (k < n && src[k] !== "\n") { const x = src[k]; if (x === "\\") { k += 2; continue; } if (x === "[") kl = true; else if (x === "]") kl = false; else if (x === "/" && !kl) break; k++; } if (src[k] === "/") { out += src.slice(i, k + 1); i = k + 1; continue; } }
    out += c; i++;
  }
  return out;
}
/** L1 (K-REVUE-4 00:13Z) : les lanceurs sous un AUTRE nom sont ramenés à leur nom (le texte analysé seulement) :
 *  import { spawnSync as los } / const { spawnSync: los } = … → spawnSync( ; cp["spawnSync"]( → cp.spawnSync( ;
 *  const run = promisify(execFile) (ou util.promisify(cp.execFile)) → execFile( ; new Worker(cible) → fork(cible) (sauf eval: true,
 *  code en ligne de ce fichier). Accès par crochets NON littéral à un espace de noms child_process → « lanceur indécidable » (P). */
const LANCEURS = "execFileSync|spawnSync|execSync|execFile|exec|spawn|fork";
export function lanceurNormal(text) {
  const raisons = []; let t = text;
  const alias = new Map(); const ns = new Set();
  const CP = `["'](?:node:)?child_process["']`;
  for (const m of t.matchAll(new RegExp(`import\\s*(?:([A-Za-z_$][\\w$]*)\\s*,?\\s*)?(?:\\{([^}]*)\\}|\\*\\s*as\\s+([A-Za-z_$][\\w$]*))?\\s*from\\s*${CP}`, "g"))) {
    if (m[1]) ns.add(m[1]); if (m[3]) ns.add(m[3]);
    if (m[2]) for (const x of m[2].split(",")) { const [a0, b0] = x.split(/\s+as\s+/).map((y) => y.trim()); if (b0 && new RegExp(`^(?:${LANCEURS})$`).test(a0)) alias.set(b0, a0); }
  }
  for (const m of t.matchAll(new RegExp(`\\b(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*(?:await\\s+import\\s*\\(\\s*${CP}\\s*\\)|require\\s*\\(\\s*${CP}\\s*\\))`, "g"))) ns.add(m[1]);
  for (const m of t.matchAll(new RegExp(`\\b(?:const|let|var)\\s*\\{([^}]*)\\}\\s*=\\s*(?:await\\s+import\\s*\\(\\s*${CP}\\s*\\)|require\\s*\\(\\s*${CP}\\s*\\)|([A-Za-z_$][\\w$]*)\\b)`, "g"))) {
    if (m[2] && !ns.has(m[2])) continue;
    for (const x of m[1].split(",")) { const [a0, b0] = x.split(":").map((y) => y.trim()); if (b0 && new RegExp(`^(?:${LANCEURS})$`).test(a0)) alias.set(b0, a0); }
  }
  for (const m of t.matchAll(new RegExp(`\\b(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*(?:[A-Za-z_$][\\w$]*\\.)?promisify\\s*\\(\\s*(?:[A-Za-z_$][\\w$]*\\.)?(${LANCEURS})\\s*\\)`, "g"))) alias.set(m[1], m[2]);
  for (const [b0, a0] of alias) t = t.replace(new RegExp(`(?<![\\w$.])${esc(b0)}(?=\\s*\\()`, "g"), a0);
  for (const n of ns) {
    t = t.replace(new RegExp(`(?<![\\w$.])(${esc(n)})\\s*\\[\\s*(["'\`])(${LANCEURS})\\2\\s*\\](?=\\s*\\()`, "g"), "$1.$3");
    if (new RegExp(`(?<![\\w$.])${esc(n)}\\s*\\[(?!\\s*(["'\`])\\w+\\1\\s*\\])[^\\]\\n]*\\]\\s*\\(`).test(t)) raisons.push(`${n}[…](…) : lanceur indécidable`);   // APPEL par crochets non littéraux (une affectation cp[k] = … ne lance rien)
  }
  // new Worker(cible, opts) : un fichier lancé (comme fork) ; eval: true = code en ligne (dans ce fichier)
  t = t.replace(/\bnew\s+Worker\s*\(/g, (m0, i) => (/\beval\s*:\s*true\b/.test(klammer(t, i + m0.length - 1)) ? m0 : " fork("));
  return { text: t, raisons };
}
/** Le code SEUL (sans commentaires) : contenu des chaînes, gabarits (hors \${…}) et regex littérales remplacé par des espaces, même longueur. */
export function nurCode(src, schonOhneKommentare = false) {
  const t = schonOhneKommentare ? src : ohneKommentare(src); let out = "", i = 0, s = null; const tpl = []; const n = t.length;   // tpl : profondeur d'accolades de chaque ${…} ouvert
  const regexDarf = () => /[(,=:[!&|?{};+\-*%<>~^]$|^$|\b(?:return|typeof|case|in|of|delete|void|throw|new|else)$/.test(schwanz(out));
  while (i < n) {
    const c = t[i], d = t[i + 1];
    if (s) { if (c === "\\") { out += c === "\n" ? c : " "; out += d === "\n" ? "\n" : " "; i += 2; continue; } if (s === "`" && c === "$" && d === "{") { out += "${"; i += 2; tpl.push(0); s = null; continue; } if (c === s) { out += c; s = null; i++; continue; } out += c === "\n" ? "\n" : " "; i++; continue; }
    if (c === "{" && tpl.length) tpl[tpl.length - 1]++;
    if (c === "}" && tpl.length) { if (tpl[tpl.length - 1] > 0) tpl[tpl.length - 1]--; else { tpl.pop(); out += c; s = "`"; i++; continue; } }
    if (c === '"' || c === "'" || c === "`") { s = c; out += c; i++; continue; }
    if (c === "/" && d !== "/" && d !== "*" && regexDarf()) { let k = i + 1, kl = false; while (k < n && t[k] !== "\n") { const x = t[k]; if (x === "\\") { k += 2; continue; } if (x === "[") kl = true; else if (x === "]") kl = false; else if (x === "/" && !kl) break; k++; } if (t[k] === "/") { out += "/" + " ".repeat(k - i - 1) + "/"; i = k + 1; continue; } }
    out += c; i++;
  }
  return out;
}
export function startAnalyse(f, src, set, importW = new Map()) {
  const norm = lanceurNormal(ohneKommentare(src)); const text = norm.text;
  const ctx = { execPath: execPathNamen(text), bind: bindungen(text), funcs: new Set([...text.matchAll(/\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)/g)].map((m) => m[1])),
    // scripts GÉNÉRÉS : le fichier crée un dossier temporaire et y écrit des fichiers (writeFile*) — le texte lancé vient de ses chaînes
    selbstSkripte: /\b(?:mkdtempSync|mkdtemp|tmpdir)\s*\(/.test(text) && /\bwriteFile(?:Sync)?\s*\(/.test(text) };
  const lokal = emballages(text, ctx); const alleW = new Map([...importW, ...lokal]);
  const out = { ziele: new Set(), fils: false, moeglich: [...norm.raisons] };
  const behandeln = (cmd, rest, ort, extraCtx = {}) => {
    const c2 = { ...ctx, ...extraCtx };
    if (cmd === "andere") return;
    if (cmd.startsWith("param:")) return;   // dans le corps d'un emballage : suivi aux appels
    if (cmd.startsWith("tool:")) { const t = cmd.slice(5); if (t === "vite" ? SERVEUR_ARG.test(` ${rest} `) || !/["'`]build["'`]/.test(rest) : (/["'`\s]vite["'`\s]/.test(` ${rest} `) && !/["'`\s]build["'`\s]/.test(` ${rest} `)) || /run["'`]?\s*,?\s*["'`]?(?:dev|preview|serve)\b/.test(rest) || /\brun\s+(?:dev|preview|serve)\b/.test(rest)) out.fils = true; return; }
    if (cmd === "node") {
      if (SERVEUR_ARG.test(` ${rest} `) && /vite/i.test(rest)) out.fils = true;
      // L1 : un vitest FILS qui lance (run) un banc : ce banc peut monter un serveur → « serveur possible » (list/--version : rien n'est lancé)
      if (/vitest(?:\.mjs)?["'`]/.test(rest) && /["'`](?:run|watch|bench)["'`]/.test(rest)) { out.moeglich.push(`${ort} : vitest fils qui lance un banc`); return; }
      const r = ziele(rest, f, set, c2); for (const x of r.z) out.ziele.add(x);
      if (/["'`](?:-e|--eval|-p|--print)["'`]/.test(rest)) return;   // code EN LIGNE (« node -e … ») : son texte est dans ce fichier, analysé avec lui
      if (!r.suivi && !r.z.size) out.moeglich.push(`${ort} : arguments de node non suivis`);
      return;
    }
    out.moeglich.push(`${ort} : commande indécidable`);
  };
  const behandelnZiele = (rest, ort) => { const r = ziele(rest, f, set, ctx); for (const x of r.z) out.ziele.add(x); if (SERVEUR_ARG.test(` ${rest} `) && /vite/i.test(rest)) out.fils = true; };
  const leer = nurCode(text, true);
  for (const l of text.matchAll(LANCE_RE)) {
    const art = l[1] || l[2]; const vor = text.slice(Math.max(0, l.index - 12), l.index + 1);
    { const w0 = l.index + l[0].indexOf(art); if (leer.slice(w0, w0 + art.length) !== art) continue; }   // « fork( » DANS une chaîne ou une regex : pas un appel
    if (/function\s*\*?\s*$/.test(vor)) continue;   // définition « function exec(… », pas un appel
    const innen = klammer(text, l.index + l[0].length - 1);
    if (/^\s*\{/.test(text.slice(l.index + l[0].length - 1 + innen.length))) continue;   // 26.12 : méthode « exec(satz) { … } » d'une classe (wortAnfang1225.js), une définition, pas un appel ; elle rendait 8 846 bancs « serveur possible »
    const tt = teile(innen);
    if (!tt.length) continue;
    if (/^[A-Za-z_$][\w$]*$/.test(tt[0]) && lokal.alleParams && lokal.alleParams.has(tt[0])) continue;   // corps d'une fonction : commande = paramètre, suivie à ses appels
    { const wp = new Set([...lokal.values()].flatMap((w) => w.params)); const argsT = (art === "fork" ? tt.slice(0, 2) : tt.slice(1, 2)).join(",");
      if (wp.size && [...argsT.replace(STRINGS_RE, " ").matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)(?![\w$])/g)].some((m) => wp.has(m[1]))) continue; }   // corps d'un emballage ENREGISTRÉ : arguments = paramètres, suivis à ses appels
    if (art === "exec" || art === "execSync") {
      const lit = /^(["'`])([\s\S]*)\1$/.exec(tt[0]);
      if (lit) { const w0 = lit[2].trim().split(/\s+/)[0].split("/").pop(); const cmd = RELAIS.test(w0) ? "?" : NODE_LIT.test(w0) ? "node" : TOOL.test(w0.replace(/\.(cmd|exe)$/i, "")) ? `tool:${w0.toLowerCase().replace(/\.(cmd|exe)$/, "")}` : /^\$\{/.test(w0) ? "?" : "andere"; behandeln(cmd, tt[0], `${art}(chaîne)`); continue; }
    }
    const cmd = art === "fork" ? "node" : befehl(tt[0], ctx);
    // arguments du processus seulement (module + tableau d'arguments) ; les OPTIONS (cwd, env, stdio…) ne lancent rien
    behandeln(cmd, (art === "fork" ? tt.slice(0, 2) : tt.slice(1, 2)).join(","), art);
  }
  for (const [name, w] of alleW) for (const m of text.matchAll(new RegExp(`(?<![\\w$.])${esc(name)}\\s*\\(`, "g"))) {
    const vor = text.slice(Math.max(0, m.index - 10), m.index); if (/function\s*$/.test(vor)) continue;
    const tt = teile(klammer(text, m.index + m[0].length - 1));
    const argI = w.cmd.startsWith("param:") ? (tt[Number(w.cmd.slice(6))] || "").trim() : null;
    if (argI && /^[A-Za-z_$][\w$]*$/.test(argI) && lokal.alleParams && lokal.alleParams.has(argI)) continue;   // appel DANS une fonction qui transmet son paramètre : suivi à ses appels
    const cmd = argI != null ? befehl(argI, ctx) : w.cmd;
    // cibles : celles du corps de l'emballage (littéraux) ET celles des arguments de l'appel ; « suivi » jugé sur l'appel seul
    // les paramètres de l'emballage remplacés par les arguments de CET appel (join("scripts", x, script) ← lauf("a.mjs", …))
    const restAppel = (w.params || []).reduce((acc, p0, i0) => (tt[i0] != null && !/^\.\.\./.test(p0) ? acc.replace(new RegExp(`(?<![\\w$.])${esc(p0)}(?![\\w$])`, "g"), tt[i0].trim()) : acc), w.rest || "");
    if (cmd === "node") { const rb = ziele(restAppel, f, set, { ...ctx, params: w.params }); for (const x of rb.z) out.ziele.add(x); if (rb.z.size) { behandelnZiele(tt.join(","), `${name}(…)`); continue; } }
    behandeln(cmd, `${tt.join(",")},${w.rest || ""}`, `${name}(…)`, { params: w.params });
  }
  // l'ancienne détection de serveur fils reste (jamais plus étroite)
  for (const m of text.matchAll(FILS)) if (leer.slice(m.index, m.index + m[0].length).trim() === m[0].trim() && FILS_SERVEUR.test(klammer(text, m.index + m[0].length - 1))) out.fils = true;
  return { ziele: [...out.ziele], fils: out.fils, moeglich: out.moeglich, emballages: lokal };
}

/** Les appels serveur d'un fichier : [{ art: "A"|"B"|"D"|"N", detail }] et lance-t-il un serveur fils directement ? */
export function serveurAufrufe(src, f = "") {
  const text = codeZeilen(src).join("\n");
  const aus = [];
  const viteImp = VITE_IMPORT.test(text), httpImp = HTTP_IMPORT.test(text);
  for (const m of text.matchAll(/([\w$]+)\s*\.\s*createServer\s*\(|(^|[^\w$.])createServer\s*\(/g)) {
    const obj = m[1]; const arg = klammer(text, m.index + m[0].length - 1);
    if (obj && /^(net|tls|http2|dgram)$/.test(obj)) continue;   // pas un serveur http de l'app
    const istHttp = obj ? /^https?$/.test(obj) : (httpImp && !viteImp);
    const istVite = obj ? !istHttp : viteImp;
    if (istHttp) { aus.push(httpSertDateien(arg, text) ? { art: "D", detail: "http(s) qui nomme src/ ou dist/" } : { art: "N", detail: "http(s) sans src/ ni dist/" }); continue; }
    if (!istVite) continue;
    const root = wurzelArt(text, f, wert(arg, "root")); const cf = configArt(text, f, wert(arg, "configFile"), root);
    const bouchonInline = /paieBouchonVite/.test(arg);
    if (cf === "repo") aus.push({ art: "A", detail: "config du dépôt" });
    else if (bouchonInline) aus.push({ art: "A", detail: "paieBouchonVite dans plugins" });
    else aus.push({ art: "B", detail: cf === "aucune" ? "configFile:false sans bouchon" : "config/racine hors dépôt ou indécidable" });
  }
  let fils = false; let leer = null;
  for (const m of text.matchAll(FILS)) {
    if (!FILS_SERVEUR.test(klammer(text, m.index + m[0].length - 1))) continue;
    leer ??= nurCode(text);   // L1 : un « spawn( » DANS une chaîne (fixture, regex, message) n'est pas un appel
    if (leer.slice(m.index, m.index + m[0].length) === m[0]) fils = true;
  }
  return { aus, fils };
}

/** Classement : { A, B, C, D, N, alle } — bancs triés par classe (priorité B > D > C > A ; N = http neutre, hors classes). */
export function klassieren(wurzel = WURZEL, liste = dateien(wurzel)) {
  const set = new Set(liste); const deps = new Map(); const pdeps = new Map(); const eigen = new Map(); const natifDatei = new Set(); const quellen = new Map(); const relSrc = new Map();
  const aufloesen = (von, s) => {
    if (!s.startsWith(".")) return null;
    const b = path.posix.normalize(path.posix.join(path.posix.dirname(von), s.split("?")[0]));
    for (const k of [b, `${b}.js`, `${b}.mjs`, `${b}.jsx`, `${b}.ts`, `${b}/index.js`]) if (set.has(k)) return k;
    return null;
  };
  for (const f of liste) {
    if (PAIE_NAME(f)) continue;   // double sûreté : jamais lu
    const src = fs.readFileSync(path.join(wurzel, f), "utf8");
    const d = []; for (const m of src.matchAll(SPEZ)) { const z = aufloesen(f, m[1]); if (z && !PAIE_NAME(z)) d.push(z); }
    deps.set(f, d);
    if (/createServer|spawn|exec|fork|Worker|promisify|child_process/.test(src)) quellen.set(f, src);
    else if (/import\s*(?:[A-Za-z_$][\w$]*\s*,\s*)?\{[^}]*\}\s*from\s*["']\./.test(src)) relSrc.set(f, src);   // peut importer un emballage (D1)
    if (NATIF.test(codeZeilen(src).join("\n"))) natifDatei.add(f);
  }
  // 2e passe : emballages de chaque fichier (pour les suivre chez leurs importeurs), puis analyse des lancements
  const lokaleW = new Map();
  for (const [f, src] of quellen) lokaleW.set(f, startAnalyse(f, src, set).emballages);
  const WIMP = /import\s*(?:[A-Za-z_$][\w$]*\s*,\s*)?\{([^}]*)\}\s*from\s*["'](\.[^"']+)["']/g;
  // D1 : un fichier SANS mot de lancement qui importe un emballage d'aide (lance(…) défini ailleurs) est analysé lui aussi
  for (const [f, src] of relSrc) for (const m of src.matchAll(WIMP)) { const z = aufloesen(f, m[2]); const w = z && lokaleW.get(z); if (w && w.size) { quellen.set(f, src); break; } }
  for (const [f, src] of quellen) {
    const importW = new Map();
    for (const m of src.matchAll(/import\s*(?:[A-Za-z_$][\w$]*\s*,\s*)?\{([^}]*)\}\s*from\s*["'](\.[^"']+)["']/g)) {
      const z = aufloesen(f, m[2]); const w = z && lokaleW.get(z); if (!w) continue;
      for (const x of m[1].split(",")) { const [a0, b0] = x.split(/\s+as\s+/).map((y) => y.trim()); if (w.has(a0)) importW.set(b0 || a0, w.get(a0)); }
    }
    const sa = startAnalyse(f, src, set, importW); const sv = serveurAufrufe(src, f);
    eigen.set(f, { aus: sv.aus, fils: sv.fils || sa.fils, moeglich: sa.moeglich });
    pdeps.set(f, [...new Set([...prozessZiele(f, src, set), ...sa.ziele])]);
  }
  // Fermeture d'imports. 25.12 : elle recopiait des milliers de fichiers par banc (5 min, plus de temps que l'essai n'en a). Seuls comptent les fichiers
  // qui portent un fait (serveur, fils, lancement, natif) ; un cycle d'imports partage la même fermeture (Tarjan), un bit par fait. Même résultat, à l'octet.
  const wichtig = liste.filter((f) => { const e = eigen.get(f); return (e && (e.aus.length || e.fils || (e.moeglich || []).length)) || (pdeps.get(f) || []).length || natifDatei.has(f); });
  const nr = new Map(wichtig.map((f, i) => [f, i])), WORTE = Math.ceil(wichtig.length / 32) || 1;
  const setze = (b, i) => { b[i >> 5] |= 1 << (i & 31); }, hat = (b, i) => (b[i >> 5] >>> (i & 31)) & 1, dazu = (b, c) => { for (let i = 0; i < WORTE; i++) b[i] |= c[i]; };
  const bits = new Map(), zeit = new Map(), tief = new Map(), stapel = [], drin = new Set(); let uhr = 0;
  const besuche = (start) => {
    const weg = [[start, 0]]; zeit.set(start, ++uhr); tief.set(start, uhr); stapel.push(start); drin.add(start);
    while (weg.length) {
      const o = weg[weg.length - 1], [x] = o, d = deps.get(x) || [];
      if (o[1] < d.length) { const z = d[o[1]++]; if (!zeit.has(z)) { zeit.set(z, ++uhr); tief.set(z, uhr); stapel.push(z); drin.add(z); weg.push([z, 0]); } else if (drin.has(z)) tief.set(x, Math.min(tief.get(x), zeit.get(z))); continue; }
      weg.pop(); if (weg.length) { const v = weg[weg.length - 1][0]; tief.set(v, Math.min(tief.get(v), tief.get(x))); }
      if (tief.get(x) !== zeit.get(x)) continue;
      const kreis = [], b = new Uint32Array(WORTE); let y; do { y = stapel.pop(); drin.delete(y); kreis.push(y); } while (y !== x);
      for (const k of kreis) { bits.set(k, b); if (nr.has(k)) setze(b, nr.get(k)); }
      for (const k of kreis) for (const z of deps.get(k) || []) if (bits.get(z) !== b) dazu(b, bits.get(z));
    }
  };
  const huelle = (f) => { if (!bits.has(f)) besuche(f); return bits.get(f); };
  const namen = (b) => wichtig.filter((_, i) => hat(b, i));
  // atteints par au moins UN saut de processus (transitif : processus de processus), avec leur fermeture d'imports
  const kinder = (von) => {
    const b = new Uint32Array(WORTE), gesehen = new Set(), q = von.flatMap((x) => pdeps.get(x) || []);
    while (q.length) { const z = q.pop(); if (gesehen.has(z)) continue; gesehen.add(z); const h = huelle(z); for (const y of namen(h)) if (!hat(b, nr.get(y))) q.push(...(pdeps.get(y) || [])); dazu(b, h); }
    return namen(b);
  };
  const urteile = new Map();   // les bancs d'une même fermeture ont la même classe
  const urteil = (f) => {
    const h = huelle(f), wort = h.join(","); if (urteile.has(wort)) return urteile.get(wort);
    const hu = namen(h), ki = kinder(hu), s0 = new Set(hu.flatMap((x) => (eigen.get(x) || { aus: [] }).aus.map((a0) => a0.art)));
    const c = [...hu, ...ki].some((x) => (eigen.get(x) || {}).fils) || ki.some((x) => (eigen.get(x) || { aus: [] }).aus.some((a0) => a0.art !== "N"));
    const p = [...hu, ...ki].some((x) => ((eigen.get(x) || {}).moeglich || []).length);
    const r = { k: s0.has("B") ? "B" : s0.has("D") ? "D" : c ? "C" : s0.has("A") ? "A" : p ? "P" : s0.has("N") ? "N" : null, natif: hu.some((x) => natifDatei.has(x)) };
    urteile.set(wort, r); return r;
  };
  const K = { A: [], B: [], C: [], D: [], N: [], P: [], Dnatif: [] };
  for (const f of liste) {
    if (!BANC.test(f) || PAIE_NAME(f)) continue;
    const { k, natif } = urteil(f);
    if (k) K[k].push(f);
    if (k === "D" && natif) K.Dnatif.push(f);
  }
  for (const k of Object.keys(K)) K[k].sort();
  return { ...K, alle: [...K.A, ...K.B, ...K.C, ...K.D, ...K.P].sort() };
}

export const txtAus = (K) =>
  `# bancs qui créent un serveur (noms seulement) — K-SERVEUR-BOUCHON, ordre n°52 — A : ${K.A.length}, B : ${K.B.length}, C : ${K.C.length}, D : ${K.D.length} (dont assemblage natif : ${K.Dnatif.length}) ; http neutre : ${K.N.length} ; P (serveur possible, lancement non suivi) : ${K.P.length}\n` +
  `# A = vite + config du dépôt (paieBouchonVite) ; B = configFile:false / config hors dépôt (NON PROUVÉ) ; C = processus fils (K-WACHE-FILS, noms) ; D = http(s) qui sert src/ ou dist/ (NON PROUVÉ) ; Dnatif = ceux de D qui assemblent aussi en natif (K-NATIF-GARDE, noms) ; P = lancement de processus non suivi (K-REVUE-4 D1)\n# À LA FUSION DANS UN TRAIN : régénérer (--graphe, puis sans argument) — l'arbre du train diffère de cette branche (ex. c2-langsam-c1-1219/langsam-c1-1219-chromium, absent ici)\n` +
  `# LIMITES (décision C3, K-REVUE-4 00:13Z) : après L1 et L2, une NOUVELLE forme de lancement de la même famille va en réserve R (ici), sans bloquer, SAUF si un VRAI banc du dépôt s'échappe.\n` +
  `# LIMITES : réserve — exception prouvée POSSIBLE pour src/__tests__/banc-ohne-prod/enveloppe-sondes.test.js (à faire) ; IMPOSSIBLE pour src/__tests__/sondes-garde/sonde-lauf.test.js (monte un vrai serveur vite).\n` +
  `# LIMITES R24 (L1, K-REVUE-4 01:17Z) : 6 formes de lancement s'échappent encore — import { Worker as W } puis new W ; new wt.Worker (wt = espace de noms) ; import masqué par join puis m[k](…) ; le même puis m.default["spawnSync"] ; cluster.setupPrimary + cluster.fork ; cp.spawnSync.bind(cp). Le préfiltre « mot de lanceur » laisse passer l'import masqué par join. Aucun vrai banc ne les utilise (compte K-REVUE-4).\n` +
  `# LIMITES R25 (L2) : ⑩ donne encore PROUVÉ sous un describe conditionnel, après « if (!X) return; », ou avec « return; » en tête de son corps. Correction possible plus tard : describe nu exigé, tout return refusé.\n` +
  `# LIMITES R26 (famille wache, pas ce lot ; reste RT3 côté C3) : renameSync et linkSync vers un nom de paie ne sont gardés par AUCUNE wache ; le banc de garde s'en sert pour fabriquer son fichier témoin.\n` +
  `# DÉCLARATION R27 : le témoin R22 utilise un fichier synthétique au nom de paie (contenu « export default 1 », dans un mkdtemp, effacé ensuite). Dans la contre-épreuve où NODE_OPTIONS est vidé, un fils SANS garde LIT ce fichier synthétique : c'est voulu ; ce n'est jamais un fichier du dépôt.\n` +
  `# LIMITE : détection statique ; une racine calculée à l'exécution est classée B (indécidable)\n` +
  ["A", "B", "C", "D", "N", "P", "Dnatif"].map((k) => `## ${k}\n${K[k].join("\n")}`).join("\n") + "\n";
/** Les classes d'un .txt de classement. */
export const ausTxt = (txt) => {
  const K = { A: [], B: [], C: [], D: [], N: [], P: [], Dnatif: [] }; let k = null;
  for (const l of String(txt).split("\n").map((x) => x.trim())) { const h = /^## ([ABCDNP]|Dnatif)$/.exec(l); if (h) { k = h[1]; continue; } if (l && !l.startsWith("#") && k) K[k].push(l); }
  return K;
};
// COORD3 23:10Z (D4/D5) : TOUS les bancs à serveur sortent de la suite par défaut (A, B, C, D, N : le scan / pré-assemblage de
// dépendances de vite lit l'app en NATIF, hors wache ; un serveur http est exclu aussi, par prudence). Seule exception : un banc dont la
// config EFFECTIVE fixe optimizeDeps { noDiscovery: true, entries: [], include: [] }, prouvé banc par banc (liste fermée ci-dessous,
// chaque entrée vérifiée par ausnahmeBeweis : le littéral du réglage ET le cas de banc qui mesure la config effective).
export const AUSNAHMEN = Object.freeze([["src/__tests__/parcours-015-1111/garde-p015", "test.js"].join(".")]);   // C2-GARDES-RETRAIT-2 : serveur-bouchon-1219 supprimé ; garde-p015 : preuve FALLE ci-dessous (24.12)
export const AUSNAHME_BEWEIS = Object.freeze([
  'const OHNE_DEPS_OPT = { name: "ohne-deps-optimierung-1219", enforce: "post", config: { order: "post", handler(c) { c.optimizeDeps = { ...(c.optimizeDeps || {}), noDiscovery: true, include: [], entries: [] }; } } };',
  'it("⑩ RÈGLE NATIF (ii) : aucun pré-assemblage natif dans ces serveurs',
  "expect(od.noDiscovery, dir).toBe(true);", "expect(od.include || [], dir).toEqual([]);", "expect(od.entries || [], dir).toEqual([]);",
]);
/** Morceaux comptés un nombre EXACT de fois (D2, K-REVUE-4) : le crochet appliqué aux 2 serveurs (avec et sans bouchon), ⑩ une seule fois. */
export const AUSNAHME_ZAHL = Object.freeze([["plugins: [...plugins, OHNE_DEPS_OPT]", 2], ['it("⑩', 1], ["⑩", 1]]);
/** Interdits dans le CODE (hors commentaires) : un cas sauté, conditionnel, « à faire » ou isolé ne prouve rien. */
export const AUSNAHME_VERBOT = /\b(?:it|test|describe|suite|bench)\s*\.\s*(?:skip|skipIf|runIf|todo|only|fails|sequential\.skip)\b|\b(?:xit|xtest|xdescribe|fit|fdescribe)\s*\(|\bctx\.skip\b|\.skip\s*\(/;
// SECONDE PREUVE (24.12.2026) — garde-p015 : AUCUN serveur de l'app. Son « cas réel » lance le vrai lanceur-sur.sh, qui ne démarre
// que le proxy-piège (node:http, refuse tout, ni vite ni fichier de l'app). Le lanceur passe par « bash » (relais : indécidable → P) ;
// cette garde doit pourtant TOURNER dans la suite. La preuve est fermée : ces lignes exactes, ces seuls imports, ce seul lancement.
// Le lanceur et le piège eux-mêmes sont contrôlés par le banc serveur-ausschluss-1219 (② bis).
const EFS = ["exec", "File", "Sync"].join(""), LF = ["la", "uf"].join("");   // écrits joints : sinon l'analyse lit ces littéraux comme des lancements de CE fichier
export const FALLE_ZEILEN = Object.freeze([
  `import { ${EFS} } from "node:child_process";`,
  'const garde = path.resolve("src/__tests__/parcours-015-1111/_garde-p015.mjs");',
  'const kind = [process.execPath, "--input-type=module", "-e", `import { pruefen } from ${JSON.stringify("file://" + garde)}; console.log("P015 " + JSON.stringify(pruefen()));`];',
  `const ${LF} = (cmd, args) => JSON.parse(String(${EFS}(cmd, args, {`,
  `expect(${LF}("bash", [path.resolve("scripts/profils-1111/lanceur-sur.sh"), ...kind])).toEqual([]);`,
  `expect(${LF}(kind[0], kind.slice(1)).length).toBeGreaterThan(0);`,
]);
export const FALLE_IMPORTS = Object.freeze(["vitest", "node:fs", "node:path", "node:process", "node:os", "node:child_process", "./_garde-p015.mjs"]);
function falleBeweis(c) {
  const code = nurCode(c, true);   // chaînes et regex vidées : seuls les appels réels comptent
  const n = (re) => (code.match(re) || []).length;
  return FALLE_ZEILEN.every((z) => c.split(z).length - 1 === 1)
    && [...c.matchAll(/^import\b[^\n]*?["']([^"']+)["'];/gm)].every((m) => FALLE_IMPORTS.includes(m[1]))
    && n(/\bexecFileSync\b/g) === 2 && n(/\blauf\b/g) === 3
    && n(/\b(?:exec|execSync|execFile|spawn|spawnSync|fork|createServer|promisify|Worker|require)\b/g) === 0
    && n(/\bimport\s*\(/g) === 0 && !AUSNAHME_VERBOT.test(c);
}
/** L'exception est-elle prouvée dans ce texte de banc ? Comptée sur le CODE SANS COMMENTAIRES (ohneKommentare) :
 *  chaque morceau de AUSNAHME_BEWEIS EXACTEMENT 1 fois, AUSNAHME_ZAHL au compte exact, 0 AUSNAHME_VERBOT. */
export const ausnahmeBeweis = (text) => {
  const c = ohneKommentare(String(text)); const zahl = (b) => c.split(b).length - 1;
  if (falleBeweis(c)) return true;
  return AUSNAHME_BEWEIS.every((b) => zahl(b) === 1) && AUSNAHME_ZAHL.every(([b, n]) => zahl(b) === n) && !AUSNAHME_VERBOT.test(c) && zehnFrei(c);
};
/** L2 (K-REVUE-4 00:13Z) : « it("⑩ » commence SA ligne (espaces seulement devant), au niveau du describe (profondeur : 1 parenthèse,
 *  1 accolade, 0 crochet, chaînes et regex vidées), et la ligne de code précédente finit par « ; » ou « { » : ni if, ni &&, ni ?, ni bloc
 *  conditionnel autour. */
function zehnFrei(c) {
  const i = c.indexOf('it("⑩'); if (i < 0) return false;
  const zeilenAnfang = c.lastIndexOf("\n", i - 1) + 1;
  if (!/^[ \t]*$/.test(c.slice(zeilenAnfang, i))) return false;
  const leer = nurCode(c, true).slice(0, i); const z = (x) => leer.split(x).length - 1;
  if (z("(") - z(")") !== 1 || z("{") - z("}") !== 1 || z("[") - z("]") !== 0) return false;
  const davor = leer.slice(0, zeilenAnfang).trimEnd();
  return /[;{]$/.test(davor) && !/\b(?:if|else|while|for|switch|case)\s*(?:\([^)]*\))?\s*\{$/.test(davor);
}
export const ausschluss = (K) => [...new Set([...K.A, ...K.B, ...K.C, ...K.D, ...K.N, ...(K.P || [])])].filter((f) => !AUSNAHMEN.includes(f)).sort();
export const jsonAus = (pfade) => `${JSON.stringify({ regel: "n°52 + D4/D5 (COORD3 23:10Z) — NON PROUVÉ (serveur : bouchon, scan natif de vite) : TOUS les bancs à serveur hors suite par défaut, sauf exceptions prouvées (AUSNAHMEN)", quelle: LISTE_TXT, anzahl: pfade.length, pfade }, null, 1)}\n`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const wurzel = (a.find((x) => x.startsWith("--wurzel=")) || "").slice(9) || WURZEL;
  const txtPfad = path.join(wurzel, LISTE_TXT), jsonPfad = path.join(wurzel, LISTE_JSON);
  if (a.includes("--zaehlen")) {
    const K = klassieren(wurzel);
    for (const k of ["A", "B", "C", "D", "N", "P", "Dnatif"]) console.log(`${k} ${K[k].length}${K[k].length ? "" : " (0 trouvé)"}`);
  } else if (a.includes("--graphe")) { fs.writeFileSync(txtPfad, txtAus(klassieren(wurzel))); console.log(`${LISTE_TXT} écrit`); }
  else if (a.includes("--pruefen")) {
    const g = txtAus(klassieren(wurzel)); const t = fs.readFileSync(txtPfad, "utf8"); const j = fs.readFileSync(jsonPfad, "utf8");
    const okT = g === t, okJ = j === jsonAus(ausschluss(ausTxt(t)));
    console.log(`${LISTE_TXT} ${okT ? "= classement" : "DÉRIVE (à régénérer : --graphe)"} ; ${LISTE_JSON} ${okJ ? "= liste" : "DÉRIVE (à régénérer)"}`);
    process.exitCode = okT && okJ ? 0 : 1;
  } else { fs.writeFileSync(jsonPfad, jsonAus(ausschluss(ausTxt(fs.readFileSync(txtPfad, "utf8"))))); console.log(`${LISTE_JSON} écrit`); }
}
