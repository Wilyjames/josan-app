import { createRequire } from "node:module";
const [,, W, TAG, OUT] = process.argv;
const req = createRequire(W + "/package.json");
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = req("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const ZUST = {
  A: {},
  B: { "gf:abteilung_steuerung_1119": "an" },
  Bu: { "gf:abteilung_steuerung_1119": "an", "gf:abteilung_steuerung_unten_1122": "an" },
  C: { "gf:abteilung_steuerung_1119": "an", "gf:abteilung_steuerung_unten_1122": "an", "gf:cockpit_periode": "an", "gf:kachel_nicht_gemessen": "an" },
};
const aus = [];
for (const [bw, bh] of [[2560, 1080], [1600, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: bw, height: bh }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Geschäftsführung", { exact: true }).first().click({ timeout: 180000 });
  await page.waitForSelector(".side [data-view=projekte]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  for (const [z, karte] of Object.entries(ZUST)) {
    await page.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(Object.keys(k).length ? k : null); }, karte);
    for (const v of ["rentab", "projekte"]) {
      await page.evaluate(() => document.querySelector(".side [data-view=cockpit]")?.click()); await page.waitForTimeout(400);
      await page.evaluate((v) => document.querySelector(`.side [data-view=${v}]`).click(), v); await page.waitForTimeout(1500);
      await page.evaluate(() => window.scrollTo(0, 0));
      const m = await page.evaluate(() => {
        const main = document.querySelector("main"); const mr = main.getBoundingClientRect();
        const L = document.querySelector("[data-anker='t45-5.gf-abteilung-steuerung']");
        const secs = [...main.querySelectorAll(".sec")].filter((e) => e !== L && !L?.contains(e) && e.getBoundingClientRect().height > 0);
        const erst = secs[0]; const lr = L?.getBoundingClientRect();
        const kopf = main.querySelector("h1,h2,.sec-t"); 
        const cut = L ? [...L.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length : null;
        const rausR = L ? [...L.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > mr.right + 1).length : null;
        const menu = [...document.querySelectorAll(".side [data-view]")].map((e) => e.dataset.view).join(",");
        return { leiste: !!L, leisteTop: lr ? Math.round(lr.top + scrollY) : null, leisteH: lr ? Math.round(lr.height) : null,
          ersteSecTop: erst ? Math.round(erst.getBoundingClientRect().top + scrollY) : null, ersteSecT: erst ? (erst.querySelector(".sec-t")?.innerText || "").slice(0, 50) : null,
          mainTop: Math.round(mr.top + scrollY), seiteH: document.documentElement.scrollHeight, hScroll: document.documentElement.scrollWidth - innerWidth, cut, rausR,
          leisteText: L ? (L.querySelector(".sec-t")?.innerText || "") : null, nachLeiste: L ? !!L.nextElementSibling?.matches?.(".jd-band-ende") : null, menuN: menu.split(",").length, menuHash: menu.length + ":" + [...menu].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) };
      });
      aus.push({ tag: TAG, vp: `${bw}x${bh}`, zustand: z, view: v, ...m });
      if (OUT && v === "rentab") await page.screenshot({ path: `${OUT}/${TAG}-${bw}x${bh}-${z}-${v}.png` });
      if (OUT && v === "rentab" && m.leiste && m.leisteTop > bh) { await page.evaluate((y) => window.scrollTo(0, y - 200), m.leisteTop); await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}/${TAG}-${bw}x${bh}-${z}-${v}-unten.png` }); }
    }
  }
  await ctx.close();
}
console.log("JSON" + JSON.stringify(aus));
await browser.close(); await server.close();
