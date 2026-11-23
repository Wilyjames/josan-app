const W = process.argv[2], OUT = process.argv[3], CARTE = process.argv[4];
const fs = await import("node:fs");
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const KEYS = ["fahrgemeinschaft:fahrer_nicht_selbst_1123", "stammdaten:umbenennen_plan_melden_1123"];
const an = { ...prod }; for (const k of KEYS) an[k] = "an";
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { blockiert: 0, modi: {} };
for (const [modus, karte] of [["AUS", prod], ["AN", an]]) {
  for (const [w, h] of [[2560, 1080], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
    page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 120)); });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
    await page.goto(basis + "/?demo"); await page.waitForTimeout(3000);
    const r = await page.evaluate(async (karte) => {
      const bf = await import("/src/data/backendFlag.js"); bf._readFromFuerBank(karte);
      const o = {}; const tick = () => new Promise((r) => setTimeout(r, 80));
      // d3-21 : fahrer_nicht_selbst_1123
      const F = await import("/src/modules/fahrgemeinschaft/fahrerSelbst1123.js");
      const fg = { id: "fg-t1", fahrer: { maId: "ma-fahrer-t", name: "Fahrer Fiktiv" } };
      o.d321 = { selbstOhneMaId: F.fahrerSelbstPerName(fg, { maId: null, name: "Fahrer Fiktiv" }), selbstGrossKlein: F.fahrerSelbstPerName(fg, { name: " fahrer fiktiv " }),
        mitMaId: F.fahrerSelbstPerName(fg, { maId: "ma-x", name: "Fahrer Fiktiv" }), andererName: F.fahrerSelbstPerName(fg, { name: "Mitfahrer Probe" }), ohneFahrer: F.fahrerSelbstPerName({ id: "x" }, { name: "Fahrer Fiktiv" }) };
      // n°528 : umbenennen_plan_melden_1123
      const U = await import("/src/lib/bugs947/umbenennenPlanNachziehen.js");
      const spur = { toast: [], melde: [], schreib: [] };
      const r1 = U.planNachServer({ antwort: {}, plan: { wochen: [{ tag: "2026-11-23" }, { tag: "2026-11-30" }] }, alt: "Alt Fiktiv", neu: "Neu Fiktiv", mid: "ma-t9",
        updateWeek: (t) => spur.schreib.push(t), wocheUmbenennen: () => spur.schreib.push("wu"), toast: (m, k) => spur.toast.push(k), darf: () => false, melde: (n) => { spur.melde.push(n); return Promise.resolve(); } });
      const r2 = U.planNachServer({ antwort: {}, plan: { wochen: [{ tag: "2026-11-23" }] }, alt: "Alt Fiktiv", neu: "Neu Fiktiv", mid: "ma-t9",
        updateWeek: (t) => spur.schreib.push(t), wocheUmbenennen: () => {}, toast: () => {}, darf: () => true, melde: (n) => { spur.melde.push(n); return Promise.resolve(); } });
      await tick();
      o.n528 = { nachziehenAn: U.umbenennenPlanNachziehenAn(), meldenAn: U.umbenennenPlanMeldenAn(), ohneRecht: r1.art, toast: spur.toast, melde: spur.melde, mitRecht: r2.art, schreibMitRecht: spur.schreib.length };
      return o;
    }, karte);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/G5-${modus}-${w}.png` });
    res.modi[modus + "-" + w] = { r, fehler: [...new Set(fehler)].slice(0, 6) };
    await ctx.close();
  }
}
fs.writeFileSync(OUT + "/g5.json", JSON.stringify(res, null, 1)); console.log("OK blockiert=" + res.blockiert);
await browser.close(); await server.close(); process.exit(0);
