// K10 · 23.12.2026 — la raison d'un « nicht gelesen » doit être vraie : pour la direction c'est une panne, pas un droit. Données inventées.
import { describe, expect, it } from "vitest";
import { modell } from "./_szene.js";

const system = async (profil) => { const M = await modell({ profil }), aus = []; const geh = (w, tief = 0) => { if (!w || typeof w !== "object" || tief > 6) return; if (Array.isArray(w.bedingungen)) for (const b of w.bedingungen) if (b && b.key === "system" && b.text) aus.push(b); for (const v of w instanceof Map ? w.values() : Object.values(w)) geh(v, tief + 1); }; geh(M); return aus; };
describe("Einsatzleitung · Bedingung System ohne Lesung", () => {
  it("Geschäftsführung und Administrator: eine Panne, kein fehlendes Recht", async () => {
    for (const p of ["chefin", "master"]) { const l = await system(p); expect(l.length).toBeGreaterThan(0); for (const b of l) expect(b.text).toBe("nicht gelesen"); }
  });
  it("die anderen Profile: das Recht wird genannt", async () => { const l = await system("einsatzleiter"); expect(l.length).toBeGreaterThan(0); for (const b of l) expect(b.text).toBe("nicht gelesen: das sehen nur Geschäftsführung und Administrator"); });
});
