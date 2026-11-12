// ROUGE VOULU : QR-Verfolgung › Übersicht › groupe « Baustelle Nord » › « ↩ Rückgabe », champ « ok » d'un article au mètre tapé « 2,5 » → 25 m rentrés au Lager (la virgule tombe dans un `<input type="number">` en de-DE) — à verdir par la correction dans src/modules/material/components/MaterialBaustellen.jsx (l. 327 ; même défaut l. 217, 329, 334 : `ZahlFeld`).
// ============================================================
//  PARCOURS 094 (11.11.2026) · P094-05 — LA RÜCKGABE DÉCUPLÉE.
//
//  Mesuré au navigateur (Administrator, 1366 × 768, locale de-DE, vrai build,
//  monde de banc local) : 30 m d'« Erdungskabel » (einheit « m ») sont dehors
//  sur « Baustelle Nord ». QR-Verfolgung & Verlauf › Übersicht › groupe
//  « Baustelle Nord » › « ↩ Rückgabe » ; le champ « ok » (pré-rempli 30) est
//  vidé puis tapé « 2,5 » ; « ↩ Zurück ».
//    → `input.value` = « 25 » ; toast « ✓ 1 Rückgabe gebucht » ; le magasin
//      porte « rueckgabe 25 einsatzbereit ». 22,5 m sont déclarés rentrés
//      alors qu'ils sont encore sur le chantier : ils sortent du Rückgabe-Radar
//      et reviennent au « verfügbar » du Lager.
//  Même défaut dans le même composant : « Menge » de l'Ausgabe artikelweise
//  (l. 217), « defekt » (l. 329) et « fehlt » (l. 334). Défaut AUD-D09-301
//  (04.11.2026), corrigé ailleurs par `ZahlFeld`.
//  Sans Chromium, le harnais rend null et le banc se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, materialWelt, warten, CHROME } from "./harnisch.mjs";

let h = null;
beforeAll(async () => { h = await starten(); }, 600000);
afterAll(async () => { if (h) await h.schliessen(); }, 60000);

describe("PARCOURS 094 · Administrator · Rückgabe je Baustelle (1366 × 768)", () => {
  it.skipIf(!CHROME)("P094-05 · « 2,5 » m rendus ne deviennent pas 25 m", async () => {
    const welt = materialWelt({ extra: [{ id: "bw-kabel", artikelId: "art-kabel", name: "Erdungskabel", menge: 30, baustelle: "Baustelle Nord", vorTagen: 1 }] });
    welt.inventar.push({ id: "art-kabel", name: "Erdungskabel", kategorie: "werkzeug", einheit: "m", bestand: 100, mindest: 1, preis: 2, standort: "Regal",
      createdAt: new Date(Date.now() - 90 * 86400000).toISOString() });
    welt.bewegungen.find((b) => b.id === "bw-kabel").einheit = "m";
    await h.saeen(welt);
    const page = await h.seite();
    await page.click("[data-anker='material.bereich-verfolgung']");
    await warten(1200);
    const gruppe = page.locator("[data-anker='material-baustelle-gruppe']", { hasText: "Baustelle Nord" }).first();
    await gruppe.locator("button", { hasText: "Rückgabe" }).first().click();
    await warten(1000);
    const ok = page.locator("input[aria-label='ok Erdungskabel']");
    await ok.fill("");   // pré-rempli avec tout ce qui est dehors (30)
    await ok.click();
    await page.keyboard.type("2,5", { delay: 20 });
    await ok.locator("xpath=ancestor::tr").locator("[data-anker='material-artikel-zurueck']").click();
    await warten(2000);
    const zurueck = (await h.magazin()).bewegungen.filter((b) => b.artikelId === "art-kabel" && b.typ === "rueckgabe");
    for (const b of zurueck) expect(b.menge, "Rückgabe Erdungskabel").not.toBe(25);
    if (zurueck.length) expect(zurueck.map((b) => b.menge)).toEqual([2.5]);
  }, 300000);
});
