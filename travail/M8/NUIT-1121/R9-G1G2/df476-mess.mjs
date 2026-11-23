const W = "/home/user/josan-app"; const OUT = process.argv[2];
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const b = await chromium.launch(); const aus = {};
for (const [z, karte] of [["AUS", null], ["AN", { "durchfuehrung:plan_tor_1121": "an" }]]) {
  const page = await (await b.newContext({ viewport: { width: 2560, height: 1080 }, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" })).newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 240000 });
  await page.waitForSelector(".side [data-view=durchfuehrung]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1200);
  await page.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, karte);
  await page.evaluate(() => document.querySelector(".side [data-view=durchfuehrung]").click()); await page.waitForTimeout(2000);
  await page.evaluate(() => { const k = [...document.querySelectorAll("button")].find((e) => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().top < 120 && /^‹$|^<$/.test(e.innerText.trim())); if (k) k.click(); }); await page.waitForTimeout(2500);
  aus[z + "_woche"] = await page.evaluate(() => [...document.querySelectorAll("button")].map((e) => e.innerText.trim()).find((t) => /^KW \d+/.test(t)) || null);
  const vor = await page.evaluate(() => [...document.querySelectorAll('[data-anker="df.durchgefuehrt"]')].filter((e) => e.getBoundingClientRect().width > 0 && !e.disabled).length);
  let toast = null, nach = null;
  if (vor) {
    await page.evaluate(() => [...document.querySelectorAll('[data-anker="df.durchgefuehrt"]')].find((e) => e.getBoundingClientRect().width > 0 && !e.disabled).click());
    await page.waitForTimeout(800);
    // une éventuelle boîte de confirmation : on valide
    const ok = page.locator(".modal button.btn-prim"); if (await ok.count()) { await ok.first().click().catch(() => {}); }
    await page.waitForTimeout(2500);
    toast = await page.evaluate(() => [...document.querySelectorAll(".toast,[role=status],[role=alert]")].map((e) => e.innerText.trim()).filter(Boolean).join(" | ").slice(0, 300));
    nach = await page.evaluate(() => [...document.querySelectorAll('[data-anker="df.durchgefuehrt"]')].filter((e) => e.getBoundingClientRect().width > 0 && !e.disabled).length);
  }
  aus[z] = { offeneVor: vor, offeneNach: nach, toast, planGeaendert: /Plan wurde geändert/.test(toast || ""), fehler };
  await page.screenshot({ path: `${OUT}/T6-476-durchfuehrung-geste-${z}.png` });
  await page.context().close();
}
console.log("JSON" + JSON.stringify(aus)); await b.close(); await server.close();
