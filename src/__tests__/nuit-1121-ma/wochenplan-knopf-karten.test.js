// 21.11.2026 · nuit 1121 · M8.ma — ma:wochenplan_knopf_ehrlich_1121, témoin des CARTES (condition de M6, n°60).
//  La vraie lecture (data/backendFlag.js, carte posée par _readFromFuerBank) : absente, vide, « aus », « ein », true → AUS
//  (le bouton suit le compteur, comme avant) ; « an » seul allume (le bouton seulement si le clic confirme quelque chose).
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { WOCHENKNOPF_SCHALTER, wochenKnopfZeigen, wochenKlickZahl } from "../../modules/maDesign2/plan/wochenKnopf.js";

const WEEK = { tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [] };
const NICHTS = { faellige: [], geaenderte: [] };          // le clic ne confirmerait rien
const EINE = { faellige: [{ id: "b0:t0:p0" }], geaenderte: [] };
afterEach(() => { _readFromFuerBank(null); });

describe("nuit 1121 · ma:wochenplan_knopf_ehrlich_1121 — les cartes", () => {
  it("le nom de la clé", () => { expect(WOCHENKNOPF_SCHALTER).toBe("ma:wochenplan_knopf_ehrlich_1121"); });
  it.each([
    ["carte absente", null],
    ["carte vide", {}],
    ["« aus »", { [WOCHENKNOPF_SCHALTER]: "aus" }],
    ["« ein »", { [WOCHENKNOPF_SCHALTER]: "ein" }],
    ["true", { [WOCHENKNOPF_SCHALTER]: true }],
  ])("%s → AUS : le bouton reste, même pour un clic sans effet (l'app d'avant)", (_nom, karte) => {
    _readFromFuerBank(karte);
    expect(wochenKlickZahl(NICHTS, WEEK)).toBe(0);
    expect(wochenKnopfZeigen(NICHTS, WEEK)).toBe(true);
    expect(wochenKnopfZeigen(EINE, WEEK)).toBe(true);
  });
  it("« an » seul allume : pas de bouton pour un clic sans effet, bouton dès qu'une Schicht serait confirmée", () => {
    _readFromFuerBank({ [WOCHENKNOPF_SCHALTER]: "an" });
    expect(wochenKnopfZeigen(NICHTS, WEEK)).toBe(false);
    expect(wochenKnopfZeigen(EINE, WEEK)).toBe(true);
  });
});
