// ============================================================
//  14.11.2026 · TRAIN 42 · B4 — L'EMPREINTE D'UN REPORT NE PORTE PLUS LES IDS.
//
//  LE DÉFAUT (preuves-k3-t3:207) : le report d'une anomalie (Wiedervorlage)
//  vit dans la table PARTAGÉE `datencenter_zurueckstellungen`, que lit tout
//  appareil ayant la vue du Datencenter. Son champ `fakt` était
//  `JSON.stringify([a.id, a.wurzeln, a.werte])` : les identifiants
//  pseudonymes des pièces et des personnes, ET leurs valeurs, EN CLAIR, dans
//  une ligne que l'on n'a pas besoin du droit de lecture pour lire.
//
//  CE QUI EST ATTENDU. `fakt` ne sert qu'à UNE question : « le fait a-t-il
//  bougé depuis le report ? » Une empreinte y répond sans rien porter. La
//  table ne contient donc plus d'id, plus de valeur — seulement une empreinte.
//
//  CE QUE L'EMPREINTE N'EST PAS. Ce n'est pas un chiffrement et ce n'est pas
//  un secret : elle ne se LIT pas, mais qui tient déjà un id candidat peut le
//  tester. Pour aller plus loin il faudrait une empreinte à clé, côté serveur,
//  donc du SQL — hors de ce couloir.
//
//  LES REPORTS DÉJÀ POSÉS restent valables : une empreinte de l'ancienne forme
//  se compare à l'ancienne forme. On ne réveille pas toutes les anomalies
//  rangées pour un changement de format.
//
//  L'INTERRUPTEUR `datencenter:fakt_ohne_ids` est ÉTEINT au 42 : éteint,
//  `faktVon` rend l'ancienne forme, mot pour mot.
// ============================================================
import { describe, it, expect } from "vitest";
import { faktVon, faktRoh, faktEmpreinte, ausgeblendet, FAKT_OHNE_IDS_SCHALTER } from "../zurueckstellung.js";

const A = { id: "auff-7", wurzeln: ["dok:4711", "ma:9c3f"], werte: { tage: 12, name: "LN 2026-10" } };

describe("B4 ① l'empreinte ne porte plus les ids", () => {
  it("ni id, ni racine, ni valeur ne se lisent dedans", () => {
    const e = faktEmpreinte(A);
    for (const mot of ["auff-7", "dok:4711", "ma:9c3f", "LN 2026-10", "12"]) expect(e).not.toContain(mot);
    expect(e).toMatch(/^h1:[0-9a-f]{32}$/);
  });

  it("l'ancienne forme, elle, les portait TOUS — c'est le défaut", () => {
    const roh = faktRoh(A);
    for (const mot of ["auff-7", "dok:4711", "ma:9c3f", "LN 2026-10"]) expect(roh).toContain(mot);
  });

  it("même fait, même empreinte ; fait changé, empreinte changée", () => {
    expect(faktEmpreinte(A)).toBe(faktEmpreinte({ ...A }));
    expect(faktEmpreinte({ ...A, werte: { ...A.werte, tage: 13 } })).not.toBe(faktEmpreinte(A));
    expect(faktEmpreinte({ ...A, wurzeln: ["dok:4711"] })).not.toBe(faktEmpreinte(A));
    expect(faktEmpreinte({ ...A, id: "auff-8" })).not.toBe(faktEmpreinte(A));
  });

  it("deux faits voisins ne tombent pas sur la même empreinte", () => {
    const vu = new Set();
    for (let i = 0; i < 200; i++) vu.add(faktEmpreinte({ ...A, werte: { tage: i } }));
    expect(vu.size).toBe(200);
  });
});

describe("B4 ② l'interrupteur, éteint au 42", () => {
  it("le nom de l'interrupteur est celui du plan", () => {
    expect(FAKT_OHNE_IDS_SCHALTER).toBe("datencenter:fakt_ohne_ids");
  });

  it("ÉTEINT : l'ancienne forme, mot pour mot", () => {
    expect(faktVon(A, false)).toBe(faktRoh(A));
  });

  it("ALLUMÉ : l'empreinte", () => {
    expect(faktVon(A, true)).toBe(faktEmpreinte(A));
  });
});

describe("B4 ③ les reports déjà posés tiennent", () => {
  const HEUTE = "2026-11-14", DEMAIN = "2026-11-20";

  it("un report de l'ANCIENNE forme reste rangé tant que le fait ne bouge pas", () => {
    expect(ausgeblendet({ bis: DEMAIN, fakt: faktRoh(A) }, A, HEUTE)).toBe(true);
  });

  it("un report de l'ancienne forme revient si le fait bouge", () => {
    expect(ausgeblendet({ bis: DEMAIN, fakt: faktRoh(A) }, { ...A, werte: { tage: 13 } }, HEUTE)).toBe(false);
  });

  it("un report de la NOUVELLE forme se compare à la nouvelle forme", () => {
    expect(ausgeblendet({ bis: DEMAIN, fakt: faktEmpreinte(A) }, A, HEUTE)).toBe(true);
    expect(ausgeblendet({ bis: DEMAIN, fakt: faktEmpreinte(A) }, { ...A, id: "auff-8" }, HEUTE)).toBe(false);
  });

  it("la date passe avant tout : échue, l'anomalie revient", () => {
    expect(ausgeblendet({ bis: "2026-11-01", fakt: faktEmpreinte(A) }, A, HEUTE)).toBe(false);
  });
});
