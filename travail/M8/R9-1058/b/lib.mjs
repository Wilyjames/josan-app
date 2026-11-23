export async function start(W) {
  const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
  const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
  const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
  const browser = await chromium.launch(); return { server, basis, browser, blockiert: 0 };
}
export async function seite(env, w, h, profil, karte) {
  const ctx = await env.browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); env.blockiert++; return r.abort(); });
  await page.addInitScript(() => { window.__schreib = []; window.__mess = false; const set = Storage.prototype.setItem, rm = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { if (window.__mess) window.__schreib.push(k); return set.call(this, k, v); };
    Storage.prototype.removeItem = function (k) { if (window.__mess) window.__schreib.push(k); return rm.call(this, k); }; });
  await page.goto(env.basis + "/?demo=dispo"); await page.waitForTimeout(6000);
  await page.evaluate(async (karte) => { const bf = await import("/src/data/backendFlag.js"); bf._readFromFuerBank(karte); }, karte);
  await page.getByText(profil, { exact: true }).first().click(); await page.waitForTimeout(5000);
  return { ctx, page, fehler };
}
export async function geh(page, v) {
  await page.evaluate((v) => { history.pushState({ josanOrt: "/" + v }, "", "/" + v + "?demo=dispo"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/" + v } })); }, v);
  await page.waitForTimeout(3500);
}
// le haut d'écran : de la bande (ou du haut du main) au premier contenu (première barre .seg2 visible du Bereich)
export async function oben(page, rootSel, inhaltSel) {
  return page.evaluate(([rootSel, inhaltSel]) => {
    const vis = (e) => e && e.getBoundingClientRect().height > 0;
    const band = document.querySelector("section.zentrale"); const root = document.querySelector(rootSel);
    const inh = [...document.querySelectorAll(inhaltSel)].find(vis);
    const sy = window.scrollY; const top = (e) => Math.round(e.getBoundingClientRect().top + sy);
    const hh = (e) => Math.round(e.getBoundingClientRect().height);
    const gross = [...document.querySelectorAll(".mod-kopf, .mod-bereiche")].filter(vis).map((e) => ({ k: e.className.split(" ")[0], h: hh(e) }));
    return { band: band ? { h: hh(band), kompakt: band.getAttribute("data-kompakt"), pastillen: [...band.querySelectorAll(".zentrale-glied")].map((b) => b.innerText.split("\n")[0] + (b.classList.contains("an") ? "*" : "")) } : null,
      root: !!root, gross, inhaltTop: inh ? top(inh) : null, inhalt: inh ? inh.className : null, bandTop: band ? top(band) : null,
      vorInhalt: (band && inh) ? top(inh) - top(band) : null };
  }, [rootSel, inhaltSel]);
}
