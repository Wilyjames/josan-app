// C2-PS-EING paquet 2 (21.12.2026) — planspiel:eingestellt_real_1221 : Bereich jamais réglé → Stufe 4 « Standard » ;
// défaut de voreinstellung 4 ; Frist d'étape standard 2 Werktage. Pur, aucune base. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { effektiveStufe, REAL_STANDARD_SCHLUESSEL } from "../zulaessigkeit.js";
import { stufenEingestellt, standardWert } from "../../ausfuehrung/voreinstellung.js";
import { schrittFrist, BEDINGUNG_PARAMETER, BEDINGUNG_PARAMETER_EINGESTELLT, SCHRITT_FRIST_STANDARD } from "../../../zwillingRegler/leitstand/bedingungParameter.js";

const AN = { [REAL_STANDARD_SCHLUESSEL]: "an" };
describe("paquet 2 · niveau standard 4", () => {
  it("effektiveStufe : AUS → 2 Grundeinstellung ; AN → 4 Standard ; réglé → réglé", () => {
    expect(effektiveStufe("plan", {}).wert).toBe(2);
    const r = effektiveStufe("plan", {}, { realStandard: true });
    expect(r.wert).toBe(4); expect(r.herkunft).toBe("Standard"); expect(r.modus).toBe("allein");
    expect(effektiveStufe("plan", { planung: 3 }, { realStandard: true }).wert).toBe(3);
    expect(effektiveStufe("projekte", {}, { realStandard: true, projekteDeckel: true }).wert).toBe(2);   // plafond gardé si sa clé est AN
    expect(effektiveStufe("plan", null, { realStandard: true }).wert).toBeNull();   // non lu : jamais inventé
  });
  it("voreinstellung : AUS 2, AN 4 ; niveaux lus inchangés", () => {
    expect(standardWert({})).toBe(2); expect(standardWert(AN)).toBe(4);
    expect(Object.values(stufenEingestellt(null, AN)).every((n) => n === 4)).toBe(true);
    expect(Object.values(stufenEingestellt(null)).every((n) => n === 2)).toBe(true);
    expect(stufenEingestellt({ plan: 3 }, AN).plan).toBe(3);
  });
  it("Frist d'étape : modèle → Manuell ; rien → 2 Standard (AN) ; AUS → null", () => {
    expect(schrittFrist(5, true)).toEqual({ wert: 5, herkunft: "Manuell" });
    expect(schrittFrist(null, true)).toEqual({ wert: SCHRITT_FRIST_STANDARD, herkunft: "Standard" });
    expect(schrittFrist(undefined, false)).toEqual({ wert: null, herkunft: null });
    expect(BEDINGUNG_PARAMETER.system.find((p) => p.art === "schritt").hier).toBeNull();
    expect(BEDINGUNG_PARAMETER_EINGESTELLT.system.find((p) => p.art === "schritt").hier).toBe(2);
  });
});
