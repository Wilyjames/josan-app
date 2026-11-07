#!/usr/bin/env node
// UNE PORTE, COMBIEN DE FICHIERS ? — et le nom de sa méthode y est-il seulement écrit ?
//
// Le brief IV range ses demandes PAR FICHIER SOURCE. Une même porte peut donc y apparaître sous
// plusieurs fichiers : alors UN SEUL porte son geste, et les autres enverraient poser des ancres
// en double — exactement ce que ma règle interdit. La coordination en a nommé trois cas ;
// celui-ci les compte tous.
//
// CE QU'IL REND, ET CE QU'IL NE REND PAS. Il dit : « le nom de la méthode est-il écrit dans ce
// fichier ? ». C'est un SIGNAL, jamais un verdict — K7 a prouvé que l'appelant peut être un HOOK,
// et le fichier du composant ne nomme alors pas la méthode (c'est l'angle mort (a), celui-là même
// qui a fait échouer mon deuxième instrument). Donc : « nom absent » veut dire À VÉRIFIER, pas
// « faux ». Aucun fichier n'est retiré du brief sur cette seule foi.
import { readFileSync, existsSync } from "node:fs";

const md = readFileSync(process.argv[2], "utf8").split("\n");
let fichier = null;
const parPorte = new Map();
for (const l of md) {
  const h = /^###\s+`([^`]+)`/.exec(l);
  if (h) { fichier = h[1]; continue; }
  const r = /^\|\s*(\d+)\s*(⚠?)\s*\|(.*?)\|\s*`([^`]+)`/.exec(l);
  if (!r || !fichier) continue;
  const porte = r[4], meth = porte.split(".").pop();
  if (!parPorte.has(porte)) parPorte.set(porte, { meth, fichiers: new Map() });
  const e = parPorte.get(porte);
  if (!e.fichiers.has(fichier)) {
    const src = existsSync(fichier) ? readFileSync(fichier, "utf8") : "";
    e.fichiers.set(fichier, { nomme: src.includes(e.meth), lignes: [] });
  }
  e.fichiers.get(fichier).lignes.push(r[1] + (r[2] ? " ⚠" : ""));
}
const multi = [...parPorte].filter(([, e]) => e.fichiers.size > 1);
console.log(`portes citées : ${parPorte.size} · citées dans PLUSIEURS fichiers : ${multi.length}`);
let muets = 0;
for (const [, e] of parPorte) for (const [, f] of e.fichiers) if (!f.nomme) muets++;
console.log(`couples (porte, fichier) où le nom de la méthode n'est PAS écrit dans le fichier : ${muets} — À VÉRIFIER, pas « faux » (l'appelant peut être un hook)\n`);
for (const [porte, e] of multi.sort((a, b) => b[1].fichiers.size - a[1].fichiers.size)) {
  console.log(`${porte}  — ${e.fichiers.size} fichiers`);
  for (const [f, d] of e.fichiers) console.log(`   ${d.nomme ? "NOMME " : "muet  "} ${f}  l.${d.lignes.join(", ")}`);
}
