#!/usr/bin/env node
// ============================================================
// OFFEN FÜR START (Vorbereitung Phase A, nur aus dem Code gelesen — Staging nicht berührt)
//  Konto: RETEST355_KONTO (Standard « mitarbeiter » = p-rolle-mitarbeiter ; Konto 3 = « m03 » falls so gemeint → START nennt es). Passwort nur aus process.env.
//  ① Dateien EXT-28 B1 (fix/r355-dateien-b1 @ 4eeef5384, Migration 20261030360100): Weg = Chat › Baustellen-Fil der Testwoche › 📎 (MaChatSchichten.jsx:615, saveFile → KV file:<id> + Bucket kv-dateien, neu = erlaubt).
//     Zweiter Weg: « AU nachreichen » (AbwesenheitenView.jsx:437), nur wenn ein Test-Antrag sichtbar. « Wo er es nicht darf » (fremde file:/foto:-Schlüssel) hat KEINE App-Geste → NICHT MÖGLICH,
//     ein Direktaufruf wäre eine Rechte-Sonde: nur auf ausdrückliches Wort von START.
//  ② Chat/Inbox EXT-32/EXT-38 (fix/r355-p11-tables @ 17a835df3): sichtbar sind nur Fil-Karten (ma-chat.fil.*), .csk-badge, .tab-badge am Reiter ma-tab-chat; die RPCs chat_faden_bilanz / chat_ungelesen_tabellen werden mitgelesen.
//     « Gleich wie vorher » braucht den Wert VOR dem Schalter: START nennt ihn (RETEST355_UNREAD_VORHER=<n>) ; ohne ihn nur INFO + Selbstkonsistenz (Reload gleich).
//     P14 Glocke: schale-glocke-knopf / schale-glocke-panel (NotificationBell.jsx), nur Zählen/Sichtbarkeit.
//  ③ Boot (EXT-52, fix/r355-ma-boot @ 8c4caa491, ma_schlank): 390×844 Telefon, CPU 4×, Slow 4G (RTT 150 ms, ≈ 200 KB/s). Misst bei bestehender Sitzung: KALT (HTTP-Cache geleert) und WARM (2. Aufruf),
//     bis nav.tabbar (Schale) und .macontent (volle App) ; Schwellen warm 3000 / kalt 5000 ms ; Requests + Chunks nach <BELEG>/boot-*.json. Ohne Login-Zeit (die Bank von EXT-52 misst sie mit).
//  ④ outbox_idb: localStorage v2:outbox_idb=1 (je Tab, Reload), Offline-Nachricht im Fil der Testwoche, IDB josan-outbox/ausstand gefüllt, online → leer + Nachricht da nach Reload.
//  ⑤ Pull-to-refresh: computed overscroll-behavior-y von html und body = none, schon im Ladebildschirm (#boot0, DOMContentLoaded) und danach (EXT-51, index.html).
//  Testwoche: Baustelle mit « RETEST 3.5.5 » (VT2609); ohne Karte mit der Marke wird nichts geschrieben. Nichts wird gelöscht.
// ============================================================
// RETEST 3.5.5 · Rolle mitarbeiter (R7, Konto 3). RETEST354_ZIEL=lokal → Trockenlauf gegen vite + PGlite-Double (nur Selektoren).
import "./beleg-ma.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { sitzung as sitzungStaging, ende, punkt, pruefe, melde, nichtMoeglich, ampel, toasts, beleg, ERGEBNIS, ZIEL, LOKAL, MARKE355, istHaupt } from "../master/tuer355.mjs";

const KONTO = process.env.RETEST355_KONTO || "mitarbeiter";
const rolle = "mitarbeiter";
const BELEG = process.env.RETEST354_BELEG;   // von tuer355 gesetzt
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "ma355-"));
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

// ---------- Sitzung (staging: die Tür ; lokal: eigene Welt mit einem erfundenen MA) ----------
let LW = null;
async function sitzungMa() {
  if (!LOKAL) { const s = await sitzungStaging(KONTO, "telefon"); return s; }
  const { weltBauen, viteStarten, anmelden } = await import("../../r354/_harness.mjs");
  const { lokaleWerte, lokaleSql } = await import("../../retest354/lokal-welt.mjs");
  const { starten } = await import("../../retest354/gemeinsam.mjs");
  const konto = { id: "00000000-0000-4000-8000-000003550700", email: "ma@r355.test", role: "mitarbeiter", drole: "mitarbeiter", maId: "vt-1", name: "VT2609 Muster 01" };
  const db = await weltBauen([konto], lokaleWerte(), lokaleSql()); const vite = await viteStarten(); const browser = await starten();
  LW = { browser, vite };
  const s = await anmelden(browser, db, vite.port, konto, [konto], { width: 390, height: 844 }, null);
  const page = s.page; await page.waitForTimeout(6000);
  // Das Double meldet an, ohne die Maske auf « Mitarbeiter » zu stellen: Maske umschalten und neu anmelden (nur lokal).
  if (await page.locator("input[type=email]").count()) { await page.getByText("Mitarbeiter", { exact: true }).first().click(); await page.getByRole("button", { name: "Anmelden" }).click(); }
  await page.waitForSelector("nav.tabbar", { timeout: 90000 }).catch(() => {});
  const fehler = []; page.on("response", (r) => { if (r.status() >= 400 && /\/(rest|auth|storage|functions)\/v1\//.test(r.url())) fehler.push(`${r.status()} ${new URL(r.url()).pathname}`); });
  return { page, ctx: s.ctx, schliessen: () => s.ctx.close().catch(() => {}), rolle, netz: { marke: () => fehler.length, text: (m) => fehler.slice(m).join(" | ") } };
}
export async function endeAlles() { if (LW) { await LW.browser.close().catch(() => {}); LW.vite.beenden(); LW = null; } await ende(); }

// ---------- Gesten ----------
const tab = async (page, id) => { const ok = await page.evaluate((i) => { const b = document.querySelector(`[data-anker='ma-tab-${i}']`); if (b) { b.click(); return true; } return false; }, id); await page.waitForTimeout(1500); return ok; };
const filKarten = (page) => page.evaluate(() => [...document.querySelectorAll("[data-anker^='ma-chat.fil.']")].map((e) => ({ anker: e.dataset.anker, text: (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 100), neu: Number((e.querySelector(".csk-badge") || {}).innerText || 0) })));
const tabBadge = (page) => page.evaluate(() => Number((document.querySelector("[data-anker='ma-tab-chat'] .tab-badge") || {}).innerText || 0));
/** Öffnet das Fil der Testwoche (Karte mit Marke) ; null wenn keines da. */
async function testFil(page) {
  if (!(await tab(page, "chat"))) return null;
  await page.waitForTimeout(1500);
  const k = (await filKarten(page)).find((x) => x.text.includes(MARKE355));
  if (!k) return null;
  await page.evaluate((a) => document.querySelector(`[data-anker="${a}"]`)?.click(), k.anker);
  await page.waitForSelector("[data-anker^='mitarbeiter-chat-']", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
  return k;
}
const idbStand = (page) => page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("josan-outbox"); r.onerror = () => ok(null);
  r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains("ausstand")) { db.close(); return ok(null); }
    const q = db.transaction("ausstand").objectStore("ausstand").getAllKeys(); q.onsuccess = () => { db.close(); ok(q.result.length); }; q.onerror = () => { db.close(); ok(null); }; }; }));

// ---------- ① Dateien B1 ----------
export async function dateienB1(s) {
  const P = "Dateien B1 (EXT-28)"; const { page, netz } = s;
  const k = await testFil(page);
  if (!k) return nichtMoeglich(P, "Fil der Testwoche öffnen", `kein Chat-Fil mit « ${MARKE355} » (Test-MA nicht in der Testwoche eingeplant oder START fehlt)`);
  const datei = path.join(TMP, "RETEST355-ma-datei.png"); fs.writeFileSync(datei, PNG);
  const m = netz.marke();
  await page.setInputFiles("[data-anker^='mitarbeiter-chat-'] input[type=file]", datei);
  const text = `${MARKE355} MA-Datei ${new Date().toISOString().slice(11, 19)}`;
  await page.fill("[data-anker^='mitarbeiter-chat-'] textarea.chat-ta", text);
  await page.click("[data-anker^='mitarbeiter-chat-'] .sendbtn");
  const t = await toasts(page, 4000); await page.waitForTimeout(2500);
  const da = await page.evaluate((x) => [...document.querySelectorAll("[data-anker^='ma-chat.nachricht.']")].some((e) => (e.innerText || "").includes(x)), text);
  const ablehnung = await page.evaluate(() => [...document.querySelectorAll("[role=alert]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
  const fehl = netz.text(m);
  pruefe(da && !ablehnung.length && !/storage|kv-dateien|403/.test(fehl), P, "MA lädt im erlaubten Fil (KV darf) eine Datei hoch: Nachricht mit Anhang steht da, keine Ablehnung", rolle, `Toast: ${t.join(" / ") || "—"} · Alarm: ${ablehnung.join(" / ") || "—"} · ${fehl || "HTTP ok"}`);
  await beleg(page, "01-dateien-chat", "[data-anker^='mitarbeiter-chat-']");
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(3500); await testFil(page);
  pruefe(await page.evaluate((x) => [...document.querySelectorAll("[data-anker^='ma-chat.nachricht.']")].some((e) => (e.innerText || "").includes(x)), text), P, "nach Reload noch da (Datei im Bucket/KV geschrieben)", rolle);
  // zweiter Weg: AU nachreichen (Test-Abwesenheiten des Test-MA)
  let au = false;
  for (const id of ["profil", "antr", "plan"]) { await tab(page, id); await page.waitForTimeout(1200);
    const sel = await page.evaluate(() => { const l = [...document.querySelectorAll("label.filebtn")].find((x) => /AU nachreichen/.test(x.innerText)); return l ? true : false; });
    if (sel) { au = true; const m2 = netz.marke(); await page.setInputFiles("label.filebtn input[type=file]", datei); const t2 = await toasts(page, 5000);
      pruefe(!/403|storage|kv-dateien/.test(netz.text(m2)), P, "AU nachreichen an Test-Abwesenheit: keine Ablehnung", rolle, `Toast: ${t2.join(" / ") || "—"} · ${netz.text(m2) || "HTTP ok"}`); break; } }
  if (!au) nichtMoeglich(P, "AU nachreichen (zweiter Upload-Weg)", "kein « AU nachreichen » sichtbar (Test-Abwesenheit nicht krank/ohne AU) — START nennt den Eintrag");
  nichtMoeglich(P, "wo der MA es im KV nicht darf: gleiche Ablehnung im Bucket", "keine App-Geste überschreibt fremde file:/foto:; Direktaufruf = Rechte-Sonde, nur auf ausdrückliches Wort von START");
}

// ---------- ② Chat / Inbox / Notifications ----------
export async function chatInbox(s) {
  const P = "Chat/Inbox P10/P11 · Notifications P14"; const { page, netz } = s;
  const rpcs = []; const h = (r) => { const u = r.url(); if (/\/rpc\/(chat_|notif|eventlog)/.test(u)) rpcs.push(`${r.status()} ${new URL(u).pathname.split("/rpc/")[1]}`); };
  page.on("response", h);
  const m = netz.marke();
  if (!(await tab(page, "chat"))) { page.off("response", h); return nichtMoeglich(P, "Chat-Reiter öffnen", "kein ma-tab-chat in der MA-Sitzung"); }
  await page.waitForTimeout(2500);
  const karten = await filKarten(page); const badge = await tabBadge(page); const summe = karten.reduce((a, x) => a + x.neu, 0);
  page.off("response", h);
  melde("INFO", P, "Chat-Karten / Unread", rolle, `${karten.length} Karten · Summe Karten-Badges ${summe} · Reiter-Badge ${badge} · RPC: ${[...new Set(rpcs)].join(", ") || "keine (Schalter chat:bilanz aus oder nichts gelesen)"}`);
  pruefe(!netz.text(m), P, "Chat-Inbox lädt ohne HTTP-Fehler", rolle, netz.text(m) || "HTTP ok");
  const vorher = process.env.RETEST355_UNREAD_VORHER;
  if (vorher != null && vorher !== "") pruefe(String(badge) === String(vorher), P, "Unread-Zähler gleich wie vorher", rolle, `jetzt ${badge} · vorher ${vorher}`);
  else melde("NICHT GEPRÜFT", P, "Unread-Zähler gleich wie vorher", rolle, "Wert VOR dem Schalter fehlt (RETEST355_UNREAD_VORHER) — START nennt ihn; Selbstkonsistenz unten");
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(3500); await tab(page, "chat"); await page.waitForTimeout(2000);
  const badge2 = await tabBadge(page); const k2 = (await filKarten(page)).length;
  pruefe(badge2 === badge && k2 === karten.length, P, "Zähler und Kartenzahl nach Reload gleich", rolle, `Badge ${badge}→${badge2} · Karten ${karten.length}→${k2}`);
  await beleg(page, "02-chat-inbox", ".macontent");
  // P14 Notifications-Liste
  const glocke = await page.evaluate(() => !!document.querySelector("[data-anker='schale-glocke-knopf']"));
  if (!glocke) return nichtMoeglich(P, "P14 Glocke öffnen", "kein schale-glocke-knopf in der MA-Ansicht");
  const m3 = netz.marke();
  await page.evaluate(() => document.querySelector("[data-anker='schale-glocke-knopf']").click()); await page.waitForTimeout(2000);
  const n = await page.evaluate(() => { const p = document.querySelector("[data-anker='schale-glocke-panel']"); return p ? { ok: true, zeilen: p.querySelectorAll("[data-id]").length, text: (p.innerText || "").replace(/\s+/g, " ").trim().slice(0, 120) } : { ok: false }; });
  pruefe(n.ok && !netz.text(m3), P, "P14 Notifications-Liste öffnet ohne Fehler (sichtbar wie vorher)", rolle, n.ok ? `${n.zeilen} Zeilen · ${n.text}` : "Panel nicht geöffnet");
  await beleg(page, "03-glocke", "[data-anker='schale-glocke-panel']");
}

// ---------- ③ MA-Boot gedrosselt ----------
const SCHWELLE = { kalt: 5000, warm: 3000 };
async function bootLauf(page, modus) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  if (modus === "kalt") { await cdp.send("Network.clearBrowserCache"); await cdp.send("Storage.clearDataForOrigin", { origin: new URL(page.url()).origin, storageTypes: "cache_storage,service_workers" }).catch(() => {}); }
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200 * 1024, uploadThroughput: 94 * 1024 });   // Slow 4G ≈ 1,6 Mbit/s
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const reqs = []; let t0 = 0; const byId = new Map();
  const onReq = (r) => reqs.push({ t: Date.now() - t0, m: r.method(), pfad: new URL(r.url()).pathname, typ: r.resourceType(), k: 0 });
  const cdpReq = (e) => byId.set(e.requestId, new URL(e.request.url).pathname);
  const cdpFin = (e) => { const pf = byId.get(e.requestId); const q = pf && reqs.find((x) => x.pfad === pf && !x.k); if (q) q.k = Math.round(e.encodedDataLength); };   // komprimiert übertragen (Brotli/gzip), ohne Cache-Treffer
  cdp.on("Network.requestWillBeSent", cdpReq); cdp.on("Network.loadingFinished", cdpFin);
  page.on("request", onReq);
  const url = new URL(page.url()).origin + "/"; t0 = Date.now();
  await page.goto(url, { waitUntil: "commit", timeout: 120000 });
  const messen = (sel) => page.waitForFunction(sel, null, { timeout: 60000, polling: 25 }).then((h) => h.jsonValue()).catch(() => null);
  const schale = await messen(() => (document.querySelector("nav.tabbar,nav.side-nav") && !document.querySelector(".boot,input[type=email]")) ? Math.round(performance.now()) : false);
  const voll = await messen(() => (document.querySelector(".macontent,.side-nav") && !document.querySelector(".boot") && !/Lädt …|Lade …|wird geladen/.test(document.body.innerText)) ? Math.round(performance.now()) : false);
  await page.waitForTimeout(1500);
  page.off("request", onReq); cdp.off("Network.requestWillBeSent", cdpReq); cdp.off("Network.loadingFinished", cdpFin);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const js = reqs.filter((x) => /\.m?js$/.test(x.pfad)); const sb = reqs.filter((x) => /\/(rest|auth|storage|functions)\/v1\//.test(x.pfad));
  const bytes = js.reduce((a, x) => a + (x.k > 0 ? x.k : 0), 0);
  return { modus, schaleMs: schale, vollMs: voll, requests: reqs.length, js: js.length, jsKB: Math.round(bytes / 1024), supabase: sb.length, reqs: reqs.map((x) => `${x.t}ms ${x.m} ${x.pfad} ${x.k > 0 ? x.k + "B" : "cache/0"}`) };
}
export async function bootMa(s) {
  const P = "MA-Boot gedrosselt (EXT-52)"; const { page } = s;
  const tabs = await page.evaluate(() => [...document.querySelectorAll("nav.tabbar [data-anker^='ma-tab-']")].map((e) => e.dataset.anker.replace("ma-tab-", "")).join(","));
  melde("INFO", P, "MA-Reiter in der Sitzung (Rechte unverändert: sieben erwartet)", rolle, tabs);
  pruefe(tabs === "heute,plan,stunden,chat,material,antr,profil", P, "MA sieht dieselben sieben Reiter, nichts Neues", rolle, tabs);
  const viewport = await page.evaluate(() => `${innerWidth}×${innerHeight}`);
  melde("INFO", P, "Fenster", rolle, `${viewport} · CPU 4× · Slow 4G (RTT 150 ms, 200 KB/s)`);
  const aus = [];
  // ma_schlank: AN = Staging-Standard ; AUS = localStorage["v2:ma_schlank"]="aus" (nur Staging-Host wirksam, maSchlank.js). Lokal gibt es den Host nicht → nur der Standard.
  const stellungen = LOKAL ? ["standard"] : (process.env.RETEST355_MA_SCHLANK ? [process.env.RETEST355_MA_SCHLANK] : ["an", "aus"]);
  for (const st of stellungen) {
    if (st === "aus") await page.evaluate(() => localStorage.setItem("v2:ma_schlank", "aus"));
    else await page.evaluate(() => localStorage.removeItem("v2:ma_schlank"));
    for (const modus of ["kalt", "warm"]) {
      const n = Number(process.env.RETEST355_LAEUFE || 3); const alle = [];
      for (let i = 0; i < n; i++) alle.push(await bootLauf(page, modus));
      const med = (f) => { const v = alle.map(f).filter((x) => x != null).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
      const r = { ...alle[0], schaleMs: med((x) => x.schaleMs), vollMs: med((x) => x.vollMs), requests: med((x) => x.requests), js: med((x) => x.js), jsKB: med((x) => x.jsKB), supabase: med((x) => x.supabase), einzel: alle.map((x) => `${x.schaleMs}/${x.vollMs}`).join(" · ") };
      aus.push(r);
      try { fs.writeFileSync(path.join(BELEG, `boot-schlank-${st}-${modus}.json`), JSON.stringify({ ziel: ZIEL, schlank: st, ...r }, null, 1)); } catch { /* Beleg ist Zugabe */ }
      const sw = SCHWELLE[modus];
      pruefe(r.vollMs != null && r.vollMs <= sw, P, `ma_schlank ${st} · ${modus}: bedienbar (volle App) ≤ ${sw} ms`, rolle, `Schale ${r.schaleMs} ms · volle App ${r.vollMs} ms · ${r.requests} Req (${r.js} JS-Chunks, ${r.jsKB} KB JS übertragen [komprimiert], ${r.supabase} Supabase) · Median aus ${n}; Einzelwerte Schale/voll: ${r.einzel}`);
      melde("INFO", P, `ma_schlank ${st} · ${modus}: Requests (erste 30)`, rolle, r.reqs.slice(0, 30).join(" ; "));
    }
  }
  await page.evaluate(() => localStorage.removeItem("v2:ma_schlank"));   // Merker dieses Tabs wieder weg
  await page.goto(new URL(page.url()).origin + "/", { waitUntil: "domcontentloaded" }); await page.waitForTimeout(3000);   // Seite zurück in den normalen Zustand
}

// ---------- ④ outbox_idb ----------
export async function outboxIdb(s) {
  const P = "outbox_idb (EXT-31 P06)"; const { page, netz } = s; const ctx = page.context();
  await page.evaluate(() => localStorage.setItem("v2:outbox_idb", "1"));
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(3500);
  const k = await testFil(page);
  if (!k) return nichtMoeglich(P, "Offline-Eintrag im Fil der Testwoche", `kein Chat-Fil mit « ${MARKE355} »`);
  const text = `${MARKE355} offline ${new Date().toISOString().slice(11, 19)}`;
  await ctx.setOffline(true); await page.waitForTimeout(1200);
  await page.fill("[data-anker^='mitarbeiter-chat-'] textarea.chat-ta", text);
  await page.click("[data-anker^='mitarbeiter-chat-'] .sendbtn"); await page.waitForTimeout(2500);
  const imIdb = await idbStand(page);
  const wartend = await page.evaluate(() => [...document.querySelectorAll(".off-leiste")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).join(" | "));
  pruefe(imIdb != null && imIdb >= 1, P, "offline angelegter Eintrag liegt in IndexedDB josan-outbox/ausstand (nicht verloren)", rolle, `IDB-Einträge ${imIdb} · Leiste: ${wartend.slice(0, 120) || "—"}`);
  await beleg(page, "04-outbox-offline", ".off-leiste");
  await ctx.setOffline(false);
  const m = netz.marke(); let rest = imIdb;
  for (let i = 0; i < 30 && rest; i++) { await page.waitForTimeout(1000); rest = await idbStand(page); }
  pruefe(rest === 0, P, "online: Ausstand synchronisiert (IDB leer)", rolle, `IDB nach Sync: ${rest} · ${netz.text(m) || "HTTP ok"}`);
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(3500); await testFil(page);
  pruefe(await page.evaluate((x) => [...document.querySelectorAll("[data-anker^='ma-chat.nachricht.']")].some((e) => (e.innerText || "").includes(x)), text), P, "Eintrag nach Sync und Reload vorhanden (kein Verlust)", rolle, text);
  await page.evaluate(() => localStorage.removeItem("v2:outbox_idb"));   // Schalter dieses Tabs wieder weg
}

// ---------- ⑤ Pull-to-refresh ----------
export async function pullToRefresh(s) {
  const P = "Pull-to-refresh (EXT-51)"; const { page } = s;
  const p2 = await page.context().newPage();
  await p2.addInitScript(() => {
    const lies = () => ({ html: getComputedStyle(document.documentElement).overscrollBehaviorY, body: document.body ? getComputedStyle(document.body).overscrollBehaviorY : "—", boot0: !!document.getElementById("boot0") });
    document.addEventListener("DOMContentLoaded", () => { window.__ptr = lies(); });
  });
  await p2.goto(new URL(page.url()).origin + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
  const frueh = await p2.evaluate(() => window.__ptr || null);
  pruefe(!!frueh && frueh.html === "none" && frueh.body === "none", P, "Ladebildschirm (DOMContentLoaded): html und body overscroll-behavior-y = none", rolle, frueh ? `html ${frueh.html} · body ${frueh.body} · Ladebildschirm da: ${frueh.boot0}` : "nicht gelesen");
  await p2.waitForSelector("nav.tabbar, nav.side-nav", { timeout: 60000 }).catch(() => {}); await p2.waitForTimeout(1500);
  const spaet = await p2.evaluate(() => ({ html: getComputedStyle(document.documentElement).overscrollBehaviorY, body: getComputedStyle(document.body).overscrollBehaviorY }));
  pruefe(spaet.html === "none" && spaet.body === "none", P, "App geladen: html und body overscroll-behavior-y = none", rolle, `html ${spaet.html} · body ${spaet.body}`);
  await p2.close();
}

// Auftrag R3 (Leitstand-3, #20 6481354211): gezielt Pull-to-refresh + Kaltstart. Dateien/Chat/outbox bleiben im Skript (R7), laufen nur mit RETEST355_PUNKTE=alle (oder Namen).
const PUNKTE = (process.env.RETEST355_PUNKTE || "ptr,boot").split(",");
const an = (k) => PUNKTE.includes("alle") || PUNKTE.includes(k);
export async function lauf() {
  const s = await sitzungMa();
  try {
    if (an("ptr")) await punkt("Pull-to-refresh (EXT-51)", () => pullToRefresh(s));
    if (an("dateien")) await punkt("Dateien B1 (EXT-28)", () => dateienB1(s));
    if (an("chat")) await punkt("Chat/Inbox P10/P11 · Notifications P14", () => chatInbox(s));
    if (an("outbox")) await punkt("outbox_idb (EXT-31 P06)", () => outboxIdb(s));
    if (an("boot")) await punkt("MA-Boot gedrosselt (EXT-52)", () => bootMa(s));   // zuletzt: leert den Cache und drosselt
  } finally { await s.schliessen(); }
}

if (istHaupt(import.meta.url)) {
  console.log(`RETEST 3.5.5 mitarbeiter · Ziel ${ZIEL} · Start ${new Date().toISOString()}`);
  try { await lauf(); } finally { await endeAlles(); }
  for (const z of ERGEBNIS) if (z.status !== "INFO") console.log(`${ampel(z.status).padEnd(13)} | ${z.punkt} | ${z.pruefung} | ${z.extra}`);
  const n = (f) => ERGEBNIS.filter((z) => f(z.status)).length;
  console.log(`ENDE · grün ${n((x) => x === "OK")} · rot ${n((x) => x === "NICHT OK")} · offen ${n((x) => x !== "OK" && x !== "NICHT OK" && x !== "INFO")}`);
  process.exitCode = n((x) => x === "NICHT OK") ? 1 : 0;
}
