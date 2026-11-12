// Outil du profil off-c (hors ligne + PWA, axe COLLISIONS) — pas un banc.
// Build de prod local, monde de banc PGlite (scripts/r33/boot-bank), réseau bloqué hors 127.0.0.1 et du double Supabase.
// Repris de src/__tests__/parcours-096-1111/p096-boot.mjs (a/parcours-096-1111), avec en plus :
//   - plusieurs contextes (= plusieurs utilisateurs) et plusieurs pages (= onglets) sur UN même serveur et UNE même base ;
//   - le compte des ÉCRITURES reçues par le double (`welt.schreiben`) ;
//   - une porte `welt.tor(req)` : "weiter" | "abbruch" (rien n'arrive) | "nach_abbruch" (le serveur écrit, la réponse est coupée) | promesse (retenir).
// DONNÉES INVENTÉES. Aucun nom de personne.
process.env.TZ = process.env.TZ || "UTC";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { bauen, DIST, FAKE } from "./off-c-build.mjs";

const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf" };
export { KONTEN, PASSWORT, FAKE, DIST };

const istSchreiben = (m, url) => {
  if (m === "GET" || m === "HEAD" || m === "OPTIONS") return false;
  if (url.includes("/auth/v1/")) return false;
  const rpc = /\/rpc\/([A-Za-z0-9_]+)/.exec(url);
  if (rpc) return !/(lesen|lesbar|schreibbar|_holen|_liste|_stand|_sehen|_darf|zeit|jetzt)(_|$)/.test(rpc[1]) || /schreiben|setzen|anhaengen|anlegen|loeschen/.test(rpc[1]);
  return true;
};

export async function welt({ vorbereiten, dist } = {}) {
  const D = dist || await bauen();
  const stat = { dist: D };
  const server = http.createServer((req, res) => {
    const pfad = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(stat.dist, pfad);
    if (!f.startsWith(stat.dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      if (/\/assets\//.test(pfad)) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("nicht da"); }
      f = path.join(stat.dist, "index.html");
    }
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({});
  if (vorbereiten) await vorbereiten(db);
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const w = { APP, db, rest, browser, server, stat, schreiben: [], anfragen: [], fremd: [], tor: null,
    schreibenZaehlen: (re) => w.schreiben.filter((s) => re.test(s.was) || re.test(s.body || "")).length,
    ende: async () => { await browser.close(); server.close(); await db.close(); } };

  w.kontext = async ({ viewport = { width: 1366, height: 768 }, sw = false, name = "k" } = {}) => {
    const ctx = await browser.newContext({ viewport, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: sw ? "allow" : "block", hasTouch: viewport.width < 800, isMobile: viewport.width < 800 });
    await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
    await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
      if (url.startsWith(APP.slice(0, -1))) return route.continue();
      if (!url.startsWith(FAKE)) { w.fremd.push(url.slice(0, 100)); return route.abort(); }
      const was = `${r.method()} ${url.slice(FAKE.length, FAKE.length + 160)}`;
      const sch = istSchreiben(r.method(), url);
      const req = { kontext: name, method: r.method(), url, was, body: r.postData(), schreiben: sch };
      let urteil = "weiter";
      if (w.tor) { try { urteil = (await w.tor(req)) || "weiter"; } catch { urteil = "weiter"; } }
      if (urteil === "abbruch") { w.anfragen.push(`[${name}] ${was} → ABBRUCH`); return route.abort("internetdisconnected").catch(() => {}); }
      let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      if (sch) w.schreiben.push({ kontext: name, was, status: a.status, body: String(r.postData() || "").slice(0, 4000), n: w.schreiben.length + 1 });
      w.anfragen.push(`[${name}] ${was} → ${a.status}${urteil === "nach_abbruch" ? " (réponse coupée)" : ""}`);
      if (urteil === "nach_abbruch") return route.abort("internetdisconnected").catch(() => {});
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {}); });
    return ctx;
  };

  w.seite = async (ctx, { fehler = [] } = {}) => {
    const p = await ctx.newPage();
    p.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
    p.on("pageerror", (e) => fehler.push("PAGEERROR " + String(e).slice(0, 300)));
    await p.goto(APP);
    return p;
  };

  w.anmelden = async (p, drole = "master") => {
    const konto = KONTEN.find((k) => k.drole === drole);
    await p.waitForSelector("input[type=email]", { timeout: 120000 });
    if (drole !== "mitarbeiter") await p.getByText("Disposition", { exact: true }).first().click();
    await p.fill("input[type=email]", konto.email); await p.fill("input[type=password]", PASSWORT);
    await p.evaluate(() => document.querySelector("form button[type=submit]").click());
    await p.waitForFunction(() => !document.querySelector("input[type=password]"), null, { timeout: 60000 });
    await p.waitForTimeout(4000);
    return konto;
  };
  return w;
}
