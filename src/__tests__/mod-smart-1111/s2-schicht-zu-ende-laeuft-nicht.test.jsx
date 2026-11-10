// ============================================================
//  AUDIT D'UN DOMAINE · smart · 11.11.2026 — S2 : une Schicht dont la fin est passée ne « läuft » plus.
//  Banc de COMPORTEMENT (la fonction est jouée, le composant monté) ; monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { maCountdown } from "../../lib/smart/startTag.js";

describe("S2 · le compte à rebours d'une Schicht", () => {
  const um = (h, m = 0) => new Date(2026, 10, 10, h, m, 0, 0);
  it("fin connue et passée : elle ne « läuft » plus", () => {
    expect(maCountdown(um(6).toISOString(), um(10).toISOString(), um(11))).toBeNull();
  });
  it("à l'instant de la fin : terminée", () => {
    expect(maCountdown(um(6).toISOString(), um(10).toISOString(), um(10))).toBeNull();
  });
  it("fin connue et à venir : « läuft seit »", () => {
    expect(maCountdown(um(6).toISOString(), um(14).toISOString(), um(6, 40))).toMatchObject({ art: "laeuft", wert: "40 Min" });
  });
  it("fin inconnue : la fenêtre de six heures reste", () => {
    expect(maCountdown(um(6).toISOString(), null, um(11))).toMatchObject({ art: "laeuft", wert: "5 Std" });
    expect(maCountdown(um(6).toISOString(), null, um(12, 30))).toBeNull();
  });
  it("une longue Schicht (plus de six heures) court jusqu'à sa fin", () => {
    expect(maCountdown(um(6).toISOString(), um(18).toISOString(), um(15))).toMatchObject({ art: "laeuft", wert: "9 Std" });
  });
});
