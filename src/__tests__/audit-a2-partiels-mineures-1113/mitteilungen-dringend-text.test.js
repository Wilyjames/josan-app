// FAUTE-A2-partiels-35 (audit 13.11, mineure ; OUI M1 07:56Z) — la bande « Dringend » dit ce que range la règle
// dringlichkeit (p=3), qui ne change pas. Monde inventé.
import { describe, it, expect } from "vitest";
import { GRUPPEN, dringlichkeit } from "../../modules/mitteilungen/warteschlange.js";

const JETZT = new Date("2026-11-13T10:00:00Z");
const unter = GRUPPEN.find((g) => g.id === "dringend").unter;

describe("FAUTE-A2-partiels-35 · texte de « Dringend »", () => {
  it("le texte nomme les quatre portes de p=3", () => {
    expect(unter).toBe("überfällig, heute oder morgen fällig, krankgemeldet oder seit 2 Tagen offen");
  });
  it("la règle est inchangée : demain → 3, krank → 3, 2 jours d'attente → 3, dans 5 jours → 2", () => {
    expect(dringlichkeit({ faellig: "2026-11-14" }, JETZT)).toBe(3);
    expect(dringlichkeit({ krank: true }, JETZT)).toBe(3);
    expect(dringlichkeit({ seit: "2026-11-11T09:00:00Z" }, JETZT)).toBe(3);
    expect(dringlichkeit({ faellig: "2026-11-18" }, JETZT)).toBe(2);
  });
});
