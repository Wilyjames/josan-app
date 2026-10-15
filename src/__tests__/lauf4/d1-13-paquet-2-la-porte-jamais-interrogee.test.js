// ============================================================
//  LAUF 4 · D1 · PAQUET 2 — « LA PORTE N'A JAMAIS ÉTÉ INTERROGÉE ».
//
//  LA RÈGLE QUE LA COORDINATION A POSÉE, de M4, le 15.10.2026 :
//    « LA FILE DIT VRAI SUR CE QU'ELLE A MESURÉ ET FAUX SUR CE QU'ELLE EN
//      CONCLUT, À CHAQUE FOIS QUE LA PORTE N'A PAS ÉTÉ RÉELLEMENT
//      INTERROGÉE. »
//  Et la nuance est OPÉRATOIRE : « garde désarmée » envoie relire la garde ;
//  « jamais interrogée » envoie corriger l'appel. Ce banc trie deux cellules
//  de mon paquet 2 dans la seconde colonne — et il garde la preuve que la
//  garde TIENT quand on l'appelle bien, pour que personne n'« améliore » une
//  garde saine.
//
//  ① `dateienRepository.statusSetzen` — 2 cellules (WRONG ACTOR + LIVE RIGHT
//     REMOVED), relevé `aufruf: {modus: "objet", objekt: null}`. La porte est
//     POSITIONNELLE : `statusSetzen(dateiId, status, bearbeiter, drole, notiz)`.
//     Appelée en mode OBJET, l'enveloppe entière atterrit dans `dateiId`
//     (truthy — le garde-fou de la ligne 115 ne l'arrête pas), `status` reste
//     `undefined`, et la porte rend `undefined` SANS JAMAIS ATTEINDRE
//     `darfDateien`. La mesure du relevé le dit elle-même : `geschrieben: []`.
//     « L'écriture passe encore » sur un appel qui n'a rien écrit.
//
//  ② `baustelleCascade.verwaisteBaustellendatenBereinigen` — 2 cellules, et
//     son motif EST la preuve : « (weeks || []).flatMap is not a function ».
//     `weeks` est le PREMIER paramètre positionnel ; pour que `|| []` ne le
//     sauve pas, il faut que `weeks` soit TRUTHY ET non-tableau — c'est-à-dire
//     l'enveloppe du banc elle-même. Je l'avais annoncée en défaut (« une
//     porte refuse avec un motif, elle ne plante pas ») ; avec la règle, le
//     propriétaire passe au banc, et je ne durcis PAS une porte contre un
//     appel que son seul appelant réel ne produit pas (`DiagnoseView.jsx:902`
//     passe `props.data?.weeks || []`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { dateienRepository } from "../../modules/dateien/repository.js";
import { verwaisteBaustellendatenBereinigen } from "../../lib/baustelleCascade.js";

const PIECE = "dok-1";
const STATUS_KEY = "state:dateien_status";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("① statusSetzen appelée en mode OBJET n'atteint pas sa garde", () => {
  it("l'enveloppe entière dans le premier paramètre : rien n'est écrit, rien n'est refusé", async () => {
    // Exactement l'appel du banc : UN objet, là où la porte attend cinq
    // positions. `dateiId` = l'objet (truthy), `status` = undefined.
    const r = await dateienRepository.statusSetzen({
      dateiId: PIECE, status: "in_bearbeitung", drole: "statistiker",
    });
    expect(r).toBeUndefined();
    // La mesure du relevé, retrouvée au banc : geschrieben: []
    expect(await sGet(STATUS_KEY, {})).toEqual({});
  });

  it("TÉMOIN — appelée BIEN, la garde des droits MORD", async () => {
    const r = await dateienRepository.statusSetzen(PIECE, "in_bearbeitung", "Anna", "statistiker");
    expect(r).toBeUndefined();
    expect(await sGet(STATUS_KEY, {})).toEqual({});
  });

  it("TÉMOIN — appelée BIEN avec un rôle habilité, elle écrit", async () => {
    const r = await dateienRepository.statusSetzen(PIECE, "in_bearbeitung", "Anna", "master");
    expect(r).toBeTruthy();
    expect((await sGet(STATUS_KEY, {}))[PIECE].status).toBe("in_bearbeitung");
  });

  it("et l'appelant MUET passe — DÉCISION écrite, datée, n°250 ⑥", async () => {
    // `darfDateien = (drole) => !clean(drole) || darfSchreiben(...)`. Le
    // commentaire de la maison dit POURQUOI : « refuser un appelant muet
    // fermerait aujourd'hui des écrans qui marchent — c'est-à-dire remplacer
    // un défaut de droit par une panne ». La table d'acteurs du contrôle est
    // en retard sur une décision VOULUE : c'est ma cinquième espèce.
    const r = await dateienRepository.statusSetzen(PIECE, "in_bearbeitung", "Anna");
    expect(r).toBeTruthy();
    expect((await sGet(STATUS_KEY, {}))[PIECE].status).toBe("in_bearbeitung");
  });
});

describe("② verwaisteBaustellendatenBereinigen : le motif du relevé est la preuve", () => {
  it("un OBJET dans le premier paramètre positionnel plante — et c'est l'appel", async () => {
    await expect(verwaisteBaustellendatenBereinigen(
      { woche: "30.11-06.12.26", wer: "Anna" }, { wer: "Anna", drole: "master" },
    )).rejects.toThrow(/flatMap is not a function/);
  });

  it("TÉMOIN — appelée BIEN, avec un tableau, elle travaille sans planter", async () => {
    const r = await verwaisteBaustellendatenBereinigen(
      [{ blocks: [] }], { wer: "Anna", drole: "master" },
    );
    expect(r).toBeTruthy();
  });

  it("TÉMOIN — et la liste VIDE, le défaut par omission, passe aussi", async () => {
    const r = await verwaisteBaustellendatenBereinigen([], { wer: "Anna", drole: "master" });
    expect(r).toBeTruthy();
  });
});
