#!/usr/bin/env node
// CE QUE LE SOCLE VIENT DE POSER, ET QUELLES PORTES CELA TOUCHE.
//
// LA QUESTION : ma branche est datée de MA base ; le socle avance. Une porte que mon registre tient
// en cause (iv) — « l'objet n'a ni ancre ni id à l'écran » — peut avoir reçu son ancre depuis.
// Tant que je ne le mesure pas, elle reste « sans gabarit » chez moi par PÉREMPTION DE MESURE et non
// par obstacle, et c'est un mensonge tranquille.
//
// COMMENT IL SE LANCE — EN DEUX TEMPS, ET C'EST VOULU. Cette session ne peut pas reprendre le socle
// dans la branche (le classificateur de permissions refuse `git merge`), mais la LECTURE de l'arbre du
// socle passe. L'outil ne touche donc jamais à git lui-même : on matérialise d'abord les copies, puis
// on mesure sur des fichiers locaux.
//
//   1) git diff --name-only <ma-tête> origin/v2-socle -- src | grep '\.jsx$' | grep -v __tests__ > T/jsx.txt
//   2) while read f; do mkdir -p "T/socle/$(dirname $f)"; git show "origin/v2-socle:$f" > "T/socle/$f"; done < T/jsx.txt
//   3) node _outils/prises-neuves-du-socle.mjs          (T est le dossier de travail ci-dessous)
//
// CE QU'IL DIT, ET CE QU'IL NE DIT PAS. Il compare les `data-anker`/`data-testid` de MON arbre à ceux
// des copies du socle, garde les NEUVES, et les rapporte aux portes par le DREHBUCH : une ancre dont le
// nom est celui du segment d'un geste (`lnb-ablehnen`, `material-verlust-melden`) touche la porte de ce
// geste. Il ne dit PAS que la porte est libre : l'ancre peut nommer le PARCOURS (un onglet, un écran) et
// non le bouton qui écrit. Ma propre mesure du 14.10 donne l'ordre de grandeur à attendre : « l'ancre
// existe » n'a jamais voulu dire « la porte est libre » — UNE PORTE SUR TROIS l'était. Chaque ligne se
// relit à la source avant d'écrire un gabarit.
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const T = "/tmp/claude-0/-home-user-josan-app/cc141d80-8273-5514-b9c3-7e710bc6b866/scratchpad";
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const kat = katalogLesen(`${R}/scripts/v10/lauf4/ecran/rezepte`);
const ecrites = new Set();
for (const r of (kat.rezepte.values ? [...kat.rezepte.values()] : Object.values(kat.rezepte)))
  for (const t of r.toren || []) ecrites.add(t);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const torVon = new Map(gesten.map((g) => [g.id, g.tor]));
const res = pruefeFenster(DREHBUCH_DIR, { katalog: kat.rezepte });
const fautes = new Map();
for (const t of res.tage) for (const e of t.fehler) {
  const tor = torVon.get(e.id); if (tor) fautes.set(tor, (fautes.get(tor) || 0) + 1);
}
const PRISE = /data-(?:anker|testid)="([^"]+)"/g;
const prises = (p) => new Set((readFileSync(p, "utf8").match(PRISE) || []).map((s) => s.slice(s.indexOf('"') + 1, -1)));
const fichiers = readFileSync(`${T}/jsx.txt`, "utf8").trim().split("\n");
const neuves = new Map();                       // ancre -> fichier
for (const f of fichiers) {
  const a = prises(`${R}/${f}`), b = prises(`${T}/socle/${f}`);
  for (const x of b) if (!a.has(x)) neuves.set(x, f.split("/").pop());
}
// une ancre neuve touche une porte si un geste dont l'id la contient porte cette porte
const parPorte = new Map();
for (const [ancre, f] of neuves) {
  for (const g of gesten) {
    const seg = g.id.split("|").slice(1).join("|").split("#")[0];
    if (seg === ancre || g.id.includes(`|${ancre}#`) || g.id.includes(`|${ancre}|`)) {
      if (!g.tor) continue;
      if (!parPorte.has(g.tor)) parPorte.set(g.tor, { ancres: new Set(), f: new Set(), n: 0 });
      const o = parPorte.get(g.tor); o.ancres.add(ancre); o.f.add(f); o.n++;
    }
  }
}
const lignes = [...parPorte].map(([tor, o]) => ({ tor, ...o, fautes: fautes.get(tor) || 0, ecrite: ecrites.has(tor) }))
  .sort((a, b) => b.fautes - a.fautes || a.tor.localeCompare(b.tor));
console.log(`${neuves.size} prises NEUVES sur le socle · ${lignes.length} portes touchées par une d'elles via le Drehbuch\n`);
for (const l of lignes)
  console.log(`  ${String(l.fautes).padStart(2)} fautes ${l.ecrite ? "[DÉJÀ ÉCRITE]" : "            "} ${l.tor.padEnd(46)} ${[...l.ancres].join(", ")}  (${[...l.f].join(", ")})`);
const gagne = lignes.filter((l) => !l.ecrite && l.fautes > 0);
console.log(`\nÀ ÉCRIRE, portes NON écrites qui ont encore des fautes : ${gagne.length} portes, ${gagne.reduce((n, l) => n + l.fautes, 0)} fautes`);
