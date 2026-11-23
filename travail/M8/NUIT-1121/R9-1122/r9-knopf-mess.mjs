const W = process.argv[2];
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const page = await (await browser.newContext()).newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto(basis + "/?dev=dispo&welt=komm"); await page.waitForTimeout(2500);
const r = await page.evaluate(async () => {
  const bf = await import("/src/data/backendFlag.js"); const P = await import("/src/__r9probe.jsx");
  const aus = {};
  for (const [z, k] of [["R9_aus", { "kraftstoff:rueckzahlung_ausnahme": "aus", "gf:abteilung_steuerung_unten_1122": "an", "gf:abteilung_steuerung_1119": "an" }], ["KONTRA_ein", { "kraftstoff:rueckzahlung_ausnahme": "ein", "gf:abteilung_steuerung_unten_1122": "an", "gf:abteilung_steuerung_1119": "an" }], ["absent", null]]) {
    bf._readFromFuerBank(k); const t = P.zeige(); aus[z] = { knopf: /Ausnahme gewähren/.test(t), text: t.slice(0, 60) };
  }
  return aus;
});
console.log("JSON" + JSON.stringify(r)); await browser.close(); await server.close();
