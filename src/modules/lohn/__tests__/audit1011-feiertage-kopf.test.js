// AUDIT 10.11.2026 · LOHN m7 — Feiertage : « Startliste : der Kalender der App (Hessen, mit Fronleichnam) » et la puce
// « eigene Liste » sur 2026 sans aucune action (ZUSCHLAG_DEF porte déjà 2026, sans Fronleichnam). ROUGE sur b3166c1009.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { feiertageJahr, feiertagHinzufuegen } from "../../../lib/feiertagListe.js";
import { ZUSCHLAG_DEF } from "../../../lib/lohn.js";

describe("Lohn m7 · l'en-tête et la puce disent la vérité de la liste", () => {
  it("① la liste de la maison n'est pas une « eigene Liste »", () => {
    expect(feiertageJahr({ zuschlaege: ZUSCHLAG_DEF }, 2026).eigen).toBe(false);
    expect(feiertageJahr(null, 2026).eigen).toBe(false);
  });
  it("② une vraie modification l'est", () => {
    const r = feiertagHinzufuegen({ zuschlaege: ZUSCHLAG_DEF }, "2026-11-10", "Test");
    expect(feiertageJahr(r.sd, 2026).eigen).toBe(true);
  });
  it("③ l'en-tête ne promet plus Fronleichnam pour 2026", () => {
    const F = readFileSync(new URL("../components/FeiertageListe.jsx", import.meta.url), "utf8");
    expect(F).not.toContain("Hessen, mit Fronleichnam");
    expect(F).toContain("für 2026 die bisher abgerechneten Tage");
  });
});
