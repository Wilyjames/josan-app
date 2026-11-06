// Comparaison : bandeau monté hors ligne, réseau RÉELLEMENT coupé, les deux boutons d'une spur_zu_gross.
import { chromium } from "/home/user/josan-app/node_modules/playwright/index.mjs";
const b = await chromium.launch(); const out = {};
for (const art of ["datei", "kollege"]) {
  const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.addInitScript(() => { Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }); });
  await p.goto("http://127.0.0.1:5199/zz-harness.html"); await p.waitForTimeout(2500);
  await ctx.setOffline(true); await p.waitForTimeout(500);
  const knopf = art === "datei" ? "Meine Version als Datei sichern" : /Version des Kollegen behalten/;
  await p.getByRole("button", { name: knopf }).first().click(); await p.waitForTimeout(1200);
  out[art] = await p.evaluate(() => ({ dl: window.__dl, boite: (document.querySelector("[role=dialog]") || {}).innerText?.replace(/\s+/g, " ").slice(0, 120) || null,
    meldung: [...document.querySelectorAll(".off-wartend[role=status]")].map((e) => e.innerText).join(" | ") || null, err: document.getElementById("err")?.textContent || null }));
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1)); await b.close();
