// AUDIT-3 16.12 — écran « Mein digitaler Zwilling » au téléphone (390×844), CPU ×4, serveur vite de BANC (bancOhneProd), ?dev=dispo.
// usage : node scripts/audit-1216/tel-zwilling.mjs [chefin|master|einsatzleiter]
// Deux ouvertures : la 1re (modules froids, servis un par un par vite dev : PESSIMISTE) et la 2e (modules chauds :
// le coût de RENDU seul). Puis l'onglet Planspiel (la ville, ≈ 4 Mo) jusqu'à PL_BEREIT, et le CPU 10 s plus tard
// (la ville qui tourne encore) puis 10 s après être revenu sur un autre onglet.
import path from "node:path"; import { createRequire } from "node:module";
const app = process.cwd(); const profil = process.argv[2] || "chefin";
const KNOPF = { chefin: "Geschäftsführung", master: "Administrator", einsatzleiter: "Einsatzleitung" };
const { chromium } = createRequire(import.meta.url)("playwright");
const { createServer } = await import(createRequire(path.join(app, "package.json")).resolve("vite"));
const server = await createServer({ root: app, configFile: path.join(app, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false, watch: { ignored: ["**/*"] } } });
await server.listen(); const url = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const aus = { profil };
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" && !r.request().url().includes(":9/") ? r.continue() : r.abort()));
  let rpc = 0; page.on("request", (q) => { if (q.url().includes(":9/")) rpc++; });
  await page.goto(`${url}/?dev=dispo`, { timeout: 240000 });
  const knopf = page.getByRole("button", { name: new RegExp("^" + KNOPF[profil]) }).first(); await knopf.waitFor({ timeout: 240000 });
  await page.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); },
    { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "concept:planspiel_1215": "an", "zwilling:ein_zustand_1213": "an" });
  await knopf.click();
  const c = await ctx.newCDPSession(page); await c.send("Performance.enable");
  const met = async () => Object.fromEntries((await c.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  const nav = page.getByRole("button", { name: /^Mein digitaler Zwilling/ }).first(); await nav.waitFor({ timeout: 240000 });
  await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const oeffnen = async (n) => {
    const a = await met(); const r0 = rpc; const t = Date.now(); await nav.evaluate((el) => el.click());
    await page.waitForFunction(() => document.querySelectorAll("main *, [role=main] *, #root *").length > 50, null, { timeout: 120000 });
    let dom = -1, still = 0; while (still < 3) { await page.waitForTimeout(250); const d = await page.evaluate(() => document.getElementsByTagName("*").length); still = d === dom ? still + 1 : 0; dom = d; }
    const z = await met();
    aus[n] = { mur_ms: Date.now() - t - 750, script_ms: Math.round((z.ScriptDuration - a.ScriptDuration) * 1000), layout_ms: Math.round((z.LayoutDuration - a.LayoutDuration + z.RecalcStyleDuration - a.RecalcStyleDuration) * 1000), dom, lesungen_versucht: rpc - r0 };
  };
  await oeffnen("zwilling_1");
  aus.gesten = await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-geste]")].map((e) => e.getAttribute("data-geste")))].filter((g) => /planspiel|reiter/.test(g)).slice(0, 12));
  aus.navs = await page.evaluate(() => [...document.querySelectorAll("button[data-view]")].map((e) => e.getAttribute("data-view")).slice(0, 30));
  const zurueck = page.locator("button[data-view]").first();
  if (await zurueck.count()) { await zurueck.evaluate((el) => el.click()); await page.waitForTimeout(1500); await oeffnen("zwilling_2"); }
  const reiter = page.locator('[data-geste="planspiel-reiter-planspiel"]');
  if (await reiter.count()) {
    const a = await met(); const t = Date.now(); await reiter.first().click();
    await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 240000 });
    const z = await met(); aus.planspiel = { bereit_ms: Date.now() - t, script_ms: Math.round((z.ScriptDuration - a.ScriptDuration) * 1000), heap_mb: Math.round(z.JSHeapUsedSize / 1048576) };
    const b1 = await met(); await page.waitForTimeout(10000); const b2 = await met();
    aus.planspiel.cpu_10s_offen_ms = Math.round((b2.TaskDuration - b1.TaskDuration) * 1000);
    const anderer = page.locator('[data-geste^="planspiel-reiter-"]:not([data-geste="planspiel-reiter-planspiel"])').first();
    if (await anderer.count()) { await anderer.click(); await page.waitForTimeout(1000); const c1 = await met(); await page.waitForTimeout(10000); const c2 = await met();
      aus.planspiel.cpu_10s_nach_verlassen_ms = Math.round((c2.TaskDuration - c1.TaskDuration) * 1000); aus.planspiel.laeuft_noch = await page.evaluate(() => !!window.PL_LAEUFT); }
  }
} catch (e) { aus.fehler = String(e.message || e).slice(0, 200); }
finally { await browser.close(); await server.close(); }
console.log(JSON.stringify(aus, null, 1));
