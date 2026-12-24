// 24.12.2026 — chaque Kennzahl d'un Bericht a son mot allemand ; un nom de code n'arrive jamais à l'écran.
import { describe, it, expect } from "vitest";
import { KACHEL_KENNZAHLEN } from "../kachelKennzahlen.js";
import { kennzahlWort } from "../kennzahlWorte.js";

describe("kennzahlWort", () => {
  it("chaque clé de chaque tuile a un mot, jamais la clé elle-même", () => {
    for (const [abt, ks] of Object.entries(KACHEL_KENNZAHLEN)) for (const k of ks) {
      const w = kennzahlWort(k, abt); expect(w, `${abt}.${k}`).not.toBe(k); expect(w).not.toMatch(/[a-zäöü][A-Z]|_/); expect(w).toMatch(/^[A-ZÄÖÜ]/);
    }
  });
  it("« offen » dépend de l'Abteilung ; sans elle il reste neutre", () => {
    expect(kennzahlWort("offen", "lnb")).toBe("Leistungsnachweise offen"); expect(kennzahlWort("offen", "kraftstoff")).toBe("Offene Tankanfragen"); expect(kennzahlWort("offen")).toBe("Offen");
    expect(kennzahlWort("nichtPlanbar")).toBe("Personen nicht planbar");
  });
  it("une clé inconnue devient lisible, un mot libre reste tel quel", () => {
    expect(kennzahlWort("neueZahl", "lohn")).toBe("Neue Zahl"); expect(kennzahlWort("toString")).toBe("To String"); expect(kennzahlWort("Umsatz (Woche)")).toBe("Umsatz (Woche)"); expect(kennzahlWort(null)).toBe("");
  });
});
