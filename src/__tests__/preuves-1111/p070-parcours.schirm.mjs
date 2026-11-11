// ROUGE VOULU : rejoue au navigateur les fautes du PARCOURS 070 (Geschäftsführung · recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf) — à verdir par les corrections nommées dans docs/PARCOURS-1111/070.md
// ============================================================
//  PARCOURS 070, 11.11.2026 — LE BANC DU NAVIGATEUR.
//
//  Build de PROD local (VITE_SUPABASE_URL_STAGING = hôte factice), monde de
//  banc PGlite (scripts/r33/boot-bank/welt.mjs), double PgRest, Chromium
//  avec TOUT le réseau coupé hors 127.0.0.1 (host-resolver-rules). Compte
//  p-rolle-chefin@bank.test (Geschäftsführung), onglet « Disposition ».
//  Rien n'est écrit dans le dépôt : le build va dans $BANK_TMP (ou /tmp).
//
//  Le double PgRest ne connaît pas `alias:col->>feld` (Papierkorb) : ce banc
//  lit `*` et projette lui-même — limite du double, pas de l'app.
//
//  Chaque constat imprime VERT ou ROUGE ; code 0 = tout vert, 1 = au moins un
//  rouge (attendu aujourd'hui), 2 = banc cassé.
//    node src/__tests__/parcours-070-1111/p070-parcours.schirm.mjs [--neu-bauen] [--nur P070-01,P070-06]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import os from "node:os";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const ROOT = process.cwd();
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const NUR = arg("nur", "") ? arg("nur", "").split(",") : null;
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-p070-dist");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };

try {
  if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
    const { build } = await import("vite");
    const base = (await import(path.join(ROOT, "vite.config.js"))).default;
    const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
    await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
    const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
    const marke = (/assets\/index-([A-Za-z0-9_-]+)\.js/.exec(fs.readFileSync(path.join(DIST, "index.html"), "utf8")) || [])[1] || "bank";
    fs.writeFileSync(path.join(DIST, "sw.js"), sw.replaceAll("__BUILD__", marke));
  }
} catch (e) { kaputt("build", e); }

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db;
try { ({ db } = await weltBauen({ log: () => {} })); } catch (e) { kaputt("welt", e); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === "chefin");
const master = KONTEN.find((k) => k.drole === "master");
const rest = new PgRest(db, nutzer);
const fremd = [];

async function behandeln(req) {
  const u = new URL(req.url); const sel = u.searchParams.get("select");
  if (req.method !== "GET" || !sel || !sel.includes("->>")) return rest.behandeln(req);
  const teile = sel.split(",").map((c) => c.trim()); u.searchParams.set("select", "*");
  const a = await rest.behandeln({ ...req, url: u.toString() });
  if (a.status >= 300) return a;
  let rows; try { rows = JSON.parse(a.body); } catch { return a; }
  const proj = (z) => { const o = {}; for (const c of teile) {
    const [lhs, rhs] = c.includes(":") ? [c.split(":")[0], c.split(":").slice(1).join(":")] : [null, c];
    const m = /^(\w+)->>(\w+)$/.exec(rhs);
    if (m) { let d = z[m[1]]; if (typeof d === "string") { try { d = JSON.parse(d); } catch { d = null; } } const v = d && d[m[2]]; o[lhs || m[2]] = v == null ? null : (typeof v === "object" ? JSON.stringify(v) : String(v)); }
    else o[lhs || rhs] = z[rhs];
  } return o; };
  return { ...a, body: JSON.stringify(Array.isArray(rows) ? rows.map(proj) : proj(rows)) };
}

let browser;
try { browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }
const TEL = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
async function kontext({ sw = false, ctx = {} } = {}) {
  const c = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: sw ? "allow" : "block", locale: "de-DE", timezoneId: "Europe/Berlin", ...ctx });
  await c.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await c.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  return c;
}
async function anmelden(page) {
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByRole("button", { name: "Disposition", exact: true }).first().click();
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=password]") && document.querySelector("nav.side-nav"), null, { timeout: 120000 });
  await warten(3000);
}
const menue = (page, v) => page.evaluate((v) => document.querySelector(`nav.side-nav [data-view="${v}"]`).click(), v);
const text = (page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));

const ergebnis = [];
const urteil = (id, gruen, was) => { ergebnis.push({ id, gruen }); console.log(`${gruen ? "VERT " : "ROUGE"} ${id} — ${was}`); };
const soll = (id) => !NUR || NUR.includes(id);

try {
  // P070-01 + P070-05 : hors ligne, écran jamais ouvert en ligne → message et bouton « Neu laden »
  if (soll("P070-01") || soll("P070-05")) {
    const ctx = await kontext({ sw: true }); const page = await ctx.newPage();
    await page.goto(APP); await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
    await anmelden(page); await warten(15000);
    const vorher = await page.evaluate(async () => { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n; });
    await ctx.setOffline(true); await warten(1000);
    await menue(page, "verlauf"); await warten(2500);
    const t = await text(page);
    urteil("P070-05", !/Neue Version verfügbar|soeben aktualisiert/.test(t), `hors ligne, Verlauf jamais ouvert : « ${(t.match(/Neue Version[^.]*\.|konnte nicht geladen[^.]*/) || t.match(/Kein Netz[^.]*/) || ["?"])[0]} »`);
    const knopf = page.locator("main button", { hasText: "Neu laden" }).first();
    if (await knopf.count()) {
      await knopf.click(); await warten(8000);
      const neu = await ctx.newPage(); let offen = false;
      try { await neu.goto(APP, { timeout: 15000 }); offen = !!(await neu.waitForSelector("nav.side-nav, input[type=email], .netz-band", { timeout: 15000 }).catch(() => null)); } catch { offen = false; }
      urteil("P070-01", offen, `cache SW avant : ${vorher} fichiers ; après « Neu laden » hors ligne, un onglet neuf ${offen ? "ouvre l'app" : "ne s'ouvre plus (« This site can't be reached »)"}`);
    } else urteil("P070-01", true, "pas de bouton « Neu laden » hors ligne");
    await ctx.close();
  }

  // P070-02 : « Link kopieren » → onglet neuf
  if (soll("P070-02")) {
    const ctx = await kontext(); await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: APP.slice(0, -1) });
    const page = await ctx.newPage(); await anmelden(page);
    await menue(page, "verlauf"); await warten(1500);
    await page.locator('[data-anker="nav.link-kopieren"]').first().click(); await warten(500);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    const neu = await ctx.newPage(); await neu.goto(clip); await warten(5000);
    const ziel = new URL(neu.url()).pathname;
    urteil("P070-02", ziel.startsWith("/verlauf"), `lien copié ${new URL(clip).pathname} → l'onglet neuf ouvre ${ziel}`);
    await ctx.close();
  }

  // P070-03 : Verlauf, noms de domaine ; P070-04 : Mein Konto, erreur anglaise ; P070-06 : recherche, groupe
  if (soll("P070-03") || soll("P070-04") || soll("P070-06")) {
    const ctx = await kontext(); const page = await ctx.newPage(); await anmelden(page);
    if (soll("P070-04")) {
      await menue(page, "konto"); await warten(2500);
      const t = await text(page);
      urteil("P070-04", !/Edge Function returned|non-2xx/.test(t), "Mein Konto → Team & Rollen, liste illisible : " + ((t.match(/Edge Function[^.]*|konnte nicht geladen[^.]*/) || ["rien"])[0]));
    }
    if (soll("P070-08")) {
      await menue(page, "konto"); await warten(2000);
      await page.locator('main input[placeholder="+49 …"]').first().fill("abc");
      await page.locator("main button", { hasText: "Speichern" }).first().click(); await warten(2000);
      const r = await db.query("select value from public.app_state where key = 'state:dispoprofiles'");
      let tel = null; try { const v = JSON.parse(r.rows[0].value); tel = (v[konto.email.toLowerCase()] || v[konto.email] || {}).tel; } catch { tel = "?"; }
      const gesagt = ((await text(page)).match(/Gespeichert|ungültig[^.]{0,40}/) || [""])[0];
      urteil("P070-08", tel !== "abc", `Mein Zugang, Telefon « abc » → écran « ${gesagt} », enregistré tel = ${JSON.stringify(tel)}`);
    }
    if (soll("P070-06")) {
      await page.keyboard.press("Control+k"); await page.waitForSelector('[data-anker="schale-suche-feld"]');
      const gruppe = async (q) => { await page.fill('[data-anker="schale-suche-feld"]', q); await warten(400); return (await page.locator('[data-anker="schale-suche-treffer-0"]').innerText()).replace(/\s+/g, " "); };
      const a = await gruppe("Mein Konto"); const b = await gruppe("Verlauf");
      urteil("P070-06", !/TEAM|PROTOKOLL\b/.test(a + " " + b) && /Mein Konto/.test(a) && /Protokoll & Archiv/i.test(b), `recherche : « ${a} » · « ${b} » — le menu dit « Mein Konto » et « Protokoll & Archiv »`);
      await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
    }
    if (soll("P070-03")) {
      await menue(page, "verlauf"); await page.waitForSelector('[data-anker="verlauf-zeile"]', { timeout: 30000 });
      const roh = await page.evaluate(() => [...document.querySelectorAll('[data-anker="verlauf-zeile"]')].map((z) => z.innerText.replace(/\s+/g, " ")).filter((s) => /\b(NOTIFICATIONS|SMART|PLAN|notifications|smart)\b/.test(s)).slice(0, 2));
      urteil("P070-03", roh.length === 0, roh.length ? `lignes au nom technique : « ${roh.join(" » · « ").slice(0, 160)} »` : "tous les domaines ont un nom");
    }
    await ctx.close();
  }

  // P070-07 : Papierkorb au téléphone, le bouton « Wiederherstellen » hors de l'écran
  if (soll("P070-07")) {
    await db.exec("begin");
    await db.query("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify({ sub: master.id, role: "authenticated" }), master.id]);
    await db.exec("set local role authenticated");
    await db.query("select public.dokumente_entfernen('state:dokumente', array['dok-0'], (select version from public.app_state where key='state:dokumente'), 'Banc 070')");
    await db.exec("commit");
    const ctx = await kontext({ ctx: TEL }); const page = await ctx.newPage(); await anmelden(page);
    await menue(page, "dokumente");
    await page.waitForSelector('[data-testid="papierkorb-wiederherstellen"]', { timeout: 30000 });
    await page.locator('[data-testid="papierkorb"]').scrollIntoViewIfNeeded();
    const b = await page.locator('[data-testid="papierkorb-wiederherstellen"]').first().boundingBox();
    urteil("P070-07", !!b && b.x + b.width <= 390, `390 px : « Wiederherstellen » x=${b && Math.round(b.x)}..${b && Math.round(b.x + b.width)} (écran 0..390)`);
    await ctx.close();
  }
} catch (e) { await browser.close(); server.close(); await db.close(); kaputt("parcours", e); }
await browser.close(); server.close(); await db.close();
if (fremd.length) kaputt("réseau", "anfragen nach außen : " + [...new Set(fremd)].slice(0, 3).join(" "));
const rot = ergebnis.filter((e) => !e.gruen).map((e) => e.id);
console.log(rot.length ? `ROUGE (${rot.join(", ")})` : "VERT");
process.exit(rot.length ? 1 : 0);
