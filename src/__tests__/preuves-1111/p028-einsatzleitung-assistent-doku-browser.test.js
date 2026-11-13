/* global process */
// ROUGE VOULU : le Josan-Assistent dit « Ausgeführt … Den Schirm öffnen — durchgeführt » sans rien ouvrir, et la Dokumentation écrit « 1 Auffälligkeiten » — à verdir par la correction dans src/lib/assistent/auftragKatalog.js (l.163/174/206) + src/legacy/App.jsx (l.4735) et src/modules/dokumentation/components/DokumentationBereich.jsx (l.377-381)
// RÉÉCRITURE DÉCLARÉE 12.11 (M2.chef-preuves) : témoin Lohn — le retour popstate est silencieux (P040-03, 70bdcc54d4, App.jsx:4830) ; le refus nommé est vérifié via l'assistant. 12 expect avant, 15 après. P028-1 : le compte rendu est capté à son apparition (MutationObserver, window.__berichte) ; précondition et assertions inchangées. Puis (M2 08:43Z) la précondition « compte rendu affiché » devient « l'écran visé s'est ouvert » ; 15 → 16 expect.
// ============================================================
//  PARCOURS 028 (11.11.2026) — Einsatzleitung · Statistik, Dokumentation,
//  Bücher — AU NAVIGATEUR.
//
//  L'app CONSTRUITE (vite build, adresse de staging factice), le monde de
//  banc PGlite (scripts/r33/boot-bank : toutes les migrations, RLS par
//  compte), le compte « p-rolle-einsatzleiter ». Aucune requête ne quitte
//  127.0.0.1 (le banc le vérifie).
//
//  P028-1 · MAJEUR — Josan-Assistent : « Was verdient Dorian Hellmann? » →
//       « Öffnen und zeigen » → « Ja, ausführen » → « Ausgeführt. Was
//       geschehen ist: Den Schirm öffnen, der das zeigt — durchgeführt »,
//       MAIS l'écran reste sur /assistent (l'ordre visait le plan). Même chose
//       pour « Wie hoch ist die Lohnsumme im
//       November? » (→ lohnmonat, que l'Einsatzleitung n'a pas le droit
//       d'ouvrir — G40 — et le compte rendu dit quand même « durchgeführt »).
//       Cause : l'ordre pose `{ ziel: "<vue>" }` (auftragKatalog.js:206,
//       163, 174), la porte de l'hôte `gehZu` → `oeffneZiel` ne lit que
//       `z.view` (App.jsx:4735) et rend `undefined` même quand `go` refuse :
//       `auftragAusfuehren` compte l'étape « durch ».
//  P028-2 · mineur — Dokumentation › « Inhalt anzeigen » : la puce dit
//       « 1 Auffälligkeiten » (et « 1 offene Posten », « 1 Belege »…).
//       Cause : DokumentationBereich.jsx:377-381 colle le nombre devant un
//       pluriel fixe.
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
const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "josan-parcours-028-dist");
const FAKE = "https://bank.supabase.co";

let server, browser, db, APP, page, fremd = [];
const text = () => page.evaluate(() => document.body.innerText);
const pfad = () => new URL(page.url()).pathname;
const geh = async (p, ms = 4000) => {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, p);
  await page.waitForTimeout(ms);
};
const knopf = (teil) => page.evaluate((teil) => {
  const b = [...document.querySelectorAll("button")].find((x) => x.offsetParent && !x.disabled && x.innerText.includes(teil));
  if (!b) return false; b.click(); return true; }, teil);
const toasts = () => page.evaluate(() => window.__toasts || []);

/** Pose une question au Josan-Assistent, dit « Ja, ausführen », rend ce qui s'est passé. */
async function fragenUndJa(frage) {
  await geh("/assistent", 3000);
  const feld = page.locator("input[placeholder^=\"Wer kann\"]").first();
  await feld.fill(frage); await feld.press("Enter");
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__berichte = []; });
  const ja = await knopf("Ja, ausführen");
  await page.waitForTimeout(3000);
  const b = await page.evaluate(() => (window.__berichte || []).slice(-1)[0] || "");   // le dernier compte rendu paru (réécriture déclarée)
  return { ja, pfad: pfad(), bericht: b, toasts: await toasts() };
}

beforeAll(async () => {
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    execFileSync("node", ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  ({ db } = await weltBauen({ log: () => {} }));
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}/`;

  const konto = KONTEN.find((k) => k.drole === "einsatzleiter");
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block" });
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
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  await ctx.addInitScript(() => {
    window.__toasts = [];
    const lesen = () => document.querySelectorAll(".toast").forEach((e) => { const s = e.innerText.replace(/\s+/g, " ").trim(); if (s && !window.__toasts.includes(s)) window.__toasts.push(s); });
    document.addEventListener("DOMContentLoaded", () => new MutationObserver(lesen).observe(document.body, { subtree: true, childList: true, characterData: true }));
    // RÉÉCRITURE DÉCLARÉE 12.11 (P028-1, accord M2) : le compte rendu « Ausgeführt. … » est capté AU MOMENT où il paraît —
    // « Ja, ausführen » ouvre l'écran (3e05e2c8f0, 70bdcc54d4), le compte rendu n'est plus dans le body quand le banc lit.
    window.__berichte = [];
    const fangen = (muts) => { for (const m of muts) { const ns = m.type === "characterData" ? [m.target.parentElement] : [...m.addedNodes].map((n) => (n.nodeType === 1 ? n : n.parentElement));
      for (const n of ns) { if (!n || !n.innerText) continue; const t = n.innerText; const k = t.indexOf("Ausgeführt.");
        if (k >= 0) { const s = t.slice(k, k + 200); if (window.__berichte[window.__berichte.length - 1] !== s) window.__berichte.push(s); } } } };
    document.addEventListener("DOMContentLoaded", () => new MutationObserver(fangen).observe(document.body, { subtree: true, childList: true, characterData: true }));
  });
  page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 });
  await page.waitForTimeout(2000);
}, 300000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); });

describe("Parcours 028 · Einsatzleitung au navigateur — Assistent et Dokumentation", () => {
  it("témoin : les vues Lohn sont refusées en clair, Monat montre « Lohnsumme: im Lohn » sans aucun montant", async () => {
    // 12.11 (M2.reste-partiel) : un popstate est un geste « retour » ; depuis P040-03 (décision adoptée, 70bdcc54d4,
    // App.jsx:4830) un retour vers une vue d'un autre profil est SILENCIEUX — ni toast, ni ligne « Zugriff verweigert ».
    await page.evaluate(() => { window.__toasts = []; });
    await geh("/lohnmonat", 3000);
    expect(pfad(), "le retour ne montre pas la vue refusée").not.toBe("/lohnmonat");
    expect((await toasts()).join(" "), "le retour vers une vue d'un autre profil reste silencieux (P040-03)").not.toContain("nicht freigegeben");
    // Le refus NOMMÉ vit sur la vraie porte `go` (un ordre, un lien) : l'assistant demande Lohn-Monat.
    await page.evaluate(() => { window.__toasts = []; });
    const r = await fragenUndJa("Wie hoch ist die Lohnsumme im November?");
    expect(r.ja, "précondition : l'ordre est proposé").toBe(true);
    expect(r.toasts.join(" ")).toContain("Lohn-Monat — Diese Ansicht ist für dein Profil nicht freigegeben (Einsatzleitung)");
    await geh("/monat", 4000);
    const t = await text();
    expect(t).toContain("Verdienst und Lohnsumme berechnet nur der Lohn");
    expect(t).not.toMatch(/€/);
    expect(fremd).toEqual([]);
  }, 60000);

  it("P028-1 · « Ja, ausführen » sur « Öffnen und zeigen » : « durchgeführt » veut dire que l'écran s'est ouvert", async () => {
    const r = await fragenUndJa("Was verdient Dorian Hellmann?");   // l'ordre le plus faible : ouvrir le plan (vue permise à l'EL)
    expect(r.ja, "l'ordre « Öffnen und zeigen » est proposé (précondition)").toBe(true);
    // RÉÉCRITURE DÉCLARÉE 12.11 (M2 08:43Z, PRÉCONDITION seulement) : un ordre GEH_ZU ouvre l'écran voulu, et l'écran EST
    // le compte rendu — AuftragKarte.jsx:80 n'écrit « Ausgeführt » que pour un lauf qui reste sur la carte.
    // L'ordre « Öffnen und zeigen » vise zielVon(l) (auftragKatalog.js:213) : une personne → « stamm », sinon « plan ».
    expect(r.pfad, "précondition : l'écran visé s'est ouvert (plus /assistent)").not.toBe("/assistent");
    expect(r.pfad.split("/")[1], "précondition : c'est le bon écran (plan ou stamm, zielVon)").toMatch(/^(plan|stamm)$/);
    expect(/durchgeführt/.test(r.bericht) ? r.pfad : "rien annoncé",
      `compte rendu « ${r.bericht.replace(/\s+/g, " ")} » mais l'écran est resté sur /assistent`).not.toBe("/assistent");
  }, 60000);

  it("P028-1 · une vue refusée (Lohn-Monat, G40) n'est jamais annoncée « durchgeführt »", async () => {
    const r = await fragenUndJa("Wie hoch ist die Lohnsumme im November?");
    expect(r.ja).toBe(true);
    expect(r.pfad).not.toBe("/lohnmonat");
    expect(r.bericht, "le compte rendu ment : rien n'a été ouvert").not.toMatch(/durchgeführt/);
  }, 60000);

  it("P028-2 · Dokumentation : aucune puce « 1 Auffälligkeiten » / « 1 offene Posten » / « 1 Belege »", async () => {
    await geh("/dokumentation", 4000);
    const chips = new Set();
    for (const art of ["tag", "woche", "monat"]) {
      await page.locator('label.lbl:has-text("Zeitraum") .jw-knopf').first().click();
      await page.waitForTimeout(150);
      await page.locator(`.jw-blatt [role=option][data-wert="${art}"]`).first().click();
      await page.waitForTimeout(200);
      await knopf("Inhalt anzeigen");
      await page.waitForTimeout(2500);
      for (const c of await page.evaluate(() => [...document.querySelectorAll(".kf-chip")].map((e) => e.innerText.trim()))) chips.add(c);
    }
    const alle = [...chips];
    expect(alle.some((c) => /Auffälligkeiten/.test(c)), "précondition : la puce existe").toBe(true);
    expect(alle.filter((c) => /^1 (Auffälligkeiten|offene Posten|Belege|Vorgänge im Verlauf)$/.test(c)), "pluriel collé à 1").toEqual([]);
  }, 90000);
});
