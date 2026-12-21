// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · n°112 T-12 — TÉMOIN : clé assistent:handbuch_deutsch_titel_1121 ÉTEINTE = l'index de la prod
//  (handbuchIndex.js, inchangé) ; la recherche et la réponse sont celles d'aujourd'hui. Témoin des cartes. Allumée : titres allemands.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { handbuchSuche, handbuecher, abschnitte, handbuchDeutschTitelAn, HANDBUCH_DEUTSCH_TITEL_SCHALTER } from "../../lib/assistent/handbuch.js";
import { HANDBUECHER, ABSCHNITTE } from "../../lib/assistent/handbuchIndex.js";
import { HANDBUECHER as HB_DE, ABSCHNITTE as AB_DE } from "../../lib/assistent/handbuchIndexDeutsch.js";
import { handbuchFranzoesisch } from "../../modules/assistent/kiFluss.js";

const CLE = "assistent:handbuch_deutsch_titel_1121";
beforeEach(() => _readFromFuerBank(null));

describe("NUIT 21.11 · n°112 T-12 — clé éteinte = la prod", () => {
  it("la clé : son nom ; lue « an » seulement (témoin des cartes)", () => {
    expect(HANDBUCH_DEUTSCH_TITEL_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) { _readFromFuerBank(k); expect(handbuchDeutschTitelAn(), JSON.stringify(k)).toBe(false); }
    _readFromFuerBank({ [CLE]: "an" }); expect(handbuchDeutschTitelAn()).toBe(true);
  });
  for (const [nom, karte] of [["carte absente", null], ['"ein"', { [CLE]: "ein" }], ['"AN"', { [CLE]: "AN" }]])
    it(`clé éteinte (${nom}) : l'index servi est celui de la prod ; « Rechnung » cite encore le titre français d'aujourd'hui`, () => {
      _readFromFuerBank(karte);
      expect(handbuecher()).toBe(HANDBUECHER); expect(abschnitte()).toBe(ABSCHNITTE);
      expect(handbuchSuche("Wie finde ich eine Rechnung?").map((x) => x.titel).join(" | ")).toMatch(/facture|justificatif/i);
      expect(handbuchFranzoesisch("fuhrpark")).toBe(true);
    });
  it("l'index allemand : mêmes manuels, mêmes sections, mêmes ancres que la prod — seuls titres et mots changent", () => {
    expect(HB_DE.map((h) => h.h)).toEqual(HANDBUECHER.map((h) => h.h));
    expect(AB_DE.map((a) => [a.h, a.a])).toEqual(ABSCHNITTE.map((a) => [a.h, a.a]));
    expect(HB_DE.filter((h) => /^Notice\b/i.test(h.titel))).toEqual([]);
  });
  it("clé allumée : la recherche lit l'index allemand ; le TEXTE du manuel fuhrpark reste français (delta nommé HF 22.11)", () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(handbuecher()).toBe(HB_DE); expect(handbuchFranzoesisch("fuhrpark")).toBe(true);   // DELTA NOMMÉ (HF 22.11, m3/hf-handbuch-deutsch-1122) : `false` épinglait le défaut trouvé par M8 (11:55Z) — titre traduit, texte resté français, donc « Deutsch zuerst » citait du français. La langue du texte se lit dans l'index de la prod.
  });
});
