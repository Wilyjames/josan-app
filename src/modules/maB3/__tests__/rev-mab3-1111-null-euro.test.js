// rev-mab3 · n° 12 TRANCHÉ (délégation de le propriétaire, 11.11) : un PREMIER Tankbeleg à 0 € partait sans un mot — tout l'argent envoyé
// devenait une Differenz à la charge du compte. Maintenant : le premier tap demande « Wirklich 0 € ? Der ganze Betrag wird deinem Konto
// belastet. », le bouton dit « Ja, 0 € senden », le second tap envoie (calcul inchangé). Changer le Betrag retire la question.
// Echter TankBlattBeleg im Chromium (Bühne des Audits).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Buffer } from "node:buffer";
import { buehneStarten } from "../../../__tests__/mod-mab3-1111/tank-buehne.mjs";

let b = null;
beforeAll(async () => { b = await buehneStarten(); }, 180000);
afterAll(async () => { if (b && b.schliessen) await b.schliessen(); });
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEklEQVR4nGO4cuUKAwMDA5gGAEQnBkXgjYqMAAAAAElFTkSuQmCC", "base64");
const offen = async () => {
  const s = await b.seite("beleg");
  await s.page.locator(".mx-sheet.on input[type=file]").setInputFiles({ name: "beleg.png", mimeType: "image/png", buffer: PNG });
  await s.page.locator(".mx-sheet.on").getByText(/Datei angehängt/).waitFor({ timeout: 15000 });
  return { s, betrag: s.page.locator(".mx-sheet.on input[inputmode=decimal]").nth(1), knopf: s.page.locator(".mx-sheet.on [data-a=belegSenden]") };
};
const gesendet = (s) => s.page.evaluate(() => window.__eingereicht);

describe("rev-mab3 · erster Beleg zu 0 € : erst die Frage, dann das Senden", () => {
  it("0 € : 1. Tap fragt (nichts gesendet), 2. Tap sendet 0", async () => {
    expect(b.grund || "").toBe("");
    const { s, betrag, knopf } = await offen();
    await betrag.fill("0");
    await knopf.tap(); await s.page.waitForTimeout(600);
    expect(await gesendet(s)).toEqual([]);
    expect(await s.page.locator("[data-a=nullFrage]").textContent()).toContain("Wirklich 0 € ? Der ganze Betrag wird deinem Konto belastet.");
    expect(await knopf.textContent()).toContain("Ja, 0 € senden");
    await knopf.tap(); await s.page.waitForTimeout(1200);
    expect(await gesendet(s)).toEqual([{ belegBetrag: 0, kmStand: "" }]);
    await s.ctx.close();
  }, 60000);
  it("0 € → Frage → Betrag 25 : Frage weg, ein Tap sendet 25", async () => {
    const { s, betrag, knopf } = await offen();
    await betrag.fill("0"); await knopf.tap(); await s.page.waitForTimeout(400);
    await betrag.fill("25"); await s.page.waitForTimeout(200);
    expect(await s.page.locator("[data-a=nullFrage]").count()).toBe(0);
    await knopf.tap(); await s.page.waitForTimeout(1200);
    expect(await gesendet(s)).toEqual([{ belegBetrag: 25, kmStand: "" }]);
    await s.ctx.close();
  }, 60000);
});
