// ROUGE VOULU (audit transverse 11.11 ; anciens constats AUDIT-BUSINESS « 25 #8 / 34 #9 ») :
// src/lib/assistent/handbuchIndex.js (généré) garde 17 manuels « Notice … » aux titres
// français ; handbuch.js (handbuchSaetze) les cite tels quels. Depuis le 26.10 l'app ne parle
// qu'allemand (src/i18n.js). « Wie finde ich eine Rechnung? » répond
// « Abschnitt „E. Du justificatif de prestation à la facture“ ».
// À verdir : indexer les manuels allemands, ou écarter les « Notice ».
import { describe, it, expect } from "vitest";
import { handbuchSuche } from "../../lib/assistent/handbuch.js";

describe("T-12 · l'assistant ne cite pas de section en français", () => {
  it("Wie finde ich eine Rechnung? → aucun titre français", () => {
    const r = handbuchSuche("Wie finde ich eine Rechnung?") || [];
    const fr = r.filter((x) => /\b(du|de|la|le|des|à|d'|l')\b|facture|justificatif/i.test(String(x.titel || "")));
    expect(fr.map((x) => x.titel)).toEqual([]);
  });
});
