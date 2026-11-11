// rev-mab3 11.11 · Rest am Audit (P003-F2, da79e235e1) : « 25 » dann « 🚗 » → Senden zu (richtig). Verlässt man das Feld, stellt ZahlFeld
// den gültigen Wert wieder her und SAGT es (« 25,00 », « Wert unverändert ») — aber onGueltig wird beim Blur nicht gerufen : der Knopf
// blieb für immer zu, obwohl das Feld wieder « 25,00 » zeigt. Erwartet : nach dem Blur geht genau das, was man sieht (25).
// Echter TankBlattBeleg im Chromium (Bühne des Audits, src/__tests__/mod-mab3-1111/tank-buehne.mjs).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Buffer } from "node:buffer";
import { buehneStarten } from "../../../__tests__/mod-mab3-1111/tank-buehne.mjs";

let b = null;
beforeAll(async () => { b = await buehneStarten(); }, 180000);
afterAll(async () => { if (b && b.schliessen) await b.schliessen(); });
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEklEQVR4nGO4cuUKAwMDA5gGAEQnBkXgjYqMAAAAAElFTkSuQmCC", "base64");

describe("rev-mab3 · Beleg : nach dem Blur einer abgelehnten Eingabe geht der angezeigte Wert", () => {
  for (const feld of [1, 0]) it(feld ? "Betrag « 25 » → « 🚗 » → Blur : Feld zeigt 25,00, Senden offen, 25 geht" : "km-Stand « 84210 » → « x » → Blur : Senden offen", async () => {
    expect(b.grund || "").toBe("");   // ohne Bühne kein grünes Schweigen
    const s = await b.seite("beleg");
    await s.page.locator(".mx-sheet.on input[type=file]").setInputFiles({ name: "beleg.png", mimeType: "image/png", buffer: PNG });
    await s.page.locator(".mx-sheet.on").getByText(/Datei angehängt/).waitFor({ timeout: 15000 });
    const felder = s.page.locator(".mx-sheet.on input[inputmode=decimal]");
    await felder.nth(1).fill("25");
    const f = felder.nth(feld);
    await f.fill(feld ? "25" : "84210"); await f.fill(feld ? "🚗" : "x");
    const knopf = s.page.locator(".mx-sheet.on [data-a=belegSenden]");
    expect(await knopf.isEnabled()).toBe(false);   // die abgelehnte Eingabe steht sichtbar : zu
    await f.blur(); await s.page.waitForTimeout(150);
    expect(await f.inputValue()).toBe(feld ? "25,00" : "84.210");
    expect(await knopf.isEnabled()).toBe(true);
    await knopf.tap(); await s.page.waitForTimeout(1200);
    const r = await s.page.evaluate(() => window.__eingereicht);
    await s.ctx.close();
    expect(r).toEqual([{ belegBetrag: 25, kmStand: feld ? "" : "84210" }]);
  }, 60000);
});
