const { chromium } = require("playwright");
(async () => {
  const br = await chromium.launch(); const p = await (await br.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
  await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(7000);
  await p.getByText("Geschäftsführung", { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(4000);
  await p.evaluate(() => document.querySelector(`[data-view="dokumentation"]`).click()); await p.waitForTimeout(2000);
  const k = p.locator('label:has-text("Abteilung") .jw-knopf').first(); await k.click(); await p.waitForTimeout(300);
  await p.locator('[role="option"]', { hasText: "Projektmanagement" }).first().click(); await p.waitForTimeout(500);
  await p.getByRole("button", { name: /Inhalt anzeigen/ }).first().click(); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/undefined/.test(n.textContent)) { let e = n.parentElement; out.push({ t: n.textContent.slice(0, 200), el: e.tagName + "." + e.className, ctx: (e.closest("tr,li,section,div") || e).innerText.slice(0, 300) }); } return out; });
  console.log(JSON.stringify(r, null, 1)); await p.screenshot({ path: process.env.SHOT + "/doku-pm-1440.png", fullPage: true }); await br.close();
})();
