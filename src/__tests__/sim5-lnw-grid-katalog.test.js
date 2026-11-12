// ============================================================
//  SIM5 · #15 de la roadmap — LA GRILLE DU PAPIER NE PEUT PAS CITER UN CODE
//  QUE LE CATALOGUE NE CONNAÎT PAS.
//
//  MESURE du 24.10 sur 09aa18e9f : `src/modules/lohn/nachweisPdf.js` porte,
//  lignes 75-80, une GRID 4×6 ÉCRITE À LA MAIN — les treize codes officiels
//  du Nachweis, plus les onze cases de temps (Krank, Urlaub, Feiertag, UP,
//  Büro, « (offen) », les quatre AZK et une case libre). Le catalogue, lui,
//  vit ailleurs : `FUNKTIONS_KATALOG` dans `src/lib/funktionen.js`. Les deux
//  listes disaient les mêmes treize codes, et AUCUN banc ne le vérifiait.
//
//  POURQUOI CE BANC EXISTE — CE QU'IL GARDE, PAS CE QU'IL CORRIGE.
//  Rien n'est en panne aujourd'hui : les deux listes concordent, à la
//  cellule près. C'est précisément le moment d'écrire la garde, parce que les
//  deux listes bougent pour des raisons DIFFÉRENTES et par des mains
//  différentes. Le catalogue a déjà été renommé trois fois sans toucher aux
//  codes (07.10 « BE → BAE », « ATWS -B → ATWS -BED » ; 21.10, Wortlaut 552,
//  « 200 Arb → 200 Helfer ») et le fichier le dit lui-même : « les CODES ne
//  bougent pas : c'est le code qui porte la paie, les taux et le Nachweis ».
//  Le jour où un code OFFICIEL change ou disparaît du catalogue, la GRID
//  continuerait d'imprimer l'ancien sur le document officiel — une colonne
//  qui ne correspond plus à rien, sur le papier que le propriétaire signe. Ce banc
//  rend ce jour-là ROUGE, et nommément.
//
//  CE QU'IL NE FAIT PAS, DÉLIBÉRÉMENT. Il ne casse QUE dans un sens : si la
//  GRID cite un code INCONNU du catalogue. L'absence inverse — un code du
//  catalogue qui n'est pas dans la GRID — n'est PAS un rouge : c'est le cas
//  normal d'une fonction de la maison (`setEigeneFunktionen`, 14.09), que
//  `damierGitter` place exprès à l'exécution dans une case libre, jamais
//  dans le gabarit écrit. Elle est donc rendue en AVERTISSEMENT dans le
//  message d'assertion, visible quand le banc parle, sans jamais le rougir.
//
//  La GRID n'est pas exportée (et ne doit pas l'être pour un banc). On la lit
//  par la seule porte publique, `damierGitter`, appelée sans damier : elle
//  rend alors le gabarit de le propriétaire à la cellule près — « (offen) » vidée,
//  aucune fonction maison ajoutée — et les codes y sont intacts.
// ============================================================
import { describe, it, expect } from "vitest";
import { damierGitter } from "../modules/lohn/nachweisPdf.js";
import { FUNKTIONS_KATALOG } from "../lib/funktionen.js";

const CODE = /^\d{3}$/;

describe("#15 la GRID du PDF et le catalogue des fonctions disent les mêmes codes", () => {
  const gitter = damierGitter([]);
  const gridCodes = gitter.flat().map(String).filter((c) => CODE.test(c));
  const katalog = FUNKTIONS_KATALOG.map((f) => String(f.code));

  it("la grille se lit bien, et elle porte des codes (sinon ce banc ne mesure rien)", () => {
    expect(Array.isArray(gitter) && gitter.every(Array.isArray),
      "damierGitter([]) rend bien une grille de lignes").toBe(true);
    expect(gitter.length, "les quatre lignes du gabarit de le propriétaire").toBe(4);
    expect(new Set(gitter.map((l) => l.length)), "six cases par ligne").toEqual(new Set([6]));
    expect(gridCodes.length, "le gabarit cite des codes à trois chiffres").toBeGreaterThan(0);
    expect(katalog.length, "le catalogue en porte aussi").toBeGreaterThan(0);
  });

  it("aucune case de la GRID ne cite un code que le catalogue ignore", () => {
    const connus = new Set(katalog);
    const inconnus = [...new Set(gridCodes)].filter((c) => !connus.has(c));
    //  AVERTISSEMENT, jamais un rouge : voir l'en-tête. Un code du catalogue
    //  absent du gabarit est le cas normal d'une fonction de la maison.
    const absents = [...new Set(katalog)].filter((c) => !gridCodes.includes(c));
    expect(inconnus,
      "le PDF du Nachweis imprimerait une colonne que le catalogue ne connaît plus"
      + " — chercher ces codes dans GRID (modules/lohn/nachweisPdf.js) et dans"
      + " FUNKTIONS_KATALOG (lib/funktionen.js)."
      + "\n      AVERTISSEMENT (pas un rouge) — codes du catalogue absents du gabarit : "
      + (absents.length ? absents.join(", ") : "aucun")
      + (absents.length ? " (normal pour une fonction de la maison : damierGitter la"
        + " pose à l'exécution dans une case libre)" : ""))
      .toEqual([]);
  });

  it("chaque code du gabarit se retrouve nommément dans le catalogue", () => {
    //  Le même fait, dit code par code : quand il casse, le message nomme
    //  LEQUEL, sans qu'on relise la grille à la main.
    for (const c of [...new Set(gridCodes)])
      expect(katalog, `le code ${c} du gabarit du PDF`).toContain(c);
  });

  it("le gabarit ne cite pas deux fois le même code", () => {
    //  Deux cases pour un code, ce serait deux colonnes pour une fonction sur
    //  le document officiel — et les heures comptées une fois sur deux.
    const doppelt = gridCodes.filter((c, i) => gridCodes.indexOf(c) !== i);
    expect(doppelt, "une fonction, une case").toEqual([]);
  });
});
