// REPRIS (rev-fuhrpark 11.11.2026, vert) — à l origine banc rouge du parcours 029
// ROUGE VOULU : Fuhrpark › ADAC (Einsatzleiter, lecture) : un véhicule dont l'ADAC est « gültig bis 31.10.2026 »
// s'affiche le 11.11.2026 avec la puce VERTE « 🛟 ADAC · 123 · bis 2026-10-31 » et compte dans « ADAC-SCHUTZ (1/3) » —
// une protection expirée passe pour valable. À verdir par la correction dans
// src/modules/fuhrpark/components/FuhrparkBereich.jsx l.1426 (compteur `mit`) et l.1440-1446 (puce).
// PARCOURS 029 (Einsatzleiter), 11.11.2026. Navigateur LOCAL (vite + PGlite), données inventées. ~30 s.
import { describe, it, expect } from "vitest";
import { mitSitzung, kvSetzen } from "./_bank.mjs";

const heute = new Date(); const iso = (d) => d.toISOString().slice(0, 10);
const gestern = iso(new Date(heute.getTime() - 11 * 86400000));
const FP = { fahrzeuge: [
  { id: "fz-1", kennzeichen: "HD-PA 101", name: "Bus Eins", typ: "bus", tuevBis: "2028-01-31", status: "verfuegbar", adac: true, adacNummer: "123", adacBis: gestern },
  { id: "fz-2", kennzeichen: "HD-PA 202", name: "Auto Zwei", typ: "auto", tuevBis: "2028-01-31", status: "verfuegbar" },
], zuordnungen: [] };

describe("parcours 029 · Fuhrpark ADAC : une protection expirée n'est pas une protection", () => {
  it("ADAC expiré : ni puce verte, ni compté comme protégé", async () => {
    const r = await mitSitzung("einsatzleiter", { width: 1366, height: 768 }, (db) => kvSetzen(db, "state:fuhrpark", FP), async ({ page, ruhig }) => {
      await page.locator("[data-view='fzadac']").first().evaluate((e) => e.click()); await ruhig();
      await page.waitForSelector("[data-anker='fuhrpark-adac-bearbeiten']", { timeout: 30000 });
      return page.evaluate(() => {
        const t = document.querySelector("main").innerText;
        const chip = [...document.querySelectorAll(".kf-chip")].find((c) => /ADAC ·/.test(c.innerText));
        return { zaehler: (t.match(/ADAC-SCHUTZ — ÜBERSICHT \((\d+)\/(\d+)\)/i) || [])[1], chipGruen: !!(chip && chip.classList.contains("gruen")), chip: chip && chip.innerText };
      });
    });
    expect(r.chipGruen, `puce : ${r.chip}`).toBe(false);
    expect(r.zaehler).toBe("0");
  }, 240000);
});
