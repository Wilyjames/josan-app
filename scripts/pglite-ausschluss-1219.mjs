// ============================================================
//  n°48 (COORD2 19:40Z) — LISTE D'EXCLUSION des bancs PGlite (n°46 : aucun banc PGlite, il applique les migrations « …lohn… »).
//  Générée, jamais écrite à la main :
//    node --import <wache> scripts/pglite-ausschluss-1219.mjs --graphe   → docs/c3/garde-pglite-1219-bancs.txt (graphe d'imports)
//    node --import <wache> scripts/pglite-ausschluss-1219.mjs            → scripts/pglite-ausschluss-1219.json (depuis le .txt)
//    node --import <wache> scripts/pglite-ausschluss-1219.mjs --pruefen  → rc 0 si .txt = graphe ET .json = .txt ; sinon rc 1
//  Garde de paie : la liste des fichiers vient de `git ls-files` avec la pathspec 12:06Z complète (n°47) ; un nom de paie est
//  écarté PAR LE NOM avant toute lecture (istPaie || /lohn/i sur le chemin entier). Lancé sous la wache.
//  « Charge PGlite » : un import / require / import() / vi.mock dont le spécifieur désigne @electric-sql/pglite (paquet ou
//  chemin node_modules/@electric-sql/pglite), directement ou via une aide importée par chemin relatif (fermeture du graphe).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { istPaie } from "./paie-garde.mjs";

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const LISTE_TXT = "docs/c3/garde-pglite-1219-bancs.txt";
export const LISTE_JSON = "scripts/pglite-ausschluss-1219.json";
export const PATHSPEC = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js",
  ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/maLohnSicht.js", ":(exclude,glob)**/lohnPruefung.js"];
const PAIE_NAME = (f) => istPaie(f) || /lohn/i.test(f) || /(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|maLohnSicht\.js|lohnPruefung\.js)$/i.test(f);
const CODE = /\.(m?js|jsx|cjs|ts|tsx)$/;
const BANC = /\.(test|spec)\.(m?js|jsx|cjs|ts|tsx)$/;
const SPEZ = /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|\bimport\s+|\bvi\.(?:mock|doMock|importActual)\s*\(\s*)["'`]([^"'`\n]+)["'`]/g;
const PGLITE = /(^|\/)@electric-sql\/pglite(\/|$)/i;

/** Les fichiers de code suivis (pathspec n°47), noms de paie écartés AVANT lecture. */
export function dateien(wurzel = WURZEL) {
  const out = String(execFileSync("git", ["ls-files", "-z", "--", "src", "scripts", "tests", "docs", ...PATHSPEC], { cwd: wurzel, encoding: "utf8", maxBuffer: 1 << 28 }));
  return out.split("\0").filter((f) => f && CODE.test(f) && !PAIE_NAME(f));
}

// K-REVUE-3 (D1, 20:12Z) — CHARGEUR PAR PROCESSUS : un fichier qui, dans une ligne de CODE (hors commentaire), NOMME le chemin d'un
// fichier du dépôt (chaîne « ./… », « ../… » relative à lui — import.meta.url —, ou « src/… », « scripts/… » relative à la racine ;
// dans une URL calculée, un new URL(...), une chaîne de script ou un argument de processus) ET qui lance un processus node
// (execFileSync / spawnSync / execSync / execFile / spawn / fork avec process.execPath ou "node") ou fait un import dynamique,
// reçoit une arête vers ce fichier. Si ce fichier est dans la fermeture PGlite, le banc l'est aussi (fermeture calculée sur toutes
// les arêtes). Un fichier qui ne lance rien, ou qui ne nomme aucun fichier de la fermeture en code, n'est pas pris.
const LANCE_NODE = /\b(?:execFileSync|spawnSync|execSync|execFile|spawn|fork)\s*\(/;
const NODE_BIN = /process\.execPath|["'`]node["'`]/;
const IMPORT_DYN = /\bimport\s*\(/;
const PFAD_LIT = /["'`]((?:\.{1,2}\/|(?:src|scripts|tests|docs)\/)[^"'`\s$]+?\.(?:m?js|cjs|jsx|tsx?))["'`]/g;
/** Le code sans commentaires (lignes « // », « * », « /* » ; fin de ligne « // … » hors chaîne). Approché, mais jamais plus large. */
export const codeZeilen = (src) => {
  const out = []; let block = false;
  for (const roh of String(src).split("\n")) {
    let l = roh;
    if (block) { const e = l.indexOf("*/"); if (e < 0) continue; l = l.slice(e + 2); block = false; }
    l = l.replace(/\/\*.*?\*\//g, "");
    const b = l.indexOf("/*"); if (b >= 0) { l = l.slice(0, b); block = true; }
    const t = l.trim(); if (!t || t.startsWith("//") || t.startsWith("*")) continue;
    const m = /(^|[\s;,)}])\/\/(?!\/)/.exec(l); if (m) { const vor = l.slice(0, m.index); if ((vor.match(/["'`]/g) || []).length % 2 === 0) l = vor; }
    out.push(l);
  }
  return out;
};
const LADE_ZEILE = /\bimport\s*\(|\b(?:execFileSync|spawnSync|execSync|execFile|spawn|fork)\s*\(|process\.execPath/;   // D2 : « new URL » / « require » seuls ne lancent rien ; la liaison de variable couvre le reste
const PFAD_BAU = /\bpath\.(?:join|resolve)\s*\(|\bnew\s+URL\s*\(|\bpathToFileURL\s*\(/;
/** Arêtes « processus / import calculé » de f. modus "zeile" : le chemin est nommé dans une ligne de code qui charge elle-même
 *  (import(), new URL(), exec…/spawn/fork, process.execPath, require) ; modus "bau" (en plus) : le chemin est construit
 *  (path.join/resolve, new URL, pathToFileURL) dans une ligne de code et le fichier lance node ou fait un import dynamique. */
function zeilenZiele(f, code, text, set, { bau = false } = {}) {   // D2 : « bau » (chemin construit sans lancement sur la ligne) remplacé par la liaison variable → lancement
  const lance = (LANCE_NODE.test(text) && NODE_BIN.test(text)) || IMPORT_DYN.test(text);
  if (!lance) return [];
  const z = new Set();
  for (const l of code) {
    const zeile = LADE_ZEILE.test(l), gebaut = bau && PFAD_BAU.test(l);
    if (!zeile && !gebaut) continue;
    for (const m of l.matchAll(PFAD_LIT)) {
      const s = m[1]; const b = s.startsWith(".") ? path.posix.normalize(path.posix.join(path.posix.dirname(f), s)) : path.posix.normalize(s);
      if (set.has(b) && b !== f && !PAIE_NAME(b)) z.add(b);
    }
  }
  return [...z];
}

// K-REVUE-3 D2 (20:25Z) — VARIABLES et APPELS sur plusieurs lignes. En plus de la règle « même ligne » (ci-dessous) :
//   · une LIAISON `const|let|var X = …` (sur toute l'expression, parenthèses/accolades équilibrées) relie X aux chemins qu'elle nomme :
//     littéral, segments RÉUNIS de path.join/path.resolve (« "src", "a", "x.mjs" » → src/a/x.mjs), new URL("…", import.meta.url),
//     et aux chemins des variables qu'elle cite (transitif) ;
//   · un LANCEMENT = exec*/spawn*/fork(…) quand le fichier nomme process.execPath, "node" ou vitest ; ou import(…). Tout son appel
//     (jusqu'à la parenthèse fermante, env {…} compris) est lu : chemins nommés + variables liées → arêtes.
// LIMITE (écrite aussi dans le banc et la doc) : un chemin CALCULÉ À L'EXÉCUTION (concaténation de variables, boucle, lecture d'un
// fichier, argument reçu) n'est pas vu ; le filet est alors la garde (refus à la résolution et à la lecture, n°46).
const LANCE_ALLE = /\b(?:execFileSync|spawnSync|execSync|execFile|spawn|fork)\s*\(|\bimport\s*\(/g;
const PROZESS_BIN = /process\.execPath|["'`]node["'`]|\bvitest\b/;
const BINDUNG = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g;
const STR = /(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g;
/** Le texte de l'expression qui commence à `ab` : jusqu'à l'équilibre des () [] {} puis la fin de ligne ou « ; » (max 4000 car.). */
const ausdruck = (text, ab) => {
  const klammer = text[ab] === "(";   // un appel : jusqu'à SA parenthèse fermante ; sinon (liaison) : fin d'instruction à profondeur 0
  let tiefe = 0, k = ab, inStr = null;
  for (; k < text.length && k < ab + 4000; k++) {
    const c = text[k];
    if (inStr) { if (c === "\\") { k++; continue; } if (c === inStr) inStr = null; continue; }
    if (c === '"' || c === "'" || c === "`") { inStr = c; continue; }
    if ("([{".includes(c)) tiefe++;
    else if (")]}".includes(c)) { tiefe--; if (tiefe < 0) break; if (klammer && tiefe === 0) { k++; break; } }
    else if (!klammer && tiefe === 0 && (c === ";" || c === "\n")) break;
  }
  return text.slice(ab, k);
};
/** Les chemins candidats nommés dans un morceau de code (littéraux ./ ../ racine, segments de path.join/resolve, new URL). */
const pfadeIn = (stueck) => {
  const out = [];
  for (const m of stueck.matchAll(PFAD_LIT)) out.push(m[1]);
  for (const m of stueck.matchAll(/\bpath\.(?:join|resolve)\s*\(/g)) {
    const inhalt = ausdruck(stueck, m.index + m[0].length - 1);
    const seg = [...inhalt.matchAll(STR)].map((x) => x[2]).filter((x) => x && !x.includes("${"));
    if (seg.length && /\.(?:m?js|cjs|jsx|tsx?)$/.test(seg[seg.length - 1])) out.push(seg.join("/"));
  }
  return out;
};
const aufloesenPfad = (f, s, set) => {
  const kand = [];
  if (/^(?:src|scripts|tests|docs)\//.test(s)) kand.push(path.posix.normalize(s));
  kand.push(path.posix.normalize(path.posix.join(path.posix.dirname(f), s)));
  return kand.find((k) => set.has(k)) || null;
};
export function prozessZiele(f, src, set) {
  const code = codeZeilen(src); const text = code.join("\n");
  const z = new Set(zeilenZiele(f, code, text, set));
  const prozessBin = PROZESS_BIN.test(text);
  if (!prozessBin && !IMPORT_DYN.test(text)) return [...z];
  // liaisons (2 passes : une variable peut citer une variable définie plus bas)
  const bind = new Map();
  for (let pass = 0; pass < 2; pass++) for (const m of text.matchAll(BINDUNG)) {
    const rhs = ausdruck(text, m.index + m[0].length);
    const ps = new Set(pfadeIn(rhs).map((s) => aufloesenPfad(f, s, set)).filter(Boolean));
    for (const id of rhs.match(/[A-Za-z_$][\w$]*/g) || []) for (const p of bind.get(id) || []) ps.add(p);
    if (ps.size) bind.set(m[1], ps);
  }
  for (const m of text.matchAll(LANCE_ALLE)) {
    if (!m[0].startsWith("import") && !prozessBin) continue;
    const aufruf = ausdruck(text, m.index + m[0].length - 1);
    for (const s of pfadeIn(aufruf)) { const p = aufloesenPfad(f, s, set); if (p) z.add(p); }
    for (const id of aufruf.match(/[A-Za-z_$][\w$]*/g) || []) for (const p of bind.get(id) || []) z.add(p);
  }
  z.delete(f); for (const p of [...z]) if (PAIE_NAME(p)) z.delete(p);
  return [...z];
}

/** Graphe : { direkt, indirekt, prozess, alle } — bancs (triés) qui chargent PGlite directement / via une aide (import relatif) /
 *  via un processus ou un import calculé (règle K-REVUE-3). */
export function graphe(wurzel = WURZEL, liste = dateien(wurzel)) {
  const set = new Set(liste); const deps = new Map(); const pdeps = new Map(); const direkt = new Set();
  const aufloesen = (von, s) => {
    if (!s.startsWith(".")) return null;
    const b = path.posix.normalize(path.posix.join(path.posix.dirname(von), s.split("?")[0]));
    for (const k of [b, `${b}.js`, `${b}.mjs`, `${b}.jsx`, `${b}.ts`, `${b}/index.js`]) if (set.has(k)) return k;
    return null;
  };
  for (const f of liste) {
    if (PAIE_NAME(f)) continue;   // double sûreté : jamais lu
    const src = fs.readFileSync(path.join(wurzel, f), "utf8");
    const d = [];
    for (const m of src.matchAll(SPEZ)) {
      const s = m[1];
      if (PGLITE.test(s)) direkt.add(f);
      const z = aufloesen(f, s); if (z && !PAIE_NAME(z)) d.push(z);
    }
    deps.set(f, d); pdeps.set(f, prozessZiele(f, src, set));
  }
  const huelle = (kanten) => {
    const rueck = new Map();
    for (const k of kanten) for (const [f, d] of k) for (const z of d) { if (!rueck.has(z)) rueck.set(z, []); rueck.get(z).push(f); }
    const ok = new Set(direkt); const q = [...direkt];
    while (q.length) { const z = q.pop(); for (const f of rueck.get(z) || []) if (!ok.has(f)) { ok.add(f); q.push(f); } }
    return ok;
  };
  const nurImport = huelle([deps]); const alleKanten = huelle([deps, pdeps]);
  const baenke = [...alleKanten].filter((f) => BANC.test(f)).sort();
  return { direkt: baenke.filter((f) => direkt.has(f)), indirekt: baenke.filter((f) => !direkt.has(f) && nurImport.has(f)),
    prozess: baenke.filter((f) => !nurImport.has(f)), alle: baenke, huelle: alleKanten, pdeps };
}

export const txtAus = ({ direkt, indirekt, prozess }) =>
  `# bancs qui chargent @electric-sql/pglite (noms seulement) — direct : ${direkt.length}, via une aide : ${indirekt.length}, via un processus ou un import calculé : ${prozess.length}\n# LIMITE : détection statique ; un chemin calculé à l'exécution (concaténation, boucle, lecture, argument) n'est pas vu — filet : la garde n°46 (refus résolution + lecture)\n## direct\n${direkt.join("\n")}\n## via une aide\n${indirekt.join("\n")}\n## via un processus ou un import calculé\n${prozess.join("\n")}\n`;
/** Les chemins d'un .txt de liste : triés, sans doublon, sans ligne de titre. */
export const ausTxt = (txt) => [...new Set(String(txt).split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")))].sort();
export const jsonAus = (pfade) => `${JSON.stringify({ regel: "n°46 / n°48 — NON PROUVÉ (PGlite) : hors suite par défaut, la garde les refuse si on les lance", quelle: LISTE_TXT, anzahl: pfade.length, pfade }, null, 1)}\n`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const txtPfad = path.join(WURZEL, LISTE_TXT), jsonPfad = path.join(WURZEL, LISTE_JSON);
  if (a.includes("--graphe")) { fs.writeFileSync(txtPfad, txtAus(graphe())); console.log(`${LISTE_TXT} écrit`); }
  else if (a.includes("--pruefen")) {
    const g = txtAus(graphe()); const t = fs.readFileSync(txtPfad, "utf8"); const j = fs.readFileSync(jsonPfad, "utf8");
    const okT = g === t, okJ = j === jsonAus(ausTxt(t));
    console.log(`${LISTE_TXT} ${okT ? "= graphe" : "DÉRIVE (à régénérer : --graphe)"} ; ${LISTE_JSON} ${okJ ? "= liste" : "DÉRIVE (à régénérer)"}`);
    process.exitCode = okT && okJ ? 0 : 1;
  } else { fs.writeFileSync(jsonPfad, jsonAus(ausTxt(fs.readFileSync(txtPfad, "utf8")))); console.log(`${LISTE_JSON} écrit`); }
}
