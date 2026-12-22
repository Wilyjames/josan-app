// ============================================================
//  C2-KONZEPT-RECHTE · AU-8.8 (22.12.2026) — LA SCÈNE : l'app montée (build local, faux hôte, base d'essai PGlite, monde INVENTÉ de
//  scripts/r33/boot-bank/welt.mjs), avec des « canaris » : des motifs, des salaires et des pièces inventés, reconnaissables entre tous.
//  Une trace d'un canari là où le profil n'a pas le droit = une fuite. Aucun réseau hors 127.0.0.1 : toute autre adresse est coupée ET notée.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

export { KONTEN };
const FAKE = "https://bank.supabase.co";
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".wasm": "application/wasm", ".mjs": "text/javascript" };
export const LOHN = "47,11", GRUND = "KANARIGRUND";
const iso = (d) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d);

export async function buehne({ dist, karte: tsv, dazu = {}, log = console.error }) {
  if (!fs.existsSync(path.join(dist, "index.html"))) throw new Error("--dist : pas de build");
  if (fs.readdirSync(path.join(dist, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(dist, "assets", f), "utf8")))) throw new Error("le build porte un hôte réel");
  const server = http.createServer((req, res) => {
    let f = path.join(dist, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://bank.staging.localhost:${server.address().port}`;
  const { db } = await weltBauen({ log: (s) => log("[welt] " + s), lesetuer: LESETUER_STAGING });
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  // --- les canaris -------------------------------------------------------
  const wert = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? JSON.parse(r.value) : null; };
  const setzen = (k, v) => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]);
  const sd = await wert("app:stammdaten"), heute = iso(new Date()), bis = iso(new Date(Date.now() + 5 * 864e5)), ma = sd.mitarbeiter[1];
  const antr = (await wert("state:antraege")) || [];
  if (!Array.isArray(antr)) throw new Error("state:antraege : forme inconnue");
  await setzen("state:antraege", [...antr, { id: "kanari-1", maId: ma.id, name: ma.name, typ: "krank", von: heute, bis, status: "genehmigt", detail: `Krank: ${GRUND}`, grund: GRUND, ts: new Date().toISOString() }]);
  for (const l of Object.values(sd.loehne || {})) for (const k of Object.keys(l)) if (typeof l[k] === "number") l[k] = 47.11;
  await setzen("app:stammdaten", sd);
  for (const sp of (await db.query("select distinct spiegel from public.kv_lese_quellen where domaene = 'antraege'")).rows) await db.query("select public.kv_spiegel_angleichen($1, true)", [sp.spiegel]).catch(() => {});
  // --- les clés ----------------------------------------------------------
  const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
  const PROD = Object.fromEntries(fs.readFileSync(tsv, "utf8").split("\n").filter((l) => l && !l.startsWith("#") && l.includes("\t")).map((l) => { const i = l.indexOf("\t"), roh = l.slice(i + 1).trim(); let v; try { v = JSON.parse(roh); } catch { v = roh; } return [l.slice(0, i).trim(), v]; }));
  const OHNE = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/;
  // la version de contrôle : toutes les clés de la ville AN (leurs noms, lus dans les sources)
  const namen = new Set(); const lauf = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "__tests__") lauf(p); } else if (/\.(js|jsx)$/.test(e.name)) for (const m of fs.readFileSync(p, "utf8").matchAll(/"(planspiel:[a-z0-9_]+)"/g)) namen.add(m[1]); } };
  lauf(new URL("../../src/modules/planspiel1215/host", import.meta.url).pathname);
  const stadt = Object.fromEntries([...namen].map((k) => [k, "an"]));
  const K = { ...welt0, ...Object.fromEntries(Object.entries(PROD).filter(([k, v]) => (v === "an" || v === "ein") && !OHNE.test(k))), ...stadt, notifications: "tables", "fix:neuladen_nur_fehlende_datei_1222": "an", ...dazu };   // la cloche comme en Prod
  await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(K)]);
  log(`clés AN : ${Object.keys(K).length}, dont ville ${Object.keys(stadt).length} ; absence canari : ${ma.name} ${heute}–${bis}`);

  let REIHE = Promise.resolve(); const xid = async () => (await db.query("select pg_snapshot_xmax(pg_current_snapshot())::text x")).rows[0].x;
  async function sitzung(drole, breite, lauf) {
    const konto = KONTEN.find((k) => k.drole === drole); if (!konto) throw new Error("aucun compte pour " + drole);
    const rest = new PgRest(db, nutzer), mobil = breite <= 414;
    const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
    try {
      const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: mobil, deviceScaleFactor: 1, acceptDownloads: true });
      const page = await ctx.newPage(), netz = [], konsole = [], laden = []; let offen = 0, letzte = performance.now();
      const S = { phase: "start" };
      await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m), [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (r) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: r }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: r } }));
        if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else antwort({}); }); });
      await ctx.route("**/*", async (route) => { const r = route.request(), url = r.url();
        if (url.startsWith(APP)) return route.continue();
        if (/^(data|blob):/.test(url)) return route.continue();
        if (!url.startsWith(FAKE)) { netz.push({ phase: S.phase, art: "extern", was: new URL(url).host }); return route.abort(); }
        offen++; letzte = performance.now(); const u = new URL(url), body = r.postData() || ""; let a;
        // une écriture se mesure dans la base : une transaction qui change une ligne reçoit un numéro, une lecture n'en reçoit pas
        let neu = false; const meins = REIHE.then(async () => { const v = r.method() === "GET" ? 0 : await xid();
          // ce double de PostgREST ne sait pas lire une table jointe : il répond ce que répond un serveur sans elle, l'app relit alors sans
          if (/notification_gelesen\(/.test(decodeURIComponent(url))) { a = { status: 400, body: JSON.stringify({ code: "PGRST200", message: "Could not find a relationship between 'notifications' and 'notification_gelesen' in the schema cache" }) }; return; }
          try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
          neu = r.method() !== "GET" && (await xid()) !== v; }); REIHE = meins.catch(() => {}); await meins;
        netz.push({ phase: S.phase, art: r.method(), was: u.pathname.replace("/rest/v1", ""), frage: decodeURIComponent(u.search).slice(0, 300), body: body.slice(0, 600), status: a.status, neu });
        offen--; letzte = performance.now();
        return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
      page.on("pageerror", (e) => konsole.push(`${S.phase} · ${String((e && e.message) || e).slice(0, 200)} · ${(String(e && e.stack).match(/assets\/([^)\s]+)/) || [])[1] || ""}`));
      page.on("download", async (d) => { const f = await d.path().catch(() => null); laden.push({ phase: S.phase, name: d.suggestedFilename(), text: f ? fs.readFileSync(f, "latin1").slice(0, 200000) : "" }); });
      const ruhig = async (max = 8000, still = 400) => { const b = performance.now() + max; while (performance.now() < b) { if (offen === 0 && performance.now() - letzte > still) return; await page.waitForTimeout(80); } };
      const geh = async (o) => { await page.evaluate((x) => { window.history.pushState({ josanOrt: x }, "", x); window.dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: x } })); }, o); await page.waitForTimeout(400); await ruhig(); };
      const anmelden = async (ort = "/") => {
        await page.goto(APP + ort, { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 90000 });
        if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
        await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT); await page.evaluate(() => document.querySelector("form button[type=submit]").click());
        await page.waitForSelector("nav", { timeout: 90000 }).catch(() => {}); await ruhig(15000);
      };
      const stadt = async () => {
        await geh("/mein_zwilling"); if (!(await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 20000 }).then(() => true, () => false))) return "kein Reiter Planspiel";
        await page.click('[data-geste="planspiel-reiter-planspiel"]'); if (!(await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 60000 }).then(() => true, () => false))) return "Stadt nicht bereit";
        await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 60000 }).catch(() => {}); await page.waitForTimeout(1000); await ruhig(); return null;
      };
      return await lauf({ page, S, netz, konsole, laden, ruhig, geh, anmelden, stadt, konto, db });
    } finally { await browser.close(); }
  }
  return { sitzung, db, ende: () => server.close(), ma: ma.name, wert };
}
