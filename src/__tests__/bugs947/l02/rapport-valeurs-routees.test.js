// ============================================================
//  BUGS-947 · L02 · LES VALEURS QUE MON RAPPORT ROUTE SONT MESURÉES, PAS ÉCRITES.
//
//  POURQUOI CE BANC EXISTE. Mon rapport porte des blocs JSON destinés à
//  `src/i18n.auto.js`, qui est hors de mon périmètre : les soixante-cinq
//  valeurs des treize textes de L01 (§7) et les dix des deux clefs de L07
//  (§15). La coordination les lit PAR PROGRAMME — regex puis `JSON.parse`,
//  jamais recopiées à la main, c'était tout le risque et elle l'a dit.
//
//  Donc ces blocs ne sont pas de la prose : ce sont des DONNÉES qui vont
//  entrer dans le dictionnaire d'une application en production. Et rien ne
//  les mesurait.
//
//  CE QUE ÇA A DÉJÀ COÛTÉ, une heure après l'avoir écrit : en alignant mes
//  quatre valeurs de `src/i18n.js` sur l'apostrophe droite de la maison,
//  j'ai aligné LE FICHIER et pas LE BLOC DU RAPPORT. Trois valeurs
//  françaises du §7 gardaient l'apostrophe courbe — `tableau d’affichage`,
//  `il n’y a rien à confirmer`, `le relevé d’heures` — et c'est le BLOC que
//  la fenêtre recopie. J'aurais donc repeuplé `i18n.auto.js` avec
//  exactement la divergence que je venais de retirer. Trouvé par ce banc, à
//  sa première exécution.
//
//  CE QU'IL MESURE : que les blocs routés disent la même chose que mon
//  fichier (⑥, la mesure qui porte tout), qu'aucune langue n'oublie une
//  clef que ses sœurs portent (②), et que mes propres règles — alphabets
//  (§H) et apostrophe (§14) — s'appliquent à ce que je route comme à ce que
//  je pose (③④). Je ne me dispense pas du banc que j'ai posé aux autres.
//
//  CE QU'IL NE MESURE PAS : que les clefs allemandes soient encore celles du
//  fichier de L01 — cette branche-là n'est pas visible depuis un banc, et
//  `L01-textes-routes.test.js` dit déjà comment la revérifier à la main.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ttFor } from "../../../i18n.js";

const RAPPORT = fileURLToPath(new URL("../../../../docs/AUTOPILOT/BUGS-947/RAPPORT-L02.md", import.meta.url));
const TEXTE = readFileSync(RAPPORT, "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

//  Les blocs ```json du rapport, dans l'ordre ou il les donne.
const BLOCS = [...TEXTE.matchAll(/```json\n(\{[\s\S]*?\n\})\n```/g)].map((m) => JSON.parse(m[1]));

//  Memes listes que `i18n-alphabets.test.js`, memes raisons : les deux casses
//  sont ECRITES, jamais calculees (la majuscule du i sans point est le I ASCII).
const PROPRE = {
  tr: ["ı", "İ", "ğ", "Ğ", "ş", "Ş"],
  pl: ["ł", "Ł", "ą", "Ą", "ę", "Ę", "ś", "Ś", "ż", "Ż", "ź", "Ź", "ć", "Ć", "ń", "Ń"],
  ro: ["ă", "Ă", "ș", "Ș", "ț", "Ț"],
};

// ------------------------------------------------------------
//  ① L'INSTRUMENT LIT BIEN LES BLOCS.
//  Sans ce garde, une regex cassee rendrait zero bloc et tout serait vert.
// ------------------------------------------------------------
describe("① les blocs routes du rapport sont lus", () => {
  it("⭐ le rapport porte au moins deux blocs JSON, et ils parlent les cinq langues", () => {
    expect(BLOCS.length, "aucun bloc JSON lu — la regex ne trouve plus les blocs du rapport")
      .toBeGreaterThanOrEqual(2);
    for (const [n, b] of BLOCS.entries())
      for (const l of LANGUES)
        expect(Object.keys(b[l] || {}).length, `bloc ${n + 1} : la langue ${l} est absente ou vide`)
          .toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
//  ② AUCUNE LANGUE N'OUBLIE UNE CLEF QUE SES SŒURS PORTENT.
//  C'est la faute qu'un bloc recopie a la main fait en premier, et elle ne
//  se voit pas : la langue oubliee retombe en allemand a l'ecran.
// ------------------------------------------------------------
describe("② dans chaque bloc, les cinq langues portent les MEMES clefs", () => {
  for (const [n, b] of BLOCS.entries()) {
    it(`⭐ bloc ${n + 1} : meme jeu de clefs dans les cinq langues`, () => {
      const ref = Object.keys(b.fr).sort();
      for (const l of LANGUES) {
        const sien = Object.keys(b[l]).sort();
        expect(sien, `bloc ${n + 1} / ${l} : son jeu de clefs n'est pas celui du francais`).toEqual(ref);
      }
    });
  }
});

// ------------------------------------------------------------
//  ③④ MES PROPRES REGLES, APPLIQUEES A CE QUE JE ROUTE.
// ------------------------------------------------------------
describe("③ chaque valeur routee n'ecrit que les lettres de sa langue", () => {
  for (const [n, b] of BLOCS.entries()) {
    it(`⭐ bloc ${n + 1} : aucune lettre propre a une autre des cinq`, () => {
      for (const l of LANGUES)
        for (const [cle, val] of Object.entries(b[l]))
          for (const [autre, lettres] of Object.entries(PROPRE)) {
            if (autre === l) continue;
            for (const ch of lettres)
              expect(val.includes(ch),
                `bloc ${n + 1} / ${l} : « ${val.slice(0, 60)} » porte ${ch} (U+${ch.codePointAt(0).toString(16).toUpperCase()}), propre au ${autre} — clef « ${cle.slice(0, 40)} »`)
                .toBe(false);
          }
    });
  }
});

describe("④ l'apostrophe routee est celle de la maison — la DROITE", () => {
  for (const [n, b] of BLOCS.entries()) {
    it(`⭐ bloc ${n + 1} : aucune apostrophe courbe`, () => {
      //  Mesure du 16.10 sur les 13 105 valeurs du tableau auto : 2 898
      //  valeurs francaises portent la droite contre 85 la courbe. C'est la
      //  convention, et c'est MOI qui en etais l'exception.
      for (const l of LANGUES)
        for (const [cle, val] of Object.entries(b[l]))
          expect(val.includes("’"),
            `bloc ${n + 1} / ${l} : apostrophe courbe dans « ${val.slice(0, 60)} » — clef « ${cle.slice(0, 40)} »`)
            .toBe(false);
    });
  }

  it("et aucune valeur routee n'est restee en allemand", () => {
    for (const [n, b] of BLOCS.entries())
      for (const l of LANGUES)
        for (const [cle, val] of Object.entries(b[l])) {
          expect(val, `bloc ${n + 1} / ${l} : « ${cle.slice(0, 50)} » rend sa propre clef`).not.toBe(cle);
          expect(val.trim().length, `bloc ${n + 1} / ${l} : valeur vide`).toBeGreaterThan(1);
        }
  });
});

// ------------------------------------------------------------
//  ⑥ LA MESURE QUI PORTE TOUT : LE BLOC DIT CE QUE MON FICHIER DIT.
//  Pour toute clef que `src/i18n.js` connait, la valeur routee doit etre
//  EXACTEMENT celle que l'ecran rend. C'est ce qui empeche le rapport et le
//  fichier de deriver — et c'est la derive qui etait deja la.
// ------------------------------------------------------------
describe("⑥ ce que le rapport route est ce que mon fichier rend", () => {
  it("⭐ chaque clef connue du dictionnaire rend la valeur routee, mot pour mot", () => {
    let compares = 0;
    for (const [n, b] of BLOCS.entries())
      for (const l of LANGUES)
        for (const [cle, val] of Object.entries(b[l])) {
          const rendu = ttFor(l, cle);
          if (rendu === cle) continue;          //  clef inconnue de mon fichier : rien a comparer
          compares++;
          expect(rendu,
            `bloc ${n + 1} / ${l} : le rapport route « ${val.slice(0, 50)} » et le fichier rend « ${rendu.slice(0, 50)} »`)
            .toBe(val);
        }
    //  Sans ce compte, le test serait vert le jour ou plus rien n'est compare.
    expect(compares, "aucune valeur routee n'a pu etre comparee au dictionnaire : la mesure ne mesure plus rien")
      .toBeGreaterThan(60);
  });
});
