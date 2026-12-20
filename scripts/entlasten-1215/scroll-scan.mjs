// Relevé du défilement : chaque vue d'un profil, à une largeur donnée, clé AUS ou AN (env ENTLASTEN=an).
// Mesure : le document défile-t-il quand le contenu dépasse ? débordement horizontal ? conteneurs qui rognent
// (overflow hidden/clip, contenu plus haut que la boîte) ? Monde factice du harnais ?dev=dispo, carte prod + train.
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const karte = JSON.parse(fs.readFileSync(process.env.KARTE || "/home/user/bus/travail/M4/controle/carte-prod-zpkey-plus5.json", "utf8"));
for (const k of ["hotfix:machbarkeit_paar_1215", "hotfix:lesbar_1215", "hotfix:regler_messung_1215"]) karte[k] = "an";
delete karte["rechte:menue_erst_nach_tabelle"];   // le monde factice n'a pas de table role_permissions : sans cela, le menu reste vide
if (process.env.ENTLASTEN) karte["hotfix:entlasten_1215"] = process.env.ENTLASTEN;
const kartePlugin = { name: "karte-banc", enforce: "post", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  return null; } };
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [kartePlugin] });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const [profil, breite, hoehe] = [process.argv[2] || "Geschäftsführung", Number(process.argv[3] || 1440), Number(process.argv[4] || 900)];
const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce" });
const page = await ctx.newPage();
await page.clock.install({ time: new Date("2026-12-15T14:30:00+01:00") });
await page.addInitScript((k) => { window.__KARTE__ = k; }, karte);
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto(basis + "/?dev=dispo");
await page.getByText(profil, { exact: true }).first().click({ timeout: 120000 });
await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
await page.waitForTimeout(3000);
const views = await page.evaluate(() => [...document.querySelectorAll(".side [data-view]")].map((b) => b.dataset.view));
const out = [];
for (const v of views) {
  await page.evaluate((v) => { const b = document.querySelector(`.side [data-view="${v}"]`); if (b) b.click(); window.scrollTo(0, 0); }, v);
  await page.waitForTimeout(2200);
  const m = await page.evaluate(() => {
    const se = document.scrollingElement; const clip = [];
    for (const el of document.querySelectorAll("main *, .content *")) {
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      if (r.width < 120 || r.height < 120) continue;
      if ((cs.overflowY === "hidden" || cs.overflowY === "clip") && el.scrollHeight > el.clientHeight + 40 && !el.closest("[hidden]"))
        clip.push(`${el.tagName.toLowerCase()}${el.dataset.anker ? "[" + el.dataset.anker + "]" : ""}.${String(el.className || "").split(" ")[0]} ${el.clientHeight}/${el.scrollHeight}`);
    }
    const vor = se.scrollTop; se.scrollTop = 600; const nach = se.scrollTop; se.scrollTop = vor;
    return { sh: se.scrollHeight, ch: se.clientHeight, sw: se.scrollWidth, iw: innerWidth, scrollt: nach > 0, clip: clip.slice(0, 4) };
  });
  const lang = m.sh > m.ch + 10;
  out.push({ v, ...m, ok: (!lang || m.scrollt) && m.sw <= m.iw });
}
console.log(JSON.stringify({ profil, breite, hoehe, views: out }));
await browser.close(); await server.close();
