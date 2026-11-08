#!/usr/bin/env node
// B1-r6 (M24) · BANC « le monde palette ne fait AUCUN appel serveur ». Vraie app (?dev=ma&welt=palette) : on ouvre Team, on parcourt
// Chats → Für dich → Mitteilungen → Archiviert → Chats, puis on lit le compteur de la garde sans session (lib/ohneSitzungWache.js :
// chaque RPC/REST retenu « JWT fehlt — lokal abgewiesen » y est compté). Attendu : 0. Mutant (team_alle_lesen branché sans garde) : ≥ 1 → EXIT 1.
// Usage : node palette-kein-rpc.cjs [port=5173]
const { chromium } = require("playwright");
(async () => {
  const port = process.argv[2] || 5173, base = `http://localhost:${port}`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T05:30:00Z"));
  await p.addInitScript(() => { const f = window.fetch; window.__f = []; window.fetch = function (i, o) { window.__f.push(String((i && i.url) || i)); return f.apply(this, arguments); }; });
  let wache = "/src/lib/ohneSitzungWache.js"; p.on("request", (r) => { if (/\/ohneSitzungWache\.js/.test(r.url())) wache = new URL(r.url()).pathname + new URL(r.url()).search; });
  const netz = []; p.on("request", (r) => { if (/\/rest\/v1\/|\/rpc\/|supabase\.co/.test(r.url())) netz.push(r.url().slice(0, 100)); });
  await p.goto(`${base}/ma/team?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp"); await p.waitForTimeout(2500);
  await p.locator('[data-anker="ma-tab-chat"]').first().click();
  await p.waitForSelector(".maapp .macontent .mx-team"); await p.waitForTimeout(4000);
  for (const v of ["todo", "bell", "list"]) { const k = p.locator(`.mx-tseg [data-v="${v}"]`).first(); if (await k.count()) { await k.click(); await p.waitForTimeout(1500); } }
  const a = p.locator('.mx-trow.arch').first(); if (await a.count()) { await a.click(); await p.waitForTimeout(1200); }
  // le MÊME module que l'app (Vite lui colle ?t=… après une édition : une autre URL serait une autre instance, donc un compteur à 0)
  const n = await p.evaluate(async (u) => (await import(u)).ohneSitzungZaehler(), wache);
  const urls = await p.evaluate(() => (window.__f || []).filter((u) => /rpc|rest\/v1/.test(u)).map((u) => u.replace(/^.*\/(rpc|rest\/v1)\//, "$1/").slice(0, 60)));
  if (urls.length) console.log("  appels :", [...new Set(urls)].join(", "));
  console.log(`appels retenus par la garde : ${n} ; requêtes réseau vers le serveur : ${netz.length}`);
  await b.close();
  process.exit(n === 0 && netz.length === 0 ? 0 : 1);
})().catch((e) => { console.error(e.message); process.exit(1); });
