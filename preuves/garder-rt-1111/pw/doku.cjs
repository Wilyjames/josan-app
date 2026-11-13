const { chromium } = require("playwright");
const S = process.env.SHOT;
(async () => {
  const br = await chromium.launch();
  const w = +(process.env.W || 390);
  const ctx = await br.newContext({ viewport: { width: w, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage();
  await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
  const cons = [];
  p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") cons.push(m.type() + ": " + m.text().slice(0, 300)); });
  p.on("pageerror", (e) => cons.push("PAGEERROR: " + String(e).slice(0, 300)));
  await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(7000);
  await p.getByText("Geschäftsführung", { exact: true }).first().click().catch(() => {});
  await p.waitForTimeout(4000);
  await p.evaluate(() => document.querySelector(`[data-view="dokumentation"]`).click()); await p.waitForTimeout(2000);
  const knopf = p.locator(".dok-abt .jw-knopf, label:has-text(\"Abteilung\") .jw-knopf").first();
  await knopf.click(); await p.waitForTimeout(400);
  const opts = (await p.locator('[role="option"]').allInnerTexts()).map((t) => t.split("\n")[0].trim());
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  console.log("ABTEILUNGEN", JSON.stringify(opts));
  for (const o of opts) {
    const val = o.replace(/[^A-Za-z]/g, "").slice(0, 20);
    await knopf.click(); await p.waitForTimeout(300); await p.locator('[role="option"]', { hasText: o }).first().click(); await p.waitForTimeout(500);
    const t0 = Date.now();
    await p.getByRole("button", { name: /Inhalt anzeigen/ }).first().click();
    await p.waitForTimeout(300);
    let n = 0; for (let i = 0; i < 40; i++) { await p.waitForTimeout(250); const m = await p.evaluate(() => document.body.innerText.length); if (m === n) break; n = m; }
    const ms = Date.now() - t0;
    const info = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth,
      pdfAn: [...document.querySelectorAll("button")].filter((b) => /Als PDF herunterladen/.test(b.innerText)).map((b) => !b.disabled),
      fehler: (document.body.innerText.match(/[^\n]{0,100}(Fehler|nicht gelesen|undefined|NaN|Invalid Date)[^\n]{0,80}/g) || []).slice(0, 4) }));
    let datei = null;
    const btn = p.getByRole("button", { name: /Als PDF herunterladen/ }).first();
    if (await btn.isEnabled().catch(() => false)) { const d = p.waitForEvent("download", { timeout: 15000 }).catch(() => null); await btn.click(); const dl = await d; datei = dl ? dl.suggestedFilename() : "AUCUN"; }
    console.log(JSON.stringify({ abt: o, ms, ...info, datei, cons: cons.splice(0) }));
    await p.screenshot({ path: `${S}/doku-${val}-${w}.png`, fullPage: false });
  }
  await br.close();
})();
