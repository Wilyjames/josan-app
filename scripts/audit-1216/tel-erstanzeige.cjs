// AUDIT-3 16.12 — démarrage à froid au téléphone (390×844), CPU ralenti ×4, réseau « 4G » (40 ms, 9 Mbit/s), build de BANC (dist/).
// usage : npx vite preview --port 4799 --host 127.0.0.1 & ; node scripts/audit-1216/tel-erstanzeige.cjs http://127.0.0.1:4799 [passages=3]
// Hors réseau : toute requête vers un autre hôte que le serveur de banc est coupée ; service worker bloqué (cache froid).
// Mesures : premier affichage (FCP), écran de connexion utilisable, puis « repos » (le préchargement de l'app pendant la
// connexion, AuthGate) : temps, octets transférés, temps de script, plus longue tâche.
const { chromium } = require("playwright");
const url = process.argv[2]; const N = Number(process.argv[3] || 3);
(async () => {
  const b = await chromium.launch(); const runs = [];
  for (let i = 0; i < N; i++) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.route("**/*", (r) => (r.request().url().startsWith(url) ? r.continue() : r.abort()));
    const c = await ctx.newCDPSession(p);
    await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await c.send("Network.enable");
    await c.send("Network.emulateNetworkConditions", { offline: false, latency: 40, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 });
    await c.send("Performance.enable");
    await p.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(e.duration))).observe({ type: "longtask", buffered: true }); } catch {} });
    const t0 = Date.now();
    await p.goto(`${url}/`, { waitUntil: "commit" });
    await p.getByRole("button", { name: /^Anmelden/ }).first().waitFor({ timeout: 120000 });
    const tLogin = Date.now() - t0;
    const fcp = await p.evaluate(() => Math.round((performance.getEntriesByName("first-contentful-paint")[0] || {}).startTime || 0));
    const kb1 = await p.evaluate(() => Math.round(performance.getEntriesByType("resource").reduce((s, e) => s + (e.encodedBodySize || 0), 0) / 1024));
    try { await p.waitForLoadState("networkidle", { timeout: 120000 }); } catch {}
    await p.waitForTimeout(1500);
    const tRuhe = Date.now() - t0 - 1500;
    const r = await p.evaluate(() => { const res = performance.getEntriesByType("resource");
      return { kb: Math.round(res.reduce((s, e) => s + (e.encodedBodySize || 0), 0) / 1024), kb_roh: Math.round(res.reduce((s, e) => s + (e.decodedBodySize || 0), 0) / 1024), n: res.length,
        lt_max: Math.round(Math.max(0, ...window.__lt)), lt_sum: Math.round(window.__lt.reduce((s, x) => s + x, 0)) }; });
    const m = Object.fromEntries((await c.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
    runs.push({ fcp_ms: fcp, anmelden_bereit_ms: tLogin, kb_bis_anmelden: kb1, ruhe_ms: tRuhe, kb_bis_ruhe: r.kb, kb_entpackt: r.kb_roh, dateien: r.n,
      script_ms: Math.round(m.ScriptDuration * 1000), laengste_aufgabe_ms: r.lt_max, blockiert_ms: r.lt_sum, heap_mb: Math.round(m.JSHeapUsedSize / 1048576) });
    await ctx.close();
  }
  await b.close(); console.log(JSON.stringify(runs, null, 0));
})();
