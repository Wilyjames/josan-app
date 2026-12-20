// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-ckl-wer (EMPILÉ sur css-d-survol, ed7175eb3f) — BANC ROUGE PUIS VERT.
//
//  Baustellen-Postfach (DEV : ?dev=dispo, profil Administrator ; BUILD : voir plus bas ; fenêtre 1280 × 800) › « Checkliste » : un point coché
//  (« Nicht geprüft · A.1.1 » → coché, dans le monde LOCAL jetable du banc) affiche sous sa case la trace
//  « qui a contrôlé, quand, à quel titre » (.ckl-ok-wer, styles.js l. 21293). Elle garde en SOMBRE l'encre
//  du clair ${C.slate} : #5F6672 sur le fond sombre de la fenêtre = 2,57:1.
//
//  ROUGE : sombre < 4,5:1.   VERT : sombre ≥ 4,5:1, clair inchangé ≥ 4,5:1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import process from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

// 22.11 (M8, lot 526) — LA MÊME MESURE SUR LA BUILD. `?dev=dispo` (et `?demo=dispo`) n'existe qu'en DEV : au build,
// harnischKonto (lib/dev-harnisch.js) rend null — n°155 — et main.jsx monte AuthGate ; la 1re preuve « build » s'arrêtait
// donc au choix du profil, sans rien mesurer. Chemin build, sans toucher l'app ni sortir de la machine :
//   · `vite build` (NODE_ENV=production, interrupteurs de build-schalter.json comme `npm run build`), adresse staging
//     FACTICE https://bank.supabase.co, production morte (127.0.0.1:9), servi en statique sur bank.staging.localhost ;
//   · le monde PGlite de la boot-bank (scripts/r33/boot-bank : migrations + seed, comptes INVENTÉS p-rolle-*@bank.test,
//     mot de passe du double) répond à chaque appel Supabase par page.route ; tout autre hôte est coupé et compté ;
//   · le compte INVENTÉ « master » se connecte par l'écran de connexion, et la session tourne en MODE DÉMO :
//     sessionStorage josan_demo = "1", la clé que pose le bouton « Demo-Modus starten » (App.jsx l. 1069, lue l. 1049) —
//     données d'exemple de demoData, aucune écriture vers le serveur, badge « 🎭 Demo » vérifié.
//   Aucun compte réel, aucune base réelle, aucun réseau externe.
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const FAKE = "https://bank.supabase.co";
const BANK_HOST = "bank.staging.localhost";
let server, browser, basis, dist, statik, db, rest, app;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  // BUILD : un dossier jetable ; l'environnement de vitest (VITEST*, NODE_ENV=test) n'entre pas dans la build.
  dist = fs.mkdtempSync(path.join(process.env.BANK_TMP || os.tmpdir(), "ckl-wer-dist-"));
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST/.test(k) && !/^VITE_SUPABASE_/.test(k)));
  execFileSync(process.execPath, [path.join(WURZEL, "node_modules/vite/bin/vite.js"), "build", "--outDir", dist, "--emptyOutDir", "--logLevel", "error"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    env: { ...env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
  statik = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(dist, p);
    if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, "index.html");
    const typ = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => statik.listen(0, "127.0.0.1", r));
  app = `http://${BANK_HOST}:${statik.address().port}`;
  ({ db } = await weltBauen({ log: () => {} }));
  rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  browser = await chromium.launch({ args: [`--host-resolver-rules=MAP ${BANK_HOST} 127.0.0.1`] });
}, 600000);
afterAll(async () => {
  if (browser) await browser.close(); if (server) await server.close(); if (statik) statik.close(); if (db) await db.close();
  if (dist) fs.rmSync(dist, { recursive: true, force: true });
});

/** DEV : le harnais ?dev=dispo, profil « Administrator » choisi à l'écran (comme avant). */
async function devOeffnen(ctx) {
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  const profil = page.getByRole("button").filter({ hasText: /^Administrator/ }).first();
  await profil.waitFor({ state: "visible", timeout: 120000 });
  await profil.click();
  return page;
}

/** BUILD : la porte AuthGate, le compte INVENTÉ master du monde PGlite, la session en mode démo (josan_demo). */
async function buildOeffnen(ctx) {
  await ctx.addInitScript(() => { try { sessionStorage.setItem("josan_demo", "1"); } catch { /* stockage refusé */ } });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {   // temps réel du double : répondu ici, jamais ouvert vers un serveur
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  }));
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(app) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  const konto = KONTEN.find((k) => k.drole === "master");
  await page.goto(app + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });   // la build n'a pas de harnais : la porte
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  return page;
}

// 22.11 (M8) : sous charge, au PREMIER contexte (Vite froid), la fenêtre Checkliste ne s'ouvrait pas en 8 × 20 s
// (« point A.1.1 absent — fenêtre : aucune », 2 fois sur 3 sur la prod 3208) ; le 2e contexte, serveur chaud, passait.
// On rejoue UNE fois dans un contexte neuf — seulement sur cette absence ; la mesure du contraste ne change pas.
async function trace(modus, dunkel) {
  try { return await traceEinmal(modus, dunkel); }
  catch (e) { if (!/point A\.1\.1 absent/.test(String(e && e.message))) throw e; return traceEinmal(modus, dunkel); }
}

async function traceEinmal(modus, dunkel) {
  const sel = ".ckl-ok-wer";
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await (modus === "build" ? buildOeffnen : devOeffnen)(ctx);
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-postfach']").click());
  const punkt = page.locator("[aria-label='Nicht geprüft · A.1.1']").first();
  const knopf = page.locator("[data-anker='bau-postfach.checkliste']").first();
  const anlegen = page.locator(".phc-voile [data-anker='checkliste.akte-anlegen']").first();
  let akteAngelegt = 0;
  await knopf.waitFor({ state: "visible", timeout: 120000 });
  for (let versuch = 0; versuch < 8; versuch++) {   // sous charge, la vue ou la liste se montent tard : on reclique seulement si aucune fenêtre n'est ouverte
    if (!(await page.locator(".phc-voile").count())) await knopf.evaluate((e) => e.click()).catch(() => {});   // clic DOM : sous charge le clic souris était intercepté
    await punkt.or(anlegen).first().waitFor({ state: "attached", timeout: 20000 }).catch(() => {});
    // BUILD (22.11, lot 526) : la grappe s'ouvre parfois « Noch keine Akte für diese Baustelle » (~1 fois sur 2 : le semis
    // démo de l'AKTE, lib/demo/dokumente.demodata.js, ne l'a pas posée), ses points deviennent « Nicht geprüft · A.1.1 —
    // Erst Akte anlegen — dann abzeichnen » et le restent (relu jusqu'à 164 s). On fait le geste que l'écran propose :
    // « Akte anlegen und Entwurf erzeugen » (Checkliste.jsx, data-anker checkliste.akte-anlegen) — magasin démo, rien au serveur.
    if (!(await punkt.count()) && (await anlegen.count())) { akteAngelegt += 1; await anlegen.evaluate((e) => e.click()).catch(() => {}); }
    if (await punkt.waitFor({ state: "attached", timeout: 20000 }).then(() => true, () => false)) break;
    const voile = page.locator(".phc-voile");   // fenêtre ouverte sans liste : on la referme pour rouvrir au tour suivant
    if (await voile.count()) { await page.keyboard.press("Escape"); await page.waitForTimeout(500); if (await voile.count()) await voile.getByRole("button", { name: /✕|Schließen/ }).first().click({ timeout: 5000 }).catch(() => {}); }
  }
  if (!(await punkt.count())) {
    const fenster = ((await page.locator(".phc-voile").first().innerText().catch(() => "aucune")) || "").replace(/\s+/g, " ").slice(0, 300);
    await ctx.close().catch(() => {});
    throw new Error("point A.1.1 absent — fenêtre : " + fenster);
  }
  await punkt.scrollIntoViewIfNeeded({ timeout: 60000 });
  await punkt.click({ timeout: 60000 });   // monde local du banc, jeté à la fin
  await page.waitForSelector(".ckl-ok-wer", { timeout: 60000 });
  await page.waitForTimeout(400);
  const m = await page.evaluate((sel) => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    const e = document.querySelector(sel); let t = e;
    const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (/[\p{L}\p{N}]/u.test(n.nodeValue)) { t = n.parentElement; break; } }
    const f = rgb(getComputedStyle(t).color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
    return { n: document.querySelectorAll(sel).length, demo: !!document.querySelector(".demo-badge"), thema: document.documentElement.dataset.theme, hover: e.matches(":hover"), text: e.textContent.trim().slice(0, 20), farbe: getComputedStyle(t).color, fond: "rgb(" + b.join(",") + ")",
      ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 };
  }, sel);
  await ctx.close();
  return { ...m, akteAngelegt };
}

describe("css-d-ckl-wer · la trace d'un point coché de la Checkliste se lit (≥ 4,5:1) à 1280 px", () => {
  for (const modus of ["dev", "build"]) for (const dunkel of [false, true]) {
    it(`${modus} · ${dunkel ? "sombre" : "clair (inchangé)"} : « qui a contrôlé, quand » ≥ 4,5:1`, async () => {
      const m = await trace(modus, dunkel);
      console.log(`[ckl-wer-kontrast] ${modus} ${dunkel ? "sombre" : "clair"} : ${m.n} mesure(s), ratio ${m.ratio}:1 — « ${m.text} » ${m.farbe} sur ${m.fond}${m.demo ? " (session démo)" : ""}${m.akteAngelegt ? " · Akte angelegt à l'écran" : ""}`);
      expect(m.n, "nombre de traces mesurées").toBeGreaterThan(0);
      if (modus === "build") expect(m.demo, "la session de la build tourne en mode démo (badge 🎭 Demo)").toBe(true);
      expect(m.thema).toBe(dunkel ? "dark" : "light");
      expect(m.text.length).toBeGreaterThan(0);
      expect(m.ratio, `« ${m.text} » ${m.farbe} sur ${m.fond}`).toBeGreaterThanOrEqual(4.5);
      expect(fremd, "aucune requête hors de la machine (127.0.0.1, bank.staging.localhost, double PGlite)").toEqual([]);
    }, 480000);
  }
});
