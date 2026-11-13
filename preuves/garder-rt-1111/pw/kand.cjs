const { chromium } = require("playwright");
(async () => {
  const br = await chromium.launch();
  for (const w of [390, 1440]) {
    const ctx = await br.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage();
    await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
    await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(7000);
    await p.getByText("Geschäftsführung", { exact: true }).first().click().catch(() => {});
    await p.waitForTimeout(4000);
    await p.evaluate(() => document.querySelector(`[data-view="projekte"]`).click()); await p.waitForTimeout(2000);
    await p.getByText("Kaiserslautern Hbf").first().click(); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => [...document.querySelectorAll('[data-anker="projekte.nachtrag-erfassen"]')].map((b) => {
      const card = b.closest("li, .kf-card, .card, div.sec-b > div") || b.parentElement.parentElement;
      return { sichtbar: !!b.offsetParent, text: (card.innerText || "").slice(0, 120).replace(/\n/g, " | ") }; }));
    console.log(w, JSON.stringify(r, null, 1));
    await ctx.close();
  }
  await br.close();
})();
