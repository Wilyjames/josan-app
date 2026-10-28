// RETEST 3.5 · Unterkunft — Bestandsaufnahme (nur lesen): SUCHEN-Zeilen, Häuser, Verträge.
import { oeffnen } from "./lib.mjs";
const rolle = process.argv[2] || "unterkunft";
const { browser, page } = await oeffnen(rolle);
await page.getByText("Unterkunft", { exact: true }).first().click();
await page.waitForSelector('[data-anker="unterkunft.seg-uebersicht"]', { timeout: 30000 });
await page.click('[data-anker="unterkunft.seg-uebersicht"]');
await page.waitForTimeout(4000);
const zeilen = await page.$$eval('[data-anker="unterkunft.uebersicht.suche.zeile"]', (els) => els.map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 140)));
console.log("SUCHEN", (await page.$eval('[data-anker="unterkunft.uebersicht.suche"]', (e) => e.innerText).catch(() => "—")), JSON.stringify(zeilen));
await page.click('[data-anker="unterkunft.seg-haeuser"]'); await page.waitForTimeout(2500);
const haeuser = await page.$$eval('[data-anker="unterkunft.haeuser.karte"]', (els) => els.map((e) => (e.querySelector(".uk-name")?.innerText || "?") + " | " + (e.querySelector('[data-anker="unterkunft.haeuser.karte.miete"]')?.innerText || "-")));
console.log("HAEUSER", haeuser.length, JSON.stringify(haeuser));
await page.click('[data-anker="unterkunft.seg-vertraege"]'); await page.waitForTimeout(2500);
const aus = await page.$$eval('[data-anker="verwaltung-unterkunft-vertrag-aus-hausdaten"]', (els) => els.map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 140)));
const vt = await page.$$eval('[data-anker="verwaltung-unterkunft-vertrag"]', (els) => els.map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 110)));
console.log("AUS_HAUSDATEN", JSON.stringify(aus)); console.log("VERTRAEGE", vt.length, JSON.stringify(vt));
await browser.close();
