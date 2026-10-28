// RETEST 3.5 · Kreislauf 6 Material — nur lesen: kein Klick auf „übernehmen“/„alle übernehmen“.
// Aufruf: node pruefen.mjs <rolle> <breite>
import { oeffnen, SHOTS } from "./lib.mjs";
const rolle = process.argv[2] || "material";
const breite = +(process.argv[3] || 1280);
const richtung = process.argv[4] === "zurueck" ? "Vorherige Woche" : "Nächste Woche";
const wmax = +(process.argv[5] || 5);
const tag = `${rolle}-${breite}`;
const { browser, page } = await oeffnen(rolle, { breite, hoehe: breite < 500 ? 844 : 900 });
const out = { rolle, breite, schritte: [] };
const shot = async (n) => { const p = `${SHOTS}${n}-${tag}.png`; await page.screenshot({ path: p, fullPage: false }); return p.replace(/^.*docs\//, "docs/"); };

async function zuMaterial() {
  // sichtbarer Eintrag: Seitenleiste (Desktop) oder untere Leiste (Telefon); sonst über „Mehr“
  try { await page.locator('[data-view="material"]').locator("visible=true").first().click({ timeout: 5000 }); }
  catch {
    await page.locator('[data-anker="mobbar-mehr"]').first().click();
    await page.waitForTimeout(1000);
    await page.locator('#side-nav [data-view="material"]').first().click();
  }
  await page.waitForTimeout(2500);
}
await zuMaterial();
out.themaDunkel = await page.evaluate(() => document.documentElement.dataset.theme || getComputedStyle(document.body).backgroundColor);

// Schritt 1: Woche (bearbeiten) → Bedarf aus der Historie, KW aktuell bis +4
await page.locator('[data-anker="mat-volet-woche"]').first().click().catch(() => {});
await page.waitForTimeout(1500);
const wochen = [];
let gefunden = null;
for (let wsch = 0; wsch < wmax && !gefunden; wsch++) {
  if (wsch) {
    const nav = page.locator(`button[title="${richtung}"]`).first();
    if (await nav.isDisabled()) { wochen.push({ kw: "Ende der Wochenliste", knoepfe: 0, mitZeilen: 0, vorschlaege: [] }); break; }
    await nav.click(); await page.waitForTimeout(2500);
  }
  const kw = await page.evaluate(() => (document.querySelector(".conf-pill") || {}).innerText || "");
  const knoepfe = page.locator("button", { hasText: "Bedarf aus der Historie" });
  const n = await knoepfe.count();
  const vorschlaege = [];
  for (let i = 0; i < n && !gefunden; i++) {
    const k = knoepfe.nth(i);
    await k.scrollIntoViewIfNeeded(); await k.click(); await page.waitForTimeout(600);
    const panel = page.locator(".kf-item.blau", { hasText: "Vorschlag aus ähnlichen Einsätzen" }).first();
    if (!(await panel.count())) continue;
    const info = await panel.evaluate((el) => {
      const zeilen = [...el.querySelectorAll(".kf-item-z")].map((z) => ({
        text: z.innerText.replace(/\s+/g, " ").trim(),
        keinBestand: !!z.querySelector(".wchip.red") && /kein Bestand/.test(z.innerText),
        uebernehmen: [...z.querySelectorAll("button")].some((b) => /übernehmen/.test(b.innerText)),
      }));
      const alle = [...el.querySelectorAll(".kf-item-h button")].some((b) => /alle übernehmen/.test(b.innerText));
      const sec = el.closest("[data-anker='mat.baustelle']") || el.parentElement;
      return { baustelle: (sec && sec.querySelector("h2,h3,.sec-t,b") || {}).innerText || "", zeilen, alleUebernehmen: alle, hint: (el.querySelector(".hint") || {}).innerText || "" };
    });
    info.index = i;
    if (info.zeilen.length) {
      await panel.scrollIntoViewIfNeeded();
      if (info.zeilen.some((z) => z.keinBestand)) { info.screenshot = await shot(`10-vorschlag-kein-bestand`); gefunden = info; }
      else if (!wochen.some((w) => w.vorschlaege.some((v) => v.screenshot)) && !vorschlaege.some((v) => v.screenshot)) info.screenshot = await shot(`11-vorschlag-mit-bestand`);
    }
    vorschlaege.push(info);
    if (!gefunden) { await k.click(); await page.waitForTimeout(250); }
  }
  wochen.push({ kw, knoepfe: n, mitZeilen: vorschlaege.filter((v) => v.zeilen.length).length, vorschlaege: vorschlaege.filter((v) => v.zeilen.length) });
}
out.schritte.push({ schritt: "Vorschlag", wochen, gefunden });

// Schritt 2: Bestand & Radar → doppelte Codes
await page.locator('[data-anker="mat-volet-bestand"]').first().click().catch(() => {});
await page.waitForTimeout(2000);
const w = page.locator('[data-anker="mat.inventar.code-doppelt"]');
const wn = await w.count();
let wtext = "";
if (wn) { await w.first().scrollIntoViewIfNeeded(); wtext = (await w.first().innerText()).replace(/\s+/g, " "); }
const ws = await shot("20-inventar-code-doppelt");
out.schritte.push({ schritt: "Doppelte Codes", warnungen: wn, text: wtext, screenshot: ws });
console.log(JSON.stringify(out, null, 1));
await browser.close();
