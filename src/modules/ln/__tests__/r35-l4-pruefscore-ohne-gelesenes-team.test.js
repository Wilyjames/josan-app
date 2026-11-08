// ============================================================
//  R35 · 27.10.2026 (Staging, L4) — la tête du LN pour l'LN-Management
//  disait « 73 · 1 im Einsatz, nicht im LN · keine Unterschrift hinterlegt »
//  alors qu'Andrei EST sur le LN : l'équipe du LN n'était pas lue (liste
//  vide), et le contrôle concluait « il manque une personne ». Et « 73 »
//  ne disait pas ce qu'il était.
//  Fixtures inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lnPruefscore } from "../pruefscore.js";

const IST = { baustelle: "P-Baustelle", anr: "A-1", personen: ["P-Andrei Muster"], stunden: 8 };

describe("R35 L4 — une équipe non lue ne manque personne", () => {
  it("LN sans liste de personnes : pas de « 1 im Einsatz, nicht im LN »", () => {
    const s = lnPruefscore({ zeitraumVon: "2026-10-05", baustelle: "P-Baustelle", anr: "A-1", personen: [], stunden: 8 }, IST);
    expect(s.unterschiede.map((u) => u.feld)).not.toContain("team");
    expect(s.unterschiede.map((u) => u.text).join(" ")).not.toMatch(/im Einsatz, nicht im LN/);
  });
  it("témoin : une équipe LUE où il manque vraiment quelqu'un le dit toujours", () => {
    const s = lnPruefscore({ zeitraumVon: "2026-10-05", baustelle: "P-Baustelle", anr: "A-1", personen: ["P-Bert Muster"], stunden: 8 }, IST);
    expect(s.unterschiede.find((u) => u.feld === "team").text).toBe("1 im Einsatz, nicht im LN · 1 im LN, nicht im Einsatz");
  });
  it("le chiffre dit ce qu'il est : « Prüfscore 73 % »", () => {
    const src = readFileSync(new URL("../components/LnPruefPanel.jsx", import.meta.url), "utf8");
    expect(src).toContain('` · ${tt("Prüfscore")} ${s.score} %`');
  });
});
