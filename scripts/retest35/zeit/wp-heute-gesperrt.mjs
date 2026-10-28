// RETEST 3.5.2 · Beleg: « ＋ Baustelle » am heutigen Tag (einsatzleiter) → Monat abgeschlossen.
// Klickt nur den Plus-Knopf; es öffnet sich nichts, gespeichert wird nichts. Bild: nur Tageskopf + Hinweis (keine Namen).
import path from "node:path";
import { oeffnen, geh, BELEG } from "../lohn/gemeinsam.mjs";
const ZB = path.resolve(BELEG, "../zeit");
const { browser, page } = await oeffnen("einsatzleiter");
const schreib = []; page.on("request", (r) => { if (!["GET", "HEAD", "OPTIONS"].includes(r.method()) && !/_lesen|_zaehlen|\/auth\//.test(r.url())) schreib.push(r.method() + " " + new URL(r.url()).pathname); });
geh(page, "Wochenplan"); await page.waitForSelector('[data-anker="wochenplan.raster"]', { timeout: 60000 }); await page.waitForTimeout(2500);
const ergebnis = {};
for (const tag of ["heute", "morgen"]) {
  const i = await page.evaluate((tag) => { const k = [...document.querySelectorAll(".wm-kopfzeile .wm-dh")]; let i = k.findIndex((x) => x.querySelector(".wm-today")); if (tag === "morgen") i++; const s = document.querySelectorAll(".wm-linie-neu .wm-slot")[i]; s.scrollIntoView({ block: "center" }); s.click(); return i; }, tag);
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => ({ dialog: !!document.querySelector(".modal-bg"), toast: [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((x) => x.innerText.trim()).filter((t) => /abgeschlossen/.test(t)).slice(0, 1)[0] || "" }));
  ergebnis[tag] = { spalte: i, ...r };
  if (tag === "heute") { const t = page.locator(".toast, [role=status], [role=alert]").filter({ hasText: "abgeschlossen" }).first(); await t.screenshot({ path: path.join(ZB, "01-einsatzleiter-wochenplan-heute-gesperrt-desktop.png") }).catch((e) => console.error("[shot]", e.message.split("\n")[0])); }
  await page.keyboard.press("Escape"); await page.waitForTimeout(3500);
}
ergebnis.schreibungen = schreib;
console.log(JSON.stringify(ergebnis));
await browser.close();
