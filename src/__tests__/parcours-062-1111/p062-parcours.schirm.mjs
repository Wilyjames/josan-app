// ROUGE VOULU (sonde navigateur, pas un banc vitest) : deux fautes du parcours 062 qui ne se voient qu'à l'écran —
//   ② la note d'un refus de LN sans espace déborde de sa carte (.ln-abl, scrollWidth ≫ clientWidth) — à verdir dans src/modules/ln/components/LnManagementView.jsx:601 ;
//   ③ « Eingang & Prüfung » porte un badge qui compte TOUTES les semaines, la vue qu'il ouvre (KW courante) dit « 0 zu prüfen » — à verdir dans src/modules/ln/components/LnManagementView.jsx:1199.
// ============================================================
//  PARCOURS 062 · Geschäftsführung (drole chefin) · Leistungsnachweise.
//  Build de prod local (vite), monde de banc PGlite (scripts/r33/boot-bank),
//  réseau bloqué hors 127.0.0.1 et du double Supabase. DONNÉES INVENTÉES.
//
//  node src/__tests__/parcours-062-1111/p062-parcours.schirm.mjs [--dist DIR]
//  Code : 0 vert ; 1 rouge (au moins une faute vue) ; 2 banc cassé.
// ============================================================
process.env.TZ = "UTC";   // le monde de banc calcule ses lundis à l'heure locale : en Europe/Berlin, l'heure d'hiver décale les étiquettes de semaine (dimanche 23:00)
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-p062-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };

try {
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
    const { build } = await import("vite");
    const base = (await import(path.join(process.cwd(), "vite.config.js"))).default;
    const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
    await build({ ...cfg, configFile: false, root: process.cwd(), logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
  }
} catch (e) { kaputt("build", e); }

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db;
try { ({ db } = await weltBauen({})); } catch (e) { kaputt("welt", e); }
// ② un refus de LN avec une note sans espace (un lien collé, une suite de caractères) — semaine courante du monde.
const lnRoh = (await db.query("select value from public.app_state where key = 'state:ln'")).rows[0];
const ln = lnRoh ? JSON.parse(lnRoh.value) : {};
const tagRoh = (await db.query("select value from public.app_state where key = 'plan:index'")).rows[0];
const heuteTag = (() => { const tags = JSON.parse(tagRoh.value); const h = new Date();
  return tags.find((t) => { const [a, b] = t.split("-"); const [d1, m1] = a.split("."); const [d2, m2, y] = b.split(".");
    const von = new Date(Date.UTC(2000 + Number(y), Number(m1) - 1, Number(d1))); const bis = new Date(Date.UTC(2000 + Number(y), Number(m2) - 1, Number(d2), 23, 59));
    return von <= h && h <= bis; }) || tags[8]; })();
ln[`${heuteTag}|0|0`] = { st: "abgelehnt", wer: "Sakra Erfunden", ts: new Date().toISOString(), fileId: "p062-f", fname: "ln-p062.pdf",
  motiv: "Unleserlich / schlechte Qualität", grundId: "unleserlich", note: "Bitte neu: https://beispiel.invalid/" + "x".repeat(400),
  anzahlAblehnungen: 1, pruefer: "Gf Erfunden", pruefTs: new Date().toISOString() };
await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:ln'", [JSON.stringify(ln)]);

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const rest = new PgRest(db, nutzer);
const konto = KONTEN.find((k) => k.drole === "chefin");
let browser;
try { browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
const fremd = [];
await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
  const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
  else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
  if (url.startsWith(APP.slice(0, -1))) return route.continue();
  if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
  let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });

const fehler = [];
try {
  const p = await ctx.newPage();
  await p.goto(APP); await p.waitForSelector("input[type=email]", { timeout: 120000 });
  await p.getByText("Disposition", { exact: true }).first().click();
  await p.fill("input[type=email]", konto.email); await p.fill("input[type=password]", PASSWORT);
  await p.evaluate(() => document.querySelector("form button[type=submit]").click());
  await p.waitForSelector("nav.side-nav", { timeout: 120000 }); await p.waitForTimeout(3000);

  // (Un lien /ln ouvert dans un onglet neuf retombe sur /lage : c'est la DÉCISION du propriétaire du
  //  05.11.2026, src/lib/startAnsicht.js — pas une faute ; elle n'est pas jugée ici.)

  // ③ le badge « Eingang & Prüfung » et la vue qu'il ouvre
  await p.locator("nav.side-nav >> text=Leistungsnachweise >> visible=true").first().click(); await p.waitForTimeout(3000);
  const badge = Number(await p.evaluate(() => { const b = [...document.querySelectorAll(".ln-bereich")].find((e) => /Eingang & Prüfung/.test(e.innerText));
    const z = b && b.querySelector(".ln-bereich-zahl"); return z ? z.innerText.trim() : "0"; })) || 0;
  await p.locator("text=Eingang & Prüfung >> visible=true").first().click(); await p.waitForTimeout(2000);
  const ansicht = Number(await p.evaluate(() => ((document.querySelector("main").innerText.match(/(\d+)\nZU PRÜFEN/) || [])[1]) || "0"));
  console.log(`③ badge Eingang & Prüfung = ${badge} ; la vue ouverte (KW courante) dit ZU PRÜFEN = ${ansicht}`);
  if (badge > 0 && ansicht === 0) fehler.push(`③ badge ${badge} « zu prüfen », la vue qu'il ouvre en montre 0 (les ${badge} sont dans d'autres semaines)`);

  // ② la note du refus dans sa carte
  await p.locator("text=Nach Tag >> visible=true").first().click(); await p.waitForTimeout(2000);
  const abl = await p.evaluate(() => [...document.querySelectorAll(".ln-abl")].filter((e) => e.offsetParent).map((e) => ({ sw: e.scrollWidth, cw: e.clientWidth })));
  console.log(`② cartes refusées visibles : ${JSON.stringify(abl)}`);
  if (!abl.length) fehler.push("② aucune carte refusée visible (banc à revoir)");
  if (abl.some((a) => a.sw > a.cw + 2)) fehler.push("② la note du refus déborde de sa carte (scrollWidth > clientWidth)");
} catch (e) { await browser.close(); server.close(); await db.close(); kaputt("parcours", e); }
await browser.close(); server.close(); await db.close();
if (fremd.length) kaputt("réseau", "anfragen nach außen : " + fremd.slice(0, 3).join(" "));
for (const f of fehler) console.log("ROUGE " + f);
console.log(fehler.length ? `ROUGE (${fehler.length})` : "VERT");
process.exit(fehler.length ? 1 : 0);
