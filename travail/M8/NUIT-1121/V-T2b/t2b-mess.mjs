const [,, W, TAG, OUT] = process.argv;
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const aus = [];
const MESS = () => { const main = document.querySelector("main") || document.body;
  const s = [...main.querySelectorAll(".sec,[data-anker]")].filter((e) => e.getBoundingClientRect().height > 0).slice(0, 60).map((e) => (e.dataset.anker || e.className.toString().split(" ")[0]) + "@" + Math.round(e.getBoundingClientRect().top + scrollY) + "/" + Math.round(e.getBoundingClientRect().height));
  return { H: document.documentElement.scrollHeight, hs: document.documentElement.scrollWidth - innerWidth, n: s.length, pos: s.join(" ") }; };
const route = (page) => page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
for (const [bw, bh] of [[2560, 1080], [1600, 900]]) {
  const ctxo = { viewport: { width: bw, height: bh }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" };
  let ctx = await browser.newContext(ctxo); let page = await ctx.newPage(); await route(page);
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Geschäftsführung", { exact: true }).first().click({ timeout: 240000 });
  await page.waitForSelector(".side [data-view=projekte]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1500);
  for (const v of ["rentab", "projekte"]) {
    await page.evaluate((v) => document.querySelector(`.side [data-view=${v}]`).click(), v); await page.waitForTimeout(1800); await page.evaluate(() => scrollTo(0, 0));
    aus.push({ vp: `${bw}x${bh}`, schirm: "gf-" + v, ...(await page.evaluate(MESS)) });
    await page.screenshot({ path: `${OUT}/${TAG}-${bw}x${bh}-gf-${v}.png`, fullPage: true });
  }
  await ctx.close(); ctx = await browser.newContext(ctxo); page = await ctx.newPage(); await route(page);
  await page.goto(basis + "/?dev=ma&mid=linus-tannreich&welt=ma");
  await page.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 240000 }); await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelector('[data-anker="ma-tab-heute"]')?.click()); await page.waitForTimeout(1800);
  aus.push({ vp: `${bw}x${bh}`, schirm: "ma-heute", ...(await page.evaluate(MESS)) });
  await page.screenshot({ path: `${OUT}/${TAG}-${bw}x${bh}-ma-heute.png`, fullPage: true });
  await ctx.close();
}
console.log("JSON" + JSON.stringify(aus)); await browser.close(); await server.close();
