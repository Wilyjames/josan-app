// ============================================================
//  M1.allumage (13.11.2026, ordre M1 ~10:25Z) — RENDU NAVIGATEUR DE LA CARTE « JOSAN WARNT VOR » (hotfix 1f28c6c796),
//  avant son rallumage en prod. Base 1f28c6c796 = le code de prod. Téléphone 390×844, profil chefin (Geschäftsführung).
//  Gabarit : src/modules/ln/__tests__/hotfix-1113-register-v5/erloes-mehrfach.mjs (build de prod local, monde PGlite
//  scripts/r33/boot-bank/welt.mjs, double PostgREST). Tout ce qui n'est ni l'app locale ni le double est abandonné et compté.
//  DONNÉES INVENTÉES : cinq personnes « … Muster » à 13 h le lundi de la semaine courante (> 10 h : ArbZG).
//
//    node src/__tests__/rendu-vorwarnung/vorwarnung-rendu.mjs --dist <dir> [--ein] [--neu-bauen] [--bilder <dir>]
//
//  EIN = read_from["josan.vorwarnen"] = "ein" dans la base du monde : c'est la carte que readFromKarte() lit, celle que
//  _readFromFuerBank() remplace dans les bancs node. Un build de prod ne sert pas /src : la ligne read_from est le même
//  levier, par le chemin réel. Valeur exacte : josanSchalterAn compare === "ein" (josanSchalter.js:36).
//  Rend une ligne « ERGEBNIS {json} ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";
import { packWeek } from "../../lib/woche.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const EIN = process.argv.includes("--ein");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "vorwarnung-dist")));
const BILDER = arg("bilder", "");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
export const NAMEN = ["Anna Muster", "Bert Muster", "Cem Muster", "Dora Muster", "Emil Muster"];

if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir"], { stdio: ["ignore", "ignore", "inherit"],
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

// ---- la semaine courante : cinq blocs inventés, une personne chacun, lundi 05:00-18:00 (13 h > 10 h) ----
const pad = (n) => String(n).padStart(2, "0");
const heute = new Date(); const montag = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7));
const so = new Date(montag.getTime() + 6 * 86400000);
const TAG = `${pad(montag.getDate())}.${pad(montag.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
const leer7 = () => Array.from({ length: 7 }, () => ({}));
const block = (titel, name) => {
  const titles = Array(7).fill(""); const days = leer7(); titles[0] = titel; days[0] = { uhrzeit: "05:00-18:00", kunde: "Musterbahn" };
  return { titles, days, pers: [{ perDay: leer7().map((x, d) => (d === 0 ? { gemeldet: name, funktion: "150 SA", abgerechnet: "", maId: "" } : x)) }] };
};
const neu = packWeek({ tag: TAG, monday: montag, blocks: NAMEN.map((n, i) => block(`Baustelle Muster ${i + 1}`, n)) });
const roh = (await db.query("select value from public.app_state where key = $1", ["plan:week:" + TAG])).rows[0];
const alt = roh ? JSON.parse(roh.value) : null;
const woche = alt ? { ...alt, blocks: [...(alt.blocks || []), ...neu.blocks] } : neu;
await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 900001)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, ["plan:week:" + TAG, JSON.stringify(woche)]);
const master = KONTEN.find((k) => k.drole === "master");
await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
await db.exec("set role authenticated");
let tabelle = null;
try { tabelle = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [TAG, JSON.stringify(woche)])).rows[0].r; } catch (e) { tabelle = { fehler: String(e.message).slice(0, 200) }; }
await db.exec("reset role");
if (EIN) await db.query(`update public.app_config set value = value || '{"josan.vorwarnen":"ein"}'::jsonb where key = 'read_from'`);
const rf = (await db.query("select value ->> 'josan.vorwarnen' as v from public.app_config where key = 'read_from'")).rows[0];

// ---- mesures dans la page ----
function karteMessen() {
  const k = document.querySelector('[data-anker="lage.josan-vorwarnung"]');
  if (!k) return { da: false };
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const ks = getComputedStyle(k); const kr = k.getBoundingClientRect();
  const innenL = kr.left + parseFloat(ks.borderLeftWidth); const innenR = kr.right - parseFloat(ks.borderRightWidth);
  // polster : le plus petit écart entre un texte (ou un bouton) visible et le bord intérieur de la carte, à gauche et à droite.
  let minL = Infinity, minR = Infinity; const nah = [];
  const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    if (!n.textContent.trim() || !n.parentElement || !sichtbar(n.parentElement)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect(); if (!t.width) continue;
    const l = t.left - innenL, r = innenR - t.right; minL = Math.min(minL, l); minR = Math.min(minR, r);
    if (l < 16 || r < 16) nah.push(`${n.textContent.trim().slice(0, 30)} (${Math.round(l)}/${Math.round(r)} px)`);
  }
  for (const b of k.querySelectorAll("button, summary")) {
    if (!sichtbar(b)) continue; const r = b.getBoundingClientRect();
    const l = r.left - innenL, rr = innenR - r.right; minL = Math.min(minL, l); minR = Math.min(minR, rr);
    if (l < 16 || rr < 16) nah.push(`[${b.tagName.toLowerCase()}] ${(b.textContent || "").trim().slice(0, 30)} (${Math.round(l)}/${Math.round(rr)} px)`);
  }
  const UA_FOND = new Set(["rgb(239, 239, 239)", "rgb(240, 240, 240)", "rgb(233, 233, 237)", "rgb(221, 221, 221)", "buttonface"]);
  const knoepfe = [...k.querySelectorAll("button")].filter(sichtbar).map((b) => { const s = getComputedStyle(b);
    return { text: (b.textContent || "").trim().slice(0, 30), anker: b.getAttribute("data-anker"), fond: s.backgroundColor, rand: s.borderTopStyle + " " + s.borderTopWidth,
      nativ: s.borderTopStyle === "outset" || UA_FOND.has(s.backgroundColor) }; /* appearance reste « auto » sur un bouton stylé : on juge le fond et le bord */ });
  const arbzg = k.querySelector('[data-anker="lage.josan-vorwarnung.gruppe"][data-art="arbzg"]');
  const ausserhalb = arbzg ? [...arbzg.querySelectorAll('[data-anker="lage.josan-vorwarnung.satz"]')].filter((z) => !z.closest("details")) : [];
  const mehr = arbzg ? arbzg.querySelector('[data-anker="lage.josan-vorwarnung.mehr"]') : null;
  const text = k.innerText;
  return { da: true, polsterL: Math.round(minL), polsterR: Math.round(minR), nah: nah.slice(0, 20), knoepfe,
    satzArbzg: (text.match(/Arbeitszeitgesetz: diese Schicht verletzt eine Grenze/g) || []).length,
    gruppenArbzg: k.querySelectorAll('[data-anker="lage.josan-vorwarnung.gruppe"][data-art="arbzg"]').length,
    oeffnenArbzg: arbzg ? arbzg.querySelectorAll('[data-anker="lage.josan-vorwarnung.oeffnen"]').length : 0,
    oeffnenKarte: k.querySelectorAll('[data-anker="lage.josan-vorwarnung.oeffnen"]').length,
    zeilenSichtbar: ausserhalb.filter(sichtbar).length, zeilenAlle: arbzg ? arbzg.querySelectorAll('[data-anker="lage.josan-vorwarnung.satz"]').length : 0,
    mehrDa: !!mehr, mehrText: mehr ? (mehr.querySelector("summary") || {}).textContent || "" : "", mehrOffen: mehr ? mehr.open : null,
    namen: [...k.querySelectorAll(".jv-namen")].map((x) => x.textContent), breite: Math.round(kr.width),
    queren: document.documentElement.scrollWidth - document.documentElement.clientWidth };
}
function fokusMessen() {
  const k = document.querySelector('[data-anker="lage.josan-vorwarnung"]'); if (!k) return [];
  const out = [];
  for (const b of k.querySelectorAll("button, summary")) {
    if (!b.getBoundingClientRect().width) continue;
    b.focus();
    const s = getComputedStyle(b);
    const ok = document.activeElement === b && ((s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none"));
    out.push({ text: (b.textContent || "").trim().slice(0, 30), sichtbar: !!ok, outline: s.outlineStyle + " " + s.outlineWidth, schatten: s.boxShadow });
    b.blur();
  }
  return out;
}

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const konto = KONTEN.find((k) => k.drole === "chefin");
const rest = new PgRest(db, nutzer);
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
const page = await ctx.newPage();
const fremd = []; const konsole = [];
page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));
await ctx.routeWebSocket(/.*/, (ws) => {
  ws.onMessage((r0) => {
    let m; try { m = JSON.parse(String(r0)); } catch { return; }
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
const out = { ein: EIN, tag: TAG, tabelle, readFrom: rf ? rf.v : null };
try {
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector("[data-view]"), null, { timeout: 120000 });
  await warten(5000);
  out.navigiert = await page.evaluate(() => { const el = document.querySelector('[data-anker="menue-eintrag-lage"]') || document.querySelector('[data-view="lage"]'); if (el) el.click(); return !!el; });
  await page.evaluate(() => { document.querySelector(".side")?.classList.remove("open"); document.body.classList.remove("nav-open"); });
  out.lage = await page.waitForSelector('[data-anker="lage.tor"]', { timeout: 30000 }).then(() => true).catch(() => false);
  if (EIN) await page.waitForSelector('[data-anker="lage.josan-vorwarnung"]', { timeout: 20000 }).catch(() => {});
  else await warten(6000);
  await warten(1500);
  const karte = page.locator('[data-anker="lage.josan-vorwarnung"]');
  if (await karte.count()) await karte.first().scrollIntoViewIfNeeded().catch(() => {});
  out.karte = await page.evaluate(karteMessen);
  await page.keyboard.press("Tab");
  out.fokus = await page.evaluate(fokusMessen);
  if (BILDER) {
    fs.mkdirSync(BILDER, { recursive: true });
    await page.screenshot({ path: path.join(BILDER, `${EIN ? "ein" : "aus"}-390-seite.png`) }).catch(() => {});
    if (out.karte.da) {
      await karte.first().screenshot({ path: path.join(BILDER, "ein-390-karte.png") }).catch(() => {});
      await page.evaluate(() => { const d = document.querySelector('[data-anker="lage.josan-vorwarnung.mehr"]'); if (d) d.open = true; });
      await warten(400);
      out.nachAufklappen = await page.evaluate(() => [...document.querySelectorAll('[data-anker="lage.josan-vorwarnung"] [data-art="arbzg"] [data-anker="lage.josan-vorwarnung.satz"]')].filter((z) => z.getBoundingClientRect().height > 0).length);
      await karte.first().screenshot({ path: path.join(BILDER, "ein-390-karte-aufgeklappt.png") }).catch(() => {});
    }
  }
} catch (e) { out.fehler = String(e).slice(0, 300); }
out.fremd = fremd; out.konsole = konsole;
await ctx.close(); await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify(out));
process.exit(0);
