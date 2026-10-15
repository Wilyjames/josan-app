#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LOT D2 · RECENSEMENT : COMBIEN DE BASCULES SONT DES ÉVEILS ?
//
//  Applique la méthode de `eveil-ou-defaut.mjs` à TOUTES les bascules de
//  verdict entre les deux derniers relevés, et range chacune dans une des
//  quatre cases. Le but n'est pas le chiffre : c'est de montrer que la règle
//  SANS SA CONDITION se tromperait sur la majorité des cas.
//
//  usage : node outils/D2/recensement-eveil.mjs [--max 1200]
// ============================================================
import { execFileSync } from "node:child_process";
import { corpsDePorte } from "./eveil-ou-defaut.mjs";

const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 }); } catch { return null; } };
const norm = (s) => String(s == null ? "" : s).replace(/\r\n/g, "\n");
const BASE = "docs/AUTOPILOT/VT2609/LAUF-4";
const max = Number((process.argv[process.argv.indexOf("--max") + 1]) || 2000);

const cacheSrc = new Map();
const source = (commit, f) => {
  const k = commit + ":" + f;
  if (!cacheSrc.has(k)) cacheSrc.set(k, git("show", k));
  return cacheSrc.get(k);
};
const cacheFichier = new Map();
const estBanc = (f) => /(^|\/)__tests__\//.test(f) || /\.test\.[jt]sx?$/.test(f);
function fichierDe(tor) {
  if (cacheFichier.has(tor)) return cacheFichier.get(tor);
  const nom = String(tor || "").split(".").pop();
  const depot = String(tor || "").split(".")[0];
  let out = null;
  if (nom) {
    const cand = norm(git("grep", "-l", "-E", `(async +${nom} *\\(|function +${nom} *\\(|${nom} *: *(async *)?\\()`, "--", "src") || "")
      .split("\n").filter(Boolean).filter((f) => !estBanc(f));
    if (cand.length === 1) out = cand[0];
    else if (cand.length > 1 && depot) {
      const serre = cand.filter((f) => {
        const t = source("HEAD", f);
        return t && new RegExp(`export (const|function|async function) ${depot}\\b`).test(norm(t));
      });
      if (serre.length === 1) out = serre[0];
    }
  }
  cacheFichier.set(tor, out);
  return out;
}

const lire = (commit, f) => {
  const t = source(commit, f);
  if (!t) return null;
  const m = new Map();
  for (const l of norm(t).split("\n")) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    const par = {};
    for (const k of o.kontrollen || []) par[k.kontrolle] = k.verdict;
    m.set(o.id, { par, tor: o.tor });
  }
  return m;
};

const cases = { EVEIL: 0, "PORTE BOUGEE": 0, INDETERMINE: 0, "NON RESOLU": 0 };
const exemples = {};
let total = 0;

for (const f of (git("ls-files", BASE) || "").split("\n").filter((x) => /BEWEIS-BANC-.*\.jsonl$/.test(x))) {
  const commits = (git("log", "--format=%H", "--", f) || "").split("\n").filter(Boolean);
  if (commits.length < 2) continue;
  const neuf = lire(commits[0], f), vieux = lire(commits[1], f);
  if (!neuf || !vieux) continue;
  for (const [id, n] of neuf) {
    const v = vieux.get(id);
    if (!v) continue;
    for (const k of Object.keys(n.par)) {
      const a = v.par[k], b = n.par[k];
      if (!a || !b || a === b) continue;
      if (total >= max) break;
      total++;
      const fichier = fichierDe(n.tor);
      if (!fichier) { cases["NON RESOLU"]++; continue; }
      const nom = String(n.tor).split(".").pop();
      const cA = corpsDePorte(source(commits[1], fichier) || "", nom);
      const cB = corpsDePorte(source(commits[0], fichier) || "", nom);
      if (!cA || !cB || cA.split("\n").length < 2 || cB.split("\n").length < 2) { cases["NON RESOLU"]++; continue; }
      if (cA !== cB) {
        cases["PORTE BOUGEE"]++;
        exemples["PORTE BOUGEE"] = exemples["PORTE BOUGEE"] || `${n.tor} · ${k} ${a}→${b} · ${id}`;
        continue;
      }
      const eveil = Object.keys(n.par).some((x) => v.par[x] === "NICHT_SPIELBAR" && n.par[x] !== "NICHT_SPIELBAR");
      if (eveil) { cases.EVEIL++; exemples.EVEIL = exemples.EVEIL || `${n.tor} · ${k} ${a}→${b} · ${id}`; }
      else { cases.INDETERMINE++; exemples.INDETERMINE = exemples.INDETERMINE || `${n.tor} · ${k} ${a}→${b} · ${id}`; }
    }
  }
}

console.log(`BASCULES examinées : ${total}`);
for (const [c, n] of Object.entries(cases)) {
  const pc = total ? ((n / total) * 100).toFixed(1) : "0.0";
  console.log(`  ${c.padEnd(13)} ${String(n).padStart(4)}  ${pc}%${exemples[c] ? `   ex. ${exemples[c]}` : ""}`);
}
console.log("");
console.log(`Sans la condition, « éveil » aurait été prononcé sur ${total} bascules au lieu de ${cases.EVEIL}.`);
