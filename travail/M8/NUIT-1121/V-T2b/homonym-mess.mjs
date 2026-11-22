const W = process.argv[2];
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const page = await (await browser.newContext()).newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto(basis + "/?dev=ma&welt=ma"); await page.waitForTimeout(2000);
const r = await page.evaluate(async () => {
  const bf = await import("/src/data/backendFlag.js"), mod = await import("/src/modules/maHeute/sakraAushangMaId.js"), an = await import("/src/modules/anschlaege/logic.js");
  const NAME = "Pit Erdacht"; const leer = () => Array.from({ length: 7 }, () => ({}));
  const t = leer(); t[0] = { uhrzeit: "07:00-16:00", kunde: "Kunde Ausgedacht" }; const ti = leer().map(() => ""); ti[0] = "Baustelle Erdacht";
  const pd = (p) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === 0 ? p : {})) });
  const data = { weeks: [{ tag: "23.11-29.11.26", monday: new Date("2026-11-23T00:00:00.000Z").toISOString(), blocks: [{ titles: ti, days: t, pers: [pd({ gemeldet: NAME, maId: "erd-s", funktion: "150 SA" }), pd({ gemeldet: NAME, maId: "erd-n", funktion: "100 SI" })] }] }], stammdaten: { mitarbeiter: [{ id: "erd-s", name: NAME }, { id: "erd-n", name: NAME }] } };
  const aushang = { id: "x1", zielgruppe: "sakra", titel: "Nur für Sakras (erfunden)" };
  const sieht = (maId) => an.sichtbarFuer(aushang, an.leserTokens({ istSakra: mod.sakraAushangIstSakra(data, NAME, maId) }));
  const aus = {};
  for (const [z, k] of [["AUS", null], ["nur_1121", { "ma:sakra_maid_1121": "an" }], ["beide_AN", { "ma:sakra_maid_1121": "an", "ma:sakra_aushang_maid_1122": "an" }]]) {
    bf._readFromFuerBank(k); aus[z] = { sakra_sieht: sieht("erd-s"), homonym_sieht: sieht("erd-n"), alle_fuer_homonym: an.sichtbarFuer({ zielgruppe: "alle" }, an.leserTokens({ istSakra: mod.sakraAushangIstSakra(data, NAME, "erd-n") })) };
  }
  return aus;
});
console.log("JSON" + JSON.stringify(r)); await browser.close(); await server.close();
