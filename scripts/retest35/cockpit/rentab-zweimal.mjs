#!/usr/bin/env node
// RETEST 3.5 · B7-1 — schreibt ein ZWEITES Öffnen von « Rentabilität je Baustelle »
// (gleiche Periode) erneut ? master, nur Staging. Zählung Methode/Pfad/Status/Schlüssel.
//   node scripts/retest35/cockpit/rentab-zweimal.mjs <ausgabe.json> [--rolle master]
import fs from "node:fs";
import { chromium } from "playwright";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";
import { istLeseRpc } from "../../../src/lib/leseAufrufe.js";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const a = process.argv.slice(2);
const OUT = a.find((x) => !x.startsWith("--")) || "rentab-zweimal.json";
const ROLLE = a.includes("--rolle") ? a[a.indexOf("--rolle") + 1] : "master";
const NAV = "nav.side-nav button, nav.side-nav a";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const netz = []; let aktion = "boot";
page.on("response", (r) => { const q = r.request(); let u; try { u = new URL(q.url()); } catch { return; }
  if (!/supabase\.co$/.test(u.hostname) || u.pathname.startsWith("/auth/")) return;
  const m = q.method(); if (m === "GET" || m === "HEAD" || m === "OPTIONS") return;
  if (u.pathname.startsWith("/rest/v1/rpc/") && istLeseRpc(u.pathname.slice(13))) return;
  netz.push({ aktion, m, p: u.pathname.slice(0, 60), key: (u.searchParams.get("key") || "").replace(/^eq\./, ""), st: r.status() }); });
const klick = (re) => page.evaluate(({ sel, src }) => { const r = new RegExp(src); const el = [...document.querySelectorAll(sel)].find((x) => r.test((x.innerText || "").trim().split("\n")[0])); if (el) { el.click(); return true; } return false; }, { sel: NAV, src: re });
await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
let an = await anmeldenVt2609ImFenster(page, { karte: { konto: `p-rolle-${ROLLE}@josan-test.invalid` }, sekunden: 60 });
if (!an.lebt) { const t0 = Date.now(); while (Date.now() - t0 < 150000) { if (await page.evaluate((s) => document.querySelectorAll(s).length > 0 && !document.querySelector("input[type=password]"), NAV)) { an = { lebt: true }; break; } await page.waitForTimeout(2000); } }
if (!an.lebt) { console.log("Anmeldung gescheitert"); process.exit(2); }
await page.waitForTimeout(15000);
const schritte = [["oeffnen1", "^Rentabilit"], ["weg", "^Cockpit$"], ["oeffnen2", "^Rentabilit"], ["weg2", "^Lage$"], ["oeffnen3", "^Rentabilit"]];
const klicks = {};
for (const [n, re] of schritte) { aktion = n; klicks[n] = await klick(re); await page.waitForTimeout(15000); if (n === "oeffnen2") await page.screenshot({ path: OUT.replace(/\.json$/, "_oeffnen2.png") }); }
aktion = "neuladen"; await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(30000);
aktion = "oeffnen4_nach_neuladen"; klicks[aktion] = await klick("^Rentabilit"); await page.waitForTimeout(15000);
const je = {}; for (const x of netz) (je[x.aktion] = je[x.aktion] || []).push(`${x.st} ${x.m} ${x.p}${x.key ? "[" + x.key + "]" : ""}`);
fs.writeFileSync(OUT, JSON.stringify({ rolle: ROLLE, klicks, je }, null, 1));
console.log(JSON.stringify({ klicks, je }, null, 1));
await browser.close();
