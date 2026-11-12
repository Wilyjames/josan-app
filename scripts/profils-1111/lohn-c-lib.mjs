// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe C (collisions) — PILOTE COMMUN.
//  (repris du pilote de la voisine m2/p-dispo-c-1111:dispo-c-lib.mjs, comptes adaptés :
//   DEUX personnes du Lohnbüro, une Verwaltung, un Einsatzleiter, un Mitarbeiter.)
//
//  Local seulement : build de prod servi sur 127.0.0.1, monde de banc PGlite
//  (scripts/r33/boot-bank/welt.mjs, toutes les migrations + seed), Supabase
//  doublé (pgrest.mjs), tout autre hôte coupé et compté (il en faut 0).
//  En plus du pilote des parcours (schirm-031) :
//   · PLUSIEURS contextes (deux Disponenten, Dispo + Mitarbeiter, deux onglets) ;
//   · un RELAIS TEMPS RÉEL : après chaque écriture, les lignes changées de
//     app_state_signal et des tables de la carte (realtimeTabellenKarte.js)
//     sont annoncées en postgres_changes à tous les sockets joints ;
//   · des PORTES sur les requêtes : retenir avant le serveur, retenir la
//     réponse, ou perdre la réponse (le serveur a écrit, le client ne le sait pas) ;
//   · le journal de chaque requête d'écriture, et des compteurs en base.
//
//  Build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co
//          VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_MA_SCHLANK=aus
//          npx vite build --outDir <dossier>
//  Lancer en TZ=UTC (welt.mjs compte les lundis en millisecondes).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, PASSWORT, KONTEN } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { KARTE } from "../../src/data/realtimeTabellenKarte.js";

export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
export const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}): ${e && e.stack ? e.stack : e}`); throw Object.assign(new Error("sortie de sonde"), { __sortie: 2 }); };   // 12.11 : plus de process.exit (sondes lancées par vitest, règle A …dvpj)
export const warte = (ms) => new Promise((r) => setTimeout(r, ms));

const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };

/** Comptes ERFUNDEN en plus du monde : une SECONDE personne du Lohnbüro et une seconde Verwaltung. */
export const LOHN_A = "p-rolle-lohn@bank.test";
export const LOHN_B = "pr-lohn-c-zwei@bank.test";
export const VERW_A = "p-rolle-verwaltung@bank.test";
export const VERW_B = "pr-lohn-c-verw-zwei@bank.test";
export const DISPO = "p-rolle-einsatzleiter@bank.test";
export const CHEFIN = "p-rolle-chefin@bank.test";
export const MA = "p-rolle-mitarbeiter@bank.test";
const EXTRA = [{ id: "00000000-0000-4000-8000-0000000fc002", email: LOHN_B, drole: "lohn", role: "disposition" },
  { id: "00000000-0000-4000-8000-0000000fc003", email: VERW_B, drole: "verwaltung", role: "disposition" }];

export async function bank({ welt = {} } = {}) {
  const DIST = path.resolve(arg("dist", process.env.LOHN_C_DIST || ""));
  if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", "index.html introuvable — --dist <build> ou LOHN_C_DIST");
  if (process.env.TZ !== "UTC") kaputt("tz", "lancer avec TZ=UTC");
  const server = http.createServer((req, res) => {
    let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;

  let db; try { ({ db } = await weltBauen(welt)); } catch (e) { kaputt("welt", e); }
  for (const k of EXTRA) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, aktiv) values ($1,$2,$3,$4,true) on conflict (id) do nothing", [k.id, k.email, k.role, k.drole]);
    // l'annuaire Dispo porte le compte, comme les autres du monde
    const r = (await db.query("select value, version from public.app_state where key = 'state:dispoprofiles'")).rows[0];
    if (r) { const v = typeof r.value === "string" ? JSON.parse(r.value) : r.value; v[k.email] = { email: k.email, drole: k.drole };
      await db.query("update public.app_state set value = $1 where key = 'state:dispoprofiles'", [JSON.stringify(v)]); }
  }
  const alleKonten = [...KONTEN, ...EXTRA];
  const rest = new PgRest(db, new Map(alleKonten.map((k) => [k.email, k])));
  let browser; try { browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }

  // ---- relais temps réel ----
  const sockets = new Set();   // { ws, themen: Map(topic → [{id, table}]) }
  let stand = null;
  const sql = (q, p) => rest.seriell(() => db.query(q, p));
  async function standLesen() {
    const s = new Map();
    for (const r of (await sql("select key, version from public.app_state_signal")).rows) s.set("k:" + r.key, String(r.version));
    for (const t of Object.keys(KARTE)) {
      try { const r = (await sql(`select count(*)::int n, coalesce(max(xmin::text::bigint),0)::text x from public."${t}"`)).rows[0]; s.set("t:" + t, r.n + "/" + r.x); } catch { /* table absente */ }
    }
    return s;
  }
  stand = await standLesen();
  let relaisAn = true;
  async function relais() {
    const neu = await standLesen();
    const alt = stand; stand = neu;
    if (!relaisAn) return;
    const ereignisse = [];
    for (const [k, v] of neu) if (alt.get(k) !== v) ereignisse.push(k.startsWith("k:") ? { table: "app_state_signal", record: { key: k.slice(2), version: Number(v) } } : { table: k.slice(2), record: {} });
    for (const e of ereignisse) for (const s of sockets) for (const [topic, binds] of s.themen) for (const b of binds) {
      if (b.table !== e.table) continue;
      try { s.ws.send(JSON.stringify([null, null, topic, "postgres_changes", { ids: [b.id], data: { schema: "public", table: e.table, commit_timestamp: new Date().toISOString(), type: "UPDATE", columns: [], record: e.record, old_record: {}, errors: null } }])); } catch { /* socket fermé */ }
    }
  }

  const fremd = [];
  async function kontext({ email, vp = { width: 1440, height: 900 }, mobil = false, name = email } = {}) {
    const ctx = await browser.newContext({ viewport: vp, isMobile: mobil, hasTouch: mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "UTC" });
    const anfragen = [];           // journal des requêtes Supabase
    const portes = [];             // { pred, wo: "vor"|"nach"|"verlust", p, auf, n }
    const konsole = [];
    await ctx.routeWebSocket(/.*/, (ws) => {
      const s = { ws, themen: new Map() }; sockets.add(s);
      ws.onClose(() => sockets.delete(s));
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") {
          const binds = ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 }));
          s.themen.set(topic, binds.map((b) => ({ id: b.id, table: b.table })));
          antwort({ postgres_changes: binds });
        } else if (event === "phx_leave") { s.themen.delete(topic); antwort({}); }
        else antwort({});
      });
    });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(APP.slice(0, -1))) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
      const u = new URL(url); const m = r.method(); const body = r.postData();
      const rpc = u.pathname.startsWith("/rest/v1/rpc/") ? u.pathname.slice(13) : null;
      let bkey = ""; try { const b = JSON.parse(body || "null"); const z = Array.isArray(b) ? b[0] : b; bkey = z ? String(z.key || z.p_key || z.p_tag || z.p_woche || z.id || z.p_id || "") : ""; } catch { /* pas du JSON */ }
      const schreibt = m !== "GET" && m !== "HEAD" && !u.pathname.startsWith("/auth/");
      const e = { wer: name, t: Date.now(), m, pfad: u.pathname.replace(/^\/rest\/v1\//, ""), rpc, key: bkey || decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || ""), schreibt, body: body || "", st: 0 };
      anfragen.push(e);
      const treffer = portes.filter((p) => !p.zu && p.pred(e));
      for (const p of treffer) { p.n++; p.gesehen(); }
      for (const p of treffer) if (p.wo === "vor") await p.p;
      let a; try { a = await rest.behandeln({ method: m, url, headers: r.headers(), body }); }
      catch (err) { a = { status: 500, body: JSON.stringify({ message: String(err) }) }; }
      e.st = a.status; e.antwort = String(a.body || "").slice(0, 400); e.tEnde = Date.now();
      if (schreibt) { try { await relais(); } catch { /* le relais ne casse pas la requête */ } }
      for (const p of treffer) if (p.wo === "nach") await p.p;
      if (treffer.some((p) => p.wo === "verlust")) { e.verloren = true; return route.abort("connectionreset").catch(() => {}); }
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    });
    const page = await ctx.newPage();
    page.on("console", (c) => { if (c.type() === "error") konsole.push(c.text().slice(0, 200)); });
    page.on("pageerror", (err) => konsole.push("PAGEERROR " + String(err).slice(0, 200)));
    /** Porte : retient (ou perd) les requêtes qui passent `pred`. `auf()` les libère ; `gesehen` se résout à la première. */
    function porte(pred, wo = "vor", { einmal = false } = {}) {
      let auf; const p = new Promise((r) => { auf = r; });
      let ges; const gesehenP = new Promise((r) => { ges = r; });
      const o = { pred: (e) => (!einmal || o.n === 0) && pred(e), wo, p, n: 0, zu: false, gesehen: ges, gesehenP, auf: () => { o.zu = true; auf(); } };
      portes.push(o); return o;
    }
    async function anmelden() {
      await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
      if (email !== MA) { const tab = page.getByRole("button", { name: "Disposition", exact: true }); if (await tab.count()) await tab.first().click(); }
      await page.fill("input[type=email]", email); await page.fill("input[type=password]", PASSWORT);
      await page.evaluate(() => document.querySelector("form button[type=submit]").click());
      await page.waitForSelector(email === MA ? ".maapp, .ma-nav, nav.tabbar" : "nav.side-nav, .side", { timeout: 120000 });
      await ruhe();
    }
    /** Calme : `still` ms sans nouvelle requête (au plus `max`). */
    async function ruhe(still = 1200, max = 15000) {
      const bis = Date.now() + max; let n = -1; let seit = Date.now();
      while (Date.now() < bis) { const offen = anfragen.some((x) => !x.st && !x.verloren); if (anfragen.length !== n || offen) { n = anfragen.length; seit = Date.now(); } else if (Date.now() - seit > still) return; await warte(100); }
    }
    const menue = (n) => page.evaluate((nm) => { const b = [...document.querySelectorAll(".side button, nav.side-nav button")].find((x) => x.innerText.trim().split("\n")[0] === nm); if (!b) throw new Error("menu " + nm + " — vus : " + [...document.querySelectorAll(".side button, nav.side-nav button")].map((x) => x.innerText.trim().split("\n")[0]).join(" | ")); b.click(); }, n);
    const schreibungen = (ab = 0) => anfragen.slice(ab).filter((x) => x.schreibt && !/_lesen$|_zaehlen$|_sehen$|_pruefen$|_liste$|eventlog|event_log|praesenz|presence|kollision_zaehl|glocke_gelesen|schreib_quittung/.test(x.pfad + x.key) && !/_lesen|_zaehlen/.test(x.rpc || ""));
    return { ctx, page, anfragen, konsole, porte, anmelden, ruhe, menue, schreibungen, name };
  }
  /** Lecture en base, hors RLS (compteurs du banc). */
  const lesen = async (q, p) => (await sql(q, p)).rows;
  const kv = async (key) => { const r = (await sql("select value, version, updated_at from public.app_state where key = $1", [key])).rows[0]; if (!r) return null; return { version: Number(r.version), updated_at: r.updated_at, value: typeof r.value === "string" ? JSON.parse(r.value) : r.value }; };
  async function schluss() { await browser.close().catch(() => {}); server.close(); }
  return { APP, db, rest, browser, kontext, lesen, kv, schluss, fremd, relaisSchalter: (an) => { relaisAn = an; } };
}

/** Écrit le relevé JSON court (docs/PROFILS-1111/mesures/lohn-c-<nom>.json) si --json est donné. */
export function relevé(nom, daten) {
  const ziel = arg("json", ""); if (!ziel) return;
  fs.mkdirSync(path.dirname(ziel), { recursive: true });
  fs.writeFileSync(ziel, JSON.stringify({ sonde: nom, tete: process.env.LOHN_C_TETE || "", ...daten }, null, 1) + "\n");
}

// ---------------------------------------------------------------------------
//  COMPTEURS « lignes écrites » (axe C) — sans aucune donnée : des tailles et des versions.
// ---------------------------------------------------------------------------
/** Photo de la base : version et nombre d'éléments de chaque clé KV, nombre de lignes de chaque table publique. */
export async function photo(b) {
  const kv = {}; const tab = {};
  for (const r of await b.lesen("select key, version, value from public.app_state")) {
    let n = null; try { const v = typeof r.value === "string" ? JSON.parse(r.value) : r.value; n = Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 1; } catch { /* valeur non JSON */ }
    kv[r.key] = { v: Number(r.version), n };
  }
  for (const t of await b.lesen("select tablename from pg_tables where schemaname = 'public'")) {
    try { tab[t.tablename] = (await b.lesen(`select count(*)::int n from public."${t.tablename}"`))[0].n; } catch { /* illisible */ }
  }
  return { kv, tab };
}
/** Écart entre deux photos : { kv: { clé: "v1→v2 (n1→n2)" }, tab: { table: +n } } — bruit de fond retiré. */
export function ecart(a, z, { bruit = /praesenz|presence|kollision|schreib_quittung|app_state_signal|geraet|sitzung|session|online/ } = {}) {
  const kv = {}; const tab = {};
  for (const k of new Set([...Object.keys(a.kv), ...Object.keys(z.kv)])) {
    if (bruit.test(k)) continue; const x = a.kv[k] || { v: 0, n: 0 }; const y = z.kv[k] || { v: 0, n: 0 };
    if (x.v !== y.v || x.n !== y.n) kv[k] = `v${x.v}→${y.v} n${x.n}→${y.n}`;
  }
  for (const t of new Set([...Object.keys(a.tab), ...Object.keys(z.tab)])) {
    if (bruit.test(t)) continue; const d = (z.tab[t] || 0) - (a.tab[t] || 0); if (d) tab[t] = (d > 0 ? "+" : "") + d;
  }
  return { kv, tab };
}
/** Ouvre une vue du menu Dispo (data-view), puis le maillon de la bande « Zentrale » s'il existe. */
export const vue = (k, v) => k.page.evaluate(async (v) => { const el = document.querySelector(`nav.side-nav [data-view="${v}"], .side [data-view="${v}"]`); if (!el) throw new Error("vue absente : " + v); el.click();
  await new Promise((r) => requestAnimationFrame(() => r())); const g = document.querySelector(`.zentrale-glied[data-anker$=".${v}"]`); if (g && !g.classList.contains("an")) g.click(); }, v).then(() => k.ruhe(900, 9000));
/** Segment de l'écran Lohn (automatisch). */
export const segment = (k, t) => k.page.evaluate((t) => { const x = [...document.querySelectorAll(".lohn-bar .seg2 button")].find((x) => x.innerText.trim() === t); if (!x) throw new Error("segment absent : " + t); x.click(); }, t).then(() => k.ruhe(800, 8000));
/** Le n-ième bouton visible dont le libellé commence par `t` (dans <main>). */
export const knopf = (k, t, n = 0) => k.page.locator("main button, .main button, .content button, .modal-bg button").filter({ hasText: t }).nth(n);
/** Texte court (sans noms : seulement pour le journal de la sonde, jamais écrit dans un relevé). */
export const texte = (k, max = 600) => k.page.evaluate((max) => (document.querySelector("main, .main, .content") || document.body).innerText.replace(/\n+/g, " ¦ ").slice(0, max), max);

/** Le bouton du dialogue de confirmation commun (FrageHost, .modal-bg). */
export const frageKnopf = (k, t) => k.page.locator(".modal-bg button").filter({ hasText: t }).last();
/** Journal court des écritures d'un contexte : « rpc clé statut ». */
export const journal = (k, ab = 0) => k.schreibungen(ab).map((x) => `${x.rpc || x.m + " " + x.pfad}${x.key ? " [" + x.key + "]" : ""} ${x.st}`);

/** Le Mitarbeiter du banc dépose UN Vorschuss par son écran (Team › Anträge & Belege › Vorschuss). Rend son contexte. */
export async function vorschussStellen(b, { betrag = "300", grund = "Bank Vorschuss", doppelt = false } = {}) {
  const m = await b.kontext({ email: MA, vp: { width: 390, height: 844 }, mobil: true, name: "ma" }); await m.anmelden();
  const p = m.page;
  await p.locator("button").filter({ hasText: /^Team/ }).first().click(); await warte(1000);
  await p.locator("button").filter({ hasText: "Anträge & Belege" }).first().click(); await warte(800);
  await p.locator("button").filter({ hasText: /^Vorschuss/ }).first().click(); await warte(800);
  await p.locator("input[placeholder='z. B. 300']").fill(String(betrag));
  await p.locator("textarea.inp").first().fill(grund);
  const k = p.locator("[data-testid=antrag-senden]");
  if (doppelt) await k.dblclick(); else await k.click();
  await m.ruhe(1500, 15000);
  return m;
}

/** Choisit la n-ième option d'un JosanWahl (.jw) dans `racine` (index 0 = la première vraie option, le libellé « — … — » sauté). */
export async function jwWahl(k, racine, nWahl, nOption = 0) {
  await racine.locator(".jw-knopf").nth(nWahl).click(); await warte(200);
  const opts = k.page.locator("[role=listbox] [role=option]"); const n = await opts.count();
  let vrai = 0; for (let i = 0; i < n; i++) { const t = (await opts.nth(i).innerText()).trim(); if (/^—/.test(t)) continue; if (vrai++ === nOption) { await opts.nth(i).click(); return t; } }
  throw new Error("option absente");
}
