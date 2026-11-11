// ============================================================
//  REVUE gemeinsam 11.11.2026 · R8 — UN AUTRE MODULE SUR LE MÊME MONTAGE RELIT SON ÉTAT.
//  `useModulNavigation(modulId)` ne lisait l'état gardé qu'au premier rendu : si `modulId`
//  change sans démontage (MaterialAusgabeRueckgabe calcule le sien), l'écran gardait les filtres
//  du module précédent ET les écrivait sous la clé du nouveau (l'état gardé de B écrasé par A).
// ============================================================
import { describe, it, expect } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { useModulNavigation } from "src/modules/gemeinsam/useModulNavigation.js";
const speicher = { d: { "app:modulnav:B": JSON.stringify({ filter: { art: "Rückgabe" }, gruppe: "kw", kw: null }) },
  getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } };
window.__sp = speicher;
function Probe({ id }) { const n = useModulNavigation(id, { standard: { gruppe: "baustelle" }, speicher, schmal: false });
  return <div><button id="f" onClick={() => n.setFilter("art", "Ausgabe")}>f</button><output id="z">{JSON.stringify({ filter: n.filter, gruppe: n.gruppe })}</output></div>; }
function P() { const [id, setId] = useState("A"); return <div><button id="w" onClick={() => setId("B")}>w</button><Probe id={id} /></div>; }
createRoot(document.getElementById("wurzel")).render(<P />);
`;
describe("useModulNavigation · modulId change", () => {
  it("A (filtre Ausgabe) → B : B montre SON état gardé, et l'état gardé de B n'est pas écrasé par A", async () => {
    const c = await chromiumOeffnen();
    expect(c.browser, c.grund).toBeTruthy();
    try {
      const page = await c.seite(await buendeln(BUEHNE));
      await page.click("#f");
      expect(JSON.parse(await page.textContent("#z"))).toEqual({ filter: { art: "Ausgabe" }, gruppe: "baustelle" });
      await page.click("#w");
      expect(JSON.parse(await page.textContent("#z"))).toEqual({ filter: { art: "Rückgabe" }, gruppe: "kw" });
      const sp = await page.evaluate(() => window.__sp.d);
      expect(JSON.parse(sp["app:modulnav:B"]).filter).toEqual({ art: "Rückgabe" });
      expect(JSON.parse(sp["app:modulnav:A"]).filter).toEqual({ art: "Ausgabe" });
      expect(page.fehler).toEqual([]);
    } finally { await c.browser.close(); }
  }, 120000);
});
