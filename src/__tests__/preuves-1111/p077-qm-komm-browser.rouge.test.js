/* global process */
// ROUGE VOULU : WhatsApp-Versand tente d'écrire `state:wa` pour un profil en lecture (QM) et Retour au téléphone quitte Team au lieu de fermer le fil — à verdir par la correction dans src/legacy/App.jsx (WhatsAppExport, l.13024) et src/modules/dispoteam/komm/KommTeam.jsx (ansicht, l.441)
// ============================================================
//  PARCOURS 077 (11.11.2026) — QM · Team, Chat, Mitteilungen, cloche — AU NAVIGATEUR.
//
//  L'app CONSTRUITE (vite build, adresse de staging factice), le monde de
//  banc PGlite (scripts/r33/boot-bank : toutes les migrations, RLS par
//  compte), le compte « p-rolle-qm ». Aucune requête ne quitte 127.0.0.1 :
//  ce qui vise Supabase est servi par le double PgRest, le reste est coupé.
//  Monde de banc inventé (aucune personne réelle).
//
//  P077-1 · MAJEUR — Kommunikation › WhatsApp, bureau : le QM (lecture seule,
//       « QM schreibt nirgends ») a « 🖼 Als Bild senden » (et « WhatsApp »
//       pour le texte). Le clic copie l'image, ouvre WhatsApp, PUIS écrit la
//       marque « gesendet » dans `state:wa` (App.jsx:13024 `gesendet()` sans
//       garde de droit). Le serveur refuse (règle 20261103180000 : bestaetigung|
//       plan|verwaltung|sonder.wa_bestaetigen) et l'écran affiche
//       « WhatsApp-Versand — keine Berechtigung. Nicht gespeichert — sie liegt
//       im Papierkorb dieses Geräts. » : un message d'erreur pour un geste que
//       l'écran lui a offert.
//  P077-2 · MAJEUR — Team, téléphone : ouvrir un fil (Ganzes Team) puis le
//       geste Retour (Android / bouton du navigateur) : on QUITTE Team pour
//       l'écran d'avant, le fil est perdu. Cause : KommTeam.jsx garde la vue
//       liste/fil dans un état React (`ansicht`, l.441) sans entrée
//       d'historique ; Retour relit l'adresse précédente (même défaut que
//       P007-1 côté Mitarbeiter, TeamMaB1.jsx).
//
//  Le banc construit l'app une fois (≈ 15 s) dans $BANK_TMP (défaut /tmp).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-parcours-077-dist");
const FAKE = "https://bank.supabase.co";

let server, browser, db, rest, APP;
const fremd = [];
const waSchreiben = [];

async function kontext(viewport) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block" });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  }));
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { if (!/whatsapp\.com/.test(url)) fremd.push(url.slice(0, 100)); return route.abort(); }
    if (r.method() !== "GET" && /app_state/.test(url) && (/key=eq\.state%3Awa(&|$)/.test(url) || /"key":"state:wa"/.test(r.postData() || ""))) waSchreiben.push(r.method() + " " + url.replace(FAKE, ""));
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  const konto = KONTEN.find((k) => k.drole === "qm");
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 });
  await page.waitForTimeout(2000);
  return page;
}
// navigation interne de l'app (le menu fait la même chose : pushState + popstate)
const geh = async (page, pfad, ms = 3500) => {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, pfad);
  await page.waitForTimeout(ms);
};
const sichtbar = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].some((x) => x.offsetParent), sel);

beforeAll(async () => {
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  ({ db } = await weltBauen({ log: () => {} }));
  rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}/`;
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
}, 300000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); });

describe("Parcours 077 · QM · Kommunikation au navigateur", () => {
  it("P077-1 · WhatsApp, bureau : « Als Bild senden » ne tente aucune écriture de `state:wa` pour le QM (lecture seule) et n'affiche aucun refus", async () => {
    const page = await kontext({ width: 1366, height: 768 });
    await geh(page, "/wa", 5000);
    await page.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.offsetParent && /Als Bild senden/.test(b.innerText)), null, { timeout: 30000 });
    // témoin : l'écran est bien la page WhatsApp, chiffres de lecture visibles
    const vorher = await page.evaluate(() => document.body.innerText);
    expect(vorher).toMatch(/gesendet/);
    expect(vorher).toContain("Alle Texte kopieren");
    waSchreiben.length = 0;
    await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.offsetParent && /Als Bild senden/.test(b.innerText)).click());
    await page.waitForTimeout(6000);
    const nachher = await page.evaluate(() => document.body.innerText);
    expect(nachher, "le geste lui-même a eu lieu (copie ou téléchargement)").toMatch(/Bild (kopiert|heruntergeladen)/);
    expect(waSchreiben, "écriture de state:wa tentée par un profil en lecture").toEqual([]);
    expect(nachher).not.toMatch(/WhatsApp-Versand — keine Berechtigung/);
    expect(fremd).toEqual([]);
    await page.context().close();
  }, 180000);

  it("P077-2 · Team, téléphone : Retour depuis un fil ramène à la liste des Chats, on reste dans Team", async () => {
    const page = await kontext({ width: 390, height: 844 });
    await geh(page, "/abwesenheiten", 2500);
    await geh(page, "/showroom", 4000);
    expect(await sichtbar(page, '[data-anker="team.zeile.team"]'), "témoin : la liste des Chats").toBe(true);
    await page.evaluate(() => [...document.querySelectorAll('[data-anker="team.zeile.team"]')].find((x) => x.offsetParent).click());
    await page.waitForTimeout(2500);
    expect(await sichtbar(page, "textarea"), "témoin : le fil « Ganzes Team » est ouvert").toBe(true);
    await page.goBack();
    await page.waitForTimeout(3000);
    expect(new URL(page.url()).pathname, "Retour a quitté Team").toBe("/showroom");
    expect(await sichtbar(page, '[data-anker="team.zeile.team"]'), "Retour ramène à la liste").toBe(true);
    expect(fremd).toEqual([]);
    await page.context().close();
  }, 180000);
});
