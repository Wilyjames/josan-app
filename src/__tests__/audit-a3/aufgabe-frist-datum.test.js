// AUDIT A3 (30.11) — banc de CONSTAT, rouge attendu : la Frist d'une cloche « Aufgabe » s'écrit en ISO (« 2026-12-05 »)
// dans un texte allemand (prod, 30 j : 6/6 aufgabe_zugewiesen et 5/5 aufgabe_eskaliert portent « Frist: AAAA-MM-JJ »).
import { describe, it, expect } from "vitest";
import { aufgabeZugewiesenNotif, aufgabeRueckmeldungNotif } from "../../modules/notifications/ereignisse.js";

describe("AUDIT A3 · Frist d'une cloche Aufgabe au format allemand", () => {
  it("aufgabeZugewiesenNotif", () => {
    const n = aufgabeZugewiesenNotif("lohn", { titel: "Belege", deadline: "2026-12-05", aufgabeId: "t-1" });
    expect(n.text).toContain("Frist: 05.12.2026");
  });
  it("aufgabeRueckmeldungNotif", () => {
    const n = aufgabeRueckmeldungNotif("chefin", { aufgabeId: "t-1", titel: "Belege", deadline: "2026-12-05" });
    expect(n.text).toContain("Frist: 05.12.2026");
  });
});
