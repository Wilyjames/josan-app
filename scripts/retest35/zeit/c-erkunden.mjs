// RETEST 3.5.2 (c) · gestellte Uhr Mo 02.11.2026 09:00 Berlin: hält die Anmeldung? Wochenplan KW 45 lesen,
// Dialog « ＋ Baustelle » am Montag öffnen und seine Felder auflisten — NICHTS speichern (Escape). Bilder nur Scratchpad.
import { oeffnen, geh } from "../lohn/gemeinsam.mjs";
const UHR = "2026-11-02T08:00:00Z"; const SCR = process.env.SCR;
const { browser, page } = await oeffnen("einsatzleiter", "desktop", { uhr: UHR });
console.log("jetzt im Browser:", await page.evaluate(() => new Date().toISOString()));
await page.screenshot({ path: SCR + "/c0.png" }); console.log("schirm:", (await page.evaluate(() => document.body.innerText)).slice(0, 300).replace(/\s+/g, " "));
geh(page, "Wochenplan"); await page.waitForSelector('[data-anker="wochenplan.raster"]', { timeout: 60000 }); await page.waitForTimeout(3000);
const lage = await page.evaluate(() => ({ nav: !!document.querySelector("nav.side-nav"), formular: !!document.querySelector("form input[type=password]") })); console.log("lage", JSON.stringify(lage));
const kopf = await page.evaluate(() => ({ kw: (document.querySelector(".mainbar, header") || {}).innerText?.match(/KW \d+[^\n]*/)?.[0] || "", heute: [...document.querySelectorAll(".wm-kopfzeile .wm-dh")].findIndex((x) => x.querySelector(".wm-today")),
  zeilen: [...document.querySelectorAll('[data-anker="wochenplan.zeile"] .wm-zl-name')].map((x) => x.textContent.trim()).filter((n) => /VT2609/i.test(n)), anzahl: document.querySelectorAll('[data-anker="wochenplan.zeile"]').length }));
console.log("kopf", JSON.stringify(kopf));
await page.screenshot({ path: SCR + "/c1.png" });
await page.evaluate((i) => { const s = document.querySelectorAll(".wm-linie-neu .wm-slot")[i]; s.scrollIntoView({ block: "center" }); s.click(); }, Math.max(0, kopf.heute));
await page.waitForTimeout(2500);
const dlg = await page.evaluate(() => { const m = [...document.querySelectorAll(".modal-bg")].pop(); const t = [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((x) => x.innerText.trim()).filter(Boolean);
  if (!m) return { toasts: t };
  return { toasts: t, felder: [...m.querySelectorAll("input, select, textarea, button")].map((e) => `${e.tagName.toLowerCase()}[${e.type || ""}] «${(e.getAttribute("aria-label") || e.placeholder || (e.tagName === "BUTTON" ? e.innerText : "") || e.name || "").trim().slice(0, 50)}» ${e.getAttribute("data-anker") || ""}`).slice(0, 90),
    optionenBaustelle: [...m.querySelectorAll("select option, datalist option")].map((o) => o.textContent.trim()).filter((x) => /VT2609/i.test(x)).slice(0, 20) }; });
console.log(JSON.stringify(dlg, null, 1));
await page.screenshot({ path: SCR + "/c2.png" });
await page.keyboard.press("Escape");
await browser.close();
