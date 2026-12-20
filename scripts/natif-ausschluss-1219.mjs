// ============================================================
//  K-NATIF-GARDE (C3, 19.12.2026) — LISTE des bancs qui assemblent en NATIF (esbuild, rolldown, rollup, vite build, npm run build,
//  buendeln) et, pour chacun, le COMPTE par le NOM des modules de paie dans la fermeture d'imports des entrées assemblées.
//  Générée, jamais écrite à la main (même mécanisme que scripts/pglite-ausschluss-1219.mjs) :
//    node --import ./scripts/bank-wache.mjs scripts/natif-ausschluss-1219.mjs            → scripts/natif-ausschluss-1219.json
//    node --import ./scripts/bank-wache.mjs scripts/natif-ausschluss-1219.mjs --pruefen  → rc 0 si le .json = le calcul ; sinon rc 1
//  Garde de paie : la liste des fichiers vient de `git ls-files` avec la pathspec 12:06Z complète (n°47, positifs de 1er niveau) ;
//  tout chemin est testé PAR LE NOM (istPaie || /lohn/i sur le chemin entier, + les 5 noms sans « lohn ») AVANT toute lecture ;
//  un module de paie est COMPTÉ, jamais ouvert ; son nom n'est pas écrit. Lancé sous la wache : une lecture de paie serait refusée.
//  Heuristique (DÉCLARÉE) :
//   · « site natif » = le banc et ses aides importées par chemin relatif (dossiers __tests__ / tests / scripts, ou nom « _… ») dont le
//     texte répond au pré-grep natif ;
//   · entrées = littéraux de chemin des sites natifs : « src/… », « /src/… », « scripts/… », « tests/… » (racine) et « ./… », « ../… »
//     (hors bloc d'imports de tête du fichier, chargé par vitest et non par l'assembleur) ; build de l'app entière (« vite build »,
//     « npm run build », build() de vite) → les <script src> de index.html ;
//   · fermeture = import / export from / require / import() (compte « statique » sans import(), compte « total » avec) ; paquets nus
//     non suivis (node_modules) ; un fichier qui n'est pas du code est compté par le nom, jamais lu.
//  Verdict : « ii-0 » (fermeture sans paie ET toutes les entrées littérales, condition ii ; une entrée calculée = « dyn », jamais ii-0) ; « i-garde » (la garde native le protège : si compte > 0, elle REFUSERA) ;
//  « SORTI » (compte > 0 ou entrées introuvables, ET la garde ne le protège pas : buildSync, CLI natif, rolldown/experimental,
//  binding direct) — NOMMÉ et sorti de la suite.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { istPaie } from "./paie-garde.mjs";

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const LISTE_JSON = "scripts/natif-ausschluss-1219.json";
export const PATHSPEC = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js",
  ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/maLohnSicht.js", ":(exclude,glob)**/lohnPruefung.js"];
export const PAIE_NAME = (f) => istPaie(f) || /lohn/i.test(f) || /(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|maLohnSicht\.js|lohnPruefung\.js)$/i.test(f);
const CODE = /\.(m?js|jsx|cjs|ts|tsx|mts|cts)$/;
const BANC = /\.(test|spec)\.(m?js|jsx|cjs|ts|tsx)$/;
export const NATIF_GREP = /esbuild|rolldown|rollup|vite build|npm run build|buendeln|from .vite[^a-z]|require\(.vite[^a-z]|vite\/bin|vite\.js|import\(.vite[^a-z]|createBuilder|bin\/vite(?:[^a-z]|$)|deno (bundle|compile)|bun (build|run)/;   // = le pré-grep NATIF de REGLES-FENETRES-C3 (COORD3 22:22Z + 22:26Z) ; R9 : « bin/vite » borné (pas .bin/vitest)
const VITE_IMPORT = /from\s+["'`]vite["'`]|import\(\s*["'`]vite["'`]\s*\)|require\(\s*["'`]vite["'`]\s*\)/;
/** Pré-grep natif, PLUS « build() / createBuilder() de vite importé par son nom » (trou du pré-grep, constat 22:15Z). */
const VITE_CLI_BUILD = /["'`][^"'`\n]*\bvite(?:\/bin\/vite\.js|\.js)?["'`]\s*\)?\s*,\s*\[?\s*["'`]build["'`]/;   // execFileSync(node, ["…/vite.js", "build", …]) ou spawn("vite", ["build"])
/** D4 (K-REVUE-3) : un serveur vite lance le SCAN des dépendances (rolldown/experimental scan : natif), sauf si la config du banc fixe
 *  optimizeDeps { noDiscovery: true, entries: [] } (lu dans le texte du site ; la config effective n'est pas évaluée — DÉCLARÉ). */
export const istScan = (t) => VITE_IMPORT.test(t) && /\bcreateServer\s*\(/.test(t) && !(/noDiscovery\s*:\s*true/.test(t) && /entries\s*:\s*\[\s*\]/.test(t));
export const istNatif = (t) => istScan(t) || NATIF_GREP.test(t) || VITE_CLI_BUILD.test(t) || (VITE_IMPORT.test(t) && /\b(build|createBuilder)\s*\(/.test(t));
const UNGESCHUETZT = [
  [/\bdeno\s+(bundle|compile)\b|\bdeno\b[\s\S]*["'`](bundle|compile)["'`]/i, "deno bundle / compile (binaire natif, non enveloppé)"],
  [/\bbun\s+(build|run)\b|["'`]bun["'`]\s*,\s*\[\s*["'`](build|run)["'`]/, "bun build / run (binaire natif, non enveloppé)"],
  [/buildSync/, "esbuild.buildSync (refusé par la garde, aucun greffon en synchrone)"],
  [/\.bin\/(esbuild|rolldown|rollup)\b|\bnpx\s+(esbuild|rolldown|rollup)\b|["'`](esbuild|rolldown|rollup)["'`]\s*,\s*\[/, "CLI natif (binaire ou CLI qui importe son dist en relatif)"],
  [/import\s*\{[^}]*\b(scan|dev)\b[^}]*\}\s*from\s*["'`]rolldown\/experimental["'`]|import\s*\*\s*as\s+\w+\s+from\s*["'`]rolldown\/experimental["'`]|\(\s*["'`]rolldown\/experimental["'`]\s*\)/, "rolldown/experimental scan / dev (non enveloppés ; minifySync, transform : chaînes, permis)"],
  [/@rolldown\/binding|@esbuild\/|esbuild-wasm/, "binding natif importé directement"],
];
/** Liste FERMÉE, par chemin EXACT : bancs dont les littéraux « src/… » désignent un dossier JETABLE hors dépôt (pas d'entrée du dépôt). */
export const AUSNAHMEN = { "src/__tests__/natif-garde-1219.test.js": "banc de la garde native : fichiers synthétiques dans os.tmpdir(), aucune entrée du dépôt ; buildSync y est éprouvé REFUSÉ",
  "src/__tests__/natif-bouchon-1219.test.js": "banc du mode bouchon : fichiers synthétiques dans os.tmpdir(), aucune entrée du dépôt",
  "src/__tests__/natif-ausschluss-1219.test.js": "banc de cet outil : dépôt git synthétique dans os.tmpdir(), aucune entrée du dépôt ; n'assemble rien" };
/** Liste FERMÉE, par chemin EXACT : fichiers qui NOMMENT les assembleurs sans assembler (la garde elle-même). */
export const KEIN_ORT = new Set(["scripts/bank-wache.mjs"]);
const HILFE = /(^|\/)(__tests__|tests?|scripts)\/|(^|\/)_[^/]*$/;
const SPEZ = /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|\bimport\s+)["'`]([^"'`\n]+)["'`]/g;
const DYN = /^import\s*\(/;
const WURZEL_LIT = /["'`]\/?((?:src|scripts|tests)\/[^"'`\s$]+?)["'`]/g;
const REL_LIT = /["'`](\.{1,2}\/[^"'`\s$]+?)["'`]/g;
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".json", "/index.js", "/index.jsx", "/index.ts", "/index.tsx"];
const GANZE_APP = (t) => istScan(t) || /vite build|npm run build/.test(t) || VITE_CLI_BUILD.test(t) || (/from\s+["'`]vite["'`]|import\(\s*["'`]vite["'`]\s*\)/.test(t) && /\bbuild\s*\(/.test(t));

/** Les fichiers suivis (pathspec n°47). Preuve en COMPTE seul : 0 nom de paie dans la sortie, sinon arrêt (rc 3). */
export function dateien(wurzel = WURZEL) {
  const out = String(execFileSync("git", ["ls-files", "-z", "--", "src", "scripts", "tests", "docs", ...PATHSPEC], { cwd: wurzel, encoding: "utf8", maxBuffer: 1 << 28 })).split("\0").filter(Boolean);
  const n = out.filter((f) => /lohn|AbwesenheitenView|vertretungQuelle/i.test(f)).length;
  if (n !== 0) { process.stderr.write(`natif-ausschluss : la pathspec laisse passer ${n} nom(s) de paie — arrêt\n`); process.exit(3); }
  return out;
}

const textCache = new Map();
/** Lecture par Node (sous la wache), APRÈS le test du nom. */
function lesen(wurzel, rel) {
  if (PAIE_NAME(rel)) throw new Error("natif-ausschluss : lecture d'un nom de paie demandée (bogue de l'outil)");
  if (!textCache.has(rel)) textCache.set(rel, fs.readFileSync(path.join(wurzel, rel), "utf8"));
  return textCache.get(rel);
}
const istDatei = (wurzel, rel) => { try { return fs.statSync(path.join(wurzel, rel)).isFile(); } catch { return false; } };
const norm = (p) => path.posix.normalize(p).replace(/^\.\//, "");
/** Spécifieur → { paie: nom-base } ou { rel } ou null (paquet nu, hors dépôt, introuvable). Le NOM est testé avant le disque. */
function aufloesen(wurzel, von, spez) {
  const s = spez.replace(/[?#].*$/, "");
  let basis;
  if (/^\.{1,2}\//.test(s)) basis = norm(path.posix.join(path.posix.dirname(von), s));
  else if (/^\/?(src|scripts|tests)\//.test(s)) basis = norm(s.replace(/^\//, ""));
  else return null;
  if (basis.startsWith("..")) return null;
  if (PAIE_NAME(basis)) return { paie: basis };
  for (const e of ENDUNGEN) { const k = basis + e; if (PAIE_NAME(k)) return { paie: basis }; if (istDatei(wurzel, k)) return { rel: k }; }
  return null;
}
const kantenCache = new Map();
/** Arêtes d'un fichier de code : [{ spez, dyn }]. */
function kanten(wurzel, rel) {
  if (!kantenCache.has(rel)) {
    const t = lesen(wurzel, rel); const k = [];
    for (const m of t.matchAll(SPEZ)) k.push({ spez: m[1], dyn: DYN.test(m[0]) });
    kantenCache.set(rel, k);
  }
  return kantenCache.get(rel);
}
/** Fermeture depuis les entrées : { module, paie } (paie = nombre de NOMS de paie distincts atteints). */
function huelle(wurzel, eintraege, { dyn }) {
  const gesehen = new Set(); const paie = new Set(); const stapel = [];
  for (const e of eintraege) { if (PAIE_NAME(e)) paie.add(e); else if (!gesehen.has(e)) { gesehen.add(e); stapel.push(e); } }
  while (stapel.length) {
    const f = stapel.pop();
    if (!CODE.test(f)) continue;   // css, json, svg… : compté par le nom à l'arrivée, jamais lu
    for (const { spez, dyn: d } of kanten(wurzel, f)) {
      if (d && !dyn) continue;
      const r = aufloesen(wurzel, f, spez); if (!r) continue;
      if (r.paie) { paie.add(r.paie); continue; }
      if (!gesehen.has(r.rel)) { gesehen.add(r.rel); stapel.push(r.rel); }
    }
  }
  return { module: gesehen.size, paie: paie.size };
}
/** Lignes du bloc d'imports de tête (chargé par vitest, pas par l'assembleur). */
function kopfEnde(t) {
  const z = t.split("\n"); let i = 0; let offen = false;
  for (; i < z.length; i++) {
    const l = z[i].trim();
    if (offen) { if (/from\s+["'`][^"'`]+["'`];?\s*$/.test(l) || /^["'`][^"'`]+["'`];?$/.test(l)) offen = false; continue; }
    if (!l || l.startsWith("//") || l.startsWith("*") || l.startsWith("/*")) continue;
    if (/^(import|export)\b/.test(l) && /from\s+["'`]|^import\s+["'`]/.test(l)) continue;
    if (/^import\s*[{*\w]/.test(l) && !/from\s+["'`]/.test(l)) { offen = true; continue; }
    break;
  }
  return z.slice(0, i).join("\n").length;
}
function eintraegeVon(wurzel, rel) {
  const t = lesen(wurzel, rel); const e = new Set(); const rest = t.slice(kopfEnde(t));
  for (const m of t.matchAll(WURZEL_LIT)) { const r = aufloesen(wurzel, rel, m[1]); if (r) e.add(r.paie || r.rel); }
  for (const m of rest.matchAll(REL_LIT)) { const r = aufloesen(wurzel, rel, m[1]); if (r && (r.paie || CODE.test(r.rel))) e.add(r.paie || r.rel); }
  if (GANZE_APP(t) && istDatei(wurzel, "index.html")) {
    for (const m of lesen(wurzel, "index.html").matchAll(/<script[^>]*\bsrc=["']\/?([^"']+)["']/g)) { const r = aufloesen(wurzel, "index.html", `/${m[1]}`); if (r) e.add(r.paie || r.rel); }
  }
  return e;
}
/** Le banc et ses aides relatives (fermeture limitée aux fichiers d'outillage de banc). */
function hilfen(wurzel, banc) {
  const g = new Set([banc]); const st = [banc];
  while (st.length) {
    const f = st.pop();
    const lits = [...lesen(wurzel, f).matchAll(/["'`]((?:\.{1,2}\/|scripts\/|tests\/)[^"'`\s$]+?\.(?:m?js|cjs))["'`]/g)].map((m) => m[1]);   // script lancé par chemin (processus)
    for (const spez of [...kanten(wurzel, f).map((k) => k.spez), ...lits]) {
      if (!/^(\.{1,2}|scripts|tests)\//.test(spez)) continue;
      const r = aufloesen(wurzel, f, spez);
      if (!r || r.paie || !CODE.test(r.rel) || !HILFE.test(r.rel) || g.has(r.rel)) continue;
      g.add(r.rel); st.push(r.rel);
    }
  }
  return [...g].sort();
}

/** Le code sans commentaires (approché : « // » de fin de ligne hors chaîne simple, blocs de commentaire). Jamais plus large que le texte. */
export function ohneKommentare(t) {
  return String(t).replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => { const m = /(^|[^:"'`\\])\/\/.*$/.exec(l); if (!m) return l; const vor = l.slice(0, m.index + m[1].length); return (vor.match(/["'`]/g) || []).length % 2 === 0 ? vor : l; }).join("\n");
}
/** D2 (K-REVUE-3) : « protégé » SEULEMENT si le CODE (hors commentaires) appelle un outil que la garde enveloppe. */
const ENVELOPPE = /(?:from|import\s*\(|require\s*\()\s*["'`](?:esbuild|rolldown|rollup|vite)["'`]|\bbuendeln\w*\s*\(|vite build|npm run build|["'`][^"'`\n]*\bvite(?:\/bin\/vite\.js|\.js)?["'`]\s*\)?\s*,\s*\[?\s*["'`]build["'`]/;
/** D1 (K-REVUE-3) : entrée CALCULÉE (non littérale) ou build natif lancé dans un fils → « dyn », jamais ii-0. */
const EINGANG_LIT = /^\s*(?:["'][^"'`$]*["']|\[\s*(?:["'][^"'`$]*["']\s*,?\s*)+\])\s*(?:[,}\n]|$)/;
const LANCE = /\b(?:execFileSync|spawnSync|execSync|execFile|spawn|fork|exec)\s*\(/;
function dynamisch(code) {
  for (const m of code.matchAll(/\b(input|entryPoints|entry|stdin)\s*:/g)) if (!EINGANG_LIT.test(code.slice(m.index + m[0].length, m.index + m[0].length + 400))) return true;
  if (LANCE.test(code) && /vite build|npm run build|\bvite(?:\/bin\/vite\.js|\.js)?["'`]\s*\)?\s*,|\bdeno\b|\bbun\b|esbuild|rolldown|rollup/.test(code)) return true;
  if (/\bbuendeln\w*\s*\(/.test(code)) return true;   // la scène est assemblée depuis une source construite à l'exécution
  return false;
}

export function berechnen(wurzel = WURZEL) {
  const alle = dateien(wurzel);
  const baenke = alle.filter((f) => BANC.test(f) && !PAIE_NAME(f)).sort();
  const liste = [];
  for (const b of baenke) {
    const orte = hilfen(wurzel, b).filter((f) => !KEIN_ORT.has(f) && istNatif(lesen(wurzel, f)));
    if (!orte.length) continue;
    const eintraege = new Set(); const gruende = new Set(); let dyn = false; let ruft = false; let scan = false;
    for (const o of orte) {
      for (const e of eintraegeVon(wurzel, o)) eintraege.add(e);
      const t = lesen(wurzel, o); const code = ohneKommentare(t);
      for (const [re, g] of UNGESCHUETZT) if (re.test(code)) gruende.add(g);
      if (dynamisch(code)) dyn = true;
      if (ENVELOPPE.test(code)) ruft = true;
      if (istScan(code)) { scan = true; ruft = true; }   // scan : REFUSÉ par la garde (rolldown/experimental.scan) → protégé, refus attendu
    }
    if (!ruft) gruende.add("aucun appel d'un outil enveloppé dans le code (mot natif seulement en commentaire ou outil non enveloppé)");
    if (Object.hasOwn(AUSNAHMEN, b)) { liste.push({ banc: b, sites: orte, eintraege: 0, dyn: false, module: 0, paieStatisch: 0, paieGesamt: 0, geschuetzt: true, gruende: [], urteil: "i-garde", scan: false, bouchonMoeglich: false, ausnahme: AUSNAHMEN[b] }); continue; }
    const ein = [...eintraege];
    const stat = huelle(wurzel, ein, { dyn: false }); const ges = huelle(wurzel, ein, { dyn: true });
    const geschuetzt = gruende.size === 0;
    const urteil = ein.length && !dyn && ges.paie === 0 ? "ii-0" : geschuetzt ? "i-garde" : "SORTI";
    // « bouchon possible » (étape 2, NATIF_MODUS=bouchon) : passe par l'API enveloppée ET chaque module de paie est atteint par un
    // spécifieur relatif / absolu / « src/… » dont le NOM décide (c'est ainsi que l'outil les compte) — jamais par lecture de la paie.
    const bouchonMoeglich = geschuetzt && ges.paie > 0 && !scan;   // le scan du serveur vite reste REFUSÉ même en mode bouchon (D4)
    liste.push({ banc: b, sites: orte, eintraege: ein.length, dyn, scan, module: ges.module, paieStatisch: stat.paie, paieGesamt: ges.paie, geschuetzt, gruende: [...gruende].sort(), urteil, bouchonMoeglich });
  }
  const sorti = liste.filter((x) => x.urteil === "SORTI").map((x) => x.banc);
  const refus = liste.filter((x) => x.urteil === "i-garde" && x.paieGesamt > 0).map((x) => x.banc);
  return {
    regel: "RÈGLE NATIF (C3 21:37Z) / K-NATIF-GARDE — SORTI = compte de paie > 0 (ou entrées introuvables) ET non protégé par la garde native : NOMMÉ, hors suite",
    werkzeug: "scripts/natif-ausschluss-1219.mjs",
    anzahl: liste.length,
    zaehlung: { "bouchon possible (NATIF_MODUS=bouchon ; paie bouchonnée : écrans sans paie seulement)": liste.filter((x) => x.bouchonMoeglich).length, "ii-0": liste.filter((x) => x.urteil === "ii-0").length, "i-garde": liste.filter((x) => x.urteil === "i-garde").length, SORTI: sorti.length, "i-garde-mit-paie (la garde REFUSERA)": refus.length },
    sorti,
    gardeRefusErwartet: refus,
    baenke: liste,
  };
}

const istHaupt = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (istHaupt) {
  const r = berechnen();
  const text = `${JSON.stringify(r, null, 1)}\n`;
  const ziel = path.join(WURZEL, LISTE_JSON);
  if (process.argv.includes("--pruefen")) {
    const ist = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : "";
    const ok = ist === text;
    process.stdout.write(`natif-ausschluss --pruefen : ${ok ? "identique" : "DIFFÉRENT"} (${r.anzahl} bancs, ${r.sorti.length} SORTI)\n`);
    process.exit(ok ? 0 : 1);
  }
  fs.writeFileSync(ziel, text);
  process.stdout.write(`natif-ausschluss : ${r.anzahl} bancs natifs (${r.anzahl ? "" : "0 trouvé ; "}ii-0 ${r.zaehlung["ii-0"]}, i-garde ${r.zaehlung["i-garde"]}, SORTI ${r.sorti.length}, refus attendus ${r.gardeRefusErwartet.length}) → ${LISTE_JSON}\n`);
}
