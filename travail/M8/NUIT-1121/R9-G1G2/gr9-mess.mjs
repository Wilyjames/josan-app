import fs from "node:fs";
const [,, W, OUT, KARTE, TAG] = process.argv;
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const roh = JSON.parse(fs.readFileSync(KARTE, "utf8")); const BASE = process.env.OHNE_KARTE ? {} : { ...(roh.read_from || roh), "gf:abteilung_steuerung_1119": "an" };
const G1 = ["team:machat_glocke_gelesen_1121", "zeitbefund:ist_abweichung_glocke_1121", "zeitbefund:ist_abweichung_ok_refus_1121"];
const G2 = ["bestaetigung:gehalten_chatzeile_1121", "bestaetigung:gehalten_glocke_erledigt_1121", "bestaetigung:gehalten_woche_glocke_1121", "bestaetigung:zuruecknehmen_refus_bleibt_1121", "durchfuehrung:plan_tor_1121", "ma:refus_glocke_msgs_1121", "team:gesendet_zurueckziehen_1121"];
const an = (ks) => Object.fromEntries(ks.map((k) => [k, "an"]));
const ZUST = { AUS: BASE, G1: { ...BASE, ...an(G1) }, G1G2: { ...BASE, ...an(G1), ...an(G2) } };
const browser = await chromium.launch(); const aus = [];
const MESS = () => { const main = document.querySelector("main") || document.querySelector("#root") || document.body;
  const s = [...main.querySelectorAll(".sec,[data-anker]")].filter((e) => e.getBoundingClientRect().height > 0).slice(0, 80).map((e) => (e.dataset.anker || e.className.toString().split(" ")[0]) + "@" + Math.round(e.getBoundingClientRect().top + scrollY) + "/" + Math.round(e.getBoundingClientRect().height));
  return { H: document.documentElement.scrollHeight, hs: document.documentElement.scrollWidth - innerWidth, n: s.length, sig: s.join(" "), text: (main.innerText || "").length }; };
const PROFILE = [
  { p: "einsatzleitung", url: "/?dev=dispo&welt=komm", login: "Einsatzleitung", ziele: ["cockpit", "durchfuehrung", "unbest"], art: "dispo" },
];
for (const [bw, bh] of [[2560, 1080], [390, 844]]) for (const P of PROFILE) {
  const ctx = await browser.newContext({ viewport: { width: bw, height: bh }, deviceScaleFactor: 1, ...(bw < 600 ? { hasTouch: true, isMobile: true } : {}), reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push("PE " + String(e.message).slice(0, 120))); page.on("console", (m) => { if (m.type() === "error") fehler.push("CE " + m.text().slice(0, 120)); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(basis + P.url);
  if (P.art === "dispo") { await page.getByText(P.login, { exact: true }).first().click({ timeout: 240000 }); await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 }); }
  else await page.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 240000 });
  await page.waitForTimeout(1500);
  for (const [z, karte] of Object.entries(ZUST)) {
    await page.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, karte);
    for (const v of P.ziele) {
      const n0 = fehler.length;
      if (P.art === "dispo") { const ok = await page.evaluate((v) => { const e = document.querySelector(`.side [data-view=${v}]`); if (!e) return false; e.click(); return true; }, v); if (!ok) { aus.push({ vp: `${bw}`, p: P.p, z, v, fehlt: true }); continue; } }
      else { const ok = await page.evaluate((v) => { const e = document.querySelector(`[data-anker="ma-tab-${v}"]`); if (!e) return false; e.click(); return true; }, v); if (!ok) { aus.push({ vp: `${bw}`, p: P.p, z, v, fehlt: true }); continue; } }
      await page.waitForTimeout(1600); await page.evaluate(() => scrollTo(0, 0));
      const m = await page.evaluate(MESS);
      aus.push({ vp: `${bw}`, p: P.p, z, v, ...m, fehler: fehler.slice(n0) });
      await page.screenshot({ path: `${OUT}/${TAG}-${bw}-${P.p}-${v}-${z}.png` });
    }
  }
  await ctx.close();
}
console.log("JSON" + JSON.stringify(aus)); await browser.close(); await server.close();
