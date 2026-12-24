import { describe, expect, it } from "vitest";
import { aufgabeLesbar, EREIGNIS_TEXT } from "../ereignisText1224.js";
import { EREIGNIS_TEXT as alt } from "../netzVorschlaege.js";

describe("un texte enregistré se lit en mots (Alle Aufgaben, Überwachung)", () => {
  it("la table est la même pour tous ses lecteurs", () => { expect(alt).toBe(EREIGNIS_TEXT); });
  it("le nom technique d'un fait et le jour ISO deviennent des mots", () => {
    expect(aufgabeLesbar("Ereignis plan:fahrzeug_bedarf am 2026-12-24")).toBe("Ereignis Fahrzeug benötigt am 24.12.2026");
    expect(aufgabeLesbar("(ereignis:plan:unterkunft_fehlt)")).toBe("(Unterkunft fehlt)");
    for (const typ of Object.keys(EREIGNIS_TEXT)) expect(aufgabeLesbar(`Aus ${typ}.`)).toBe(`Aus ${EREIGNIS_TEXT[typ]}.`);
  });
  it("tout le reste sort tel quel", () => {
    for (const s of ["", "Bitte bis 14:30 anrufen", "Achtung: bitte_melden", "Notiz: heute", "x:unbekannt_wort"]) expect(aufgabeLesbar(s)).toBe(s);
    expect(aufgabeLesbar(null)).toBe("");
  });
});
