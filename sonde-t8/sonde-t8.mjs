// Sonde T8 · build de PRODUCTION (index.html + zz-harness.html = vrai OfflineLeiste + FrageHost), vite preview, VRAI /sw.js.
// Chargé deux fois en ligne (le SW prend la main), puis réseau COUPÉ (ctx.setOffline) : les deux gestes spur_zu_gross,
// menés jusqu'au bout, et l'échec forcé de « Kollege » (kontoId qui jette au moment de verwerfen).
import { chromium } from "/home/user/josan-app/node_modules/playwright/index.mjs";
const BASE = process.argv[2]; const b = await chromium.launch(); const out = {};
const st = (p) => p.evaluate(() => ({ dl: window.__dl, meldung: [...document.querySelectorAll(".off-wartend[role=status], [role=status]")].map((e) => e.innerText).join(" | ").slice(0, 200) || null,
  boite: (document.querySelector("[role=dialog], [role=alertdialog]") || {}).innerText?.replace(/\s+/g, " ").slice(0, 200) || null,
  file: localStorage.getItem("ausstand:schreiben") || "", err: document.getElementById("err")?.textContent || null, log: window.__log, panne: window.__panne ?? null }));
for (const fall of ["datei", "kollege", "kollege_echec", "datei_echec_apres_fichier"]) {
  const ctx = await b.newContext(); const p = await ctx.newPage(); const netz = [];
  await ctx.route("**/*", (r) => (/^https?:\/\/(127\.0\.0\.1|localhost)/.test(r.request().url()) ? r.continue() : r.abort()));
  p.on("requestfailed", (r) => netz.push("FAILED " + r.url().replace(BASE, "")));
  await p.addInitScript(() => { Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }); });
  await p.goto(BASE + "/zz-harness.html", { waitUntil: "load" }); await p.waitForTimeout(3000);
  await p.reload({ waitUntil: "load" }); await p.waitForTimeout(4000);
  const sw = await p.evaluate(() => !!navigator.serviceWorker?.controller);
  await ctx.setOffline(true); await p.waitForTimeout(300);
  const reseauCoupe = await p.evaluate(async () => { try { await fetch("/assets/__sonde_inexistant.js?x=" + Math.random(), { cache: "no-store" }); return false; } catch { return true; } });
  const knopf = fall.startsWith("datei") ? "Meine Version als Datei sichern" : "Version des Kollegen behalten";
  await p.getByRole("button", { name: knopf }).first().click(); await p.waitForTimeout(1500);
  const vor = await st(p); let nach = null;
  if (vor.boite) {
    if (fall.endsWith("echec") || fall === "datei_echec_apres_fichier") await p.evaluate(() => { const h = Set.prototype.has; window.__panne = 0; Set.prototype.has = function (v) { if (v === "kollision") { window.__panne++; throw new Error("sonde T8 : panne forcée"); } return h.call(this, v); }; });
    await p.locator("textarea, input[type=text]").last().fill("sonde T8");
    await p.getByRole("dialog").getByRole("button", { name: "Version des Kollegen behalten" }).click().catch(async () => { await p.locator("button", { hasText: "Version des Kollegen behalten" }).last().click(); });
    await p.waitForTimeout(1500); nach = await st(p);
  }
  out[fall] = { sw, reseauCoupe, vor: { ...vor, file: vor.file.includes("state:t7") }, nach: nach && { ...nach, file: nach.file.includes("state:t7") }, netz: netz.slice(0, 4) };
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1)); await b.close();
