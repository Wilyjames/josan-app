#!/usr/bin/env node
// ============================================================
//  R3.5.5 · K3-FIX-DOK (29.10.2026, Koordinator #20 6487055393 Punkt 2) —
//  EIN LESENDER TAB UNTER FREMDEN DOKUMENT-SCHREIBUNGEN SCHREIBT NICHTS.
//
//  Befund Deploy-Agent (Staging eb0bc4953) : lesende Tabs (master, chefin,
//  teamleiter, einsatzleiter, fuhrpark, kraftstoff) versuchen `dokument_setzen`
//  bzw. `PATCH state:dokumente` (2–27×), sobald ein ANDERER Nutzer Dokumente
//  schreibt ; allein : 0.
//
//  LOKAL, ohne Netz : die GEBAUTE App (Schein-Staging https://bank.supabase.co)
//  in Chromium, jeder Supabase-Aufruf vom Double (scripts/r33/boot-bank/pgrest.mjs,
//  PGlite, alle Migrationen, echte RLS). Welt der Boot-Bank (welt.mjs).
//    1. Vorlauf master (frei) : die Plan-Dokumente entstehen.
//    2. Tab A (Rolle) startet, Schreibungen GESPERRT (403) und gezählt, bis Ruhe.
//    3. Client B schreibt Dokumente (Fiche neu bzw. neue Version, direkt in PGlite
//       als Dienst) ; A bekommt jedes Mal den Realtime-Eingang (app_state_signal,
//       key state:dokumente) über seinen Websocket.
//    4. Zähler der Schreib-Versuche von A nach den Eingängen : muss 0 sein.
//  Schalter : --ansichten (A geht jede Ansicht durch, je Ansicht ein fremder
//  Eingang) · --plan-geburt (A findet die Plan-Dokumente fehlend, Geburt gesperrt)
//  · --plan-fremd (B ändert eine Schicht des Wochenplans über plan_woche_schreiben,
//  mit `stand` ; A und ein freier Tab B bekommen plan:week:<tag>, dann state:dokumente).
//
//  ERGEBNIS (29.10.2026, K3-FIX-DOK) : fremder Dokument-Eingang allein → 0, auf
//  eb0bc4953 wie auf 3.5.4.1 (8a3b81eab). --plan-fremd → A (Rolle mit plan.write)
//  versucht die neuen Versionen selbst abzuleiten (planFolger, App.jsx 1374 ff.) :
//  eb0bc4953 2× dokument_setzen ; 8a3b81eab 2× dokument_setzen + PATCH state:dokumente
//  + PATCH state:eventlog (Rejeu der Warteschlange). ALT, kein Regress.
//
//    node scripts/r355/dok-fremd-realtime.mjs [--rollen master,chefin] [--runden 4] [--dist <dir>] [--neu-bauen]
//  Exit 1, sobald eine Rolle nach einem fremden Eingang schreiben will.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { istLeseRpc } from "../../src/lib/leseAufrufe.js";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const ROLLEN = String(arg("rollen", "master,chefin,teamleiter,einsatzleiter,fuhrpark,kraftstoff")).split(",");
const RUNDEN = Number(arg("runden", 4));
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-bank-dist")));
const FAKE = "https://bank.supabase.co";
const KEY = "state:dokumente";

if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execSync(`node node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
}
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://bank.staging.localhost:${PORT}/`;

const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const istSchreib = (pfad, m) => (pfad.startsWith("/rest/v1/rpc/") ? !istLeseRpc(pfad.slice(13)) : pfad.startsWith("/rest/v1/") ? m !== "GET" && m !== "HEAD" : false);

async function tab(drole, { sperren }) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const reqs = []; const lesen = []; let phase = "boot"; let offen = 0; let letzter = Date.now();
  const kanaele = new Map();   // topic → { ws, jr, ids }
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") {
        const pc = ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 }));
        kanaele.set(topic, { ws, jr, arr, pc });
        antwort({ postgres_changes: pc });
      } else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) return route.abort();
    offen++; letzter = Date.now();
    const u = new URL(url); const m = r.method();
    const schreibt = istSchreib(u.pathname, m);
    let antwort;
    if (schreibt && sperren) antwort = { status: 403, body: JSON.stringify({ code: "42501", message: "bank: gesperrt" }) };
    else { try { antwort = await rest.behandeln({ method: m, url, headers: r.headers(), body: r.postData() }); } catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; } }
    offen--; letzter = Date.now();
    if (!schreibt && phase !== "boot") lesen.push(decodeURIComponent(u.pathname.replace(/^\/rest\/v1\//, "") + ((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] ? ":" + (/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] : "")).slice(0, 80));
    if (schreibt) {
      let k = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || u.pathname.replace(/^\/rest\/v1\//, ""));
      try { const b = JSON.parse(r.postData() || "null"); const z = Array.isArray(b) ? b[0] : b; if (z && (z.key || z.p_key)) k += "[" + (z.key || z.p_key) + "]"; } catch { /* kein JSON */ }
      reqs.push({ phase, m, k, st: antwort.status });
      if (process.env.BANK_KOERPER) console.error("[koerper]", drole, phase, m, k, String(r.postData() || "").slice(0, Number(process.env.BANK_KOERPER) || 300));
    }
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  if (process.env.BANK_DEBUG) page.on("console", (c) => console.error("[konsole]", drole, c.type(), c.text().slice(0, 300)));
  const ruhig = async (still = 1500, max = 30000) => { const bis = Date.now() + max; await page.waitForTimeout(300);
    while (Date.now() < bis) { if (offen === 0 && Date.now() - letzter > still) return; await page.waitForTimeout(100); } };
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav", { timeout: 120000 }).catch(() => {});
  await ruhig(3000, 90000);
  /** Der Realtime-Eingang : app_state_signal, wie ihn supabase.js#subscribe liest. */
  const signal = (key) => {
    let n = 0;
    for (const [topic, k] of kanaele) {
      const b = k.pc.find((c) => c.table === "app_state_signal"); if (!b) continue;
      const data = { schema: "public", table: "app_state_signal", commit_timestamp: new Date().toISOString(), type: "UPDATE",
        columns: [{ name: "key", type: "text" }, { name: "version", type: "int8" }], record: { key, version: 99 }, old_record: { key }, errors: null };
      const payload = { ids: [b.id], data };
      k.ws.send(JSON.stringify(k.arr ? [k.jr, null, topic, "postgres_changes", payload] : { join_ref: k.jr, ref: null, topic, event: "postgres_changes", payload }));
      n++;
    }
    return n;
  };
  return { page, reqs, lesen, ruhig, signal, setPhase: (p) => { phase = p; }, schliessen: () => browser.close() };
}

/** Client B : schreibt als Dienst direkt in PGlite (wie ein anderer Nutzer, dessen Tür durchging). */
async function fremdSchreiben(runde) {
  const r = (await db.query(`select value from public.app_state where key = $1`, [KEY])).rows[0];
  const liste = r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : [];
  const jetzt = new Date().toISOString();
  let neu;
  const plan = liste.filter((d) => d && d.vorlage && d.erstelltAm && d.version);
  if (runde % 2 === 1 && plan.length) {
    // eine neue Version eines vorhandenen Plan-Dokuments (z. B. eine Geste auf einem anderen Gerät)
    const alt = plan[runde % plan.length];
    const nv = { ...JSON.parse(JSON.stringify(alt)), id: alt.id + "-b" + runde, version: (alt.version || 1) + 1, vorgaenger: alt.id, erstelltAm: jetzt, erstelltVon: "Fremd B" };
    neu = [...liste, nv];
  } else {
    neu = [...liste, { id: "dok-fremd-" + runde, wurzel: "dok-fremd-" + runde, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001", vorlageVersion: "3",
      zustand: "Entwurf", felder: {}, verlauf: [], erstelltAm: jetzt, erstelltVon: "Fremd B" }];
  }
  await db.query(`update public.app_state set value = $1, version = version + 1 where key = $2`, [JSON.stringify(neu), KEY]);
}

// 1. Vorlauf (frei) : die Einmal-Nachzüge und die Plan-Dokumente entstehen.
{ const v = await tab("master", { sperren: false }); console.error(`[vorlauf] master : ${v.reqs.length} Schreibungen : ${v.reqs.map((x) => x.k).join(", ").slice(0, 600)}`); await v.schliessen();
  const r = (await db.query(`select value from public.app_state where key = $1`, [KEY])).rows[0]; const l = typeof r.value === "string" ? JSON.parse(r.value) : r.value;
  console.error(`[vorlauf] state:dokumente : ${l.length} Fichen, davon mit Vorlage ${l.filter((d) => d && d.vorlage).length}`); }

// --plan-geburt (wie boot-bank) : die Plan-Dokumente des Vorlaufs verschwinden wieder ; Tab A findet sie fehlend
// und will sie beim Boot gebären (Wache : gesperrt). Danach kommen die fremden Eingänge.
async function planGeburt() {
  const r = (await db.query(`select value from public.app_state where key = $1`, [KEY])).rows[0];
  const alt = typeof r.value === "string" ? JSON.parse(r.value) : r.value;
  const neu = alt.filter((d) => !(d && d.vorlage && !String(d.id).startsWith("dok-fremd-")));
  await db.exec("set session_replication_role = replica");
  try { await db.query(`update public.app_state set value = $1, version = version + 1 where key = $2`, [JSON.stringify(neu), KEY]); }
  finally { await db.exec("set session_replication_role = origin"); }
  return alt.length - neu.length;
}
// --plan-fremd : ein ANDERER Nutzer ändert den Wochenplan (eine Schicht eines abgeleiteten Dokuments, mit
// `stand` wie planungRepository.writeWeek), über die echte RPC plan_woche_schreiben + KV-Kopie.
const MASTER = KONTEN.find((k) => k.drole === "master");
async function fremderPlan(runde) {
  const r = (await db.query(`select value from public.app_state where key = $1`, [KEY])).rows[0];
  const docs = (typeof r.value === "string" ? JSON.parse(r.value) : r.value).filter((d) => d && d.vorlage && Array.isArray(d.sids) && d.sids.length);
  const idx = JSON.parse((await db.query(`select value from public.app_state where key = 'plan:index'`)).rows[0].value);
  for (const d of docs) for (const tag of idx) {
    const roh = (await db.query(`select value from public.app_state where key = $1`, ["plan:week:" + tag])).rows[0];
    if (!roh) continue;
    const w = unpackWeek(JSON.parse(roh.value));
    const von = d.zeitraum && d.zeitraum.von; const mo = new Date(w.monday).getTime();
    if (von && !(Date.parse(von) >= mo - 864e5 && Date.parse(von) < mo + 7 * 864e5)) continue;
    for (const b of w.blocks) for (const day of (b.days || [])) {
      if (!day || !d.sids.includes(day.sid)) continue;
      day.uhrzeit = runde % 2 ? "06:00-14:30" : "07:00-15:00";
      day.stand = { am: new Date().toISOString(), von: "Fremd B" };
      const p = packWeek(w);
      await db.query(`update public.app_state set value = $1, version = version + 1 where key = $2`, [JSON.stringify(p), "plan:week:" + tag]);
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MASTER.id, role: "authenticated" })]);
      await db.exec("set role authenticated");
      try { let x = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(p)]);
        if (x.rows[0].r && x.rows[0].r.code === "erst_lesen") x = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [tag, JSON.stringify(p), JSON.stringify(x.rows[0].r.gelesen)]);
        if (!(x.rows[0].r && x.rows[0].r.ok)) console.error("[plan-fremd] RPC", JSON.stringify(x.rows[0].r).slice(0, 200)); }
      finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
      return tag;
    }
  }
  return null;
}
let rot = 0;
const zeilen = [];
for (const drole of ROLLEN) {
  if (process.argv.includes("--plan-geburt")) console.error(`[plan-geburt] ${await planGeburt()} Plan-Dokumente entfernt`);
  const a = await tab(drole, { sperren: true });
  const boot = a.reqs.length;
  console.error(`[boot] ${drole} : ${a.reqs.map((x) => x.st + " " + x.m + " " + x.k).join(", ").slice(0, 500)}`);
  a.setPhase("fremd");
  let runde = 0;
  if (process.argv.includes("--plan-fremd")) {
    const bRolle = drole === "master" ? "lnb" : "master";
    const b = await tab(bRolle, { sperren: false });
    for (let i = 1; i <= RUNDEN; i++) {
      const tag = await fremderPlan(i);
      if (!tag) { console.error("[plan-fremd] keine Schicht gefunden"); break; }
      const nB0 = b.reqs.length;
      a.setPhase(`fremd:r${i}:plan`);
      a.signal("plan:week:" + tag); b.signal("plan:week:" + tag);
      await b.ruhig(2500, 30000);
      const bDok = b.reqs.slice(nB0).filter((x) => /dokument/.test(x.k)).length;
      a.setPhase(`fremd:r${i}:dok`);
      a.signal(KEY); b.signal(KEY);
      await a.ruhig(2500, 30000);
      if (process.env.BANK_B) console.error(`[B] ${b.reqs.slice(nB0).map((x) => x.st + " " + x.m + " " + x.k).join(", ").slice(0, 600)}`);
      console.error(`[plan-fremd] Runde ${i} ${tag} : B (${bRolle}) schrieb ${bDok} Dokument-Aufrufe ; A bisher ${a.reqs.filter((x) => x.phase.startsWith("fremd")).length}`);
    }
    a.setPhase("fremd:nach");
    await a.page.waitForTimeout(12000);   // OfflineLeiste : Nachspielen alle 10 s
    await b.schliessen();
  }
  for (let i = 1; i <= RUNDEN; i++) {
    await fremdSchreiben(++runde);
    a.signal(KEY);
    await a.ruhig(2500, 30000);
  }
  // --ansichten : A geht jede Ansicht durch ; auf jeder schreibt B einmal (Realtime-Eingang).
  if (process.argv.includes("--ansichten")) {
    const NAV = "nav.side-nav button, nav.side-nav a";
    const punkte = await a.page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0]).filter((t) => t && !/abmelden|logout/i.test(t)), NAV).catch(() => []);
    for (const t of punkte) {
      a.setPhase("ansicht:" + t);
      await a.page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0] === t); if (el) el.click(); }, { sel: NAV, t }).catch(() => {});
      await a.ruhig(1200, 8000);
      const vor = a.reqs.length;
      a.setPhase("fremd@" + t);
      await fremdSchreiben(++runde); a.signal(KEY);
      await a.ruhig(2000, 15000);
      if (a.reqs.length > vor) console.error(`[ansicht] ${drole} ${t} : ${a.reqs.slice(vor).map((x) => x.m + " " + x.k).join(", ").slice(0, 400)}`);
    }
  }
  await a.page.waitForTimeout(3000); await a.ruhig(2500, 30000);
  const fremd = a.reqs.filter((x) => x.phase.startsWith("fremd"));
  const je = {}; for (const x of fremd) je[`${x.phase} | ${x.m} ${x.k}`] = (je[`${x.phase} | ${x.m} ${x.k}`] || 0) + 1;
  const ansichtSelbst = a.reqs.filter((x) => x.phase.startsWith("ansicht:")).length;
  zeilen.push({ rolle: drole, boot, fremd: fremd.length, je });
  const lj = {}; for (const x of a.lesen) lj[x] = (lj[x] || 0) + 1;
  console.log(JSON.stringify({ rolle: drole, boot_versuche: boot, ansicht_selbst: ansichtSelbst, nach_fremd: fremd.length, je, lesen: process.env.BANK_LESEN ? lj : a.lesen.length }));
  if (fremd.length) rot++;
  await a.schliessen();
}
console.log("\nRolle".padEnd(15), "Boot".padStart(5), "Fremd".padStart(6));
for (const z of zeilen) console.log(z.rolle.padEnd(14), String(z.boot).padStart(5), String(z.fremd).padStart(6));
server.close();
await db.close();
process.exit(rot ? 1 : 0);
