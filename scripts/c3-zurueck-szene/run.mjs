import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
const W = "/home/user/josan-app";
const Z = JSON.parse(fs.readFileSync(W + "/src/modules/planspiel1215/lesen/innen/zuordnung.gen.json", "utf8"));
const erst = {}; for (const [id, v] of Object.entries(Z.elemente)) if (v.domaene && !erst[v.domaene]) erst[v.domaene] = id;
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const out = [];
const doms = (process.env.DOMS || "kraftstoff,mitarbeiter,baustelle,wochenplan,berichte,signale,qm,zwilling,profil,fuhrpark").split(",");
for (const v of (process.env.VARIANTEN || "0,univers,nurbild").split(",")) for (const d of doms) for (const breite of [390]) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 } }); const p = await ctx.newPage();
  const fehler = []; p.on("pageerror", (e) => fehler.push(e.message));
  await p.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  const qs = v === "univers" ? "univers=1" : v === "nurbild" ? "univers=1&nurbild=1" : "";
  await p.goto(`${basis}/scripts/c3-zurueck-szene/szene.html?${qs}`, { timeout: 120000 });
  await p.waitForFunction(() => window.BEREIT === true, null, { timeout: 120000 });
  const ok = await p.evaluate((id) => window.OEFFNEN(id), erst[d]);
  await p.waitForTimeout(1500);
  const ebene = () => p.evaluate(() => { const x = document.querySelector("[data-ebene]"); return x ? +x.getAttribute("data-ebene") : null; });
  const r = { v, d, start: erst[d], ok, ebene0: await ebene() };
  const zur = p.locator("button", { hasText: "Zurück" });
  r.zurueckZahl = await zur.count();
  // 1) un niveau de plus : le premier lien cliquable vers un autre intérieur (Liste) ; en Bild, d'abord une maison puis son lien
  let link = p.locator("button.pi-link:visible").first();
  if (!(await link.count())) { if (v === "nurbild") { const qn = p.locator("svg g[style*='cursor']").first(); if (await qn.count()) { await qn.dispatchEvent("click").catch(() => {}); await p.waitForTimeout(400); r.quartier = 1; } }
      const haus = p.locator('[role="button"]:visible').first(); r.haeuser = await p.locator('[role="button"]').count(); if (await haus.count()) { await haus.dispatchEvent("click").catch(() => {}); await p.waitForTimeout(500); r.fiche = await p.locator(".pu-fiche").count(); link = p.locator("button.pi-link:visible").first(); } }
  r.link = await link.count();
  if (r.link) { r.linkText = (await link.textContent()).slice(0, 30); await link.click({ timeout: 3000 }).catch((e) => { r.linkErr = String(e.message).slice(0, 80); }); await p.waitForTimeout(1200); }
  r.ebene1 = await ebene();
  // 2) Zurück (le premier visible et actif) : doit redescendre d'un niveau
  const z = p.locator("button:visible", { hasText: "Zurück" }).first();
  r.zDisabled = (await z.count()) ? await z.isDisabled() : null;
  if (await z.count()) { await z.click({ timeout: 3000 }).catch((e) => { r.zErr = String(e.message).slice(0, 120); }); await p.waitForTimeout(1000); }
  r.ebene2 = await ebene();
  // 3) Zurück au niveau 0 → la ville
  const z0 = p.locator("button:visible", { hasText: "Zurück" }).first();
  if (await z0.count()) { await z0.click({ timeout: 3000 }).catch((e) => { r.z0Err = String(e.message).slice(0, 120); }); await p.waitForTimeout(800); }
  r.stadt = await p.evaluate(() => window.STADT); r.ebene3 = await ebene();
  r.fehler = fehler.slice(0, 2);
  out.push(r); console.log(JSON.stringify(r));
  await ctx.close();
}
fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
await browser.close(); await server.close();
