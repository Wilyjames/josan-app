// ROUGE VOULU : quand la Lohnbuchhaltung confirme une Präsenz-Kontrolle, la carte affiche « vom Einsatzleiter bestätigt · P-Rolle-Lohn » — le statut attribue l'acte à un profil qui ne l'a pas fait — à verdir par la correction dans src/modules/durchfuehrung/kontrolle.js (l.51)
//
// PARCOURS 051 (11.11.2026) · profil Lohnbuchhaltung. Mesuré à l'écran (build local,
// monde de banc) : Kommunikation › Durchführung › Präsenz-Kontrolle, « ✓ Situation
// bestätigen » → « Trotzdem bestätigen ». L'entrée state:elkontrolle porte bien
// `rolle: "lohn"` (kontrolleRepository.setzen l.198), mais `kontrollStatus` ne la lit
// pas : tout `bestaetigt` devient « vom Einsatzleiter bestätigt ». Le Lohn a le droit
// d'écrire ce domaine (SCHREIB_BEREICHE.durchfuehrung, décision du 06.09) : le geste
// est juste, c'est son NOM qui est faux — une attestation qui porte l'argent.
import { describe, it, expect } from "vitest";
import { kontrollStatus } from "../../modules/durchfuehrung/kontrolle.js";

const gruppe = { personen: [{ name: "P051 Person", geplant: { von: "07:00", bis: "15:00" }, anwesend: "anwesend" }] };

describe("PARCOURS 051 · Präsenz-Kontrolle — le statut nomme qui a confirmé", () => {
  it("témoin : confirmé par l'Einsatzleitung → « vom Einsatzleiter bestätigt »", () => {
    expect(kontrollStatus(gruppe, { elk: { status: "bestaetigt", rolle: "einsatzleiter", wer: "EL" } }))
      .toBe("vom Einsatzleiter bestätigt");
  });
  it("confirmé par la Lohnbuchhaltung → le statut ne dit PAS « Einsatzleiter »", () => {
    const st = kontrollStatus(gruppe, { elk: { status: "bestaetigt", rolle: "lohn", wer: "P-Rolle-Lohn" } });
    expect(st).toMatch(/bestätigt/);
    expect(st).not.toMatch(/Einsatzleiter/);
  });
  it("et une clôture reste « abgeschlossen » quel que soit le profil", () => {
    expect(kontrollStatus(gruppe, { elk: { status: "abgeschlossen", rolle: "lohn" } })).toBe("abgeschlossen");
  });
});
