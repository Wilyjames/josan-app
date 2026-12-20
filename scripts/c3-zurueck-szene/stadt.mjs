// P-INNEN-RELEVE · Zurück dans la VRAIE ville de la scène du dépôt (host/__tests__/browser/planspiel.html, données inventées), clé
// univers ajoutée à la volée (réponse du module de scène réécrite dans le navigateur, aucun fichier changé). Aucun accès à la prod.
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
const W = "/home/user/josan-app";
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const out = []; const PATCH = {};
const IDS = (process.env.IDS || "abl.tank_beleg_fehlt,abl.abwesenheit_ersatz,ma.band,abl.ln_anforderung,abl.fahrzeug").split(",");
for (const v of (process.env.VARIANTEN || "0,univers,nurbild").split(",")) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  const fehler = []; p.on("pageerror", (e) => fehler.push(e.message.slice(0, 120)));
  await p.route("**/*", async (r) => {
    const u = new URL(r.request().url()); if (u.hostname !== "127.0.0.1") return r.abort();
    if (v !== "0" && u.pathname.endsWith("/browser/planspiel.jsx")) {
      const res = await r.fetch(); let body = await res.text();
      const extra = `"concept:planspiel_innen_univers_1220": "an",${v === "nurbild" ? ' "fix:planspiel_innen_nur_bild_1220": "an",' : ""} `;
      const vor = body.length; body = body.replace(/(const karte = q\.get\("an"\) === "1" \? \{)/, `$1 ${extra}`); const n = body.length - vor;
      PATCH[v] = n; return r.fulfill({ response: res, body, headers: { ...res.headers(), "x-patch": String(n) } });
    }
    return r.continue();
  });
  await p.goto(`${basis}${SEITE}?p=chefin&an=1&bau=1&design=1&innen=1&ablauf=1`, { timeout: 120000 });
  await p.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await p.click('[data-geste="planspiel-reiter-planspiel"]');
  await p.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await p.waitForTimeout(800);
  for (const id of IDS) {
    const r = { v, id };
    r.auf = await p.evaluate((i) => !!(window.PL_SEITE && window.PL_SEITE.innen && window.PL_SEITE.innen(i)), id);
    await p.waitForTimeout(1500);
    const ebene = () => p.evaluate(() => { const x = document.querySelector(".pl-innen [data-ebene]"); return x ? +x.getAttribute("data-ebene") : null; });
    r.e0 = await ebene(); r.patch = PATCH[v]; r.univers = await p.locator(".pl-innen [data-univers]").count();
    let link = p.locator(".pl-innen button.pi-link:visible").first();
    if (!(await link.count())) { const h = p.locator('.pl-innen [role="button"]:visible').first(); if (await h.count()) { await h.dispatchEvent("click"); await p.waitForTimeout(400); link = p.locator(".pl-innen button.pi-link:visible").first(); } }
    if (await link.count()) { r.link = (await link.textContent()).slice(0, 24); await link.click({ timeout: 3000 }).catch((e) => { r.linkErr = e.message.slice(0, 80); }); await p.waitForTimeout(1500); }
    r.e1 = await ebene();
    for (let i = 0; i < 3; i++) {
      const z = p.locator(".pl-innen button:visible", { hasText: "Zurück" }).first();
      if (!(await z.count())) break;
      const vorher = await ebene();
      const dis = await z.isDisabled();
      await z.click({ timeout: 3000 }).catch((e) => { r["zErr" + i] = e.message.slice(0, 160); });
      await p.waitForTimeout(1000);
      r["z" + i] = `${vorher}->${await ebene()}${dis ? " (disabled)" : ""}`;
      if (await ebene() === null) break;
    }
    r.offen = await p.locator(".pl-innen").count();
    if (r.offen) await p.keyboard.press("Escape").catch(() => {});
    out.push(r); console.log(JSON.stringify(r));
  }
  console.log("fehler", v, JSON.stringify(fehler.slice(0, 3)));
  await ctx.close();
}
fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
await browser.close(); await server.close();
