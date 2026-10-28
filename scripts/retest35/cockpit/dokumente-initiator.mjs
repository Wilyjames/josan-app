#!/usr/bin/env node
// RETEST 3.5 · B7-2 — wer schreibt `state:dokumente`, wenn chefin im Menü eine
// Mitarbeiter-Ansicht (« UD », « VN ») öffnet ? Nur Staging. Die Schreibung
// wird LOKAL mit 403 beantwortet (route.fulfill) und erreicht Staging nie ;
// festgehalten wird nur der JS-Aufrufstapel (CDP initiator.stack), Pfad, Methode.
//   node scripts/retest35/cockpit/dokumente-initiator.mjs <ausgabe.json> [--rolle chefin] [--punkte UD,VN]
import fs from "node:fs";
import { chromium } from "playwright";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const a = process.argv.slice(2);
const OUT = a.find((x) => !x.startsWith("--")) || "dokumente-initiator.json";
const ROLLE = a.includes("--rolle") ? a[a.indexOf("--rolle") + 1] : "chefin";
const PUNKTE = (a.includes("--punkte") ? a[a.indexOf("--punkte") + 1] : "UD,VN").split(",");
const NAV = "nav.side-nav button, nav.side-nav a";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const funde = [];
const cdp = await ctx.newCDPSession(page);
await cdp.send("Network.enable");
cdp.on("Network.requestWillBeSent", (e) => {
  const r = e.request; if (!/supabase\.co\/rest\/v1\//.test(r.url) || r.method === "GET" || r.method === "HEAD") return;
  const u = new URL(r.url); const body = r.postData || "";
  if (!/dokumente/.test(u.search + body.slice(0, 300))) return;
  const stapel = []; let s = e.initiator && e.initiator.stack;
  while (s && stapel.length < 40) { for (const f of s.callFrames || []) stapel.push(`${f.functionName || "?"} @ ${f.url.replace(/^.*\/assets\//, "")}:${f.lineNumber + 1}:${f.columnNumber + 1}`); s = s.parent; }
  funde.push({ m: r.method, p: u.pathname, key: (u.searchParams.get("key") || "").replace(/^eq\./, ""), aktion: aktuell, stapel });
});
let aktuell = "boot";
await ctx.route(/supabase\.co\/rest\/v1\/app_state.*/, (route) => {
  const r = route.request(); const u = new URL(r.url());
  if (r.method() !== "GET" && r.method() !== "HEAD" && /dokumente/.test(u.search + (r.postData() || "").slice(0, 300)))
    return route.fulfill({ status: 403, contentType: "application/json", body: JSON.stringify({ code: "42501", message: "retest: lokal abgewiesen" }) });
  return route.continue();
});
// Stapel aus der Seite : fetch umhüllt, nur Nicht-GET auf state:dokumente (keine Header, kein Körper).
await ctx.addInitScript(() => { const roh = window.fetch; window.__dok = [];
  window.fetch = function (input, init) { try { const url = String(input && input.url || input); const m = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
    if (m !== "GET" && m !== "HEAD" && /\/rest\/v1\//.test(url) && /dokumente/.test(url + String((init && init.body) || "").slice(0, 300))) window.__dok.push({ m, pfad: url.replace(/^https?:\/\/[^/]+/, "").slice(0, 120), stapel: String(new Error().stack).split("\n").slice(1, 30).map((z) => z.replace(/https?:\/\/[^/]+\/assets\//, "").trim()) }); } catch { /* nichts */ }
    return roh.apply(this, arguments); }; });
await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
let an = await anmeldenVt2609ImFenster(page, { karte: { konto: `p-rolle-${ROLLE}@josan-test.invalid` }, sekunden: 60 });
if (!an.lebt) { const t0 = Date.now(); while (Date.now() - t0 < 150000) { if (await page.evaluate((s) => document.querySelectorAll(s).length > 0 && !document.querySelector("input[type=password]"), NAV)) { an = { lebt: true }; break; } await page.waitForTimeout(2000); } }
if (!an.lebt) { console.log("Anmeldung gescheitert:", an.zustand); await browser.close(); process.exit(2); }
await page.waitForTimeout(8000);
const titel = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => ({ t: (el.innerText || "").trim().split("\n"), anker: el.getAttribute("data-anker"), view: el.getAttribute("data-view") })).filter((x) => x.t[0] === "UD" || x.t[0] === "VN"), NAV);
for (const p of PUNKTE) {
  aktuell = "punkt:" + p;
  await page.evaluate(({ sel, p }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").trim().split("\n")[0] === p); if (el) el.click(); }, { sel: NAV, p });
  await page.waitForTimeout(12000);
  const st = await page.evaluate(() => { const x = window.__dok || []; window.__dok = []; return x; });
  for (const x of st) funde.push({ aktion: aktuell, quelle: "seite", ...x });
}
fs.writeFileSync(OUT, JSON.stringify({ rolle: ROLLE, menue: titel, funde }, null, 1));
console.log(JSON.stringify({ menue: titel, n: funde.length, je: funde.map((f) => `${f.aktion} ${f.m} ${f.key}`) }));
await browser.close();
