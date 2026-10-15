#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LOT D2 · RECENSEMENT : COMBIEN DE BASCULES SONT DES ÉVEILS ?
//
//  Applique la méthode de `eveil-ou-defaut.mjs` à TOUTES les bascules de
//  verdict entre DEUX RELEVÉS NOMMÉS, et range chacune dans une des quatre
//  cases. Le but n'est pas le chiffre : c'est de montrer que la règle SANS SA
//  CONDITION se tromperait sur la majorité des cas.
//
//  LA POPULATION — LE DÉFAUT QUE M4 A TROUVÉ ICI, ET IL EST PLUS LOURD QUE LE
//  REMÈDE. Ma première version prenait, POUR CHAQUE FICHIER SÉPARÉMENT, ses
//  deux dernières versions par `git log -- <chemin>` : sans révision nommée,
//  donc dans l'ancêtrie du HEAD courant, et surtout DEUX VERSIONS PAR FICHIER.
//  Mon en-tête disait « les deux derniers relevés » ; c'était la dernière et
//  l'avant-dernière version de CHAQUE FICHIER, prises séparément. Sur
//  `l4c-d2`, le côté « vieux » était un PATCHWORK DE QUATRE COMMITS — 11
//  fichiers contre `3fe5969a0`, 6 contre `27219d975` (« rejeu en cours, jours
//  4 à 9 — TOUJOURS PAS UNE MESURE »), 4 contre `d105fba55`, 3 contre
//  `b78be1761`. UN `git log` PAR FICHIER APPARIE DES FICHIERS PRODUITS PAR DES
//  PASSES DIFFÉRENTES : ce n'est pas un relevé, c'est un assemblage. C'est
//  « un total ne prouve jamais sa population » dans sa forme la plus nette, et
//  c'est la cousine de ma propre règle de l'ancrage : ce n'est pas le chiffre
//  qui manque, c'est ce à quoi il se rapporte.
//  DONC : deux commits NOMMÉS, les mêmes pour tous les fichiers, imprimés en
//  tête, et tout fichier absent de l'un des deux est COMPTÉ ET NOMMÉ, jamais
//  sauté en silence.
//
//  usage : node outils/D2/recensement-eveil.mjs --vieux <sha> --neuf <sha> [--max 2000]
// ============================================================
import { execFileSync } from "node:child_process";
import { corpsDePorteDetaille, objetDuDepot, estFacade } from "./eveil-ou-defaut.mjs";

const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 }); } catch { return null; } };
const norm = (s) => String(s == null ? "" : s).replace(/\r\n/g, "\n");
const BASE = "docs/AUTOPILOT/VT2609/LAUF-4";
const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const max = Number(arg("max", 2000));
const resoudre = (r) => { const t = norm(git("rev-parse", r) || "").trim(); return t || null; };
const VIEUX = arg("vieux"), NEUF = arg("neuf");
if (!VIEUX || !NEUF) {
  console.log("usage: --vieux <révision> --neuf <révision> [--max 2000]");
  console.log("       Deux relevés NOMMÉS, les mêmes pour tous les fichiers : sans eux, la");
  console.log("       population est un patchwork et le pourcentage ne se rapporte à rien.");
  process.exit(2);
}
const shaV = resoudre(VIEUX), shaN = resoudre(NEUF);
if (!shaV || !shaN) { console.log(`INTROUVABLE  ${!shaV ? VIEUX : NEUF} n'existe pas dans ce dépôt`); process.exit(2); }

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
        const t = source(shaN, f);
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

const cases = { EVEIL: 0, "PORTE BOUGEE": 0, INDETERMINE: 0, "HOMONYME": 0, "FACADE": 0, "NON RESOLU": 0 };
const exemples = {};
let total = 0;
const fichiers = { lus: [], absents: [] };

console.log(`VIEUX   ${VIEUX} = ${shaV.slice(0, 9)}   ${norm(git("log", "-1", "--format=%s", shaV) || "").trim().slice(0, 64)}`);
console.log(`NEUF    ${NEUF} = ${shaN.slice(0, 9)}   ${norm(git("log", "-1", "--format=%s", shaN) || "").trim().slice(0, 64)}`);
console.log("");

for (const f of (git("ls-files", shaN, BASE) || "").split("\n").filter((x) => /BEWEIS-BANC-.*\.jsonl$/.test(x))) {
  const neuf = lire(shaN, f), vieux = lire(shaV, f);
  if (!neuf || !vieux) { fichiers.absents.push(f.split("/").pop()); continue; }
  fichiers.lus.push(f.split("/").pop());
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
      const srcV = source(shaV, fichier) || "", srcN = source(shaN, fichier) || "";
      // LE CONTENEUR : un nom porté deux fois dans son fichier ne se tranche
      // pas en prenant la première déclaration. Sans conteneur résolu, l'outil
      // REFUSE — et ce refus a sa propre case, pour ne pas se cacher dans
      // « non résolu ».
      const conteneur = objetDuDepot(srcN, String(n.tor).split(".")[0]);
      const dA = corpsDePorteDetaille(srcV, nom, conteneur);
      const dB = corpsDePorteDetaille(srcN, nom, conteneur);
      const cA = dA.corps, cB = dB.corps;
      if ((dA.raison || "").startsWith("HOMONYME") || (dB.raison || "").startsWith("HOMONYME")) {
        cases.HOMONYME++;
        exemples.HOMONYME = exemples.HOMONYME || `${n.tor} · ${k} ${a}→${b} · ${dB.conteneurs.join("/")}`;
        continue;
      }
      // UNE FAÇADE N'EST PAS UNE PORTE IMMOBILE : son corps est immobile PAR
      // CONSTRUCTION. Sa propre case, pour ne pas la compter comme une mesure
      // ni l'accuser d'être une extraction douteuse.
      const fac = cA && cB && (estFacade(cB) || estFacade(cA));
      if (fac) { cases.FACADE++; exemples.FACADE = exemples.FACADE || `${n.tor} · délègue à ${fac}()`; continue; }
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

console.log(`FICHIERS de preuves lus aux DEUX relevés : ${fichiers.lus.length}`);
if (fichiers.absents.length) {
  console.log(`  ABSENTS de l'un des deux (donc HORS population, et nommés) : ${fichiers.absents.length}`);
  for (const f of fichiers.absents) console.log(`    ${f}`);
}
console.log("");
console.log(`BASCULES examinées : ${total}`);
for (const [c, n] of Object.entries(cases)) {
  const pc = total ? ((n / total) * 100).toFixed(1) : "0.0";
  console.log(`  ${c.padEnd(13)} ${String(n).padStart(4)}  ${pc}%${exemples[c] ? `   ex. ${exemples[c]}` : ""}`);
}
console.log("");
console.log(`Sans la condition, « éveil » aurait été prononcé sur ${total} bascules au lieu de ${cases.EVEIL}.`);
console.log("");
console.log("CE QUE CE CHIFFRE NE DIT PAS, et il faut le lire avec lui :");
console.log(`  · la population est EXACTEMENT les bascules entre ${shaV.slice(0, 9)} et ${shaN.slice(0, 9)},`);
console.log("    pas « les deux derniers relevés » — deux commits nommés, les mêmes pour tous.");
console.log("  · HOMONYME n'est pas une erreur de l'app : c'est l'outil qui REFUSE de trancher");
console.log("    quand le nom de la porte est porté plusieurs fois dans son fichier.");
console.log("  · FAÇADE non plus : le corps y est immobile PAR CONSTRUCTION, donc son");
console.log("    immobilité ne prouve rien. Il faudrait la porte immobile ET son graphe");
console.log("    d'appel immobile — ce second point n'est pas mesuré.");
console.log("  · et les ancrages restent des COMMITS DE PREUVES, pas les socles des rejeux.");
