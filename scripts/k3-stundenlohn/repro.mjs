#!/usr/bin/env node
// K3-STUNDENLOHN · Reproduktion (Meldung Nr. 12) am gebauten Schirm, gegen das PGlite-Double.
//   node scripts/k3-stundenlohn/repro.mjs --dist <dir> [--rolle lohn] [--modus dual|kv|tables] [--lohn tables] [--lag 1]
//   Build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank npx vite build --outDir <dir>
//   --lag 1 : die Zeilen von lohn_stundensaetze hinken dem KV nach (Prod-Lage des Wachbefunds lese_abw).
//   Ausgang 0 = GRÜN, 1 = ROT.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "dist"));
const ROLLE = arg("rolle", "lohn");
const MODUS = arg("modus", "dual");
const FAKE = "https://bank.supabase.co";
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}/`;
const { db } = await weltBauen({ ma: 12 });
if (MODUS !== "kv") {
  await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify({ "kvs:lohnsaetze": MODUS })]);
  const sp = (await db.query("select spiegel from public.kv_lese_quellen where domaene = 'lohnsaetze'")).rows[0];
  if (sp) { await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [sp.spiegel]: "an" })]);
    await db.query("select public.kv_spiegel_angleichen($1, true)", [sp.spiegel]); }
}
// --lohn tables : read_from.lohn wie Prod (26.10). --lag 1 : die Zeile von lohn_stundensaetze hinkt dem KV nach
// (Muster des Wachbefunds lese_abw : ein KV-Stand, den der alte Spiegel nicht übernahm).
if (arg("lohn")) await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify({ lohn: arg("lohn") })]);
{ const sd0 = (await db.query("select value from public.app_state where key='app:stammdaten'")).rows[0].value; const sdv = typeof sd0 === "string" ? JSON.parse(sd0) : sd0;
  const loehne = {}; for (const m of sdv.mitarbeiter) loehne[m.id] = { ...((sdv.loehne || {})[m.id] || {}), std: 18 };
  const ls = { loehne, funktionsZusaetze: sdv.funktionsZusaetze || {}, zuschlaege: sdv.zuschlaege || {}, vma: sdv.vma || null };
  await db.query(`insert into public.app_state (key, value, version) values ('state:lohnsaetze', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify(ls)]);
  await db.query("select * from public.lohnsaetze_uebernehmen()").catch((e) => console.log("uebernehmen:", e.message.slice(0, 120)));
  if (arg("lag")) { const r = await db.query("update public.lohn_stundensaetze set satz = 17 where source_key like 'state:lohnsaetze|loehne|%|grundlohn' returning source_key"); console.log("LAG Zeilen", r.rows.length); }
}
const lsLesen = async () => { const r = (await db.query("select value, version from public.app_state where key = 'state:lohnsaetze'")).rows[0]; return r ? { v: typeof r.value === "string" ? JSON.parse(r.value) : r.value, ver: Number(r.version) } : null; };
const kondLesen = async () => { const r = (await db.query("select value from public.app_state where key = 'state:lohnkonditionen'")).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; };

const konto = KONTEN.find((k) => k.drole === ROLLE);
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: "block", locale: "de-DE" });
await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
  let m; try { m = JSON.parse(String(roh)); } catch { return; }
  const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else a({});
}));
const schreib = [];
await ctx.route("**/*", async (route) => {
  const r = route.request(); const url = r.url();
  if (url.startsWith(APP.slice(0, -1))) return route.continue();
  if (!url.startsWith(FAKE)) return route.abort();
  let ant; try { ant = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { ant = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  if (/lohnsatz_schreiben/.test(url) && process.env.KOERPER) { const b = JSON.parse(r.postData() || "{}").p_liste || []; const ist = new Map((await db.query("select source_key, satz, gueltig_ab::text g from public.lohn_stundensaetze")).rows.map((x) => [x.source_key, x]));
    schreib.push("KOERPER " + b.length + " " + JSON.stringify(b.map((e) => { const k = e.zusatz_funktion ? "Z" : `state:lohnsaetze|loehne|${e.ref}|${e.art}${e.funktion ? "|" + e.funktion : ""}`; const t = ist.get(k); return [k.slice(17), e.alt, e.satz, t ? Number(t.satz) + "@" + t.g : "-"]; }).filter((x) => String(x[1]) !== String(x[3]).split("@")[0]).slice(0, 6))); }
  if ((process.env.ALLE_GET || r.method() !== "GET") && /lohn/.test(url + (r.postData() || "").slice(0, 300))) schreib.push(`${r.method()} ${new URL(url).pathname.slice(9)} → ${ant.status} ${String(ant.body || "").slice(0, 160)}`);
  return route.fulfill({ status: ant.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(ant.headers || {}) }, body: ant.body });
});
const page = await ctx.newPage();
const toasts = [];
page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") toasts.push("[console] " + m.text().slice(0, 200)); });
await page.goto(APP, { waitUntil: "domcontentloaded" });
await page.waitForSelector("input[type=email]", { timeout: 60000 });
await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
await page.evaluate(() => document.querySelector("form button[type=submit]").click());
await page.waitForSelector("nav.side-nav", { timeout: 60000 }).catch(async (e) => { console.log("BODY", (await page.evaluate(() => document.body.innerText)).slice(0, 800)); throw e; });
await page.waitForTimeout(4000);
const geh = async () => { await page.evaluate(() => { const el = [...document.querySelectorAll("nav.side-nav button, nav.side-nav a")].find((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü]+/, "").trim().split("\n")[0] === "Stundenlöhne"); if (el) el.click(); }); await page.waitForTimeout(3000); };
await geh();
let out0;
const vor = await lsLesen();
const zelle = async () => page.evaluate(() => {
  for (const tr of document.querySelectorAll("main.main tr")) { const td = tr.querySelector("td.b"); const inp = tr.querySelector("input.lohn"); if (td && inp && !inp.disabled) return { name: td.innerText.trim().split("\n")[0], wert: inp.value, idx: [...document.querySelectorAll("main.main input.lohn")].indexOf(inp) }; }
  return { gesperrt: [...document.querySelectorAll("main.main input.lohn")].filter((x) => x.disabled).length, hinweis: (document.querySelector("[data-anker=loehne-nur-lesen]") || {}).innerText || null };
});
out0 = await page.evaluate(() => [...document.querySelectorAll("main.main table.loehne tbody tr")].slice(0, 8).map((tr) => ({ t: (tr.innerText || "").replace(/\s+/g, " ").slice(0, 60), inp: tr.querySelectorAll("input").length, lohn: tr.querySelectorAll("input.lohn").length, dis: [...tr.querySelectorAll("input.lohn")].filter((x) => x.disabled).length, ph: tr.hasAttribute("data-platzhalter") || !!tr.querySelector("[data-platzhalter]") })));
console.log("ZEILEN", JSON.stringify(out0));
const z = await zelle();
console.log("Zelle", JSON.stringify(z));
const out = { rolle: ROLLE, modus: MODUS, zelle: z, lsVer0: vor && vor.ver };
if (z.idx != null) {
  const inp = page.locator("main.main input.lohn").nth(z.idx);
  await inp.click(); await inp.fill(""); await inp.type("23,75", { delay: 60 }); await page.keyboard.press("Tab");
  await page.waitForTimeout(4000);
  out.nachTippen = await page.locator("main.main input.lohn").nth(z.idx).inputValue();
  const ls = await lsLesen(); out.lsVer1 = ls && ls.ver;
  const sd = (await db.query("select value from public.app_state where key='app:stammdaten'")).rows[0].value; const sdv = typeof sd === "string" ? JSON.parse(sd) : sd;
  const id = (sdv.mitarbeiter.find((m) => m.name === z.name) || {}).id; out.maId = id;
  out.serverStd = ls && ls.v && ls.v.loehne && ls.v.loehne[id] ? ls.v.loehne[id].std : undefined;
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav.side-nav", { timeout: 120000 }); await page.waitForTimeout(4000); await geh();
  out.nachReload = await page.locator("main.main input.lohn").nth(z.idx).inputValue().catch((e) => "FEHLT " + e.message.slice(0, 80));
}
// Konditionen mit Gültig-ab
await page.evaluate(() => { const el = document.querySelector("[data-anker='kondition.neu']") || document.querySelector("[data-testid=kge-ma]"); if (el) el.scrollIntoView(); else window.scrollTo(0, document.body.scrollHeight); });
await page.waitForTimeout(2500);
const kg = page.locator("[data-testid=kge-ma]");
out.kge = { da: await kg.count(), gesperrt: (await kg.count()) ? await kg.isDisabled() : null };
if (out.kge.da && !out.kge.gesperrt) {
  await kg.click(); await page.waitForTimeout(300);
  const opt = page.locator("[role=listbox] [role=option]").nth(1); out.kge.ma = (await opt.innerText()).trim(); await opt.click();
  const b = page.locator("[data-testid=kge-betrag]"); await b.click(); await b.fill("24,50"); await page.keyboard.press("Tab");
  const g = page.locator("[data-testid=kge-gueltig]"); await g.fill("2026-12-01"); await page.keyboard.press("Tab");
  await page.waitForTimeout(500);
  const sp = page.locator("[data-testid=kge-speichern]"); out.kge.knopf = { disabled: await sp.isDisabled(), title: await sp.getAttribute("title") };
  if (!out.kge.knopf.disabled) { await sp.click(); await page.waitForTimeout(3000); }
  out.kge.toastsNachSpeichern = await page.evaluate(() => [...document.querySelectorAll(".toast, [role=alert], [role=status]")].map((x) => x.innerText.trim()).filter(Boolean).slice(0, 5));
  out.kge.server = (await kondLesen() || []).map((k) => ({ ma: k.mitarbeiterId, art: k.art, wert: k.wert, ab: k.gueltigAb }));
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav.side-nav", { timeout: 120000 }); await page.waitForTimeout(4000); await geh();
  await page.evaluate(() => { const el = document.querySelector("[data-anker='kondition.serien']"); if (el) el.scrollIntoView(); else window.scrollTo(0, document.body.scrollHeight); }); await page.waitForTimeout(2500);
  out.kge.serienNachReload = await page.evaluate(() => ((document.querySelector("[data-anker='kondition.serien']") || {}).innerText || "").slice(0, 300));
}
out.toasts = await page.evaluate(() => [...document.querySelectorAll(".toast, [role=alert], [role=status]")].map((x) => x.innerText.trim()).filter(Boolean).slice(0, 8));
out.schreib = schreib.slice(0, 40); out.console = toasts.slice(0, 10);
out.kond = (await kondLesen() || []).length;
console.log(JSON.stringify(out, null, 1));
fs.writeFileSync(arg("json", "/tmp/k3sl-repro.json"), JSON.stringify(out, null, 1));
await browser.close(); server.close();
// Zusicherungen des Lohnmanagers (Meldung Nr. 12) : der Satz bleibt stehen, auch nach dem Neuladen ; « gültig ab » ist gespeichert.
const rot = [];
if (out.nachTippen !== "23,75") rot.push(`nach dem Tippen ${out.nachTippen}`);
if (out.nachReload !== "23,75") rot.push(`nach dem Neuladen ${out.nachReload}`);
if (!(out.kge && (out.kge.server || []).some((k) => k.wert === 24.5 && k.ab === "2026-12-01"))) rot.push("Kondition gültig ab fehlt");
console.log(rot.length ? "ROT — " + rot.join(" · ") : "GRÜN — Stundenlohn eingetragen, nach dem Neuladen da, gültig ab gespeichert");
process.exit(rot.length ? 1 : 0);
