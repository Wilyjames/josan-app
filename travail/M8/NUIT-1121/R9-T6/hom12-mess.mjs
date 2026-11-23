const W = process.argv[2];
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const b = await chromium.launch(); const page = await (await b.newContext()).newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto(basis + "/?dev=ma&mid=linus-tannreich&welt=ma"); await page.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 240000 }); await page.waitForTimeout(1500);
const r = await page.evaluate(async () => {
  const bf = await import("/src/data/backendFlag.js"); const st = await import("/src/lib/storage.js"); const z = await import("/src/modules/abwesenheit/zurueckziehenMaId.js");
  const sd0 = await st.sGet("app:stammdaten", null);
  const NAME = "Ole Ausgedacht";
  const sd = { ...(sd0 || {}), mitarbeiter: [...(((sd0 || {}).mitarbeiter) || []), { id: "erf-h1", name: NAME }, { id: "erf-h2", name: NAME }] };
  await st.sSet("app:stammdaten", sd);
  const antragH2 = { id: "erf-antrag", name: NAME, maId: "erf-h2", status: "eingereicht" };
  const antragOhne = { id: "erf-antrag-2", name: NAME, status: "eingereicht" };
  const aus = {};
  for (const [zst, k] of [["AUS", null], ["AN", { "abwesenheit:zurueckziehen_maid_1122": "an" }]]) {
    bf._readFromFuerBank(k);
    aus[zst] = {
      "H1 retire l'Antrag de H2": !(await z.zurueckziehenFicheFremd({ antrag: antragH2, maId: "erf-h1" })),
      "H2 retire SON Antrag": !(await z.zurueckziehenFicheFremd({ antrag: antragH2, maId: "erf-h2" })),
      "sans maId de session": !(await z.zurueckziehenFicheFremd({ antrag: antragH2, maId: null })),
      "Antrag sans maId, nom partagé, par H1": !(await z.zurueckziehenFicheFremd({ antrag: antragOhne, maId: "erf-h1" })),
    };
  }
  await st.sSet("app:stammdaten", sd0);   // le magasin de démo local revient à l'état d'avant
  return aus;
});
console.log("JSON" + JSON.stringify(r)); await b.close(); await server.close();
