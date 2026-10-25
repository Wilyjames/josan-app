#!/usr/bin/env node
// CE QUE MON REGISTRE DÉCLARE MANQUANT EST-IL POSÉ DEPUIS ?
//
// PREMIER JET, ET IL ÉTAIT NUL : j'ai d'abord vérifié que les ancres CITÉES par les recettes
// existaient. 85 sur 85 existaient — évidemment : une recette cite les ancres dont elle SE SERT,
// pas celles qui lui MANQUENT. Un instrument qui dit « tout passe » mesure autre chose que ce
// qu'on croit.
//
// LA BONNE QUESTION EST NÉGATIVE. Les deux portes gagnées le 14.10 venaient de lignes qui
// DÉCLARAIENT un manque (« 🗑 sans ancre », « aucun champ ne porte de data-anker »). On cherche donc
// les lignes qui disent « sans ancre / ni ancre / sans id / sans attribut », on relit leur citation
// `Fichier.jsx:NNN` DANS L'ARBRE D'AUJOURD'HUI, et on dit ce que cette ligne porte maintenant.
//
// CE N'EST PAS UN VERDICT. Un numéro de ligne appartient à l'arbre où il a été écrit ; les lignes du
// registre sont datées de jours différents. Ce que rend l'outil est une LISTE DE CANDIDATES À RELIRE
// À LA MAIN — et je les relis toutes avant d'écrire quoi que ce soit.
import { readFileSync, existsSync } from "node:fs";

const NEG = /sans ancre|ni ancre|sans id\b|sans data-id|sans attribut|aucune ancre|sans cl[eé]/i;
const PRISE = /data-anker|data-testid|data-geste|data-id|data-wert/;
const lignes = readFileSync("scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md", "utf8").split("\n");
const cache = new Map();
const lire = (f) => { if (!cache.has(f)) cache.set(f, existsSync(f) ? readFileSync(f, "utf8").split("\n") : null); return cache.get(f); };

let n = 0, avec = 0;
for (const l of lignes) {
  const m = /^\|\s*`([a-zA-Z][\w.]*\.[\w]+)`\s*\|\s*(\d+)\s*\|\s*([^|]*)\|(.*)$/.exec(l);
  if (!m || !NEG.test(m[4])) continue;
  const [, tor, fautes, cause, reste] = m;
  n++;
  const cites = [...reste.matchAll(/([A-Za-z0-9_\/.]+\.jsx):(\d+)/g)].slice(0, 4);
  const vus = [];
  for (const c of cites) {
    const chemins = [c[1], `src/${c[1]}`, ...["modules", "components", "legacy"].map((d) => `src/${d}/${c[1]}`)];
    const f = chemins.find((p) => lire(p));
    if (!f) continue;
    const src = lire(f), L = +c[2];
    if (L > src.length) { vus.push(`${c[1]}:${L} → hors fichier (${src.length} lignes)`); continue; }
    const bloc = src.slice(Math.max(0, L - 2), L + 1).join(" ");
    if (PRISE.test(bloc)) { vus.push(`${c[1]}:${L} → PORTE UNE PRISE AUJOURD'HUI : ${(/data-[a-z-]+=\{?"?[^"}\s]*/.exec(bloc) || [""])[0]}`); }
  }
  if (vus.length) { avec++; console.log(`${String(fautes).padStart(2)} fautes · ${cause.trim().padEnd(10)} · ${tor}`); for (const v of vus) console.log("     " + v); }
}
console.log(`\nlignes DÉCLARANT un manque d'ancre : ${n} · dont une citation porte une prise aujourd'hui : ${avec} — À RELIRE À LA MAIN`);
