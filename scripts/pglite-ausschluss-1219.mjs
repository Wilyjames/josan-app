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

/** Graphe : { direkt, indirekt } — bancs (triés) qui chargent PGlite directement / via une aide relative. */
export function graphe(wurzel = WURZEL, liste = dateien(wurzel)) {
  const set = new Set(liste); const deps = new Map(); const direkt = new Set();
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
    deps.set(f, d);
  }
  const rueck = new Map();
  for (const [f, d] of deps) for (const z of d) { if (!rueck.has(z)) rueck.set(z, []); rueck.get(z).push(f); }
  const ok = new Set(direkt); const q = [...direkt];
  while (q.length) { const z = q.pop(); for (const f of rueck.get(z) || []) if (!ok.has(f)) { ok.add(f); q.push(f); } }
  const baenke = [...ok].filter((f) => BANC.test(f)).sort();
  return { direkt: baenke.filter((f) => direkt.has(f)), indirekt: baenke.filter((f) => !direkt.has(f)), alle: baenke };
}

export const txtAus = ({ direkt, indirekt }) =>
  `# bancs qui importent @electric-sql/pglite (noms seulement) — direct : ${direkt.length}, via une aide : ${indirekt.length}\n## direct\n${direkt.join("\n")}\n## via une aide\n${indirekt.join("\n")}\n`;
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
