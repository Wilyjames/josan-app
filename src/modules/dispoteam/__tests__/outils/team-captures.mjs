// captures locales Team › Aufgaben (bureau + téléphone). usage : node shot.mjs <repo> <dist> <outPrefix>
import fs from "node:fs"; import path from "node:path"; import http from "node:http";
const [R, DIST, OUT] = process.argv.slice(2);
const FAKE = "https://bank.supabase.co";
const { KONTEN, PASSWORT, weltBauen } = await import(R + "/scripts/r33/boot-bank/welt.mjs");
const { PgRest } = await import(R + "/scripts/r33/boot-bank/pgrest.mjs");
const { db } = await weltBauen({});
const kv = (key, wert) => db.query(`insert into public.app_state (key, value, version) values ($1, $2::jsonb, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(wert)]);
const jetzt = new Date().toISOString();
const todo = (i, o) => ({ id: "T-90" + i, titel: "Erfundene Aufgabe " + i + " — Unterlagen prüfen", beschreibung: "", prioritaet: "mittel", status: "offen", quelle: "manuell", besitzerRolle: "verwaltung", besitzerId: null, besitzerName: "", zugewiesenVon: "einsatzleitung", deadline: null, createdAt: jetzt, updatedAt: jetzt, ...o });
await kv("state:koordination", { todos: [todo(1, {}), todo(2, { titel: "Erfundene Aufgabe 2 mit einem sehr langen Titel, der in der Zeile umbrechen oder gekürzt werden muss, damit nichts überläuft" }), todo(3, { besitzerRolle: "lohn" }), todo(4, { besitzerId: "x", besitzerName: "Erfunden Person", status: "in_arbeit" })] });
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}/`;
const { createRequire } = await import("node:module"); let chromium; try { ({ chromium } = createRequire(R + "/package.json")("playwright")); } catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }
const browser = await chromium.launch({ executablePath: fs.existsSync("/opt/pw-browsers/chromium") && fs.statSync("/opt/pw-browsers/chromium").isFile() ? "/opt/pw-browsers/chromium" : undefined, args: ["--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const konto = KONTEN.find((k) => k.drole === "verwaltung");
const TABS = (process.env.TABS || "aufgaben").split(",");
for (const [name, w, h] of [["1440", 1440, 900], ["1900", 1900, 980], ["390", 390, 844], ["820", 820, 1100]]) {
  if (process.env.NUR && !process.env.NUR.split(",").includes(name)) continue;
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", isMobile: w < 500, hasTouch: w < 500 });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    a(event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) } : {}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("pageerror", name, String(e && e.message).slice(0, 200)));
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 });
  await page.waitForTimeout(2500);
  try {
    await page.locator("nav :text-is('Kommunikation'):visible").first().click(); await page.waitForTimeout(1200);
    await page.locator(":text-is('Team'):visible").first().click();
    await page.waitForSelector('[data-anker="team.rail.chats"]', { timeout: 30000 }); await page.waitForTimeout(2000);
    for (const t of TABS) {
      await page.locator(`[data-anker="team.rail.${t}"]`).first().click({ timeout: 8000 }).catch((e) => console.log("rail", t, name, String(e.message).slice(0, 120)));
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}-${name}-${t}.png` });
      const m = await page.evaluate(() => { const q = (s) => [...document.querySelectorAll(s)].slice(0, 3).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(","); });
        return { ueb: q('[data-anker^="team.aufgabe.uebernehmen."]'), row: q(".km-rubrik .row"), nm: q(".km-rubrik .row .nm"), left: q("#left"), chat: q("#chat"), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }; });
      console.log(name, t, JSON.stringify(m));
    }
  } catch (e) { console.log("ERR", name, String(e.message).slice(0, 300)); await page.screenshot({ path: `${OUT}-${name}-err.png` }); }
  await ctx.close();
}
await browser.close(); server.close(); await db.close().catch(() => {});
