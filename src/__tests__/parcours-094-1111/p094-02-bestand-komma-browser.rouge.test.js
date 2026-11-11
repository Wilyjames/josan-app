// ROUGE VOULU : fiche d'article, « Gesamtbestand 5,5 » est enregistré 55 et « Mindestbestand 2,5 » 25 (la virgule tombe dans un `<input type="number">` en de-DE) — à verdir par la correction dans src/legacy/App.jsx (l. 15849, 15851, 15860 : `ZahlFeld`, comme le prix l. 15853).
// ============================================================
//  PARCOURS 094 (11.11.2026) · P094-02 — LE STOCK DÉCUPLÉ.
//
//  Mesuré au navigateur (Administrator, 1366 × 768, locale de-DE, vrai build,
//  monde de banc local) : Material › Lager & Bestand › « + Artikel »,
//  Bezeichnung « Kabel », Gesamtbestand tapé au clavier « 5,5 » (un article
//  au mètre, comme ATWS ou FA du catalogue), « Speichern ».
//    → `input.value` = « 55 », toast « ✓ Artikel gespeichert », bestand 55
//      au magasin. « 12,5 » devient 125. Aucun motif. Le Lagerwert, le
//      Lager-Abgleich et le Nachbestell-Radar partent de ce 55.
//  C'est exactement le défaut AUD-D09-301 (04.11.2026, `ZahlFeld.jsx`,
//  `lib/zahlEingabe.js`) — corrigé pour le champ « Wert € / Einheit » de la
//  même fiche (App.jsx l. 15853), resté sur Gesamtbestand (l. 15849),
//  Mindestbestand (l. 15851) et « Anzahl Einzel-QR » (l. 15860).
//  Attendu : 5,5 lu 5,5 (ou refusé avec un motif) — jamais 55.
//  Sans Chromium, le harnais rend null et le banc se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, materialWelt, warten, CHROME } from "./harnisch.mjs";

let h = null;
beforeAll(async () => { h = await starten(); }, 600000);
afterAll(async () => { if (h) await h.schliessen(); }, 60000);

async function anlegen(page, name, feld, getippt) {
  await page.locator(".mat-mod button", { hasText: "+ Artikel" }).click();
  const form = page.locator(".kf-item.blau .fp-form");
  await form.locator("label", { hasText: "Bezeichnung" }).locator("input").fill(name);
  await form.locator("label", { hasText: feld }).locator("input").click();
  await page.keyboard.type(getippt, { delay: 20 });
  await page.locator("[data-anker='material-artikel-anlegen']").click();
  await warten(1500);
  if (await page.locator(".kf-item.blau").count()) await page.locator(".kf-item.blau button", { hasText: "Abbrechen" }).click();
  await warten(3500);   // le garde « double clic » du bouton (clientRequestId) se relâche
  return (await h.magazin()).inventar.find((a) => a.name === name);
}

describe("PARCOURS 094 · Administrator · Lager & Bestand · fiche d'article (1366 × 768)", () => {
  it.skipIf(!CHROME)("P094-02 · « 5,5 » au Gesamtbestand et « 2,5 » au Mindestbestand ne deviennent pas 55 et 25", async () => {
    await h.saeen(materialWelt({}));
    const page = await h.seite();
    await page.click("[data-anker='material.bereich-lager']");
    await warten(800);
    const kabel = await anlegen(page, "Kabel P094", "Gesamtbestand", "5,5");
    expect(kabel && kabel.bestand, "Gesamtbestand 5,5 m").not.toBe(55);
    if (kabel) expect(kabel.bestand).toBe(5.5);
    const seil = await anlegen(page, "Seil P094", "Mindestbestand", "2,5");
    expect(seil && seil.mindest, "Mindestbestand 2,5 m").not.toBe(25);
    // témoin : le prix de la même fiche lit déjà la virgule (AUD-D09-301)
    const preis = await anlegen(page, "Warnweste P094", "Wert", "7,50");
    expect(preis.preis).toBe(7.5);
  }, 300000);
});
