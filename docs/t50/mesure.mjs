#!/usr/bin/env node
// T50 — MESURE des portes que reclasse l'élargissement de IDIOM.anhaengen (gate-sweep.mjs l.247).
// Décision d'A (12.11, …aigo) : mesurer les portes reclassées AVANT de fondre.
// N'écrit RIEN dans le dépôt : ni gate-sweep.json, ni BEWEIS, ni drehbuch. Sortie : stdout (JSON avec --json).
// Méthode : balayen() deux fois dans le même processus.
//   AVANT = IDIOM.anhaengen tel quel ;
//   APRÈS = IDIOM.anhaengen ∪ IDIOM.anhaengenGeklammert (`[...(`, l'angle mort mesuré par A.chef-lib …1ch8).
// Les deux lectures qui changent : haeuftAnGanz (⑪ R2, l.1616/2195) et stapel/nurRepli (⑪ R1/R2, l.2253).
// ⑧ (haeuftAn, haeuftAnRoh) lit déjà les deux motifs : il ne doit pas bouger (contrôle inclus).
import { createHash } from "node:crypto";
import { IDIOM, KONTROLLEN, balayen } from "../../scripts/v10/gardes/gate-sweep.mjs";

const md5 = (s) => createHash("md5").update(s).digest("hex");
const tableau = (tore) => tore.map((t) => ({
  porte: t.porte, datei: t.datei, zeile: t.zeile,
  k: Object.fromEntries(KONTROLLEN.map((k) => [k, `${(t.kontrollen[k] || {}).stand || "-"}${(t.kontrollen[k] || {}).grund ? " " + t.kontrollen[k].grund : ""}${(t.kontrollen[k] || {}).beleg ? " (" + t.kontrollen[k].beleg + ")" : ""}`])),
}));
const canon = (tab) => tab.map((t) => [t.porte, t.datei, t.zeile, KONTROLLEN.map((k) => t.k[k]).join("|")].join("\t")).join("\n") + "\n";

const ALT = IDIOM.anhaengen;
const avant = tableau(balayen());
IDIOM.anhaengen = new RegExp(`${ALT.source}|${IDIOM.anhaengenGeklammert.source}`);
const apres = tableau(balayen());
IDIOM.anhaengen = ALT;

const parCle = (tab) => new Map(tab.map((t) => [`${t.porte}@${t.datei}:${t.zeile}`, t]));
const A = parCle(avant), B = parCle(apres);
const changes = [];
for (const [cle, a] of A) {
  const b = B.get(cle);
  if (!b) { changes.push({ cle, kontrolle: "*", avant: "présente", apres: "absente" }); continue; }
  for (const k of KONTROLLEN) if (a.k[k] !== b.k[k]) changes.push({ cle, kontrolle: k, avant: a.k[k], apres: b.k[k] });
}
for (const cle of B.keys()) if (!A.has(cle)) changes.push({ cle, kontrolle: "*", avant: "absente", apres: "présente" });
const lignes = changes.map((c) => `${c.cle}\t${c.kontrolle}\t${c.avant}\t${c.apres}`).join("\n") + (changes.length ? "\n" : "");
const r = {
  regexAvant: ALT.source, regexApres: `${ALT.source}|${IDIOM.anhaengenGeklammert.source}`,
  portes: { avant: avant.length, apres: apres.length },
  portesTouchees: new Set(changes.map((c) => c.cle)).size, cellules: changes.length,
  md5: { avant: md5(canon(avant)), apres: md5(canon(apres)), changes: md5(lignes) },
  changes,
};
if (process.argv.includes("--json")) console.log(JSON.stringify(r, null, 2));
else {
  console.log(`portes ${r.portes.avant} → ${r.portes.apres} ; portes reclassées ${r.portesTouchees} ; cellules ${r.cellules}`);
  console.log(`md5 avant ${r.md5.avant} · après ${r.md5.apres} · changes ${r.md5.changes}`);
  process.stdout.write(lignes);
}
