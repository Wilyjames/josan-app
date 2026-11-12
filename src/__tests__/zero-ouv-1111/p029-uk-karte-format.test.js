// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : Unterkunft › Unterkünfte & Belegung › 🏠 Unterkünfte (bureau 1366×768, Einsatzleiter) — la carte
// d'une maison écrit « 🌍 5.5 km » (point anglais), « 📄 Vertrag 2026-12-31 → 2027-12-31 » et « · ab 2026-12-31 »
// (dates ISO dans une interface allemande), et un nom long sans espace déborde de la carte. À verdir par la
// correction dans src/modules/unterkunft/components/UnterkunftHaeuser.jsx l.440 / 474 / 483 / 485
// (anzeigeTag, virgule décimale, `minWidth:0;overflowWrap:"anywhere"` sur .uk-name).
// PARCOURS 029 (Einsatzleiter), 11.11.2026. Navigateur LOCAL (vite + PGlite), données inventées. ~25 s.
import { describe, it, expect } from "vitest";
import { mitSitzung, kvSetzen } from "./p029-_bank.mjs";

const UK = { unterkuenfte: [{ id: "uk-p29", name: "Haus" + "x".repeat(120), adresse: "Musterweg 1, Wiesloch", baustelle: "",
  entfernungKm: 5.5, plaetze: 4, kostenMonat: 900, vertragsBeginn: "2030-01-01", vertragsEnde: "2030-12-31",
  status: "Aktiv", belegungen: [], zahlungen: [], betten: [], dateien: [] }] };

describe("parcours 029 · Unterkunft : la carte parle allemand et tient dans sa boîte", () => {
  it("km à virgule, dates JJ.MM.AAAA, nom long sans débordement", async () => {
    const r = await mitSitzung("einsatzleiter", { width: 1366, height: 768 }, (db) => kvSetzen(db, "state:unterkunft", UK), async ({ page, ruhig }) => {
      await page.locator("[data-view='unterkunft']").first().click(); await ruhig();
      await page.locator("main button:has-text('Unterkünfte & Belegung')").first().click(); await ruhig();
      await page.locator("main button", { hasText: "🏠 Unterkünfte" }).first().click(); await ruhig();
      await page.waitForSelector(".uk-karte", { timeout: 30000 });
      return page.evaluate(() => {
        const k = document.querySelector(".uk-karte"); const n = k.querySelector(".uk-name");
        return { text: k.innerText.replace(/\s+/g, " "), ueber: n.getBoundingClientRect().right - k.getBoundingClientRect().right };
      });
    });
    expect(r.text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(r.text).not.toMatch(/5\.5 km/);
    expect(r.text).toMatch(/5,5 km/);
    expect(r.ueber).toBeLessThanOrEqual(1);
  }, 240000);
});
