const [,, W, OUT] = process.argv;
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const aus = { gf: [], ks: [] };
const RK = "kraftstoff:rueckzahlung_ausnahme", U = "gf:abteilung_steuerung_unten_1122", L = "gf:abteilung_steuerung_1119";
const setze = async (page, schritte) => { for (const k of schritte) await page.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, k); };
const R9 = [{ [RK]: "aus" }, { [RK]: "aus", [U]: "an" }, { [RK]: "aus", [U]: "an", [L]: "an" }];
const ZUST = { A: [null], R9, KONTRA_unten_aus: [{ [RK]: "aus", [L]: "an" }] };
const route = (p) => p.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
for (const [bw, bh] of [[2560, 1080], [1600, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: bw, height: bh }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage(); await route(page);
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Geschäftsführung", { exact: true }).first().click({ timeout: 240000 });
  await page.waitForSelector(".side [data-view=projekte]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1500);
  for (const [z, schritte] of Object.entries(ZUST)) {
    await setze(page, schritte);
    for (const v of ["rentab", "projekte"]) {
      await page.evaluate(() => document.querySelector(".side [data-view=cockpit]")?.click()); await page.waitForTimeout(400);
      await page.evaluate((v) => document.querySelector(`.side [data-view=${v}]`).click(), v); await page.waitForTimeout(1500); await page.evaluate(() => scrollTo(0, 0));
      const m = await page.evaluate(() => { const main = document.querySelector("main"); const Le = document.querySelector("[data-anker='t45-5.gf-abteilung-steuerung']");
        const secs = [...main.querySelectorAll(".sec")].filter((e) => e !== Le && !Le?.contains(e) && e.getBoundingClientRect().height > 0); const lr = Le?.getBoundingClientRect(); const mr = main.getBoundingClientRect();
        return { leiste: !!Le, top: lr ? Math.round(lr.top + scrollY) : null, h: lr ? Math.round(lr.height) : null, sec1: secs[0] ? Math.round(secs[0].getBoundingClientRect().top + scrollY) : null, H: document.documentElement.scrollHeight,
          vorBande: Le ? !!Le.nextElementSibling?.matches?.(".jd-band-ende") : null, hs: document.documentElement.scrollWidth - innerWidth,
          cut: Le ? [...Le.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length : null,
          rausR: Le ? [...Le.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > mr.right + 1).length : null, text: Le ? Le.querySelector(".sec-t")?.innerText : null }; });
      aus.gf.push({ vp: `${bw}x${bh}`, z, v, ...m });
      if (v === "rentab") { await page.screenshot({ path: `${OUT}/R9-${bw}x${bh}-${z}-rentab.png` }); if (m.leiste && m.top > bh) { await page.evaluate((y) => scrollTo(0, y - 200), m.top); await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}/R9-${bw}x${bh}-${z}-rentab-unten.png` }); } }
    }
  }
  await ctx.close();
}
console.log("GFJSON" + JSON.stringify(aus.gf));
// Tankmanager (profil Kraftstoff), 1600x900
for (const [z, schritte] of [["R9", R9], ["KONTRA_ein", [{ ...R9[2], [RK]: "ein" }]]]) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage(); await route(page);
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Kraftstoff", { exact: true }).first().click({ timeout: 240000 });
  await page.waitForSelector(".side [data-view=fuel]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector(".side [data-view=fuel]").click());
  await page.waitForSelector("[data-anker='kraftstoff.reiter-rueck']", { state: "attached", timeout: 120000 }); await page.waitForTimeout(800);
  await setze(page, schritte);
  await page.evaluate(() => document.querySelector("[data-anker='kraftstoff.reiter-belege']")?.click()); await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector("[data-anker='kraftstoff.reiter-rueck']").click()); await page.waitForTimeout(1800);
  const m = await page.evaluate(() => ({ knopf: [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0 && /Ausnahme gewähren/.test(b.innerText)).length,
    anfordern: [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0 && /Rückzahlung anfordern|Nicht zurückgezahlt/.test(b.innerText)).length,
    drole: document.querySelector(".side")?.innerText.split("\n").slice(0, 2).join(" | ") }));
  aus.ks.push({ z, ...m });
  await page.screenshot({ path: `${OUT}/R9-1600x900-kraftstoff-rueck-${z}.png` });
  await ctx.close();
}
console.log("JSON" + JSON.stringify(aus)); await browser.close(); await server.close();
