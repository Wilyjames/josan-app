// REVUE 1111 · abwesenheit R2 — l'avis « Krank im genehmigten Urlaub » nomme la
// période en TT.MM.JJJJ, comme tous les autres avis du module (AUD-D05-G2-001),
// jamais en ISO brut.
import { describe, it, expect, vi } from "vitest";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { krankImUrlaubWirkung } from "../../modules/abwesenheit/wirkung.js";

describe("R2 · Krank im Urlaub — dates allemandes", () => {
  it("le texte envoyé à Verwaltung et Lohn dit 18.08.2026 – 19.08.2026", () => {
    const gesendet = [];
    const spy = vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return n; });
    try {
      const urlaub = { id: "u", typ: "urlaub", status: "genehmigt", name: "BANK-MA", von: "2026-08-17", bis: "2026-08-21" };
      const r = krankImUrlaubWirkung({ id: "k", typ: "krank", name: "BANK-MA", von: "2026-08-18", bis: "2026-08-19" }, { antraege: [urlaub] });
      expect(r.tage).toBe(2);
    } finally { spy.mockRestore(); }
    expect(gesendet.length).toBeGreaterThan(0);
    for (const n of gesendet) {
      expect(n.text).toContain("(18.08.2026 – 19.08.2026)");
      expect(n.text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    }
  });
});
