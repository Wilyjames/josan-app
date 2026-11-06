// AUDIT calcul · C3 (ROUGE tant que le défaut existe). Confirmé : KONFORMITAET.md liste
// « 24-h-Schicht 07:00–07:00 (App : von = bis ungültig) » comme écart RESTANT (1 → 1).
// `netMinutes` rend 0 quand von === bis (lib/lohn.js#netMinutes, `if(d===0)return 0`) : une vraie
// garde de 24 h (Bahn-Sicherung) est payée 0,00 € — Grundlohn, Zuschläge et VMA — sans message.
import { describe, it, expect } from "vitest";
import { netMinutes, lohnVoll } from "../../../../lib/lohn.js";
import { sdMit, schicht } from "./_audit-welt.js";

describe("C3 · une Schicht de 24 h n'est pas une Schicht de 0 h", () => {
  it("Do 08.10.2026 07:00 → Fr 09.10 07:00 : 24 h brutes − 60 min Pause = 1 380 min", () => {
    const d = new Date(2026, 9, 8);
    expect(netMinutes("07:00", "07:00", d)).toBe(1380);                                    // ROUGE : 0
    const L = lohnVoll(sdMit(), schicht(d, "07:00", "07:00"), d);
    expect(L.grund, "23 h × 20 €").toBe(460);                                              // ROUGE : 0
  });
});
