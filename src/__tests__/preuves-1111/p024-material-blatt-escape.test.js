// BANC (vert sur la prod 145305cc56, la faute est corrigée) : la fiche d'un article (« ↩ Zurücknehmen / Details ») ne se ferme pas avec la touche Échap — à verdir par la correction dans src/modules/material/components/MaterialAktionSheet.jsx (l. 9 et 32)
// ============================================================
//  PARCOURS 024 · Einsatzleiter · Material › QR-Verfolgung (11.11.2026).
//
//  P024-08 (mineur) — au bureau, « ↩ Zurücknehmen / Details » ouvre la fiche
//  de l'article (QR, Lager/draußen, Ausgabe, Zurücknehmen). Échap ne fait
//  rien : la fiche reste, le focus est resté derrière elle sur le bouton qui
//  l'a ouverte. Les autres boîtes de la maison se ferment à Échap
//  (Bestaetigen.jsx l. 58, DateiVorschau.jsx l. 80, GlobalSearch.jsx l. 40).
//  Attendu : Échap ferme la fiche (comme le × et le clic sur le fond).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { bankStarten, materialTab, materialOeffnen, tippen, feldNachLabel } from "./welt-bank.js";

let bank, page;

beforeAll(async () => {
  bank = await bankStarten();
  page = await bank.neueSeite({ width: 1366, height: 768 });
  await bank.login(page, "einsatzleiter");
  await materialOeffnen(page);
  await materialTab(page, "Lager & Bestand");
  await page.locator("tr", { hasText: "FA Normal" }).first().getByText("✎").click();
  await (await feldNachLabel(page, "Gesamtbestand")).fill("100");
  await page.getByRole("button", { name: "Speichern" }).first().click();
  await page.waitForTimeout(1200);
  await materialTab(page, "Planung & Ausgabe");
  await page.getByText("+ Material").filter({ visible: true }).first().click();
  await page.waitForTimeout(800);
  const mat = page.locator("input[placeholder=Material]").first();
  await mat.fill("FA Normal"); await mat.press("Tab");
  const mg = page.locator("input[placeholder='Mg.']").first();
  await tippen(mg, "10"); await mg.press("Tab");
  await page.waitForTimeout(1500);
  await materialTab(page, "QR-Verfolgung & Verlauf");
  await page.getByText("↗ Ausgabe", { exact: true }).filter({ visible: true }).first().click();
  await page.waitForTimeout(800);
  await page.getByText("— Empfänger (Pflicht) —").filter({ visible: true }).first().click();
  await page.locator("[role=option]").filter({ hasText: /^✓ / }).first().click();
  const z = page.locator("tr", { hasText: "FA Normal" }).filter({ visible: true }).filter({ has: page.getByRole("button", { name: /Ausgeben/ }) }).first();
  await tippen(z.locator("input").first(), "10");
  await z.getByRole("button", { name: /Ausgeben/ }).click();
  await page.waitForTimeout(2500);
}, 300000);

afterAll(async () => { if (bank) await bank.schliessen(); });

describe("P024-08 · la fiche d'article se ferme au clavier", () => {
  it("Échap ferme la fiche ouverte par « ↩ Zurücknehmen / Details »", async () => {
    await materialTab(page, "QR-Verfolgung & Verlauf");
    await page.getByText("↩ Zurücknehmen / Details").filter({ visible: true }).first().click();
    await page.waitForSelector(".mat-aktion-sheet", { timeout: 10000 });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    expect(await page.locator(".mat-aktion-sheet").count(), "Fiche encore ouverte après Échap").toBe(0);
  }, 120000);
});
