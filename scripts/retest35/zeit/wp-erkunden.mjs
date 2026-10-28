// RETEST 3.5.2 · Wochenplan erkunden (einsatzleiter): VT2609-Zeilen in KW 44? Was öffnet « ＋ Baustelle » heute?
// Öffnet nur, speichert nichts (Dialog wird mit Escape geschlossen). Bilder nur im Scratchpad.
import { oeffnen, geh } from "../lohn/gemeinsam.mjs";
const SCR = process.env.SCR;
const { browser, page } = await oeffnen("einsatzleiter");
geh(page, "Wochenplan"); await page.waitForSelector('[data-anker="wochenplan.raster"]', { timeout: 60000 }); await page.waitForTimeout(2500);
const zeilen = await page.evaluate(() => [...document.querySelectorAll('[data-anker="wochenplan.zeile"] .wm-zl-name')].map((x) => x.textContent.trim()));
console.log("zeilen", zeilen.length, "vt2609:", JSON.stringify(zeilen.filter((z) => /VT2609/i.test(z))));
await page.screenshot({ path: SCR + "/wp1.png" });
// « ＋ Baustelle » in der Spalte von heute
const ok = await page.evaluate(() => { const k = [...document.querySelectorAll(".wm-kopfzeile .wm-dh")]; const i = k.findIndex((x) => x.querySelector(".wm-today")); const s = document.querySelectorAll(".wm-linie-neu .wm-slot")[i]; if (!s) return "kein slot " + i; s.scrollIntoView({ block: "center" }); s.click(); return "klick " + i; });
console.log(ok); await page.waitForTimeout(2500);
const dlg = await page.evaluate(() => { const m = document.querySelector(".modal-bg .modal") || document.querySelector("[role=dialog]"); if (!m) return null;
  return { text: m.innerText.slice(0, 1500), felder: [...m.querySelectorAll("input, select, textarea, button")].map((e) => `${e.tagName.toLowerCase()}[${e.type || ""}] ${(e.getAttribute("aria-label") || e.placeholder || e.innerText || e.name || "").trim().slice(0, 40)} ${e.getAttribute("data-anker") || ""}`).slice(0, 80) }; });
console.log(JSON.stringify(dlg, null, 1));
await page.screenshot({ path: SCR + "/wp2.png" });
await page.keyboard.press("Escape");
await browser.close();
