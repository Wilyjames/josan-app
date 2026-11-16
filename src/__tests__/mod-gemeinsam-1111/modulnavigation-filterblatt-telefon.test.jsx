// ============================================================
//  AUDIT gemeinsam 11.11.2026 · D2 — LE TIROIR DE FILTRES DU TÉLÉPHONE TIENT CE QU'IL ANNONCE.
//  Sous 560 px les filtres de <ModulNavigation> s'ouvrent dans un tiroir annoncé role="dialog"
//  aria-modal="true". Relevé (Chromium, 360 × 740) : à l'ouverture le focus restait sur « ⚙ Filter » ;
//  Tab sortait du tiroir vers la page derrière ; Échap ne faisait rien (ou fermait la fenêtre autour).
//  Voulu, comme toute fenêtre modale : le focus entre dans le tiroir, Tab y tourne, Échap le ferme
//  (lui seul) et le focus revient au bouton « Filter ». Rien d'autre ne change (chips, « Fertig »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "./_chromium.js";
import { css } from "../../styles.js";

const BUEHNE = `
import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import ModulNavigation from "src/modules/gemeinsam/ModulNavigation.jsx";
import { useModulNavigation } from "src/modules/gemeinsam/useModulNavigation.js";
window.__fensterZu = 0;
function App() {
  useEffect(() => { const k = (e) => { if (e.key === "Escape") window.__fensterZu++; }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  const nav = useModulNavigation("d2", { speicher: null });
  return <div><button id="davor">davor</button>
    <ModulNavigation nav={nav} filter={[{ id: "art", label: "Buchung", optionen: ["Ausgabe", "Rückgabe"] }]} gruppen={[{ id: "a", label: "Baustelle" }, { id: "b", label: "KW" }]} />
    <button id="danach">danach</button></div>;
}
createRoot(document.getElementById("wurzel")).render(<App />);
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const ohne = () => { if (!c.browser) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); } return false; };
const imBlatt = (page) => page.evaluate(() => { const b = document.querySelector(".fsearch-facets"); return !!b && b.contains(document.activeElement); });
const fokus = (page) => page.evaluate(() => (document.activeElement.textContent || document.activeElement.id || "").trim());

describe("ModulNavigation · tiroir de filtres (360 × 740)", () => {
  it("à l'ouverture le focus entre dans le tiroir ; Tab et Maj+Tab y tournent sans jamais en sortir", async () => {
    if (ohne()) return;
    const page = await c.seite(skript, { css, breite: 360, hoehe: 740 });
    await page.click(".fsearch-fbtn");
    expect(await page.locator(".fsearch-facets[role=dialog]").count()).toBe(1);
    expect(await imBlatt(page)).toBe(true);
    const gesehen = [];
    for (let i = 0; i < 9; i++) { gesehen.push(await fokus(page)); expect(await imBlatt(page), "Tab " + i).toBe(true); await page.keyboard.press("Tab"); }
    expect(new Set(gesehen)).toEqual(new Set(["Alle", "Ausgabe", "Rückgabe", "Baustelle", "KW", "Fertig"]));   // les six boutons, en boucle
    for (let i = 0; i < 8; i++) { await page.keyboard.press("Shift+Tab"); expect(await imBlatt(page), "Maj+Tab " + i).toBe(true); }
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 60000);
  it("Échap ferme le tiroir, lui seul, et rend le focus au bouton « Filter » ; « Fertig » aussi", async () => {
    if (ohne()) return;
    const page = await c.seite(skript, { css, breite: 360, hoehe: 740 });
    await page.click(".fsearch-fbtn");
    await page.keyboard.press("Escape");
    expect(await page.locator(".fsearch-facets").count()).toBe(0);
    expect(await page.evaluate(() => window.__fensterZu)).toBe(0);
    expect(await page.evaluate(() => document.activeElement.className)).toContain("fsearch-fbtn");
    await page.keyboard.press("Enter");                                   // le bouton a le focus : Entrée rouvre
    expect(await page.locator(".fsearch-facets").count()).toBe(1);
    await page.click(".fsearch-facets >> text=Fertig");
    expect(await page.locator(".fsearch-facets").count()).toBe(0);
    expect(await page.evaluate(() => document.activeElement.className)).toContain("fsearch-fbtn");
    await page.context().close();
  }, 60000);
  it("témoins : un chip se choisit au clavier dans le tiroir (il reste ouvert) ; fermé, Échap passe ; au bureau, pas de tiroir ni de piège", async () => {
    if (ohne()) return;
    const page = await c.seite(skript, { css, breite: 360, hoehe: 740 });
    await page.click(".fsearch-fbtn");
    await page.locator('.fsearch-facets button:has-text("Rückgabe")').focus(); await page.keyboard.press("Enter");
    expect(await page.locator('.fsearch-facets button[aria-pressed="true"]:has-text("Rückgabe")').count()).toBe(1);
    expect(await page.locator(".fsearch-facets").count()).toBe(1);
    expect(await page.locator(".fsearch-fbtn").textContent()).toContain("1");
    await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
    expect(await page.evaluate(() => window.__fensterZu)).toBe(1);
    await page.context().close();
    const buero = await c.seite(skript, { css, breite: 1280, hoehe: 900 });
    expect(await buero.locator("[role=dialog]").count()).toBe(0);
    await buero.focus("#davor");
    const weg = [];
    for (let i = 0; i < 12 && weg[weg.length - 1] !== "danach"; i++) { await buero.keyboard.press("Tab"); weg.push(await buero.evaluate(() => document.activeElement.id || document.activeElement.textContent.trim() || document.activeElement.type)); }
    expect(weg).toEqual(["search", "Alle", "Ausgabe", "Rückgabe", "Baustelle", "KW", "danach"]);   // on traverse dans l'ordre et on sort : aucun piège
    await buero.context().close();
  }, 60000);
});
