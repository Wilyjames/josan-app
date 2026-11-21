// R9 LOCAL — kraftstoff:konto_verwaist_1119 (AUS / AN). Monde de banc PGlite + dist/ construit (adresse factice) + Chromium.
// Aucune base réelle : tout appel hors 127.0.0.1 est coupé et compté. DONNÉES INVENTÉES.
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
const ROOT = "/home/user/josan-app";
const { chromium } = await import(path.join(ROOT, "node_modules/playwright/index.mjs"));
const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
const DIST = process.env.R9_DIST; const FAKE = "https://bank.supabase.co";
const OUT = process.env.R9_OUT; const CLE = "kraftstoff:konto_verwaist_1119";
const PROD = JSON.parse(fs.readFileSync("/home/user/bus/travail/M8/NUIT-1121/cartes/read_from-prod-1121T0003Z.json", "utf8"));
const MODE = process.env.R9_CARTE || "prod";   // prod = interrupteurs an/ein de la carte de prod ; banc = carte du monde de banc seule
const PROFILE = (process.env.R9_PROFILE || "kraftstoff").split(",");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const befund = []; const fremd = [];

const { db } = await weltBauen({ log: () => {} });
const admin = async (t, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(t, p)).rows; };
const SD = JSON.parse((await admin("select value from public.app_state where key = 'app:stammdaten'"))[0].value);
const M0 = SD.mitarbeiter[0], M1 = SD.mitarbeiter[1];
const jetzt = new Date().toISOString();
const bew = (id, maId, betrag) => ({ id, maId, betrag, typ: "auszahlung", text: "Tankgeld (Bank)", createdAt: jetzt });
await admin(`insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify({
  anfragen: [{ id: "r9-a1", maId: "r9-alt-mit-anfrage", name: "Altkonto Beispiel", maName: "Altkonto Beispiel", status: "abgelehnt", schichtId: "r9-s", schichtInfo: { baustelle: "Bankkai" }, betragVorschlag: 20, ablehnungsgrund: "Bank", createdAt: "2026-11-02T07:00:00.000Z" }],
  transaktionen: [], belege: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], verbrauchRegeln: {},
  bewegungen: [bew("r9-b1", String(M0.id), -12.5), bew("r9-b2", String(M1.id), 8), bew("r9-b3", "22zxqsj", -6.98), bew("r9-b4", "r9-alt-mit-anfrage", -3)],
  konten: { [String(M0.id)]: { aufrechnungFreigeschaltet: false } } })]);
const basis = (await admin("select value from public.app_config where key = 'read_from'"))[0]?.value || {};
const schalterProd = Object.fromEntries(Object.entries(PROD).filter(([k, v]) => (v === "an" || v === "ein") && k !== CLE));
const karte = (an) => ({ ...basis, ...(MODE === "prod" ? schalterProd : {}), ...(an ? { [CLE]: "an" } : {}) });
const karteSetzen = async (an) => { const k = karte(an); if (!an) delete k[CLE]; await admin("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); };

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(fs.readFileSync(f)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });

async function lauf(drole, breite, theme, an) {
  await karteSetzen(an);
  const vp = { width: breite, height: breite < 600 ? 844 : 800 };
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: breite < 600, hasTouch: breite < 600, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } })); }));
  const anfragen = []; const fehler = [];
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    anfragen.push(r.method() + " " + url.replace(FAKE, "").split("?")[0] + " " + a.status);
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage(); page.on("pageerror", (e) => fehler.push(String(e).slice(0, 200)));
  const konto = KONTEN.find((k) => k.drole === drole);
  const name = `${an ? "AN" : "AUS"}-${drole}-${breite}-${theme}`;
  const b = { name, drole, breite, theme, an };
  try {
    await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    const d = page.locator("button", { hasText: /^\s*Disposition\s*$/ }); if (await d.count()) await d.first().click(); await warten(300);
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=password]") || !document.querySelector("input[type=password]").offsetParent, null, { timeout: 120000 }).catch(() => {});
    await warten(3000);
    // vers Kraftstoff › Leitstand › Belege
    const zuBelege = async () => {
      if (!(await page.locator("[data-anker='kraftstoff.salden']").count())) {
        if (!(await page.locator(".kf-lt").count())) {
          const ok = await page.evaluate(() => { const bs = [...document.querySelectorAll(".side button, nav button, aside button, button")]; const x = bs.find((e) => /^\s*Kraftstoff\s*$/.test((e.innerText || "").split("\n")[0])); if (x) { x.click(); return true; } return false; });
          b.menue = ok; await warten(2500);
          const ls = page.locator("[data-anker='kraftstoff.leitstand']"); if (await ls.count()) { await ls.first().click(); await warten(1500); }
        }
        await page.evaluate(() => { const x = [...document.querySelectorAll(".kf-lt button, .kf-lt [role=tab]")].find((e) => /Belege/.test(e.innerText || "")); if (x) x.click(); });
        await warten(2000);
      }
    };
    const vorNav = anfragen.length; await zuBelege(); await warten(1500);
    b.anfragenBisBelege = anfragen.length; b.anfragenNav = anfragen.length - vorNav;
    const mess = () => page.evaluate(() => { const sec = document.querySelector("[data-anker='kraftstoff.salden']"); if (!sec) return null;
      const zeilen = [...sec.querySelectorAll("[data-anker='kraftstoff.saldo']")].map((z) => ({ name: z.querySelector(".kf-saldozeile-n")?.innerText || "", chip: z.querySelector("[data-anker='kraftstoff.saldo.verwaist']")?.innerText || "", betrag: z.querySelector(".kf-bew-b")?.innerText || "", breit: z.scrollWidth > z.clientWidth + 1 }));
      const chips = [...sec.querySelectorAll("[data-anker='kraftstoff.saldo.verwaist']")].map((c) => { const r = c.getBoundingClientRect(); const cs = getComputedStyle(c); return { w: Math.round(r.width), h: Math.round(r.height), rechts: Math.round(r.right), farbe: cs.color, grund: cs.backgroundColor, umbruch: cs.whiteSpace }; });
      const ziele = [...sec.querySelectorAll("button, input[type=checkbox], label.kf-frei-tgl")].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.height); });
      return { titel: sec.querySelector(".sec-t")?.innerText || "", zeilen, chips, zielMin: ziele.length ? Math.min(...ziele) : null, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, dark: document.documentElement.getAttribute("data-theme") }; });
    b.mess1 = await mess();
    if (b.mess1 && OUT) { const sec = page.locator("[data-anker='kraftstoff.salden']"); await sec.scrollIntoViewIfNeeded(); await warten(300);
      const f = path.join(OUT, name + ".png");
      if (breite < 600) { await page.evaluate(() => { const s = document.querySelector("[data-anker='kraftstoff.salden']"); const y = s.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo(0, y); const sc = [...document.querySelectorAll("*")].find((e) => e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.contains(s)); if (sc) sc.scrollTop += s.getBoundingClientRect().top - 150; }); await warten(400); await page.screenshot({ path: f }); }
      else await sec.screenshot({ path: f });
      b.png = fs.statSync(f).size; }
    else if (OUT) await page.screenshot({ path: path.join(OUT, "ECHEC-" + name + ".png") });
    // le geste deux fois : quitter le volet et y revenir, deux fois
    if (b.mess1) { for (let i = 0; i < 2; i++) { await page.evaluate(() => { const x = [...document.querySelectorAll(".kf-lt button")].find((e) => /Anfragen|Eingang/.test(e.innerText || "")); if (x) x.click(); }); await warten(700);
        await page.evaluate(() => { const x = [...document.querySelectorAll(".kf-lt button, .kf-lt [role=tab]")].find((e) => /Belege/.test(e.innerText || "")); if (x) x.click(); }); await warten(1200); }
      const m2 = await mess(); b.zweimal = m2 ? { zeilen: m2.zeilen.length, chips: m2.chips.length } : null; }
    b.anfragenListe = anfragen.slice().sort(); b.fehler = fehler; b.schreibend = anfragen.filter((x) => /^(POST|PATCH|PUT|DELETE) /.test(x) && !/\/auth\/|rpc\/.*(lesen|lese|liste|get|sicht|pruef|status|laden)/i.test(x));
  } catch (e) { b.abbruch = String(e).slice(0, 300); if (OUT) await page.screenshot({ path: path.join(OUT, "ECHEC-" + name + ".png") }).catch(() => {}); }
  befund.push(b); await ctx.close();
}
const BREITEN = (process.env.R9_BREITEN || "1280,390").split(",").map(Number); const THEMEN = (process.env.R9_THEMEN || "hell,dunkel").split(",");
for (const drole of PROFILE) for (const an of [false, true]) for (const breite of BREITEN) for (const theme of THEMEN) await lauf(drole, breite, theme, an);
fs.writeFileSync(path.join(OUT, `befund-${MODE}-${PROFILE.join("+")}.json`), JSON.stringify({ carte: MODE, clesProdPosees: MODE === "prod" ? Object.keys(schalterProd).length : 0, fremd: fremd.length, befund }, null, 1));
await browser.close(); server.close(); await db.close();
console.log(JSON.stringify(befund.map((b) => ({ n: b.name, t: b.mess1 && b.mess1.titel, z: b.mess1 && b.mess1.zeilen, c: b.mess1 && b.mess1.chips.length, sw: b.mess1 && b.mess1.scrollWidth, ab: b.abbruch, f: b.fehler && b.fehler.length })), null, 0));
