// Zurück dans les montages (Quartiere, Zentrale) de la vraie ville de la scène (?montage=1), univers AN ou non. Données inventées.
import { createServer } from "vite";
import { chromium } from "playwright";
const W = "/home/user/josan-app", SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port; const browser = await chromium.launch();
for (const v of ["0", "univers"]) {
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await p.route("**/*", async (r) => { const u = new URL(r.request().url()); if (u.hostname !== "127.0.0.1") return r.abort();
    if (v !== "0" && u.pathname.endsWith("/browser/planspiel.jsx")) { const res = await r.fetch(); const body = (await res.text()).replace(/(const karte = q\.get\("an"\) === "1" \? \{)/, '$1 "concept:planspiel_innen_univers_1220": "an",'); return r.fulfill({ response: res, body }); }
    return r.continue(); });
  await p.goto(`${basis}${SEITE}?p=chefin&an=1&bau=1&design=1&innen=1&montage=1&ablauf=1`, { timeout: 120000 });
  await p.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 }); await p.click('[data-geste="planspiel-reiter-planspiel"]');
  await p.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }); await p.waitForTimeout(1200);
  const ebene = () => p.evaluate(() => { const x = document.querySelector(".pl-innen [data-ebene]"); return x ? +x.getAttribute("data-ebene") : null; });
  const r = { v, knopf: await p.locator("[data-quartiere]").count() };
  if (r.knopf) { await p.click("[data-quartiere]"); await p.waitForTimeout(1500); r.e0 = await ebene();
    const q = p.locator(".pl-innen button:visible").filter({ hasNotText: "Zurück" }).nth(1); r.qText = (await q.textContent().catch(() => "")).slice(0, 30); await q.click().catch(() => {}); await p.waitForTimeout(1200); r.e1 = await ebene();
    for (let i = 0; i < 4; i++) { const z = p.locator(".pl-innen button:visible", { hasText: "Zurück" }).first(); if (!(await z.count())) break; const a = await ebene(); const t = await p.evaluate(() => (document.querySelector(".pl-innen") || {}).textContent?.slice(0, 0)); void t; await z.click().catch((e) => { r["err" + i] = e.message.slice(0, 100); }); await p.waitForTimeout(900); r["z" + i] = `${a}->${await ebene()}`; if (await ebene() === null) break; }
    r.offen = await p.locator(".pl-innen").count(); }
  console.log(JSON.stringify(r));
}
await browser.close(); await server.close();
