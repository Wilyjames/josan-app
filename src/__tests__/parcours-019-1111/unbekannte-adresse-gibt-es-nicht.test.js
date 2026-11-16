// VERT depuis rev-navigation (P019-F6) — était rouge : une adresse inconnue (« /gibtsnicht », lien périmé) est refusée comme « gibtsnicht — Diese Ansicht ist für dein Profil nicht freigegeben (Teamleiter) » — à verdir par la correction dans src/lib/navigation/adresse.js + src/legacy/App.jsx:4698
// ============================================================
//  PARCOURS 019 (11.11.2026) · F6. App.jsx:4698 cherche le libellé de la vue
//  dans NAVG et retombe sur l'IDENTIFIANT BRUT ; le refus est attribué au
//  profil (et journalisé « zugriff_verweigert ») pour une vue qui n'existe
//  pas. Pour les vraies vues (Fahrzeugliste, Führerscheine) le refus est juste.
//  CORRECTION : `ansichtVerweigertText({ label, profil })` (adresse.js) —
//  sans libellé connu : « Diese Seite gibt es nicht (mehr). » ; sinon le
//  texte actuel. App.jsx:4698-4713 l'emploie (et ne journalise pas une vue
//  inconnue).
// ============================================================
import { describe, it, expect } from "vitest";
import * as adr from "../../lib/navigation/adresse.js";

describe("parcours 019 · une adresse inconnue n'est pas un refus de profil", () => {
  it("le texte existe", () => { expect(typeof adr.ansichtVerweigertText).toBe("function"); });
  it("vue inconnue : « gibt es nicht », sans identifiant brut ni profil", () => {
    const t = adr.ansichtVerweigertText({ label: null, profil: "Teamleiter" });
    expect(t).toBe("Diese Seite gibt es nicht (mehr).");
  });
  it("vue connue refusée : le libellé et le profil, comme aujourd'hui", () => {
    expect(adr.ansichtVerweigertText({ label: "Fahrzeugliste", profil: "Teamleiter" }))
      .toBe("Fahrzeugliste — Diese Ansicht ist für dein Profil nicht freigegeben (Teamleiter)");
  });
});

describe("P019-F6 · cas limites (revue navigation)", () => {
  it("libellé vide ou blanc = vue inconnue ; le traducteur passé est employé pour les morceaux fixes", () => {
    for (const label of ["", "   ", undefined]) expect(adr.ansichtVerweigertText({ label, profil: "GF" })).toBe("Diese Seite gibt es nicht (mehr).");
    const tt = (s) => "«" + s + "»";
    expect(adr.ansichtVerweigertText({ label: null, tt })).toBe("«Diese Seite gibt es nicht (mehr).»");
    expect(adr.ansichtVerweigertText({ label: "Fahrzeugliste", profil: "Teamleiter", tt }))
      .toBe("Fahrzeugliste — «Diese Ansicht ist für dein Profil nicht freigegeben» (Teamleiter)");
    expect(() => adr.ansichtVerweigertText()).not.toThrow();
  });
});
