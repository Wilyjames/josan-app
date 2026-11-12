// ============================================================
//  PROFILS 1111 · Mitarbeiter · axe C (collisions) — LE BANC COMMUN des sondes ma-c-*.mjs.
//
//  Local seulement : build de prod (vite build, adresse fictive https://bank.supabase.co), monde de banc
//  scripts/r33/boot-bank/welt.mjs (PGlite, toutes les migrations, comptes p-rolle-<rôle>@bank.test),
//  double PgRest scripts/r33/boot-bank/pgrest.mjs. Tout ce qui n'est ni 127.0.0.1 ni le double est coupé et compté.
//  PLUSIEURS contextes Playwright sur LA MÊME base : le Mitarbeiter (360×740), la Dispo, un second appareil.
//
//  Ce que le banc donne à une sonde :
//    · schreib[]  : chaque écriture (non-GET sur /rest/v1, RPC non lisante) avec heure, clé, statut, corps court ;
//    · regel      : une fonction async ({ method, url, pfad, key, body }) → undefined | { warteMs } | { abbruch: true }
//                   | { antwort: {status, body} } | { nachMs } (répond APRÈS avoir écrit : réponse lente) ;
//    · signal(key): le temps réel app_state_signal comme src/supabase.js#subscribe le lit ;
//      le banc l'émet TOUT SEUL vers tous les contextes après chaque écriture qui change app_state_signal ;
//    · zeilen(sql): compter les lignes en base (hors RLS) après un scénario.
//  DONNÉES INVENTÉES. Aucun nom de personne réelle.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";

process.env.TZ = "UTC";   // welt.mjs compte les lundis en ms : en Europe/Berlin la semaine glisse après le 25.10.
const { weltBauen, KONTEN, PASSWORT } = await import("../r33/boot-bank/welt.mjs");
const { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
const { istLeseRpc } = await import("../../src/lib/leseAufrufe.js");

export { KONTEN, PASSWORT };
export const FAKE = "https://bank.supabase.co";
export const HOST = "bank.staging.localhost";
export const TELEFON = { width: 360, height: 740 };
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));
export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".pdf": "application/pdf", ".wasm": "application/wasm" };

export async function bancStarten({ schlank = arg("ma-schlank", "an"), log = () => {} } = {}) {
  const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-ma-c-dist-" + schlank)));
  if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: schlank } });
  }
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const PORT = server.address().port;
  const APP = `http://${HOST}:${PORT}/`;
  const { db, tags } = await weltBauen({ log });
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p) && fs.statSync(p).isFile());
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const sitzungen = new Set();
  const t0 = Date.now();

  /** Hors RLS, en série avec le double (PGlite n'a qu'une connexion). */
  const zeilen = (sql, werte = []) => { const k = db.__kette || Promise.resolve(); const p = k.then(() => db.query(sql, werte), () => db.query(sql, werte)); db.__kette = p.catch(() => {}); return p.then((r) => r.rows); };
  const kv = async (key) => { const r = await zeilen("select value, version from public.app_state where key = $1", [key]); if (!r[0]) return null; const v = r[0].value; return { version: Number(r[0].version), value: typeof v === "string" ? JSON.parse(v) : v }; };

  // --- temps réel : après chaque écriture, les clés dont le signal a bougé partent à TOUS les contextes ---
  let signalStand = new Map();
  const signalLesen = async () => new Map((await zeilen("select key, version from public.app_state_signal").catch(() => [])).map((z) => [z.key, String(z.version)]));
  signalStand = await signalLesen();
  let echtzeitAn = true;
  async function echtzeitNachSchreiben() {
    const neu = await signalLesen(); const geaendert = [];
    for (const [k, v] of neu) if (signalStand.get(k) !== v) geaendert.push(k);
    signalStand = neu;
    if (echtzeitAn) for (const k of geaendert) for (const s of sitzungen) s.signal(k);
    return geaendert;
  }

  async function sitzung(drole, { viewport = TELEFON, anmelden = true, name = drole, storageState = undefined } = {}) {
    const konto = KONTEN.find((k) => k.drole === drole);
    if (!konto) throw new Error("kein Konto für " + drole);
    const rest = new PgRest(db, nutzer);
    const mobil = viewport.width < 700;
    const ctx = await browser.newContext({ viewport, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", storageState, ...(mobil ? { isMobile: true, hasTouch: true, deviceScaleFactor: 1 } : {}) });
    const s = { name, drole, konto, ctx, schreib: [], lesen: [], fehler: [], fremd: [], konsole: [], seitenfehler: [], regel: null, kanaele: new Map(), offen: 0, letzter: Date.now() };
    const verdrahten = async (page) => {
      page.on("console", (c) => { if (c.type() === "error" || c.type() === "warning") s.konsole.push(c.type() + ": " + c.text().slice(0, 300)); });
      page.on("pageerror", (e) => s.seitenfehler.push(String(e).slice(0, 300)));
    };
    await ctx.routeWebSocket(/.*/, (ws) => {
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") {
          const pc = ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 }));
          s.kanaele.set(topic, { ws, jr, arr, pc });
          antwort({ postgres_changes: pc });
        } else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
      });
    });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(`http://${HOST}:${PORT}`)) return route.continue();
      if (!url.startsWith(FAKE)) { s.fremd.push(url.slice(0, 120)); return route.abort(); }
      const u = new URL(url); const m = r.method(); const pfad = u.pathname;
      const schreibt = pfad.startsWith("/rest/v1/rpc/") ? !istLeseRpc(pfad.slice(13)) : pfad.startsWith("/rest/v1/") ? (m !== "GET" && m !== "HEAD") : (pfad.startsWith("/storage/v1/") || pfad.startsWith("/functions/v1/")) && m !== "GET" && m !== "HEAD";
      const body = r.postData();
      let key = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || "");
      let kurz = "";
      if (schreibt) { try { const b = JSON.parse(body || "null"); const z = Array.isArray(b) ? b[0] : b; if (z && (z.key || z.p_key)) key = key || z.key || z.p_key; kurz = JSON.stringify(b).slice(0, Number(process.env.BANC_KOERPER || 400)); } catch { kurz = String(body || "").slice(0, 120); } }
      const eintrag = schreibt ? { t: Date.now() - t0, m, pfad: pfad.replace(/^\/rest\/v1\//, ""), key, st: null, kurz } : null;
      if (eintrag) s.schreib.push(eintrag);
      s.offen++; s.letzter = Date.now();
      let antwort = null; let nachMs = 0;
      try {
        const urteil = s.regel ? await s.regel({ method: m, url, pfad, key, body, schreibt, suche: u.search }) : null;
        if (urteil && urteil.abbruch) { s.offen--; if (eintrag) eintrag.st = "abbruch"; return route.abort("internetdisconnected"); }
        if (urteil && urteil.warteMs) await warten(urteil.warteMs);
        if (urteil && urteil.antwort) antwort = urteil.antwort;
        if (urteil && urteil.nachMs) nachMs = urteil.nachMs;
        if (!antwort) {
          if (pfad.startsWith("/storage/v1/") || pfad.startsWith("/functions/v1/")) antwort = { status: 200, body: JSON.stringify({ Key: "bank/" + pfad.split("/").pop(), ok: true }) };
          else antwort = await rest.behandeln({ method: m, url, headers: r.headers(), body });
        }
      } catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      if (eintrag) eintrag.st = antwort.status;
      else if (process.env.BANC_LESEN) s.lesen.push({ t: Date.now() - t0, pfad: pfad.replace(/^\/rest\/v1\//, ""), key, st: antwort.status });
      if (antwort.status >= 400) s.fehler.push(`${antwort.status} ${m} ${pfad}${key ? " [" + key + "]" : ""} ${String(antwort.body).slice(0, 160)}`);
      if (schreibt && antwort.status < 400) await echtzeitNachSchreiben().catch(() => {});
      if (nachMs) await warten(nachMs);
      s.offen--; s.letzter = Date.now();
      return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-expose-headers": "content-range", ...(antwort.headers || {}) }, body: antwort.body }).catch(() => {});
    });
    s.signal = (key) => {
      let n = 0;
      for (const [topic, k] of s.kanaele) {
        const b = k.pc.find((c) => c.table === "app_state_signal"); if (!b) continue;
        const data = { schema: "public", table: "app_state_signal", commit_timestamp: new Date().toISOString(), type: "UPDATE",
          columns: [{ name: "key", type: "text" }, { name: "version", type: "int8" }], record: { key, version: Number(signalStand.get(key) || 99) }, old_record: { key }, errors: null };
        try { k.ws.send(JSON.stringify(k.arr ? [k.jr, null, topic, "postgres_changes", { ids: [b.id], data }] : { join_ref: k.jr, ref: null, topic, event: "postgres_changes", payload: { ids: [b.id], data } })); n++; } catch { /* fermé */ }
      }
      return n;
    };
    /** Un changement de TABLE (postgres_changes) vers ce contexte. */
    s.tabSignal = (table, record = {}, type = "UPDATE") => {
      let n = 0;
      for (const [topic, k] of s.kanaele) {
        const b = k.pc.find((c) => c.table === table); if (!b) continue;
        const data = { schema: "public", table, commit_timestamp: new Date().toISOString(), type, columns: Object.keys(record).map((name) => ({ name, type: "text" })), record, old_record: record, errors: null };
        try { k.ws.send(JSON.stringify(k.arr ? [k.jr, null, topic, "postgres_changes", { ids: [b.id], data }] : { join_ref: k.jr, ref: null, topic, event: "postgres_changes", payload: { ids: [b.id], data } })); n++; } catch { /* fermé */ }
      }
      return n;
    };
    s.ruhig = async (still = 1200, max = 30000) => { const bis = Date.now() + max; await warten(300);
      while (Date.now() < bis) { if (s.offen === 0 && Date.now() - s.letzter > still) return true; await warten(100); } return false; };
    s.neueSeite = async () => { const p = await ctx.newPage(); await verdrahten(p); return p; };
    s.anmelden = async (page, ziel = "") => {
      await page.goto(APP + ziel, { waitUntil: "domcontentloaded" });
      const maske = await page.waitForSelector("input[type=email], .maapp, nav.side-nav", { timeout: 120000 });
      if (await maske.evaluate((el) => el.matches("input[type=email]"))) {
        if (konto.role !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(200); }
        await page.fill("input[type=email]", konto.email);
        await page.fill("input[type=password]", PASSWORT);
        await page.evaluate(() => document.querySelector("form button[type=submit]").click());
      }
      await page.waitForSelector(konto.role === "mitarbeiter" ? ".maapp" : "nav.side-nav, .side-nav, nav", { timeout: 120000 });
      await s.ruhig(1500, 60000);
    };
    s.page = await s.neueSeite();
    if (anmelden) await s.anmelden(s.page);
    s.marke = () => s.schreib.length;
    s.seit = (marke) => s.schreib.slice(marke);
    s.schliessen = async () => { sitzungen.delete(s); await ctx.close().catch(() => {}); };
    sitzungen.add(s);
    return s;
  }

  return { db, tags, APP, PORT, browser, sitzung, zeilen, kv, echtzeit: (an) => { echtzeitAn = an; }, signalAlle: (k) => { for (const s of sitzungen) s.signal(k); },
    ende: async () => { await browser.close().catch(() => {}); server.close(); } };
}

/** La semaine en cours (Europe/Berlin) sous la forme du tag de l'app « dd.mm-dd.mm.yy ». */
export function berlinWoche(jetzt = new Date()) {
  const teile = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(jetzt).map((x) => [x.type, x.value]));
  const wt = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(teile.weekday);
  const heute = new Date(Date.UTC(+teile.year, +teile.month - 1, +teile.day));
  const mo = new Date(heute.getTime() - wt * 86400000); const so = new Date(mo.getTime() + 6 * 86400000);
  const pad = (n) => String(n).padStart(2, "0");
  return { wt, tag: `${pad(mo.getUTCDate())}.${pad(mo.getUTCMonth() + 1)}-${pad(so.getUTCDate())}.${pad(so.getUTCMonth() + 1)}.${String(so.getUTCFullYear()).slice(2)}` };
}

/** Résumé court d'un journal d'écritures : « m pfad[key] → st ». */
export const kurzLog = (liste) => liste.map((e) => `${e.t} ${e.m} ${e.pfad}${e.key ? "[" + e.key + "]" : ""} → ${e.st}`);
