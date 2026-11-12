// ============================================================
//  M1.ba-01 · 12.11.2026 — LE PARCOURS TERRAIN DU MA, AU NAVIGATEUR (ordre M1 07:42Z / 07:49Z) :
//  « pointer hors ligne → revenir en ligne → Ganze Woche bestätigen ».
//
//  La chaîne réelle : l'app CONSTRUITE (vite build, staging FACTICE bank.supabase.co, dans $BANK_TMP —
//  jamais ./dist), le monde de banc PGlite (scripts/r33/boot-bank, comptes inventés), un Chromium
//  headless-shell de Playwright (jamais le Chrome complet), service worker bloqué, WebSocket répondu
//  par routeWebSocket, toute requête hors 127.0.0.1 / faux Supabase COUPÉE et comptée (`fremd`), la
//  garde banc-ohne-prod (setup) en plus. Lancé par vitest, avec env -u VITE_SUPABASE_*, sous le piège N=0.
//
//  ① Le MA (horloge du navigateur posée au jeudi 12.11.2026 18:00) coupe le réseau, ouvre une Schicht
//    passée de sa semaine et saisit ses heures : l'app le prend SANS RÉSEAU, rien n'atteint la base.
//  ② Il revient en ligne : la saisie part d'elle-même — `state:ist` de la BASE la porte.
//  ③ Un onglet NEUF (rien en local) : l'Ist se relit depuis le serveur.
//  ④ « Ganze Woche bestätigen » : `state:conf2` de la BASE porte sa semaine, et rien n'est parti ailleurs.
//  PERSONNES DU MONDE DE BANC (inventées). Le banc reconstruit l'app à chaque passage.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import process from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-ma-offline-woche-dist");
const FAKE = "https://bank.supabase.co";
const JETZT = new Date("2026-11-12T18:00:00+01:00");   // jeudi de la KW 46 : lundi–mercredi sont passés

let server, browser, db, APP, rest;
const fremd = [];
let offline = false;
const kv = async (key) => { const r = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
  return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; };

beforeAll(async () => {
  // env -u au lancement ; la garde banc-ohne-prod repose ensuite 127.0.0.1:9 : jamais une adresse réelle
  for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING"]) expect(String(process.env[k] || ""), k).not.toMatch(/supabase\.co/);
  execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  ({ db } = await weltBauen({ log: () => {} }));
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml",
      ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".png": "image/png" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}`;
  rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  // headless : Playwright prend chromium_headless_shell (pas d'executablePath vers le Chrome complet)
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
}, 300000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); });

async function onglet() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", isMobile: true, hasTouch: true });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  }));
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    if (offline) return route.abort("internetdisconnected");
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  await page.clock.install({ time: JETZT });
  return { ctx, page };
}
async function anmelden(page) {
  const konto = KONTEN.find((k) => k.drole === "mitarbeiter");
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.click("[data-welt=mitarbeiter]").catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector(".maapp .macontent", { timeout: 90000 });
  await page.waitForTimeout(2500);
}
const tab = async (page, id) => { await page.evaluate((id) => document.querySelector(`[data-anker="ma-tab-${id}"]`)?.click(), id); await page.waitForTimeout(1800); };
const knopf = (page, rx) => page.evaluate((src) => {
  const re = new RegExp(src); const b = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && re.test((x.innerText || "").trim()));
  if (!b.length) return null; b[0].scrollIntoView({ block: "center" }); b[0].click(); return (b[0].innerText || "").trim().slice(0, 60) + (b[0].disabled ? " [disabled]" : "");
}, rx.source);
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((t) => (t.innerText || "").trim()).filter(Boolean).join(" | "));
const istEintraege = async () => Object.entries((await kv("state:ist")) || {});

describe("MA · pointer hors ligne → en ligne → Ganze Woche bestätigen (navigateur, monde de banc)", () => {
  let gesetzt = null;   // { von, bis } saisis en ①
  let istVorher = 0;

  it("① sans réseau : l'Ist d'une Schicht passée se saisit, rien n'atteint la base", async () => {
    istVorher = (await istEintraege()).length;
    const { ctx, page } = await onglet();
    await anmelden(page);
    await tab(page, "plan");
    offline = true; await ctx.setOffline(true);
    const karte = await page.evaluate(() => {
      const k = [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].filter((x) => x.getBoundingClientRect().width > 0);
      if (!k.length) return null; k[0].scrollIntoView({ block: "center" }); k[0].click(); return k[0].innerText.replace(/\s+/g, " ").slice(0, 80);
    });
    expect(karte, "aucune carte de Schicht dans la semaine du MA").toBeTruthy();
    await page.waitForTimeout(1200);
    expect(await knopf(page, /^Zeiten erfassen/), "pas de « Zeiten erfassen » sur " + karte).toBeTruthy();
    await page.waitForTimeout(1200);
    gesetzt = await page.evaluate(() => {
      const z = [...document.querySelectorAll("input[type=time]")].filter((i) => i.getBoundingClientRect().width > 0);
      if (z.length < 2) return null;
      const plus = (v, m) => { const [h, mi] = String(v || "07:00").split(":").map(Number); const t = (h * 60 + mi + m + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
      return { von: plus(z[0].value, 7), bis: plus(z[1].value, 13) };
    });
    expect(gesetzt, "le formulaire n'a pas deux heures").toBeTruthy();
    const zeit = []; for (const h of await page.$$("input[type=time]")) if (await h.isVisible()) zeit.push(h);
    await zeit[0].fill(gesetzt.von); await zeit[1].fill(gesetzt.bis);
    const geklickt = await knopf(page, /speichern|melden|übernehmen|Speichern/);
    expect(geklickt, "pas de bouton d'enregistrement").toBeTruthy();
    expect(geklickt).not.toMatch(/\[disabled\]/);
    await page.waitForTimeout(2500);
    const t = await toasts(page);
    expect(t, "hors ligne, le MA doit lire que c'est gardé — pas un refus").not.toMatch(/fehlgeschlagen|Fehler|nicht gespeichert/i);
    expect((await istEintraege()).length, "hors ligne, rien n'a pu atteindre la base").toBe(istVorher);

    // ② retour du réseau : la saisie part d'elle-même
    offline = false; await ctx.setOffline(false);
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    let drin = false;
    for (let i = 0; i < 20 && !drin; i++) {
      await page.clock.runFor(1500); await page.waitForTimeout(700);
      drin = (await istEintraege()).some(([, w]) => w && JSON.stringify(w).includes(gesetzt.von) && JSON.stringify(w).includes(gesetzt.bis));
    }
    expect(drin, `revenu en ligne, state:ist de la base ne porte pas ${gesetzt.von}–${gesetzt.bis}`).toBe(true);
    await ctx.close();
  }, 300000);

  it("③ onglet NEUF (rien en local) : l'Ist se relit depuis le serveur", async () => {
    expect(gesetzt, "① n'a rien saisi").toBeTruthy();
    const { ctx, page } = await onglet();
    await anmelden(page);
    await tab(page, "plan");
    // la même carte (la première de la semaine) : son détail montre l'Ist enregistré
    await page.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].filter((x) => x.getBoundingClientRect().width > 0); if (k[0]) { k[0].scrollIntoView({ block: "center" }); k[0].click(); } });
    await page.waitForTimeout(1500);
    const text = await page.evaluate(() => document.querySelector(".maapp").innerText);
    expect(text, "le détail de la Schicht, relu du serveur, ne montre pas l'Ist").toContain(gesetzt.von);
    expect(text).toContain(gesetzt.bis);
    await ctx.close();
  }, 300000);

  it("④ « Ganze Woche bestätigen » : la base porte la semaine confirmée, aucune requête étrangère", async () => {
    const vorher = JSON.stringify((await kv("state:conf2")) || {});
    const { ctx, page } = await onglet();
    await anmelden(page);
    await tab(page, "plan");
    // la semaine à confirmer est celle qui vient (le plan envoyé) : on avance d'une semaine au plus deux fois
    let geklickt = await knopf(page, /Ganze Woche bestätigen|Wochenplan bestätigen/);
    for (let i = 0; i < 2 && !geklickt; i++) {
      await page.evaluate(() => document.querySelector('button[aria-label="Nächste Woche"]')?.click()); await page.waitForTimeout(1500);
      geklickt = await knopf(page, /Ganze Woche bestätigen|Wochenplan bestätigen/);
    }
    const sichtbar = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || b.getAttribute("aria-label") || "").trim().slice(0, 30)).filter(Boolean).join(" · "));
    expect(geklickt, "pas de « Ganze Woche bestätigen » — boutons visibles : " + sichtbar).toBeTruthy();
    expect(geklickt).not.toMatch(/\[disabled\]/);
    await page.waitForTimeout(1500);
    await knopf(page, /^(Ja|Bestätigen|OK)$/);   // une confirmation, s'il y en a une
    let neu = vorher;
    for (let i = 0; i < 15 && neu === vorher; i++) { await page.clock.runFor(1000); await page.waitForTimeout(600); neu = JSON.stringify((await kv("state:conf2")) || {}); }
    expect(neu, "state:conf2 de la base n'a pas bougé après « Ganze Woche bestätigen »").not.toBe(vorher);
    expect(await toasts(page)).not.toMatch(/fehlgeschlagen|Fehler/i);
    expect(fremd, "une requête a voulu sortir du banc").toEqual([]);
    await ctx.close();
  }, 300000);
});
