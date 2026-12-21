// ============================================================
//  M3.rech (13.11.2026, hotfix du propriétaire) — ÉCRAN « ERLÖS JE SCHICHT » AVEC ET SANS L'INTERRUPTEUR
//  read_from["rechnung.register_v5"]. Gabarit : perf-stamm-1111/stamm-oeffnen.mjs (build de prod local, monde PGlite
//  scripts/r33/boot-bank/welt.mjs, double PostgREST). Tout ce qui n'est ni l'app locale ni le double est abandonné
//  et compté. DONNÉES INVENTÉES (factures « NAV-… », montants ronds).
//
//    node src/modules/ln/__tests__/hotfix-1113-register-v5/erloes-mehrfach.mjs --dist <dir> [--ein] [--neu-bauen] [--bilder <dir>]
//
//  Profil : statistiker (droit schreiben.erloes_zuordnung), vue Statistik › Wirtschaft (data-view="defizit").
//  AUS : compte les sélecteurs « Rechnung (Schicht) » d'aujourd'hui. EIN : sur la 1re Schicht, pose NAV-1, NAV-2,
//  NAV-3 (numéro TAPÉ), lit la fiche avant le clic, les puces, et la ligne « Geldeingang je Baustelle ».
//  Rend une ligne « ERGEBNIS {json} ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const EIN = process.argv.includes("--ein");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "rech-v5-dist")));
const BILDER = arg("bilder", "");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      // jamais les vraies clés PROD de la machine dans ce build.
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });

// Le registre inventé : trois factures payées (100, 200, 300 netto encaissés) portant l'A-Nr. de la 1re Schicht
// de la semaine courante, et une stornée. Lu dans la semaine du monde pour coller à ce que l'écran montre.
const pad = (n) => String(n).padStart(2, "0");
const heute = new Date(); const lu = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7));
const so = new Date(lu.getTime() + 6 * 86400000);
const TAG = `${pad(lu.getDate())}.${pad(lu.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
const wRow = (await db.query("select value from public.app_state where key = $1", ["plan:week:" + TAG])).rows[0];
let ANR = "";
// La semaine du KV est COMPACTÉE (packWeek : `d` = tableaux, l'A-Nr. en 3e place, « A-2270 ») : on lit la première A-Nr. dans la valeur brute.
if (wRow) { const roh = typeof wRow.value === "string" ? wRow.value : JSON.stringify(wRow.value); ANR = ((/"anr"\s*:\s*"([^"]+)"/.exec(roh) || /"(A-?\d{3,})"/.exec(roh) || [])[1]) || ""; }
const RE = (nr, ein, extra = {}) => ({ nr, anr: ANR, baustelle: "", netto: 1000, brutto: 1190, eingB: ein * 1.19, eingNetto: ein, offen: 0, status: "bez.",
  kunde: "Kunde Nord GmbH", datum: "2026-11-02T12:00:00.000Z", faellig: "2026-11-16T12:00:00.000Z", zeitraumText: "02 -06.11.2026", bestellnr: "BEST-NAV", blatt: "November", ...extra });
const REG = { stand: "2026-11-13T08:00:00.000Z", rows: [RE("NAV-1", 100), RE("NAV-2", 200), RE("NAV-3", 300), RE("NAV-9", 50, { status: "storniert" })] };
await db.query(`insert into public.app_state (key, value, version) values ('state:rechnreg', $1, 900001)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(REG)]);
if (EIN) await db.query(`update public.app_config set value = value || '{"rechnung.register_v5":"an"}'::jsonb where key = 'read_from'`);

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

async function lauf(breite, handeln = true) {
  const konto = KONTEN.find((k) => k.drole === "statistiker");
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: breite, height: 1000 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const fremd = []; const konsole = [];
  page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 });
  await warten(4000);
  await page.evaluate(() => { const b = document.querySelector('[data-view="defizit"]'); if (b) b.click(); });
  await page.waitForSelector('[data-anker="erloes-schirm"]', { timeout: 60000 });
  await warten(2500);
  const schirm = page.locator('[data-anker="erloes-schirm"]');
  const r = { breite, schichten: await page.locator('[data-anker^="erloes-schicht-"]').count(),
    selects: await page.locator('[data-anker^="erloes-schicht-"] td:nth-child(5)').filter({ hasText: "keine" }).count()   /* JosanWahl n'est pas un <select> natif : la cellule « Rechnung (Schicht) » montre « — keine — » */, mehrfach: await page.locator('[data-anker="erloes-mehrfach"]').count() };
  const bild = async (n) => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await schirm.screenshot({ path: path.join(BILDER, `${EIN ? "ein" : "aus"}-${breite}-${n}.png`) }); } };
  await bild("0");
  if (EIN && r.schichten && !handeln) r.puce = await page.locator('[data-anker^="erloes-schicht-"]').first().locator('[data-anker*="erloes-nr-"]').allTextContents();
  if (EIN && r.schichten && handeln) {
    const zeile = page.locator('[data-anker^="erloes-schicht-"]').first();
    r.puce = []; r.fiche = "";
    for (const nr of ["NAV-1", "NAV-2", "NAV-3"]) {
      await zeile.getByRole("button", { name: "Rechnung zuordnen …" }).click().catch(() => {});
      const feld = zeile.locator("input.inp");
      await feld.fill(nr);
      await warten(300);
      if (nr === "NAV-1") r.fiche = (await zeile.locator('[data-anker="rechnung-fiche-NAV-1"]').textContent().catch(() => "")) || "";
      if (nr === "NAV-1") await bild("1-fiche");
      await zeile.getByRole("button", { name: "Zuordnen", exact: true }).click();
      await warten(1500);
    }
    r.puce = await zeile.locator('[data-anker*="erloes-nr-"]').allTextContents();
    // Storno : refusé, aucune puce de plus.
    await zeile.getByRole("button", { name: "Rechnung zuordnen …" }).click().catch(() => {});
    await zeile.locator("input.inp").fill("NAV-9");
    await zeile.getByRole("button", { name: "Zuordnen", exact: true }).click();
    await warten(1500);
    r.pucesNachStorno = await zeile.locator('[data-anker*="erloes-nr-"]').count();
    r.geldeingang = await page.locator('[data-anker="erloes-geldeingang-je-baustelle"] tbody tr').allTextContents();
    const gespeichert = (await db.query("select value from public.app_state where key = 'state:erloeszuordnung'")).rows[0];
    r.gespeichert = gespeichert ? JSON.parse(gespeichert.value) : null;
    await bild("2-drei");
  }
  r.fremd = fremd; r.konsole = konsole;
  await ctx.close();
  return r;
}

const out = { ein: EIN, tag: TAG, anr: ANR, laeufe: [] };
out.laeufe.push(await lauf(1600));
out.laeufe.push(await lauf(390, false));   // mobile : AUS tel quel ; EIN, les puces posées au 1er passage
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify(out));
process.exit(0);
