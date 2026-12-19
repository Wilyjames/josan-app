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

// COORD3 23:10Z (D5) — ARÊTE « PROCESSUS » PAR UNE FONCTION D'EMBALLAGE : un fichier qui lance node (process.execPath ou "node")
// dans une fonction (const X = (…) => exec*(…) ; function X(…) { … exec*(…) … }) reçoit une arête vers chaque fichier du dépôt dont
// le chemin est nommé en littéral dans un APPEL de cette fonction (ex. lauf(["scripts/x.mjs", …]) → execFileSync(process.execPath, args)).
// Complète prozessZiele (appel direct de exec*/spawn*/fork) ; un chemin seulement listé (sans appel de l'emballage) ne compte pas.
const LIT_PFAD = /["'`]((?:\.{1,2}\/|(?:src|scripts|tests|docs)\/)[^"'`\s$]+?\.(?:m?js|cjs|jsx|tsx?))["'`]/g;
const LANCEUR = /\b(?:execFileSync|spawnSync|execSync|execFile|spawn|fork)\s*\(/;
export function loseProzessZiele(f, src, set) {
  const code = codeZeilen(src); const text = code.join("\n");
  if (!(LANCEUR.test(text) && /process\.execPath|["'`]node["'`]/.test(text))) return [];
  const huellen = new Set();
  for (const m of text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/g)) {
    const rumpf = text.slice(m.index + m[0].length, m.index + m[0].length + 600);
    const ende = rumpf.search(/\n(?:const|let|var|function|export|describe|it)\b/);
    if (LANCEUR.test(ende >= 0 ? rumpf.slice(0, ende) : rumpf)) huellen.add(m[1]);
  }
  for (const m of text.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/g)) {
    const rumpf = klammer(text, m.index + m[0].length - 1);
    if (LANCEUR.test(rumpf)) huellen.add(m[1]);
  }
  const z = new Set();
  for (const h of huellen) for (const m of text.matchAll(new RegExp(`(?<![\\w$.])${h.replace(/[$]/g, "\\$")}\\s*\\(`, "g"))) {
    for (const p of klammer(text, m.index + m[0].length - 1).matchAll(LIT_PFAD)) {
      const s0 = p[1];
      const kand = s0.startsWith(".") ? [path.posix.normalize(path.posix.join(path.posix.dirname(f), s0))] : [path.posix.normalize(s0), path.posix.normalize(path.posix.join(path.posix.dirname(f), s0))];
      const t = kand.find((k) => set.has(k)); if (t && t !== f && !PAIE_NAME(t)) z.add(t);
    }
  }
  return [...z];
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
  let fils = false;
  for (const m of text.matchAll(FILS)) if (FILS_SERVEUR.test(klammer(text, m.index + m[0].length - 1))) fils = true;
  return { aus, fils };
}

/** Classement : { A, B, C, D, N, alle } — bancs triés par classe (priorité B > D > C > A ; N = http neutre, hors classes). */
export function klassieren(wurzel = WURZEL, liste = dateien(wurzel)) {
  const set = new Set(liste); const deps = new Map(); const pdeps = new Map(); const eigen = new Map(); const natifDatei = new Set();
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
    if (/createServer|spawn|exec|fork/.test(src)) { eigen.set(f, serveurAufrufe(src, f)); pdeps.set(f, [...new Set([...prozessZiele(f, src, set), ...loseProzessZiele(f, src, set)])]); }
    if (NATIF.test(codeZeilen(src).join("\n"))) natifDatei.add(f);
  }
  // fermeture d'imports (mémo) : l'ensemble des fichiers atteints par imports relatifs
  const memo = new Map();
  const huelle = (f) => {
    if (memo.has(f)) return memo.get(f);
    const seen = new Set([f]); const q = [f];
    while (q.length) { const x = q.pop(); for (const z of deps.get(x) || []) if (!seen.has(z)) { seen.add(z); q.push(z); } }
    memo.set(f, seen); return seen;
  };
  const arten = (f) => { const s = new Set(); for (const x of huelle(f)) for (const a of (eigen.get(x) || { aus: [] }).aus) s.add(a.art); return s; };
  const fils = (f) => {
    for (const x of huelle(f)) {
      const e = eigen.get(x); if (e && e.fils) return true;
      for (const z of pdeps.get(x) || []) { const s = arten(z); if (s.has("A") || s.has("B") || s.has("D") || (eigen.get(z) || {}).fils) return true; }
    }
    return false;
  };
  const K = { A: [], B: [], C: [], D: [], N: [], Dnatif: [] };
  for (const f of liste) {
    if (!BANC.test(f) || PAIE_NAME(f)) continue;
    const s = arten(f); const c = fils(f);
    const k = s.has("B") ? "B" : s.has("D") ? "D" : c ? "C" : s.has("A") ? "A" : s.has("N") ? "N" : null;
    if (k) K[k].push(f);
    if (k === "D" && [...huelle(f)].some((x) => natifDatei.has(x))) K.Dnatif.push(f);
  }
  for (const k of Object.keys(K)) K[k].sort();
  return { ...K, alle: [...K.A, ...K.B, ...K.C, ...K.D].sort() };
}

export const txtAus = (K) =>
  `# bancs qui créent un serveur (noms seulement) — K-SERVEUR-BOUCHON, ordre n°52 — A : ${K.A.length}, B : ${K.B.length}, C : ${K.C.length}, D : ${K.D.length} (dont assemblage natif : ${K.Dnatif.length}) ; http neutre (hors classes) : ${K.N.length}\n` +
  `# A = vite + config du dépôt (paieBouchonVite) ; B = configFile:false / config hors dépôt (NON PROUVÉ) ; C = processus fils (K-WACHE-FILS, noms) ; D = http(s) qui sert src/ ou dist/ (NON PROUVÉ) ; Dnatif = ceux de D qui assemblent aussi en natif (K-NATIF-GARDE, noms)\n` +
  `# LIMITE : détection statique ; une racine calculée à l'exécution est classée B (indécidable)\n` +
  ["A", "B", "C", "D", "N", "Dnatif"].map((k) => `## ${k}\n${K[k].join("\n")}`).join("\n") + "\n";
/** Les classes d'un .txt de classement. */
export const ausTxt = (txt) => {
  const K = { A: [], B: [], C: [], D: [], N: [], Dnatif: [] }; let k = null;
  for (const l of String(txt).split("\n").map((x) => x.trim())) { const h = /^## ([ABCDN]|Dnatif)$/.exec(l); if (h) { k = h[1]; continue; } if (l && !l.startsWith("#") && k) K[k].push(l); }
  return K;
};
// COORD3 23:10Z (D4/D5) : TOUS les bancs à serveur sortent de la suite par défaut (A, B, C, D, N : le scan / pré-assemblage de
// dépendances de vite lit l'app en NATIF, hors wache ; un serveur http est exclu aussi, par prudence). Seule exception : un banc dont la
// config EFFECTIVE fixe optimizeDeps { noDiscovery: true, entries: [], include: [] }, prouvé banc par banc (liste fermée ci-dessous,
// chaque entrée vérifiée par ausnahmeBeweis : le littéral du réglage ET le cas de banc qui mesure la config effective).
export const AUSNAHMEN = Object.freeze(["src/__tests__/serveur-bouchon-1219.test.js"]);
export const AUSNAHME_BEWEIS = Object.freeze([
  'config: { order: "post", handler(c) { c.optimizeDeps = { ...(c.optimizeDeps || {}), noDiscovery: true, include: [], entries: [] }; } }',
  "⑩ RÈGLE NATIF (ii) : aucun pré-assemblage natif dans ces serveurs",
  "expect(od.noDiscovery, dir).toBe(true);", "expect(od.include || [], dir).toEqual([]);", "expect(od.entries || [], dir).toEqual([]);",
]);
/** L'exception est-elle prouvée dans ce texte de banc ? (chaque morceau présent EXACTEMENT 1 fois) */
export const ausnahmeBeweis = (text) => AUSNAHME_BEWEIS.every((b) => String(text).split(b).length - 1 === 1);
export const ausschluss = (K) => [...new Set([...K.A, ...K.B, ...K.C, ...K.D, ...K.N])].filter((f) => !AUSNAHMEN.includes(f)).sort();
export const jsonAus = (pfade) => `${JSON.stringify({ regel: "n°52 + D4/D5 (COORD3 23:10Z) — NON PROUVÉ (serveur : bouchon, scan natif de vite) : TOUS les bancs à serveur hors suite par défaut, sauf exceptions prouvées (AUSNAHMEN)", quelle: LISTE_TXT, anzahl: pfade.length, pfade }, null, 1)}\n`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const wurzel = (a.find((x) => x.startsWith("--wurzel=")) || "").slice(9) || WURZEL;
  const txtPfad = path.join(wurzel, LISTE_TXT), jsonPfad = path.join(wurzel, LISTE_JSON);
  if (a.includes("--zaehlen")) {
    const K = klassieren(wurzel);
    for (const k of ["A", "B", "C", "D", "N", "Dnatif"]) console.log(`${k} ${K[k].length}${K[k].length ? "" : " (0 trouvé)"}`);
  } else if (a.includes("--graphe")) { fs.writeFileSync(txtPfad, txtAus(klassieren(wurzel))); console.log(`${LISTE_TXT} écrit`); }
  else if (a.includes("--pruefen")) {
    const g = txtAus(klassieren(wurzel)); const t = fs.readFileSync(txtPfad, "utf8"); const j = fs.readFileSync(jsonPfad, "utf8");
    const okT = g === t, okJ = j === jsonAus(ausschluss(ausTxt(t)));
    console.log(`${LISTE_TXT} ${okT ? "= classement" : "DÉRIVE (à régénérer : --graphe)"} ; ${LISTE_JSON} ${okJ ? "= liste" : "DÉRIVE (à régénérer)"}`);
    process.exitCode = okT && okJ ? 0 : 1;
  } else { fs.writeFileSync(jsonPfad, jsonAus(ausschluss(ausTxt(fs.readFileSync(txtPfad, "utf8"))))); console.log(`${LISTE_JSON} écrit`); }
}
