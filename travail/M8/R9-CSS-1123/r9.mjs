const W = process.argv[2], CARTE = process.argv[3];
const fs = await import("node:fs");
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8")); const basisKarte = { ...prod, "geraet:berechtigungen": "an" };
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const out = { blockiert: 0, prodGeraet: prod["geraet:berechtigungen"] ?? null };
for (const [modus, karte] of [["AUS", basisKarte], ["AN", { ...basisKarte, "ui:geraet_rechte_raster_1123": "an" }]]) {
  for (const [w, h] of [[2560, 1080], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 100)));
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); out.blockiert++; return r.abort(); });
    await page.goto(basis + "/?demo"); await page.waitForTimeout(3000);
    const r = await page.evaluate(async ({ karte, w }) => {
      const bf = await import("/src/data/backendFlag.js"); bf._readFromFuerBank(karte);
      const React = await import("/node_modules/.vite/deps/react.js").catch(() => import("react"));
      const RD = await import("/node_modules/.vite/deps/react-dom_client.js").catch(() => import("react-dom/client"));
      const G = (await import("/src/modules/geraet/GeraeteBerechtigungen.jsx")).default;
      const host = document.createElement("div"); host.className = "card"; host.style.cssText = `position:fixed;left:0;top:0;z-index:99999;background:#fff;padding:16px;width:${w >= 1000 ? 640 : w - 32}px`;
      document.body.appendChild(host); (RD.createRoot || RD.default.createRoot)(host).render((React.createElement || React.default.createElement)(G, {}));
      await new Promise((res) => setTimeout(res, 2000));
      const zeilen = [...host.querySelectorAll('[data-anker="geraet.berechtigung"]')].map((li) => {
        const r0 = li.getBoundingClientRect(), lab = li.querySelector(".lnp-label").getBoundingClientRect(), chip = li.querySelector(".wchip").getBoundingClientRect(), b = li.querySelector("button");
        const bb = b ? b.getBoundingClientRect() : null;
        return { z: li.dataset.zustand, chipX: Math.round(chip.left - r0.left), btnX: bb ? Math.round(bb.left - r0.left) : null, labelMitteY: Math.round(lab.top + lab.height / 2 - r0.top), chipMitteY: Math.round(chip.top + chip.height / 2 - r0.top), btnMitteY: bb ? Math.round(bb.top + bb.height / 2 - r0.top) : null, btnW: bb ? Math.round(bb.width) : null };
      });
      return { klasse: host.querySelector("ul").className, zeilen, ueberlauf: host.scrollWidth > host.clientWidth };
    }, { karte, w });
    const xs = (k) => [...new Set(r.zeilen.map((z) => z[k]))];
    out[`${modus}-${w}`] = { klasse: r.klasse, zustand: r.zeilen.map((z) => z.z), chipX: xs("chipX"), btnX: xs("btnX"), versatzLabelChip: r.zeilen.map((z) => z.chipMitteY - z.labelMitteY), btnW: xs("btnW"), ueberlauf: r.ueberlauf, fehler };
    await ctx.close();
  }
}
console.log(JSON.stringify(out, null, 1)); await browser.close(); await server.close();
