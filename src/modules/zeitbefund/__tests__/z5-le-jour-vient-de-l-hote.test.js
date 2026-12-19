//  16.10.2026 — Z5 · LE JOUR VIENT DE L'HÔTE (verdict corrigé de la campagne
//  BUGS-947, section 42 de L09, repris par la coordinatrice).
//
//  LA MALADIE. `heuteIso = clean(heute) || isoDay(new Date())` : le repli
//  rendait la garde SAKRA_OHNE_TAG inatteignable depuis la production — un
//  jour toujours plein ne peut pas manquer, dans la seule vue (`nurHeute`)
//  où la garde s'applique. Elle était morte à ses DEUX sites (l'appel direct
//  du composant, et `zeilenAus`), par la même cause. Une garde qui ne PEUT
//  PAS rougir n'est pas une garde : elle n'est vivante que si l'on peut
//  nommer un chemin de production qui la fait rougir.
//
//  CE QUE CE BANC TIENT :
//  ① le composant ne fabrique plus de jour : `heuteIso` est la prop, seule ;
//  ② CHAQUE montage <Zeiterfassung …> du dépôt passe `heute=` — l'asymétrie
//     (un appelant qui passe le jour, quatre qui ne le passent pas) était le
//     défaut, et un montage neuf sans `heute` la referait ;
//  ③ le chemin de production existe : la règle, appelée comme le composant
//     l'appelle (vue sakra, jour vide), rend l'obstacle nommé — et zeilenAus
//     se tait au lieu de montrer la journée d'un autre.

import { test, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { execSync } from "node:child_process";
import { sichtHindernis, zeilenAus, SAKRA_OHNE_TAG }
  from "../zeiterfassung.js";

const COMP = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");

test("① le composant ne fabrique plus de jour — heuteIso est la prop, seule", () => {
  expect(COMP).toContain("const heuteIso = useMemo(() => clean(heute), [heute]);");
  expect(COMP, "le repli ne doit pas revenir sous une autre forme à cette ligne")
    .not.toContain("clean(heute) || isoDay(");
});

test("② chaque montage <Zeiterfassung> du dépôt passe `heute=`", () => {
  const racine = new URL("../../../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
  //  les bancs restent hors du balayage : un banc peut monter SANS jour,
  //  c'est désormais un état légitime (il exerce la garde) ; et la balise se
  //  cherche avec sa FRONTIÈRE (<ZeiterfassungZeile commence pareil).
  const fichiers = execSync('git ls-files "src/**/*.jsx"', { cwd: racine })
    .toString().trim().split(/\r?\n/).filter((f) => !f.includes("__tests__"));
  const sansHeute = [];
  for (const f of fichiers) {
    const t = readFileSync(racine + "/" + f, "utf8");
    let i = -1;
    while ((i = t.indexOf("<Zeiterfassung", i + 1)) !== -1) {
      if (!/\s/.test(t[i + "<Zeiterfassung".length] || "")) continue;
      //  la fenêtre du montage se dérive du contenu : de l'ouverture à la
      //  fermeture de SA balise, jamais un nombre de caractères.
      const fin = t.indexOf("/>", i);
      const balise = t.slice(i, fin === -1 ? t.length : fin);
      if (!/\bheute=\{/.test(balise)) sansHeute.push(`${f}:${t.slice(0, i).split("\n").length}`);
    }
  }
  expect(sansHeute, "un montage sans jour referait l'asymétrie").toEqual([]);
});

test("③ la garde a un chemin de production : jour vide → obstacle nommé, zéro ligne", () => {
  expect(sichtHindernis({ sicht: "sakra", heute: "", eigenesTeam: "Chantier X" }))
    .toBe(SAKRA_OHNE_TAG);
  //  et par la porte que l'écran emprunte vraiment (zeilenAus) : le silence,
  //  pas la journée d'un autre.
  const zeilen = zeilenAus({
    zeitbefunde: [{ id: "zb1", tag: "2026-10-16", person: { name: "A" },
      baustelle: "Chantier X" }],
    sicht: "sakra", heute: "", eigenesTeam: "Chantier X" });
  expect(zeilen).toEqual([]);
  //  le même appel AVEC le jour rend la journée : la garde distingue bien
  //  l'absence du jour de sa présence — elle peut rougir ET verdir.
  expect(sichtHindernis({ sicht: "sakra", heute: "2026-10-16", eigenesTeam: "Chantier X" }))
    .toBe("");
});
