// ============================================================
//  C2-CSS-RESSOURCEN · l'entrée du Planspiel-Fassung dans l'app montée (monde INVENTÉ, scripts/r33/boot-bank, aucune
//  vraie base) : menu, plein cadre à 390, couché, tablette et ordinateur, retour (bouton, geste, Échap), adresse directe.
//  Lancer : node scripts/c2-css-ressourcen/einstieg.mjs --dist <build à faux hôte> --cles <clés AN> [--aus <dossier>]
// ============================================================
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const DIST = path.resolve(arg("dist", "dist")), FAKE = "https://bank.supabase.co";
for (const f of fs.readdirSync(path.join(DIST, "assets")).filter((x) => x.endsWith(".js"))) if (/https:\/\/(?!bank\.)[a-z0-9]{20}\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8"))) { console.error("hôte Supabase réel dans le build ; arrêt"); process.exit(2); }
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const app = http.createServer((req, res) => { let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname)); if (f.startsWith(DIST) && fs.existsSync(path.join(f, "index.html"))) f = path.join(f, "index.html"); if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html"); res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => app.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${app.address().port}`;
const { db } = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }), nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const karte = { ...welt0, ...Object.fromEntries(fs.readFileSync(arg("cles"), "utf8").split("\n").map((l) => l.trim()).filter(Boolean).map((k) => [k, "an"])) };
await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const AUSGABE = path.resolve(arg("aus", "einstieg-bilder")); fs.mkdirSync(AUSGABE, { recursive: true });
const MASSE = { "390": [390, 844, true], "quer": [844, 390, true], "tablet": [834, 1194, true], "1440": [1440, 900, false] };
async function seite(drole, mass) {
  const [w, h, mobil] = MASSE[mass], konto = KONTEN.find((x) => x.drole === drole), rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: mobil, isMobile: mobil, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); page.fehler = []; page.on("pageerror", (e) => page.fehler.push(String(e.message).slice(0, 200)));
  let offen = 0, letzte = Date.now();
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { try { const m = JSON.parse(String(roh)); if (!Array.isArray(m)) return; const [jr, ref, topic, event, p] = m; ws.send(JSON.stringify([jr, ref, topic, "phx_reply", { status: "ok", response: event === "phx_join" ? { postgres_changes: (p?.config?.postgres_changes || []).map((c, i) => ({ ...c, id: i + 1 })) } : {} }])); } catch { /* rien */ } }); });
  await ctx.route("**/*", async (route) => { const r = route.request(), url = r.url(); if (url.startsWith(APP)) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
    offen++; let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; } offen--; letzte = Date.now();
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {}); });
  page.ruhig = async (max = 10000) => { const bis = Date.now() + max; while (Date.now() < bis && !(offen === 0 && Date.now() - letzte > 500)) await page.waitForTimeout(100); };
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300);
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click()); await page.waitForSelector("nav", { timeout: 60000 }).catch(() => {}); await page.ruhig(15000);
  return page;
}
// le menu : à l'ordinateur la barre de gauche, au téléphone la feuille derrière « Mehr » ; rend null si aucune entrée n'existe
const EINTRAG = '[data-view="planspielfassung"]';
const sichtbarer = (page) => page.evaluate((s) => [...document.querySelectorAll(s)].findIndex((e) => { const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2; if (x < 0 || x > innerWidth) return false; e.scrollIntoView({ block: "center" }); const c = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2)); }), EINTRAG);
async function eintrag(page) {
  let i = await sichtbarer(page);
  for (const knopf of ['[data-anker="menue-oeffnen"]', '.mobbar button:has-text("Mehr")']) { if (i >= 0) break; const k = page.locator(knopf).first(); if (await k.isVisible().catch(() => false)) { await k.click(); await page.waitForTimeout(700); i = await sichtbarer(page); } }
  return i < 0 ? null : page.locator(EINTRAG).nth(i);
}
const lage = (page) => page.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  return { pfad: location.pathname, rahmen: r(".pfh"), seite: r(".pfh iframe"), psf: !!document.querySelector(".pfh.psf"),
    oben: document.elementFromPoint(innerWidth / 2, 4)?.tagName === "IFRAME", fuss: document.elementFromPoint(innerWidth / 2, innerHeight - 4)?.tagName === "IFRAME" };
});
const erg = [];
const pfad = (page) => page.evaluate(() => location.pathname);
const offen = (page) => page.waitForSelector(".pfh iframe", { timeout: 20000 }).then(() => true, () => false);
const zu = (page) => page.waitForSelector(".pfh", { state: "detached", timeout: 8000 }).then(() => true, () => false);
const zurApp = (page) => page.frameLocator(".pfh iframe").locator("#zurApp").click();
for (const drole of ["chefin", "master"]) for (const mass of Object.keys(MASSE)) {
  const page = await seite(drole, mass), z = { drole, mass };
  const e = await eintrag(page); z.eintrag = !!e;
  if (e) {
    // ① par le menu : la vue, son retour (navigateur et bouton de la page)
    const vorher = await pfad(page);
    await e.click(); z.offen = await offen(page); await page.waitForTimeout(800); z.lage = await lage(page);
    await page.screenshot({ path: path.join(AUSGABE, `${drole}-${mass}-offen.png`) });
    // les marges sûres d'un iPhone (encoche, barre du bas, côtés quand il est couché), que Chromium met à zéro sans cela
    const rand = mass === "390" ? { top: 47, bottom: 34, left: 0, right: 0 } : mass === "quer" ? { top: 0, bottom: 21, left: 47, right: 47 } : null;
    if (rand && drole === "chefin") {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: rand }); await page.waitForTimeout(300);
      z.mitRand = (await lage(page)).seite; await page.screenshot({ path: path.join(AUSGABE, `${drole}-${mass}-rand.png`) });
      await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: {} });
    }
    await page.goBack(); z.menueZurueck = (await zu(page)) && (await pfad(page)) === vorher;
    await (await eintrag(page)).click(); await offen(page); await page.waitForTimeout(800);
    await zurApp(page); z.menueKnopf = (await zu(page)) && (await page.waitForTimeout(400), await pfad(page)) === vorher;
    // ② par l'onglet de « Mein Zwilling » : « retour » ferme le cadre, l'écran d'en dessous reste
    await page.evaluate(() => { window.history.pushState({}, "", "/mein_zwilling"); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
    const reiter = '[data-geste="planspiel-reiter-planspiel"]';
    await page.click(reiter, { timeout: 30000 }); await offen(page); await page.waitForTimeout(800);
    await page.goBack(); z.reiterZurueck = (await zu(page)) && (await pfad(page)) === "/mein_zwilling";
    await page.click(reiter); await offen(page); await page.waitForTimeout(800);
    await zurApp(page); z.reiterKnopf = (await zu(page)) && (await page.waitForTimeout(400), await pfad(page)) === "/mein_zwilling";
    await page.goBack(); await page.waitForTimeout(700); z.keinRestEintrag = (await pfad(page)) !== "/mein_zwilling" && !(await page.locator(".pfh").count());
  }
  z.fehler = page.fehler; erg.push(z); await page.context().close();
}
{ const page = await seite("einsatzleiter", "1440"); await eintrag(page); const z = { drole: "einsatzleiter", eintragImDom: await page.locator(EINTRAG).count() };
  await page.evaluate(() => { window.history.pushState({}, "", "/planspielfassung"); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
  await page.waitForTimeout(1500); z.adresse = await page.locator(".pfh").count(); z.fehler = page.fehler; erg.push(z); await page.context().close(); }
console.log(JSON.stringify(erg, null, 1));
await browser.close(); app.close(); process.exit(0);
