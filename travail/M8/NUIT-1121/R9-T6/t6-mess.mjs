import fs from "node:fs";
const [,, W, OUT, TAG] = process.argv;
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const roh = JSON.parse(fs.readFileSync("/home/user/bus/travail/M4/controle/carte-prod-s9-02-plus5.json", "utf8")); const KARTE = roh.read_from || roh;
const browser = await chromium.launch(); const aus = [];
const MESS = () => { const main = document.querySelector("main") || document.querySelector("#root") || document.body;
  const s = [...main.querySelectorAll(".sec,[data-anker]")].filter((e) => e.getBoundingClientRect().height > 0).slice(0, 80).map((e) => (e.dataset.anker || e.className.toString().split(" ")[0]) + "@" + Math.round(e.getBoundingClientRect().top + scrollY) + "/" + Math.round(e.getBoundingClientRect().height));
  return { H: document.documentElement.scrollHeight, hs: document.documentElement.scrollWidth - innerWidth, n: s.length, sig: s.join(" "), text: (main.innerText || "").length }; };
const setze = (page) => page.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, KARTE);
const P = [
  { p: "ma", url: "/?dev=ma&mid=linus-tannreich&welt=ma", art: "ma", ziele: ["heute", "antr"] },
  { p: "verwaltung", url: "/?dev=dispo&welt=komm", login: "Verwaltung", art: "dispo", ziele: ["urlaubverw", "abwesenheiten"] },
  { p: "gf", url: "/?dev=dispo&welt=komm", login: "Geschäftsführung", art: "dispo", ziele: ["rentab", "projekte"] },
];
for (const [bw, bh] of [[2560, 1080], [390, 844]]) for (const X of P) {
  const ctx = await browser.newContext({ viewport: { width: bw, height: bh }, deviceScaleFactor: 1, ...(bw < 600 ? { hasTouch: true, isMobile: true } : {}), reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push("PE " + String(e.message).slice(0, 120)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(basis + X.url);
  if (X.art === "dispo") { await page.getByText(X.login, { exact: true }).first().click({ timeout: 240000 }); await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 }); }
  else await page.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 240000 });
  await page.waitForTimeout(1500);
  const vorher = X.art === "dispo" ? await page.evaluate(() => [...document.querySelectorAll(".side [data-view]")].map((e) => e.dataset.view)) : null;
  await setze(page);
  for (const v of X.ziele) {
    let ok;
    if (X.art === "dispo") {
      ok = await page.evaluate((v) => { const e = document.querySelector(`.side [data-view=${v}]`) || document.querySelector(`[data-anker="menue-eintrag-${v}"]`) || document.querySelector(`[data-anker="mobbar-${v}"]`); if (!e) return false; e.click(); return true; }, v);
    } else {
      ok = await page.evaluate((v) => { const e = document.querySelector(`[data-anker="ma-tab-${v}"]`) || (v === "antr" ? [...document.querySelectorAll("button,a")].find((b) => /Anträge/.test(b.innerText || "")) : null); if (!e) return false; e.click(); return true; }, v);
    }
    if (!ok) { aus.push({ vp: bw, p: X.p, v, fehlt: true, vorher: vorher && vorher.includes(v) }); continue; }
    await page.waitForTimeout(1800); await page.evaluate(() => scrollTo(0, 0));
    const m = await page.evaluate(MESS);
    aus.push({ vp: bw, p: X.p, v, ...m, antr: await page.evaluate(() => !!document.querySelector('[data-anker="ma-antr"]')), fehler: fehler.splice(0) });
    await page.screenshot({ path: `${OUT}/${TAG}-${bw}-${X.p}-${v}.png`, fullPage: true });
  }
  await ctx.close();
}
console.log("JSON" + JSON.stringify(aus)); await browser.close(); await server.close();
