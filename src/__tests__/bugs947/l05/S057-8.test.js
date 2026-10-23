//  S057-8 (LOW) — un brouillon REFUSE se voyait proposer d'etre libere.
//
//  `naechsteAktion` nomme une branche par situation du controle : correction
//  demandee, acceptee. Pas « abgelehnt ». Un document refuse tombait donc plus
//  bas et ressortait en FREIGEBEN (« Die Fassung zur Unterschrift freigeben »),
//  ou en SENDEN quand son contenu n'etait plus un brouillon : l'ecran
//  proposait de pousser plus loin une piece que la maison venait de refuser.
//  Un refus est une decision close, comme une acceptation.
import { describe, it, expect } from "vitest";
import { naechsteAktion, NAECHSTE_AKTION } from "../../../lib/dokument/vertrauen.js";

const dim = (lage) => ({ dimension: "x", lage, nachweis: null, satz: "" });
const D = (kontrolle, inhalt = "entwurf", extra = {}) => ({
  inhalt: dim(inhalt),
  unterschriften: dim("zone_offen"),
  umlauf: dim("nicht_gemessen"),
  rueckgabe: dim("erwartet"),
  kontrolle: dim(kontrolle),
  verteilt: null,
  ...extra,
});

describe("S057-8 — un refus ne propose rien de plus", () => {
  it("un brouillon refuse n'est pas propose a la liberation", () => {
    expect(naechsteAktion(D("abgelehnt", "entwurf"))).toBe(null);
  });

  it("un contenu libere et refuse n'est pas propose a l'envoi", () => {
    expect(naechsteAktion(D("abgelehnt", "freigegeben"))).toBe(null);
  });

  it("une acceptation ferme toujours, comme avant", () => {
    expect(naechsteAktion(D("angenommen", "entwurf"))).toBe(null);
  });

  it("et sans refus, le brouillon se libere comme avant", () => {
    expect(naechsteAktion(D("nicht_gemessen", "entwurf"))).toBe(NAECHSTE_AKTION.FREIGEBEN);
    expect(naechsteAktion(D("korrektur_angefordert", "entwurf"))).toBe(NAECHSTE_AKTION.KORREKTUR_ENTSCHEIDEN);
  });
});
