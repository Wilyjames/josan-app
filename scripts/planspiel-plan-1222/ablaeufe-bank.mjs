// PLAN 1222 · ABLÄUFE — captures 390 et 1440 des vues (donnée inventée, faux hôte, tout l'extérieur coupé) et contrôles au navigateur.
//  node scripts/planspiel-plan-1222/ablaeufe-bank.mjs <dossier des captures>
import fs from "node:fs"; import path from "node:path";
import { createServer } from "vite"; import { chromium } from "playwright"; import react from "@vitejs/plugin-react";
process.env.VITE_SUPABASE_URL = "https://bank.supabase.co"; process.env.VITE_SUPABASE_ANON_KEY = "bank";
const aus = path.resolve(process.argv[2] || "."); fs.mkdirSync(aus, { recursive: true });
const HTML = '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bank</title><body style="margin:0"><div class="ps1215"><div class="pl pl-in-app" data-plan1222 style="padding:1rem;min-height:100vh;background:var(--psd-grund);font-family:Inter,system-ui,sans-serif"><div id="wurzel"></div></div></div><script type="module" src="/scripts/planspiel-plan-1222/ablaeufe-bank.jsx"></script></body></html>';
const srv = await createServer({ configFile: false, logLevel: "error", cacheDir: path.join(aus, ".vite"), optimizeDeps: { entries: ["scripts/planspiel-plan-1222/ablaeufe-bank.jsx"] }, server: { port: 0, host: "127.0.0.1", watch: null }, plugins: [react(), { name: "bank", configureServer(s) { s.middlewares.use((rq, rs, w) => { if (!rq.url.startsWith("/bank")) return w(); rs.setHeader("content-type", "text/html"); s.transformIndexHtml(rq.url, HTML).then((h) => rs.end(h)); }); } }] });
await srv.listen(); const basis = `http://127.0.0.1:${srv.httpServer.address().port}`;
const browser = await chromium.launch(), fehler = [];
const BILDER = [["uebersicht", "", null], ["probleme", "platz=kopf", '[data-teil="probleme"]'], ["zwilling", "platz=kopf", '[data-teil="zwilling"]'], ["fahrplan", "platz=abhaengigkeiten", null], ["ketten", "platz=abhaengigkeiten", '[role="tab"]:nth-of-type(2)'], ["fiche", "platz=fiche&wahl=vorgang.v5", null], ["nicht-gelesen", "ungelesen", null]];
async function szene(breite, [name, q, klick]) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin", locale: "de-DE" }), page = await ctx.newPage();
  await page.route("**/*", (r) => (r.request().url().startsWith(basis) ? r.continue() : r.abort()));
  page.on("pageerror", (e) => fehler.push(`${breite} ${name}: ${e.message}`)); page.on("console", (m) => m.type() === "error" && !/ERR_FAILED/.test(m.text()) && fehler.push(`${breite} ${name}: ${m.text().slice(0, 200)}`));
  await page.goto(`${basis}/bank?${q}`); await page.waitForSelector("#wurzel section, #wurzel .pab-fiche", { timeout: 60000 }); await page.waitForTimeout(400);
  if (klick) { await page.click(klick); await page.waitForTimeout(200); }
  await page.screenshot({ path: path.join(aus, `ablaeufe-${name}-${breite}.png`), fullPage: name !== "fahrplan" || breite < 700 });
  const mass = await page.evaluate(() => ({ quer: document.documentElement.scrollWidth - innerWidth, klein: [...document.querySelectorAll("#wurzel button")].filter((b) => b.getBoundingClientRect().height < 40).length, schrift: Math.min(...[...document.querySelectorAll("#wurzel *")].filter((e) => e.textContent.trim()).map((e) => parseFloat(getComputedStyle(e).fontSize))) }));
  if (name === "uebersicht") {
    const lage = () => page.evaluate(() => [...document.querySelectorAll(".pab-strecken .pab-vorgang")].map((b) => [b.querySelector(".pab-name").textContent, b.querySelector(".pab-strecke").style.getPropertyValue("--ort")].join("|")));
    const vor = await lage(); await page.evaluate(() => window.weiter()); await page.waitForTimeout(200); const nach = await lage();
    mass.bewegt = nach.filter((x) => !vor.includes(x)); mass.satz = await page.textContent(".pab-meldung");
  }
  await ctx.close(); return { name, breite, ...mass };
}
const erg = [];   // la première scène chauffe le serveur await szene(1440, BILDER[0]); fehler.length = 0;
for (const b of BILDER) erg.push(...await Promise.all([390, 1440].map((w) => szene(w, b))));
for (const e of erg) console.log(JSON.stringify(e)); console.log("Fehler:", fehler.length ? fehler : 0);
await browser.close(); await srv.close(); fs.rmSync(path.join(aus, ".vite"), { recursive: true, force: true }); process.exit(fehler.length ? 1 : 0);
