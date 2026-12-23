// P095-F4 — « Ablehnen » montrait « · 2026-11-20 » (date brute), et le message de refus envoyé au
// Mitarbeiter aussi. Attendu : la date de la maison (berlinDatum).
import { describe, it, expect } from "vitest";
import { zeile, klammerAb, jsxAusfuehren } from "./_app.js";
import { berlinDatum } from "../../lib/dates.js";

const text = async (anker, namen) => { const z = zeile(anker); return jsxAusfuehren(klammerAb(z, z.indexOf("text:`") + 5), { berlinDatum, ...namen }); };
const A = { name: "Test Person", von: "2026-11-20", bis: "2026-11-24" };

describe("LOT C · P095-F4 — les dates d'un refus se lisent à l'allemande", () => {
  it("la boîte « Ablehnen »", async () => {
    expect(await text('text:`${a.name||"—"}${a.von?" · "+', { a: A })).toBe(`Test Person · ${berlinDatum("2026-11-20")} → ${berlinDatum("2026-11-24")}`);
    expect(await text('text:`${a.name||"—"}${a.von?" · "+', { a: { name: "Test Person", von: "2026-11-20", bis: "2026-11-20" } })).toBe("Test Person · 20.11.2026");
    expect(await text('text:`${a.name||"—"}${a.von?" · "+', { a: {} })).toBe("—");
  });
  it("le message de refus envoyé au Mitarbeiter", async () => {
    const t = await text('ttFor(L,"Dein Antrag wurde abgelehnt")', { a: A, L: "de", ttFor: (_l, x) => x, grund: "Besetzung" });
    expect(t).toBe("❌ Dein Antrag wurde abgelehnt · 20.11.2026 → 24.11.2026 — Grund steht im Antrag")   /* Entscheid 23.12 : kein Grund im Chat */;
    expect(t).not.toMatch(/2026-11-/);
    expect(await text('ttFor(L,"Dein Antrag wurde abgelehnt")', { a: {}, L: "de", ttFor: (_l, x) => x, grund: "" })).toBe("❌ Dein Antrag wurde abgelehnt · ");
  });
});
