import { oeffnen, geh } from "./tuer.mjs";
const { browser, page, netz } = await oeffnen("master");
await geh(page, "Wochenplan"); await page.waitForTimeout(3000);
// Datum wählen: direkt zur KW 48 über das Datumsfeld, sonst ›-Klicks
for (let i = 0; i < 4; i++) { await page.locator("button", { hasText: /^›$/ }).first().click({ timeout: 8000 }).catch(() => {}); await page.waitForTimeout(3000); }
const r = await page.evaluate(() => {
  const kw = [...document.querySelectorAll("button")].map((b) => b.innerText).find((t) => /^KW \d+/.test(t)) || "";
  const anker = {}; document.querySelectorAll("[data-anker]").forEach((e) => { const a = e.getAttribute("data-anker"); anker[a] = (anker[a] || 0) + 1; });
  return { kw, hbtns: document.querySelectorAll(".k2-hbtns").length, anker: Object.entries(anker).filter(([a]) => /kasten|block|woche|plan/.test(a)).slice(0, 40) };
});
console.log(JSON.stringify(r));
console.log("NETZ", JSON.stringify(netz));
await browser.close();
