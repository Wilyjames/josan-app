const { chromium } = require("playwright");
const S = process.env.SHOT;
(async () => {
  const br = await chromium.launch();
  for (const w of [390, 1440]) {
    const ctx = await br.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage();
    await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
    const cons = [];
    p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") cons.push(m.type() + ": " + m.text().slice(0, 250)); });
    p.on("pageerror", (e) => cons.push("PAGEERROR: " + String(e).slice(0, 250)));
    p.on("dialog", (d) => { cons.push("DIALOG " + d.message()); d.dismiss(); });
    await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(7000);
    await p.getByText("Geschäftsführung", { exact: true }).first().click().catch(() => {});
    await p.waitForTimeout(4000);
    const go = (v) => p.evaluate((v) => document.querySelector(`[data-view="${v}"]`).click(), v);
    await go("projekte"); await p.waitForTimeout(2000);
    const t0 = Date.now();
    await p.getByText("Kaiserslautern Hbf").first().click(); await p.waitForTimeout(1500);
    console.log(w, "détail ouvert en", Date.now() - t0, "ms");
    const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth,
      knoepfe: [...document.querySelectorAll("button")].filter((b) => b.offsetParent).map((b) => b.innerText.trim()).filter(Boolean).slice(0, 60) }));
    console.log(w, JSON.stringify(m).slice(0, 1800));
    await p.screenshot({ path: `${S}/pj-detail-${w}.png`, fullPage: true });
    // PDF
    const pdf = p.getByRole("button", { name: /PDF/ }).first();
    if (await pdf.count()) { const d = p.waitForEvent("download", { timeout: 8000 }).catch(() => null); await pdf.click().catch((e) => cons.push("pdf " + e.message)); const dl = await d; console.log(w, "PDF:", dl ? dl.suggestedFilename() : "aucun téléchargement"); }
    console.log(w, "console:", JSON.stringify(cons.slice(0, 10)));
    await ctx.close();
  }
  await br.close();
})();
