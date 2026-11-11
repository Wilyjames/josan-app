// ROUGE VOULU : rejoue au navigateur les fautes du PARCOURS 040 (Disposition · recherche, navigation, profil, Papierkorb, Verlauf) — à verdir par les corrections nommées dans docs/PARCOURS-1111/040.md
// ============================================================
//  PARCOURS 040, 11.11.2026 — LE BANC DU NAVIGATEUR.
//
//  Build de PROD local (VITE_SUPABASE_URL_STAGING = hôte factice), monde de
//  banc PGlite (scripts/r33/boot-bank/welt.mjs) + double PgRest, Chromium avec
//  TOUT le réseau coupé hors 127.0.0.1. Trois comptes Disposition INVENTÉS,
//  posés dans le monde : double profil Einsatzleitung + Teamleiter, sans profil,
//  et le compte Fuhrpark du monde. Rien n'est écrit dans le dépôt : le build va
//  dans $BANK_TMP (ou le dossier temporaire du système).
//
//    P040-01  favori / récent de l'autre profil encore montrés après « Profil wechseln »
//    P040-02  la loupe lit des factures à un profil sans Kosten & Erlöse ni LN
//    P040-03  « Retour » après « Profil wechseln » : refus + ligne « Zugriff verweigert » au Verlauf
//    P040-04  la ligne « Zugriff verweigert » du Verlauf dit « nicht in DISPO_ALLOW[teamleiter] »
//    P040-05  compte sans profil : « bitte bei der Disposition melden »
//    P040-06  Datencenter › Papierkorb : la pièce retirée dit « Zugeordnet von <qui l'a retirée> »
//
//  Code : 0 tout vert ; 1 au moins un rouge (attendu aujourd'hui) ; 2 banc cassé.
//    node src/__tests__/parcours-040-1111/p040-parcours.rouge.schirm.mjs [--neu-bauen] [--nur P040-01,P040-03]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const ROOT = process.cwd();
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const NUR = arg("nur", "") ? arg("nur", "").split(",") : null;
const soll = (id) => !NUR || NUR.includes(id);
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-p040-dist");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };

try {
  if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" });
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
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db;
try { ({ db } = await weltBauen({ log: () => {} })); } catch (e) { kaputt("welt", e); }
// Comptes Disposition du parcours (INVENTÉS, monde de banc seulement).
const DOPPEL = "p040-dispo-doppel@bank.test", OHNE = "p040-dispo-ohne@bank.test";
const EXTRA = [
  { id: "00000000-0000-4000-8000-00000000d401", email: OHNE, drole: null, droles: [] },
  { id: "00000000-0000-4000-8000-00000000d402", email: DOPPEL, drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter"] },
];
try {
  for (const k of EXTRA) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, droles, aktiv) values ($1,$2,'disposition',$3,$4,true) on conflict (id) do nothing", [k.id, k.email, k.drole, k.droles]);
  }
} catch (e) { kaputt("konten", e); }
const rest = new PgRest(db, new Map([...KONTEN, ...EXTRA].map((k) => [k.email, k])));

let browser;
try { browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }
async function kontext(tel = true) {
  const ctx = await browser.newContext({ ...(tel ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } }),
    serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else antwort({});
  }));
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  return ctx;
}
async function anmelden(page, email, profil) {
  await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const tab = page.getByRole("button", { name: "Disposition", exact: true }); if (await tab.count()) await tab.first().click();
  await page.fill("input[type=email]", email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  if (profil) { await page.getByText(profil, { exact: true }).first().click({ timeout: 60000 }); }
  await warten(4000);
}
const ansicht = async (page, v) => { await page.evaluate((v) => { const b = document.querySelector(`[data-view="${v}"]`); if (!b) throw new Error("menu " + v); b.click(); }, v); await warten(2500); };
const wechseln = async (page, profil) => {
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Profil wechseln"); if (!b) throw new Error("Profil wechseln"); b.click(); });
  await warten(1500); await page.getByText(profil, { exact: true }).first().click(); await warten(4000);
};
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")].map((x) => x.innerText));
const hauptText = (page) => page.evaluate(() => (document.querySelector("main") || document.body).innerText);

let rot = 0;
const urteil = (id, gruen, was) => { if (!gruen) rot++; console.log(`${gruen ? "VERT " : "ROUGE"} ${id} — ${was}`); };

try {
  // P040-01 · favori posé en Einsatzleitung, vu en Teamleiter
  if (soll("P040-01") || soll("P040-04")) {
    const c = await kontext(false); const p = await c.newPage();
    await anmelden(p, DOPPEL, "Einsatzleitung");
    await ansicht(p, "fzliste");
    await p.locator("button", { hasText: "☆" }).first().click(); await warten(500);
    await wechseln(p, "Teamleiter");
    const fav = await p.evaluate(() => { const g = document.querySelector('[data-anker="menue-favoriten"]'); return g ? g.innerText : ""; });
    await p.keyboard.press("Control+k"); await warten(800);
    const lupe = await p.evaluate(() => { const l = document.querySelector('[data-anker="schale-suche"]'); return l ? l.innerText : ""; });
    await p.keyboard.press("Escape"); await warten(300);
    if (soll("P040-01")) urteil("P040-01", !/Fahrzeugliste/.test(fav) && !/Fahrzeugliste/.test(lupe),
      `Teamleiter : menu FAVORITEN « ${fav.replace(/\s+/g, " ").trim() || "—"} » ; loupe ${/Fahrzeugliste/.test(lupe) ? "propose" : "ne propose pas"} « Fahrzeugliste » (écran que ce profil n'ouvre pas)`);
    if (soll("P040-04")) {
      // provoque un refus (par l'adresse) puis lit la ligne du Verlauf
      await p.evaluate(() => { history.pushState(null, "", "/fzliste"); dispatchEvent(new PopStateEvent("popstate")); }); await warten(1500);
      await ansicht(p, "verlauf"); await warten(1500);
      const s = await hauptText(p);
      const i = s.indexOf("Zugriff verweigert");
      const zeile = i < 0 ? "" : s.slice(i, i + 260);
      if (i < 0) urteil("P040-04", true, "aucune ligne « Zugriff verweigert » à lire (refus non tracé)");
      else urteil("P040-04", !/DISPO_ALLOW/.test(zeile), `ligne du Verlauf : « ${zeile.replace(/\s+/g, " ").slice(0, 200)} »`);
    }
    await c.close();
  }

  // P040-02 · la loupe de l'Einsatzleitung et des factures
  if (soll("P040-02")) {
    const c = await kontext(false); const p = await c.newPage();
    await anmelden(p, DOPPEL, "Einsatzleitung");
    await p.keyboard.press("Control+k"); await warten(800);
    await p.locator('[data-anker="schale-suche-feld"]').fill("rechnung"); await warten(600);
    const z = await p.evaluate(() => [...document.querySelectorAll('[data-anker="schale-suche"] [role=option]')].map((x) => x.innerText.replace(/\s+/g, " ")));
    const r = z.filter((x) => /Rechnung/.test(x));
    urteil("P040-02", r.length === 0, `Einsatzleitung (ni Kosten & Erlöse ni LN), loupe « rechnung » : ${r.length} facture(s) lue(s) à l'écran${r[0] ? " — « " + r[0].slice(0, 110) + " »" : ""}`);
    await c.close();
  }

  // P040-03 · « Retour » après « Profil wechseln »
  if (soll("P040-03")) {
    const c = await kontext(true); const p = await c.newPage();
    await anmelden(p, DOPPEL, "Einsatzleitung");
    await ansicht(p, "fzliste"); await ansicht(p, "konto");
    await wechseln(p, "Teamleiter");
    await p.goBack(); await warten(2500);
    const t = (await toasts(p)).filter((x) => /nicht freigegeben/.test(x));
    await ansicht(p, "verlauf"); await warten(1500);
    const spur = /Zugriff verweigert/.test(await hauptText(p));
    urteil("P040-03", t.length === 0 && !spur, `un « Retour » du téléphone : toast ${t.length ? "« " + t[0] + " »" : "aucun"} ; Verlauf ${spur ? "porte" : "ne porte pas"} une ligne « Zugriff verweigert » à ton nom`);
    await c.close();
  }

  // P040-05 · le compte sans profil
  if (soll("P040-05")) {
    const c = await kontext(true); const p = await c.newPage();
    await anmelden(p, OHNE, null);
    const s = await hauptText(p);
    const m = /Kein Profil hinterlegt[^\n]*/.exec(s);
    urteil("P040-05", !!m && !/bei der Disposition/.test(m[0]), `bannière : « ${m ? m[0] : "—"} »`);
    await c.close();
  }

  // P040-06 · Datencenter › Papierkorb
  if (soll("P040-06")) {
    const c = await kontext(true); const p = await c.newPage();
    await anmelden(p, DOPPEL, "Teamleiter");
    await ansicht(p, "datencenter"); await warten(1000);
    await p.locator("button", { hasText: /^🗑$/ }).first().click(); await warten(1000);
    await p.locator(".modal button", { hasText: "OK, löschen" }).first().click(); await warten(2000);
    await p.getByText(/🗑 Papierkorb/).first().click(); await warten(2000);
    const s = await hauptText(p);
    const m = /(Zugeordnet von|Entfernt von|Gelöscht von)[^\n]*/.exec(s);
    urteil("P040-06", !!m && !/^Zugeordnet von/.test(m[0]), `ligne de la pièce retirée : « ${m ? m[0] : "—"} » (le geste fait était « entfernen »)`);
    await c.close();
  }
} catch (e) { kaputt("geste", e); }
await browser.close(); server.close();
console.log(rot ? `${rot} ROUGE(S)` : "TOUT VERT");
process.exit(rot ? 1 : 0);
