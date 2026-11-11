// l-revue-b (11.11.2026) · L-P028-K1 (trouvée par A.l-p028) : le bandeau disait
// « 1 Eingabe vom Server abgelehnt · state:notifv2 — keine Berechtigung ».
import { describe, it, expect } from "vitest";
import { kollisionsMeldung, schluesselText, geparktSatz } from "../../lib/kollisionsText.js";

describe("L-P028-K1 · la clé de la cloche a un nom de la maison", () => {
  it("state:notifv2 a un nom", () => {
    expect(schluesselText("state:notifv2").text).toBe("Benachrichtigungen");
    expect(kollisionsMeldung("state:notifv2", "x")).not.toMatch(/state:/);
    expect(kollisionsMeldung("state:notifv2", "")).not.toBe("");
  });
});
describe("P094-01 · geparktSatz : une phrase par cause, la même pour la Leiste", () => {
  it("jamais « automatisch », toujours « bitte prüfen »", () => {
    for (const u of ["vorab_ohne_ausgangsstand", "ohne_ausgangsstand", "positionell", "liste_ohne_id", "konto_unbekannt", "konto_rueckkehr", "teil_umfang", "neu_und_unbekannt"]) {
      expect(geparktSatz(u)).toMatch(/bitte prüfen$/);
      expect(geparktSatz(u)).not.toMatch(/automatisch/i);
    }
    expect(geparktSatz("")).toBe("");
    expect(geparktSatz(null)).toBe("");
  });
});
