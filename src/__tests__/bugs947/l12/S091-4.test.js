// ============================================================
//  BUGS-947 / L12 · S091-4 (MEDIUM) — « UNE VIRGULE, ET LE VORSCHUSS
//  N'EXISTE PAS ».
//
//  `antragFehler` lisait `+x.betrag`, et la porte `antragStellen` faisait
//  `+a.betrag` de son cote. Le champ du montant est un
//  `<input inputMode="decimal">` (MaSonstigeAntraege l.213) : sur un clavier
//  allemand, la touche decimale POSE UNE VIRGULE. « 249,50 » valait donc NaN,
//  et l'ecran repondait « Betrag angeben » a quelqu'un qui venait d'en donner
//  un. Demander un Vorschuss d'un montant decimal etait tout simplement
//  impossible, sans une erreur qui dise pourquoi.
//
//  CE QUE CE BANC TIENT AUSSI, et c'est la moitie qui compte : la graphie
//  CANONIQUE ne doit pas se mettre a mentir dans l'autre sens. Depouiller les
//  points sans condition lirait « 249.50 » comme 24950 — cent fois trop, la
//  meme panne retournee. La virgule decide : avec elle, le point est le
//  separateur des milliers et tombe d'abord ; sans elle, il est la decimale
//  et reste.
//
//  ET LES DEUX LECTURES SONT LA MEME : la validation et la porte lisent par
//  `betragZahl`. Deux lectures differentes du meme champ, et la porte accepte
//  un montant que la validation vient de declarer bon, puis en ecrit un autre.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { betragZahl, antragFehler } from "../../../modules/antraege/logic.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("S091-4 · la virgule allemande est une decimale", () => {
  it("① « 249,50 » est un montant, et il vaut deux cent quarante-neuf euros cinquante", () => {
    expect(betragZahl("249,50")).toBe(249.5);
    expect(antragFehler({ typ: "vorschuss", betrag: "249,50" })).toBe(null);
  });

  it("② la graphie canonique d'un champ numerique ne bouge pas", () => {
    expect(betragZahl("249.50"), "jamais 24950").toBe(249.5);
    expect(betragZahl("300")).toBe(300);
    expect(betragZahl(249.5), "un NOMBRE se relit tel quel").toBe(249.5);
  });

  it("③ avec la virgule, le point est un millier", () => {
    expect(betragZahl("1.234,50")).toBe(1234.5);
    expect(betragZahl("1.234.567,89")).toBe(1234567.89);
  });

  it("④ ce qui n'est pas lisible reste refuse", () => {
    for (const b of ["", " ", null, undefined, "abc", "12,5,5", "1.2.3", "249,50 EUR"])
      expect(Number.isFinite(betragZahl(b)), `betrag=${String(b)}`).toBe(false);
    // Les gardes d'avant tiennent : l'infini et le zero n'entrent pas dans la
    // chaine de l'argent (R18/A5-A11).
    for (const b of ["", 0, -5, "1e999", null, NaN, Infinity])
      expect(antragFehler({ typ: "vorschuss", betrag: b }), `betrag=${String(b)}`)
        .toBe("Betrag angeben");
  });
});

describe("S091-4 · la porte ECRIT le montant que la validation a lu", () => {
  it("⑤ un Vorschuss de 249,50 EUR entre au magasin avec 249.5, pas NaN", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna Krause", typ: "vorschuss", betrag: "249,50" });
    expect(a.betrag).toBe(249.5);
    const im = (await sonstigeAntraegeRepository.uebersicht()).antraege
      .find((x) => x.id === a.id);
    expect(im.betrag, "et il s'y relit").toBe(249.5);
  });

  it("⑥ la graphie allemande complete aussi, milliers compris", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m2", name: "Bertil Sand", typ: "vorschuss", betrag: "1.234,50" });
    expect(a.betrag).toBe(1234.5);
  });

  it("⑦ et un montant illisible n'entre toujours pas", async () => {
    await expect(sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m3", name: "Clara Vogt", typ: "vorschuss", betrag: "12,5,5" }))
      .rejects.toThrow(/Betrag angeben/);
    expect((await sonstigeAntraegeRepository.uebersicht()).antraege).toHaveLength(0);
  });
});
