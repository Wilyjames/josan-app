// Nur lesen: Baustellen und Materialpositionen in KW 44, dann Vorschlags-Hinweis je Baustelle in KW 45.
import { oeffnen, SHOTS } from "./lib.mjs";
const { browser, page } = await oeffnen(process.argv[2] || "material");
await page.locator('[data-view="material"]').locator("visible=true").first().click();
await page.waitForTimeout(2500);
await page.locator('[data-anker="mat-volet-woche"]').first().click();
await page.waitForTimeout(1500);
const lesen = () => page.evaluate(() => [...document.querySelectorAll("[data-anker='mat.baustelle']")].map((sec) => ({
  titel: ((sec.querySelector("h2,h3,.sec-t,b") || {}).innerText || "").trim(),
  pos: [...sec.querySelectorAll("tbody tr")].map((tr) => { const i = tr.querySelector("input"); return (i && i.value) || tr.innerText.split("\n")[0]; }).filter(Boolean).slice(0, 6),
})));
const kw44 = await lesen();
console.log("KW44", JSON.stringify(kw44.filter((b) => b.pos.length)));
await page.locator('button[title="Nächste Woche"]').first().click();
await page.waitForTimeout(2500);
const kw45 = await lesen();
const titel44 = new Set(kw44.filter((b) => b.pos.length).map((b) => b.titel.toLowerCase()));
const gemeinsam = kw45.filter((b) => titel44.has(b.titel.toLowerCase())).map((b) => b.titel);
console.log("KW45 gemeinsam mit KW44-Material:", JSON.stringify([...new Set(gemeinsam)]));
if (gemeinsam.length) {
  const sec = page.locator("[data-anker='mat.baustelle']", { hasText: gemeinsam[0] }).first();
  await sec.locator("button", { hasText: "Bedarf aus der Historie" }).first().click();
  await page.waitForTimeout(800);
  const p = sec.locator(".kf-item.blau").first();
  await p.scrollIntoViewIfNeeded();
  console.log("Hinweis:", (await p.innerText()).replace(/\s+/g, " ").slice(0, 300));
  await page.screenshot({ path: `${SHOTS}12-kw45-vorschlag-${gemeinsam[0].replace(/[^A-Za-z0-9]+/g, "-")}-1280.png` });
}
await browser.close();
