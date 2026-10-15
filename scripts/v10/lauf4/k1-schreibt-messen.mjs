#!/usr/bin/env node
// ============================================================
//  LAUF 4 · K1 — CE QUE LA REGEX D'ÉCRITURE ATTRAPE, COMPTÉ AVANT D'ÊTRE
//  RESSERRÉ (15.10.2026, demande de la coordination).
//
//  La regex `SCHREIBT` du banc des liens (`src/__tests__/lauf4/liens.test.js:52`)
//  tient une ligne pour une écriture si elle porte `sSet(`,
//  `schreibungVormerken(`, `.setItem(`, `.removeItem(`, `.rpc(`, `.from(` ou
//  l'un de `.insert(` `.update(` `.upsert(` `.delete(`. Deux de ces formes
//  attrapent aussi des LECTURES : `supabase.from("t").select(…)` est un SELECT,
//  et `maCarte.delete(clef)` est un `Map`. Un resserrage en aveugle retirerait
//  donc des portes vraies avec les artefacts, et rien ne les distingue sans
//  compter. Cet outil compte, il ne corrige pas.
//
//  TROIS CLASSES, et non deux — la troisième est la frontière déclarée du Gate
//  Sweep (`backendTabellen`, `gate-sweep.mjs:350`) : un acte remis au serveur
//  écrit, mais pas ici, et il n'est pas un artefact pour autant.
//    ① ÉCRITURE ICI   : `sSet`, `schreibungVormerken`, `setItem`, `removeItem`
//    ② ACTE AU SERVEUR : `supabase.rpc(…)`, ou une chaîne `.from(…)` dont le
//                        verbe est `insert`/`update`/`upsert`/`delete`
//    ③ ARTEFACT        : `.from(…)` d'un SELECT, et `.delete(` sur un `Map`/`Set`
//                        du fichier
//    ④ INDÉTERMINÉ     : nommé et non deviné
//
//  Deux populations, parce qu'un compte sans dénominateur ne mesure rien :
//    A · les lignes d'écriture CITÉES par le registre des liens — là où la
//        regex décide vraiment quelque chose (banc ②, ⑦ et la garde ⑧) ;
//    B · tout `src/` hors bancs — la portée d'un resserrage.
//
//  Usage : node scripts/v10/lauf4/k1-schreibt-messen.mjs [--exemples]
// ============================================================
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SCHREIBT = /\bsSet\s*\(|\bschreibungVormerken\s*\(|\.\s*(?:setItem|removeItem)\s*\(|\.\s*rpc\s*\(|\.\s*from\s*\(|\.\s*(?:insert|update|upsert|delete)\s*\(/;
const VERBE_ECRIT = /\.\s*(?:insert|update|upsert|delete)\s*\(/;

const lire = (p) => (existsSync(p) ? readFileSync(p, "utf8").split("\n") : null);
const memo = new Map();
const lignesDe = (rel) => {
  if (!memo.has(rel)) memo.set(rel, lire(join(RACINE, rel)));
  return memo.get(rel);
};

/** Les `Map`/`Set` du fichier : `const x = new Map(` — receveurs dont un
 *  `.delete(` n'écrit rien du monde. */
function cartesDe(L) {
  const s = new Set();
  for (const z of L) {
    const m = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*new\s+(?:Map|Set|WeakMap|WeakSet)\s*\(/.exec(z || "");
    if (m) s.add(m[1]);
  }
  return s;
}

/** L'instruction entière à partir d'une ligne : jusqu'au `;`, six lignes au plus. */
const instruction = (L, i) => {
  let t = "";
  for (let k = i; k < Math.min(L.length, i + 6); k++) { t += " " + (L[k] || ""); if (/;\s*$/.test(L[k] || "")) break; }
  return t;
};
/** Le contexte amont : cinq lignes, pour retrouver le `supabase.from(` d'un verbe seul. */
const amont = (L, i) => L.slice(Math.max(0, i - 5), i + 1).join(" ");

export function classer(L, i, cartes) {
  const ligne = L[i] || "";
  if (/\bsSet\s*\(|\bschreibungVormerken\s*\(|\.\s*(?:setItem|removeItem)\s*\(/.test(ligne)) return "ecritureIci";
  if (/\.\s*rpc\s*\(/.test(ligne)) return "acteAuServeur";
  if (/\.\s*from\s*\(/.test(ligne)) return VERBE_ECRIT.test(instruction(L, i)) ? "acteAuServeur" : "artefact";
  const v = VERBE_ECRIT.exec(ligne);
  if (v) {
    if (/supabase|\.\s*from\s*\(/.test(amont(L, i))) return "acteAuServeur";
    const recu = /([A-Za-z_$][\w$]*)\s*\.\s*(?:insert|update|upsert|delete)\s*\(/.exec(ligne);
    if (recu && cartes.has(recu[1])) return "artefact";
    return "indetermine";
  }
  return "indetermine";
}

const CLASSES = ["ecritureIci", "acteAuServeur", "artefact", "indetermine"];
const vide = () => ({ ecritureIci: 0, acteAuServeur: 0, artefact: 0, indetermine: 0 });

function fichiersJs(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    const st = statSync(p);
    if (st.isDirectory()) { if (n !== "node_modules" && n !== "__tests__") fichiersJs(p, out); }
    else if (/\.(?:js|jsx)$/.test(n)) out.push(relative(RACINE, p));
  }
  return out;
}

// Un outil de mesure ne parle pas quand on l'importe : le banc et une autre
// mesure peuvent vouloir `classer` sans le rapport.
const APPELE_DIRECTEMENT = process.argv[1] && /k1-schreibt-messen\.mjs$/.test(process.argv[1]);
if (!APPELE_DIRECTEMENT) { /* importé : on s'arrête ici */ }
else rapport();

function rapport() {
const exemples = process.argv.includes("--exemples");
const montre = { ecritureIci: [], acteAuServeur: [], artefact: [], indetermine: [] };

// ---- POPULATION A : les lignes d'écriture citées par le registre des liens
const ZIEL = "docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json";
const A = vide();
let aSansRegex = 0, aTotal = 0;
if (existsSync(join(RACINE, ZIEL))) {
  const reg = JSON.parse(readFileSync(join(RACINE, ZIEL), "utf8"));
  for (const l of reg.liens) {
    const e = l.ecrivain.ecriture;
    const L = lignesDe(e.datei);
    if (!L) continue;
    aTotal++;
    const i = e.zeile - 1;
    if (!SCHREIBT.test(L[i] || "")) { aSansRegex++; continue; }
    const c = classer(L, i, cartesDe(L));
    A[c]++;
    if (montre[c].length < 3) montre[c].push(`A ${l.id} @ ${e.datei}:${e.zeile} — ${String(L[i]).trim().slice(0, 78)}`);
  }
}

// ---- POPULATION B : tout src/ hors bancs
const B = vide();
let bLignes = 0;
for (const rel of fichiersJs(join(RACINE, "src"))) {
  const L = lignesDe(rel);
  if (!L) continue;
  const cartes = cartesDe(L);
  for (let i = 0; i < L.length; i++) {
    if (!SCHREIBT.test(L[i] || "")) continue;
    bLignes++;
    const c = classer(L, i, cartes);
    B[c]++;
    if (montre[c].length < 6) montre[c].push(`B ${rel}:${i + 1} — ${String(L[i]).trim().slice(0, 78)}`);
  }
}

const pc = (n, d) => (d ? (100 * n / d).toFixed(1) + " %" : "—");
console.log("LAUF 4 · K1 · ce que SCHREIBT attrape, compté et non resserré");
console.log("");
console.log("A · les lignes d'écriture CITÉES par le registre des liens (" + aTotal + " liens) :");
for (const c of CLASSES) console.log("    " + c.padEnd(14) + String(A[c]).padStart(5) + "   " + pc(A[c], aTotal));
console.log("    (aucune forme de la regex sur la ligne citée : " + aSansRegex + ")");
console.log("");
console.log("B · tout src/ hors bancs (" + bLignes + " lignes attrapées) :");
for (const c of CLASSES) console.log("    " + c.padEnd(14) + String(B[c]).padStart(5) + "   " + pc(B[c], bLignes));
console.log("");
console.log("CE QU'UN RESSERRAGE RETIRERAIT, dans la population B :");
console.log("    vraies écritures menacées (acteAuServeur) : " + B.acteAuServeur);
console.log("    artefacts visés                           : " + B.artefact);
console.log("    rapport                                   : " + (B.artefact ? (B.acteAuServeur / B.artefact).toFixed(2) + " vraie(s) pour 1 artefact" : "—"));
if (exemples) {
  console.log("");
  for (const c of CLASSES) { console.log(c + " :"); for (const l of montre[c]) console.log("   " + l); }
}
}
