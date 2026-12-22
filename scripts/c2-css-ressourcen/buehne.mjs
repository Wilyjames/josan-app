// ============================================================
//  PLAN 1222 · DESIGN — scène de travail : l'app montée sur un monde INVENTÉ (scripts/r33/boot-bank), tenue ouverte, pour
//  faire et refaire des captures en quelques secondes. Aucune vraie base : tout ce qui sort de 127.0.0.1 / faux hôte est coupé.
//  Démarrer : node scripts/planspiel-plan-1222/buehne.mjs --cles <clés AN, une par ligne> --dist <build à faux hôte> [--port 4599] [--an]
//  Demander : curl -s '127.0.0.1:4599/?szenen=<module.mjs>&breiten=390,1440&css=<feuille.css>&aus=<dossier>&drole=chefin'
//    le module exporte `szenen(page, { bild, breite })` ; css : posée comme stil.js le fera, sans refaire le build ; vide = AVANT.
// ============================================================
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const DIST = path.resolve(arg("dist", "dist")), FAKE = "https://bank.supabase.co", SCHALTER = "planspiel:plan_konzept_1222";
for (const f of fs.readdirSync(path.join(DIST, "assets")).filter((x) => x.endsWith(".js"))) if (/https:\/\/(?!bank\.)[a-z0-9]{20}\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8"))) { console.error("hôte Supabase réel dans le build ; arrêt"); process.exit(2); }
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const app = http.createServer((req, res) => { let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname)); if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html"); res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => app.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${app.address().port}`;
const { db } = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }), nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const karte = { ...welt0, ...Object.fromEntries(fs.readFileSync(arg("cles"), "utf8").split("\n").map((l) => l.trim()).filter(Boolean).map((k) => [k, "an"])) };
delete karte[SCHALTER]; if (process.argv.includes("--an")) karte[SCHALTER] = "an";
await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const SEITEN = new Map();
async function seite(drole, breite) {
  const k = `${drole}-${breite}`; if (SEITEN.has(k)) return SEITEN.get(k);
  const konto = KONTEN.find((x) => x.drole === drole), rest = new PgRest(db, nutzer), mobil = breite < 700;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : breite >= 1900 ? 1080 : 900 }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: mobil, isMobile: mobil, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { window.__txt = new Set(); const P = CanvasRenderingContext2D.prototype, f = P.fillText; P.fillText = function (t, ...a) { window.__txt.add(String(t)); return f.call(this, t, ...a); }; });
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
  await page.evaluate(() => { window.history.pushState({}, "", "/mein_zwilling"); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
  await page.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 }); await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 60000 });
  await page.waitForTimeout(1000); await page.ruhig(); const zu = await page.$(".pl-start:not([hidden]) .pl-zu"); if (zu) await zu.click().catch(() => {});
  SEITEN.set(k, page); return page;
}
let nr = 0;
http.createServer(async (req, res) => {
  const q = new URL(req.url, "http://x").searchParams, aus = path.resolve(q.get("aus") || "."), css = q.get("css") ? fs.readFileSync(q.get("css"), "utf8") : "";
  fs.mkdirSync(aus, { recursive: true });
  try {
    const M = await import(`${pathToFileURL(path.resolve(q.get("szenen"))).href}?${++nr}`);
    const erg = await Promise.all((q.get("breiten") || "390,1440").split(",").map(Number).map(async (breite) => {
      try {
        const page = await seite(q.get("drole") || "chefin", breite);
        await page.emulateMedia({ colorScheme: q.get("schema") || "light" });
        await page.evaluate((t) => { const alt = document.getElementById("ps1215-plan1222-probe"); if (alt) alt.remove(); if (t) { const s = document.createElement("style"); s.id = "ps1215-plan1222-probe"; s.textContent = t; document.head.appendChild(s); } window.dispatchEvent(new Event("resize")); }, css);
        page.fehler.length = 0; const r = await M.szenen(page, { breite, bild: (n) => page.screenshot({ path: path.join(aus, `${breite}-${n}.png`) }) }); return { breite, ...(r || {}), fehler: [...page.fehler] };
      } catch (e) { return { breite, abbruch: String(e).slice(0, 600) }; }
    }));
    res.end(JSON.stringify(erg, null, 1) + "\n");
  } catch (e) { res.end(String(e && e.stack) + "\n"); }
}).listen(Number(arg("port", 4599)), "127.0.0.1", () => console.log("bereit"));
