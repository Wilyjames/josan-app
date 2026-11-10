// ============================================================
//  PARCOURS 020 (11.11.2026) — SONDE NAVIGATEUR, ROUGE VOULU.
//  Profil Teamleiter, monde de banc local (PGlite + PgRest), build de prod réel,
//  réseau bloqué hors 127.0.0.1. Deux fautes qu'un banc vitest ne peut pas
//  rejouer, parce qu'elles naissent dans App.jsx / AuthGate.jsx montés :
//
//  F8 — DEUX ONGLETS, MON PROPRE PROFIL. Onglet A enregistre le nom ; onglet B
//       (ouvert avant) tape un téléphone et enregistre : le toast dit
//       « Gespeichert », puis « …deine Änderung wurde NICHT gespeichert », et le
//       numéro tapé est effacé du champ. Cause : src/legacy/App.jsx:17774-17776
//       (`saveInfo` écrit l'objet ENTIER `state:dispoprofiles` depuis l'image de
//       l'onglet, et annonce « Gespeichert » sans attendre `setDispoProfiles`,
//       qui rend pourtant la promesse de l'écriture, App.jsx:2205-2207).
//       À verdir : `saveInfo` attend le résultat et pose seulement SA ligne
//       sur la valeur la plus fraîche (patch {name, tel, geburtstag}).
//  F4 — HORS LIGNE, RECHARGER = ÊTRE DÉCONNECTÉ. Session ouverte, réseau coupé,
//       rechargement : formulaire de connexion à ~10 s (« Deine Sitzung ist
//       abgelaufen »). Cause : src/components/StartWache.jsx (garde 8 s) +
//       src/lib/startWache.js (`startWacheEntscheid` : durchNotausgang →
//       « anmelden », même hors ligne). Banc vitest jumeau :
//       startwache-offline-meldet-ab.rouge.test.js.
//  F10 — TÉLÉPHONE : « 🔒 Passwort ändern » DU PIED DU MENU NE MONTRE RIEN. La
//       fenêtre s'ouvre (.modal, z-index 50) SOUS le menu latéral resté ouvert
//       (aside.side.open, z-index 9000) ; au point du bouton « Passwort
//       speichern », c'est « Abmelden » du menu qui reçoit le tap. Cause :
//       src/legacy/App.jsx:5414 (`onClick={()=>setPwModal(true)}` ne ferme pas
//       le menu, contrairement à la loupe, App.jsx:5264). À verdir :
//       `onClick={()=>{setMenuOpen(false);setPwModal(true);}}`.
//
//  Code : 0 vert ; 1 rouge ; 2 banc cassé. Aucun fichier écrit dans le dépôt :
//  le build va dans $BANK_TMP (défaut /tmp). Captures : jamais commitées.
//  node src/__tests__/parcours-020-1111/parcours-020.rouge.schirm.mjs [--neu-bauen]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const DIST = path.resolve(path.join(process.env.BANK_TMP || "/tmp", "josan-parcours-020-dist"));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };

try {
  if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" });
    const { build } = await import("vite");
    const ROOT = process.cwd();
    const base = (await import(path.join(ROOT, "vite.config.js"))).default;
    const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
    await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
    const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
    const marke = (/assets\/index-([A-Za-z0-9_-]+)\.js/.exec(fs.readFileSync(path.join(DIST, "index.html"), "utf8")) || [])[1] || "bank";
    fs.writeFileSync(path.join(DIST, "sw.js"), sw.replaceAll("__BUILD__", marke));
  }
} catch (e) { kaputt("build", e); }

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf" };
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
try { ({ db } = await weltBauen({ log: (s) => console.error("[welt] " + s) })); } catch (e) { kaputt("welt", e); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === "teamleiter");
if (!konto) kaputt("rolle", "teamleiter");
const rest = new PgRest(db, nutzer);
let browser;
try { browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }

const fremd = [];
async function kontext(opts, netz) {
  const ctx = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "allow", ...opts });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
  }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    if (netz.aus) return route.abort("internetdisconnected");
    let a;
    try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  return ctx;
}
async function anmelden(page) {
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click();
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector('[data-anker="schale-suche-oeffnen"]', { timeout: 120000 });
}
async function zumKonto(page) {
  await page.locator('[data-anker="schale-suche-oeffnen"]').click();
  await page.locator("input.suche-feld").fill("Mein Konto");
  await warten(300);
  await page.keyboard.press("Enter");
  await page.waitForSelector('input[placeholder="+49 …"]', { timeout: 30000 });
}
const toastsMitschreiben = (page) => page.evaluate(() => { window.__toasts = []; new MutationObserver(() => {
  for (const t of document.querySelectorAll(".toast, [role=status], [role=alert]")) { const s = t.innerText.replace(/\s+/g, " ").trim(); if (s && !window.__toasts.includes(s)) window.__toasts.push(s); }
}).observe(document.body, { subtree: true, childList: true, characterData: true }); });

let code = 0;
try {
  // ---------- F8 : deux onglets, mon propre profil ----------
  {
    const netz = { aus: false };
    const ctx = await kontext({ viewport: { width: 1366, height: 768 } }, netz);
    const a = await ctx.newPage(); await anmelden(a); await zumKonto(a);
    const b = await ctx.newPage(); await b.goto(APP, { waitUntil: "load" }); await b.waitForSelector('[data-anker="schale-suche-oeffnen"]', { timeout: 120000 }); await zumKonto(b);
    await a.locator('input[placeholder="Vor- und Nachname"]').fill("Probe Eins");
    await a.getByRole("button", { name: "Speichern", exact: true }).click();
    await warten(1500);
    const TEL = "0171 2223334";
    await b.locator('input[placeholder="+49 …"]').fill(TEL);
    await toastsMitschreiben(b);
    await b.getByRole("button", { name: "Speichern", exact: true }).click();
    await warten(4000);
    const toasts = await b.evaluate(() => window.__toasts);
    const feld = await b.locator('input[placeholder="+49 …"]').inputValue();
    const gespeichert = (await db.query("select value::jsonb->$1->>'tel' t from public.app_state where key='state:dispoprofiles'", [konto.email.toLowerCase()])).rows[0];
    const telDa = gespeichert && gespeichert.t === TEL;
    const widerspruch = toasts.some((t) => /^Gespeichert$/.test(t)) && toasts.some((t) => /NICHT gespeichert/.test(t));
    console.log(`F8 · zwei Tabs, eigenes Profil : Telefon gespeichert=${telDa} ; Feld danach=« ${feld} » ; Toasts=${JSON.stringify(toasts)}`);
    if (!telDa && (widerspruch || feld !== TEL)) { console.log("ROUGE F8 : la saisie de l'onglet B est perdue" + (widerspruch ? " (et « Gespeichert » a été annoncé)" : "")); code = 1; }
    await ctx.close();
  }
  // ---------- F10 : téléphone, Passwort ändern depuis le menu ----------
  {
    const netz = { aus: false };
    const ctx = await kontext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, netz);
    const p = await ctx.newPage(); await anmelden(p);
    await p.locator("button.burger").click(); await warten(500);
    await p.locator('aside.side button[aria-label="Passwort ändern"]').first().click(); await warten(800);
    const r = await p.evaluate(() => {
      const b = document.querySelector(".modal button.btn-prim"); if (!b) return { modal: false };
      const bb = b.getBoundingClientRect(); const oben = document.elementFromPoint(bb.x + bb.width / 2, bb.y + bb.height / 2);
      return { modal: true, oben: oben ? (oben.closest("button") || oben).innerText.replace(/\s+/g, " ").trim().slice(0, 40) : null, menuOffen: !!document.querySelector("aside.side.open") };
    });
    console.log(`F10 · Telefon, Menü › Passwort ändern : Modal=${r.modal} ; Menü noch offen=${r.menuOffen} ; unter dem Finger auf « Passwort speichern » liegt « ${r.oben} »`);
    if (!r.modal || r.menuOffen || r.oben !== "Passwort speichern") { console.log("ROUGE F10 : la fenêtre du mot de passe est cachée sous le menu"); code = 1; }
    await ctx.close();
  }
  // ---------- F4 : hors ligne, recharger ----------
  {
    const netz = { aus: false };
    const ctx = await kontext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, netz);
    const p = await ctx.newPage();
    await p.goto(APP, { waitUntil: "load" });
    await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
    await anmelden(p);
    await warten(8000);
    await ctx.setOffline(true); netz.aus = true;
    await p.reload();
    let ergebnis = "wartet";
    for (let i = 0; i < 20; i++) {
      await warten(1000);
      const s = await p.evaluate(() => ({ login: !!document.querySelector("input[type=email]"), app: !!document.querySelector('[data-anker="schale-suche-oeffnen"]'), text: document.body.innerText.replace(/\s+/g, " ").slice(0, 160) }));
      if (s.login && i > 2) { ergebnis = "ABGEMELDET +" + (i + 1) + " s — " + s.text; break; }
      if (s.app) { ergebnis = "App offen +" + (i + 1) + " s"; break; }
    }
    console.log("F4 · offline neu laden : " + ergebnis);
    if (ergebnis.startsWith("ABGEMELDET")) { console.log("ROUGE F4 : hors ligne, la Disposition est renvoyée au formulaire de connexion"); code = 1; }
    await ctx.close();
  }
} catch (e) { await browser.close(); server.close(); await db.close(); kaputt("parcours", e); }
await browser.close();
server.close();
await db.close();
if (fremd.length) kaputt("réseau", "anfragen nach außen : " + fremd.slice(0, 3).join(" "));
console.log(code ? "ROUGE" : "VERT");
process.exit(code);
