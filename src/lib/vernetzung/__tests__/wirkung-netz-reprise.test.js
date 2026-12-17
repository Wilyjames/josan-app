// ============================================================
//  VERNETZUNG V6.reprise · netz (17.12.2026) — les commandes du Zwilling lui-même restent au Mensch : raison structurelle
//  nommée (le Regler ne freinerait plus rien), aucun exécuteur ; chaque geste du domaine dit l'une des deux raisons.
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import { gesteDeckel } from "../gesten.js";
import { NETZ_GESTEN } from "../wirkung/netz.js";
import { NETZ_GRUENDE } from "../wirkung/netzReprise.js";

describe("V6.reprise · netz", () => {
  it("25 gestes à 1, sans exécuteur ; raison : Assistent (la porte du Ja) ou Regler (ce que le Zwilling a le droit de faire seul), ou déjà automatique", () => {
    expect(NETZ_GESTEN.length).toBe(25);
    expect(NETZ_GESTEN.every((g) => !g.ausfuehren && gesteDeckel(g, {}) === 1)).toBe(true);
    const erlaubt = new Set([...Object.values(NETZ_GRUENDE), "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an"]);
    expect(NETZ_GESTEN.filter((g) => !erlaubt.has(g.deckelGrund)).map((g) => [g.id, g.deckelGrund])).toEqual([]);
    expect(NETZ_GESTEN.filter((g) => g.deckelGrund === NETZ_GRUENDE.REGLER).length).toBe(16);
  });
});
