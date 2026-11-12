// RÉÉCRITURE DÉCLARÉE (M2.chef-preuves, 12.11.2026, FEU de M2 06:29Z, ZÉRO ROUGE) : le build du banc se fait
//  avec NODE_ENV=production (sous vitest, NODE_ENV=test donnait 279 assets > MAX_ASSETS 140 et le build
//  était refusé ; mesuré sur 8ccb1e3112 : production → 134 assets, test → 279). La borne ne bouge pas.
//  Les variables VITE_SUPABASE_*_PRODUKTION sont retirées avant le build (alerte A …mr93). Le reste ne change pas.
// ============================================================
//  PARCOURS 021 (11.11.2026) — LE HARNAIS DES BANCS D'ÉCRAN.
//  Build de prod RÉEL (vite, URL Supabase factice), monde de banc local
//  (scripts/r33/boot-bank : PGlite + toutes les migrations + PgRest),
//  Chromium avec tout réseau coupé hors 127.0.0.1, compte « einsatzleiter ».
//  Lancé en processus fils par les bancs *.rouge.test.js de ce dossier :
//    TZ=UTC node src/__tests__/parcours-021-1111/_bank021.mjs <szenario>
//  (TZ=UTC : welt.mjs compte ses lundis en millisecondes ; sous Europe/Berlin
//  les semaines d'après le 25.10 tombent un dimanche. Le NAVIGATEUR, lui,
//  vit en Europe/Berlin.) Dernière ligne : `ERGEBNIS <json>`. Code 2 = banc cassé.
// ============================================================
// RÉÉCRITURE DÉCLARÉE n°2 (M2.chef-preuves, 12.11.2026, ordre de M2 07:33Z, règle A …dvpj) : ce fichier n'est
//  plus un script lancé par execFileSync. C'est un MODULE que le banc importe : Chromium est lancé DANS le
//  processus de vitest, où la garde setupFiles (src/__tests__/setup-banc-ohne-prod.mjs) le voit. Le build reste
//  une étape à part, SANS navigateur : `npx vite build` en processus enfant, NODE_ENV=production, env sans
//  VITE_SUPABASE_* ni SUPABASE_ACCESS_TOKEN. Le scénario, les routes, le faux serveur et le résultat ne changent pas.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import os from "node:os";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const ROOT = process.cwd();
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

/** Étape à part, sans navigateur : le build du banc. */
export function bauen(DIST) {
  if (fs.existsSync(path.join(DIST, "index.html"))) return;
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITE_SUPABASE_/.test(k) && k !== "SUPABASE_ACCESS_TOKEN"));
  execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir", "--logLevel", "error"], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"],
    env: { ...env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
}

/** Joue un scénario dans Chromium, DANS ce processus. Rend { …ergebnis, pageerror } ; lève une erreur sinon. */
export async function lauf(SZENARIO, DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "parcours021-dist")) {
  bauen(DIST);
  const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf" };
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  let db; try { ({ db } = await weltBauen({})); } catch (e) { (() => { throw new Error("BANK KAPUTT (welt): " + (e && e.message || e)); })(); }
  const konto = KONTEN.find((k) => k.drole === "einsatzleiter");
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  const fremd = [];
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 80)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 200)));

  const anmelden = async () => {
    await page.goto(APP, { waitUntil: "load" }); await page.waitForSelector("input[type=email]", { timeout: 120000 });
    await page.getByText("Disposition", { exact: true }).first().click();
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav", { timeout: 120000 }); await warten(3000);
  };
  const menue = async (name) => { const ok = await page.evaluate((n) => { const el = [...document.querySelectorAll("nav.side-nav *")].find((e) => e.children.length === 0 && e.textContent.trim() === n);
    if (!el) return false; (el.closest("button,a,[role=button],li") || el).click(); return true; }, name); if (!ok) throw new Error("menu: " + name); await warten(2500); };
  const reiter = async (name) => { await page.locator(`:text-is("${name}"):visible`).first().click(); await warten(3500); };
  const kpis = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".dispo-cockpit .kpis > *")].map((k) => {
    const t = k.innerText.split("\n").map((s) => s.trim()).filter(Boolean); return [t.find((s) => /[A-Za-zÄÖÜäöü]{3}/.test(s)) || "?", t.find((s) => /^[\d:]+$/.test(s)) || "?"]; })));

  const SZENARIEN = {
    // Cockpit ⇄ Lage ⇄ Wochenbilanz, la même semaine, le même jour.
    async cockpit() {
      await anmelden();
      const lage = await page.evaluate(() => { const h = document.querySelector('[data-anker="start.heute"]'); return h ? h.innerText.replace(/\s+/g, " ") : null; });
      await menue("Disposition"); await reiter("Wochenbilanz");
      const bilanz = await page.evaluate(() => { const t = document.body.innerText; const g = (w) => (new RegExp("([\\d:]+)\\s*\\n\\s*" + w).exec(t) || [])[1] || null;
        return { schichten: g("SCHICHTEN"), netto: g("NETTO-STUNDEN"), mittwochImPlan: /\nMITTWOCH\n/.test(t) }; });
      await reiter("Cockpit");
      const k = await kpis();
      const heuteListe = await page.evaluate(() => { const t = document.querySelector(".dispo-cockpit").innerText; const a = t.search(/HEUTE IM EINSATZ/i), b = t.search(/WARNUNGEN & KONFLIKTE/i);
        return a < 0 ? null : t.slice(a, b > a ? b : a + 300).replace(/\s+/g, " ").trim(); });
      const roheIds = await page.evaluate(() => (document.querySelector(".dispo-cockpit").innerText.match(/\d\d\.\d\d-\d\d\.\d\d\.\d\d_\d+_\d+_\d+/g) || []));
      return { lage, bilanz, kpis: k, heuteListe, roheIds };
    },
  };
  let ergebnis;
  try { if (!SZENARIEN[SZENARIO]) throw new Error("szenario inconnu: " + SZENARIO); ergebnis = await SZENARIEN[SZENARIO](); }
  finally { await browser.close(); server.close(); await db.close(); }
  if (fremd.length) throw new Error("BANK KAPUTT (réseau) : requêtes vers l'extérieur : " + fremd.slice(0, 3).join(" "));
  return { ...ergebnis, pageerror: fehler };
}
