// ROUGE VOULU : « 5,5 » tapé dans une quantité Material devient 55 (la virgule de-DE tombe dans <input type="number">) — à verdir par la correction dans src/modules/material/components/MaterialBaustellen.jsx (l. 217, 327, 329, 334), src/modules/material/components/MaterialVerfolgung.jsx (l. 245, 947) et src/legacy/App.jsx (l. 15849, 15851)
// ============================================================
//  PARCOURS 024 · Einsatzleiter · Material (11.11.2026).
//
//  Le geste réel, au bureau (1366×768), clavier allemand, dans le build de
//  prod servi par le monde de banc local :
//   P024-01  QR-Verfolgung › Baustelle › ↗ Ausgabe : 5,5 m de « FA Normal »
//            planifiés, l'Einsatzleiter tape « 5,5 » → la base reçoit 55 m,
//            l'écran dit « ✓ 1 Ausgabe gebucht ».
//   P024-02  ↩ Rückgabe : « ok » = « 2,5 » → 25 m rendus.
//   P024-04  ⇄ Transferieren : Menge « 2,5 » → 25 m transférés.
//   P024-03  Lager & Bestand › ✎ : Gesamtbestand « 5,5 » → Bestand 55.
//
//  Le module lit les quantités décimales partout (`mengeZahl`, arrondi au
//  centième, articles en Meter) ; la Menge du plan accepte « 5,5 ». Seuls ces
//  champs sont encore des `<input type="number">` — le même défaut que
//  AUD-D09-301 a corrigé sur le prix (ZahlFeld), à un champ de là.
//
//  Attendu : la quantité enregistrée est 5,5 (resp. 2,5) — ou la saisie est
//  refusée en le disant. Jamais dix fois plus, en silence.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { bankStarten, materialStand, materialTab, materialOeffnen, tippen, feldNachLabel } from "./welt-bank.js";

let bank, page;

beforeAll(async () => {
  bank = await bankStarten();
  page = await bank.neueSeite({ width: 1366, height: 768 });
  await bank.login(page, "einsatzleiter");
  await materialOeffnen(page);
  // Le Lager : 100 m de FA Normal (chiffres entiers, sans virgule : la mise en place n'est pas jugée ici).
  await materialTab(page, "Lager & Bestand");
  await page.locator("tr", { hasText: "FA Normal" }).first().getByText("✎").click();
  await (await feldNachLabel(page, "Gesamtbestand")).fill("100");
  await page.getByRole("button", { name: "Speichern" }).first().click();
  await page.waitForTimeout(1500);
  // Le plan : 5,5 m de FA Normal sur la première Baustelle de la semaine (champ texte : la virgule y passe).
  await materialTab(page, "Planung & Ausgabe");
  await page.getByText("+ Material").filter({ visible: true }).first().click();
  await page.waitForTimeout(800);
  const mat = page.locator("input[placeholder=Material]").first();
  await mat.fill("FA Normal"); await mat.press("Tab");
  const mg = page.locator("input[placeholder='Mg.']").first();
  await tippen(mg, "5,5"); await mg.press("Tab");
  await page.waitForTimeout(1500);
}, 300000);

afterAll(async () => { if (bank) await bank.schliessen(); });

async function ausgabeOeffnen() {
  await materialTab(page, "QR-Verfolgung & Verlauf");
  if (!(await page.getByText("— Empfänger (Pflicht) —").filter({ visible: true }).count())) {
    await page.getByText("↗ Ausgabe", { exact: true }).filter({ visible: true }).first().click();
    await page.waitForTimeout(800);
  }
  await page.getByText("— Empfänger (Pflicht) —").filter({ visible: true }).first().click();
  await page.locator("[role=option]").filter({ hasText: /^✓ / }).first().click();
}

describe("P024 · une quantité Material tapée « 5,5 » reste 5,5", () => {
  it("P024-01 · ↗ Ausgabe : « 5,5 » m bookés = 5,5 (pas 55)", async () => {
    await ausgabeOeffnen();
    const zeile = page.locator("tr", { hasText: "FA Normal" }).filter({ visible: true })
      .filter({ has: page.getByRole("button", { name: /Ausgeben/ }) }).first();
    await tippen(zeile.locator("input").first(), "5,5");
    await zeile.getByRole("button", { name: /Ausgeben/ }).click();
    await page.waitForTimeout(2500);
    const aus = (await materialStand(bank.db)).bewegungen.filter((b) => b.typ === "ausgabe" && b.artikelId === "std-fa-normal");
    const gebucht = aus.reduce((s, b) => s + Number(b.menge), 0);
    expect(gebucht, "Meter FA Normal ausgegeben, nachdem « 5,5 » getippt wurde").not.toBe(55);
    expect(gebucht === 5.5 || gebucht === 0, `gebucht ${gebucht} m — erwartet 5,5 m oder ein begründeter Refus`).toBe(true);
  }, 120000);

  it("P024-02 · ↩ Rückgabe : « ok » = « 2,5 » rend 2,5 m (pas 25)", async () => {
    // Si P024-01 a refusé, on sort 10 m (entier, sans virgule) pour avoir quelque chose à rendre.
    const vorher = (await materialStand(bank.db)).bewegungen.filter((b) => b.typ === "ausgabe" && b.artikelId === "std-fa-normal");
    if (!vorher.length) {
      await ausgabeOeffnen();
      const z = page.locator("tr", { hasText: "FA Normal" }).filter({ visible: true }).filter({ has: page.getByRole("button", { name: /Ausgeben/ }) }).first();
      await tippen(z.locator("input").first(), "10");
      await z.getByRole("button", { name: /Ausgeben/ }).click(); await page.waitForTimeout(2500);
    }
    await materialTab(page, "QR-Verfolgung & Verlauf");
    await page.getByRole("button", { name: "↩ Rückgabe" }).filter({ visible: true }).first().click();
    await page.waitForTimeout(1000);
    const zeile = page.locator("tr", { hasText: "FA Normal" }).filter({ visible: true }).filter({ has: page.getByRole("button", { name: /Zurück/ }) }).first();
    await tippen(zeile.locator("input[aria-label^='ok']"), "2,5");
    await zeile.getByRole("button", { name: /Zurück/ }).click();
    await page.waitForTimeout(2500);
    const rueck = (await materialStand(bank.db)).bewegungen.filter((b) => b.typ === "rueckgabe" && b.artikelId === "std-fa-normal");
    const zurueck = rueck.reduce((s, b) => s + Number(b.menge), 0);
    expect(zurueck, "Meter FA Normal zurück, nachdem « 2,5 » getippt wurde").not.toBe(25);
    expect(zurueck === 2.5 || zurueck === 0, `zurück ${zurueck} m — erwartet 2,5 m oder ein begründeter Refus`).toBe(true);
  }, 120000);

  it("P024-04 · ⇄ Transferieren : Menge « 2,5 » transfère 2,5 m (pas 25)", async () => {
    await materialTab(page, "QR-Verfolgung & Verlauf");
    await page.getByText("⇄ Transferieren").filter({ visible: true }).first().click();
    await page.waitForTimeout(800);
    await page.locator("label", { hasText: "Ziel-Baustelle" }).filter({ visible: true }).first().locator("input").fill("BÜ Wiesloch");
    const mg = page.locator("label", { hasText: /^Menge/ }).filter({ visible: true }).filter({ has: page.locator("input.w-menge") }).first().locator("input");
    await tippen(mg, "2,5");
    const wahl = page.locator("select", { hasText: "— Empfänger (Pflicht) —" }).filter({ visible: true }).first();
    await wahl.selectOption(await wahl.evaluate((s) => [...s.options].find((o) => o.value).value));
    await page.locator("label", { hasText: "Grund (Pflicht)" }).filter({ visible: true }).first().locator("input, textarea").first().fill("Bedarf auf der anderen Baustelle");
    await page.getByRole("button", { name: "Transferieren", exact: true }).filter({ visible: true }).first().click();
    await page.waitForTimeout(2500);
    const dort = (await materialStand(bank.db)).bewegungen.filter((b) => b.typ === "ausgabe" && b.artikelId === "std-fa-normal" && /Wiesloch/.test(b.baustelle));
    const transferiert = dort.reduce((s, b) => s + Number(b.menge), 0);
    expect(transferiert, "Meter FA Normal transferiert, nachdem « 2,5 » getippt wurde").not.toBe(25);
    expect(transferiert === 2.5 || transferiert === 0, `transferiert ${transferiert} m — erwartet 2,5 m oder ein begründeter Refus`).toBe(true);
  }, 120000);

  it("P024-03 · Lager › ✎ Artikel : Gesamtbestand « 5,5 » enregistre 5,5 (pas 55)", async () => {
    await materialTab(page, "Lager & Bestand");
    await page.locator("tr", { hasText: "Erdungsgarnitur" }).first().getByText("✎").click();
    await tippen(await feldNachLabel(page, "Gesamtbestand"), "5,5");
    await page.getByRole("button", { name: "Speichern" }).first().click();
    await page.waitForTimeout(1500);
    const a = ((await materialStand(bank.db)).inventar || []).find((x) => x.id === "std-erdungsgarnitur");
    const bestand = a ? Number(a.bestand) : 0;
    expect(bestand, "Gesamtbestand nach « 5,5 »").not.toBe(55);
    expect(bestand === 5.5 || bestand === 0, `Bestand ${bestand} — erwartet 5,5 oder ein begründeter Refus`).toBe(true);
  }, 120000);
});
