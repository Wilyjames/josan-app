// R9 LOCAL — kraftstoff:konto_verwaist_1119 (AUS / AN). Monde de banc PGlite + dist/ construit (adresse factice) + Chromium.
// Aucune base réelle : tout appel hors 127.0.0.1 est coupé et compté. DONNÉES INVENTÉES.
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
const ROOT = "/home/user/josan-app";
const { chromium } = await import(path.join(ROOT, "node_modules/playwright/index.mjs"));
const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
const DIST = process.env.R9_DIST; const FAKE = "https://bank.supabase.co";
const OUT = process.env.R9_OUT; const CLE = "kraftstoff:chat_zuruecknehmen_knopf_1121";
const PROD = JSON.parse(fs.readFileSync("/home/user/bus/travail/M8/NUIT-1121/cartes/read_from-prod-1121T0003Z.json", "utf8"));
const MODE = process.env.R9_CARTE || "prod";   // prod = interrupteurs an/ein de la carte de prod ; banc = carte du monde de banc seule
const PROFILE = (process.env.R9_PROFILE || "kraftstoff").split(",");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const befund = []; const fremd = [];

const { db } = await weltBauen({ log: () => {} });
const admin = async (t, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(t, p)).rows; };
const SD = JSON.parse((await admin("select value from public.app_state where key = 'app:stammdaten'"))[0].value);
const M0 = SD.mitarbeiter[0], M1 = SD.mitarbeiter[1];
const vor = (min) => new Date(Date.now() - min * 60000).toISOString();
const fuel = () => ({
  anfragen: [{ id: "zr-a1", maId: String(M0.id), name: "Beispiel Fahrer", maName: "Beispiel Fahrer", status: "angenommen", schichtId: "zr-s", schichtInfo: { baustelle: "Bankkai" }, betragVorschlag: 40, betragFreigegeben: 40, createdAt: vor(300) }],
  transaktionen: [{ id: "zr-tx1", anfrageId: "zr-a1", betrag: 40, gesendetAm: vor(200), createdAt: vor(200) }],
  belege: [{ id: "zr-b1", transaktionId: "zr-tx1", anfrageId: "zr-a1", status: "eingereicht", belegBetrag: 39.5, betragGesendet: 40, kmStand: 84210, dateien: [], createdAt: vor(100) }],
  chats: [
    { id: "zr-c0", transaktionId: "zr-tx1", von: "kraftstoff", name: "Kraftstoff-Bank", text: "Der Betrag auf dem Beleg ist nicht lesbar.", createdAt: vor(90) },
    { id: "zr-c1", transaktionId: "zr-tx1", von: "ma", name: "Beispiel Fahrer", text: "Ich fotografiere den Beleg noch einmal.", createdAt: vor(12) },
    { id: "zr-c2", transaktionId: "zr-tx1", von: "kraftstoff", name: "Kraftstoff-Bank", text: "Falscher Faden, bitte ignorieren.", createdAt: vor(8), zurueckgenommen: { am: vor(7), von: "Kraftstoff-Bank", grund: "Falscher Faden" } },
    { id: "zr-c3", transaktionId: "zr-tx1", von: "kraftstoff", name: "Kraftstoff-Bank", text: "Danke, bitte bis morgen hochladen.", createdAt: vor(5) },
    { id: "zr-c4", transaktionId: "zr-tx1", von: "ma", name: "Beispiel Fahrer", text: "Mache ich heute Abend.", createdAt: vor(3) },
  ], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], verbrauchRegeln: {}, bewegungen: [], konten: {} });
const fuelSetzen = () => admin(`insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify(fuel())]);
await fuelSetzen();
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
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: breite < 600, hasTouch: breite < 600, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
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
    if (drole !== "mitarbeiter") { const d = page.locator("button", { hasText: /^\s*Disposition\s*$/ }); if (await d.count()) await d.first().click(); await warten(300); }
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
    const vorNav = anfragen.length;
    if (drole === "mitarbeiter") {
      const klick = (re) => page.evaluate((q) => { const r = new RegExp(q); const x = [...document.querySelectorAll("button, [role=tab], [role=button], a")].filter((e) => e.offsetParent).find((e) => r.test((e.innerText || "").trim())); if (x) { x.click(); return (x.innerText || "").trim().slice(0, 40); } return null; }, re);
      b.nav = [];
      for (const re of (process.env.ZR_MA_NAV || "^Tank").split("|||")) { b.nav.push(await klick(re)); await warten(1800); }
      b.texte = await page.evaluate(() => [...document.querySelectorAll("button, [role=tab]")].filter((e) => e.offsetParent).map((e) => (e.innerText || "").trim().replace(/\n/g, " / ").slice(0, 40)).filter(Boolean).slice(0, 80));
      if (OUT) await page.screenshot({ path: path.join(OUT, "NAV-" + name + ".png") });
    } else await zuBelege();
    await warten(1500);
    b.anfragenBisBelege = anfragen.length; b.anfragenNav = anfragen.length - vorNav;
    const oeffnen = async () => { await page.evaluate(() => { for (const x of document.querySelectorAll(".kf-txchat > button.linkbtn")) if (/▾/.test(x.innerText || "")) x.click(); }); await warten(600); };
    const mess = () => page.evaluate(() => { const c = document.querySelector(".kf-txchat-b"); if (!c) return null;
      const kn = [...c.querySelectorAll("[data-a='kfChatZuruecknehmen']")].map((e) => { const r = e.getBoundingClientRect(); return { id: e.getAttribute("data-id"), w: Math.round(r.width), h: Math.round(r.height), text: e.innerText, farbe: getComputedStyle(e).color }; });
      return { nachrichten: c.querySelectorAll(".kf-txmsg").length, knoepfe: kn, zurueck: (c.innerText.match(/Nachricht zurückgenommen/g) || []).length, textRetire: /Falscher Faden, bitte ignorieren/.test(c.innerText),
        breiter: c.scrollWidth > c.clientWidth, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, dark: document.documentElement.getAttribute("data-theme") }; });
    await oeffnen(); b.mess1 = await mess();
    if (b.mess1 && OUT) { const sec = page.locator(".kf-txchat").first(); await sec.scrollIntoViewIfNeeded(); await warten(300); const f = path.join(OUT, name + ".png"); await sec.screenshot({ path: f }); b.png = fs.statSync(f).size; }
    else if (OUT) await page.screenshot({ path: path.join(OUT, "ECHEC-" + name + ".png") });
    // LE GESTE (une fois : AN, 1280, clair) : clic, motif, confirmer → le message est retiré chez tous
    if (b.mess1 && an && process.env.ZR_GESTE === name) {
      await page.locator("[data-a='kfChatZuruecknehmen']").first().click(); await warten(600);
      b.frage = await page.evaluate(() => { const d = document.querySelector("[role=dialog], .frage, .modal"); return d ? d.innerText.slice(0, 300) : null; });
      if (OUT) await page.screenshot({ path: path.join(OUT, "GESTE-frage-" + name + ".png") });
      const ta = page.locator("[role=dialog] textarea, .frage textarea, .modal textarea, textarea").last(); await ta.fill("Falscher Faden"); await warten(200);
      const ok = page.locator("xpath=//textarea/ancestor::*[.//button[normalize-space()='Abbrechen']][1]//button[normalize-space()='Zurücknehmen']").last(); b.okAktiv = await ok.isEnabled().catch(() => null); await ok.click({ timeout: 5000 }).catch((e) => { b.okFehler = String(e).slice(0, 120); }); await warten(700);
      b.toast = await page.evaluate(() => [...document.querySelectorAll("[class*=toast], [role=status], [role=alert]")].map((e) => (e.innerText || "").trim()).filter(Boolean).slice(0, 4)); await warten(2000);
      await oeffnen(); b.nachGeste = await mess();
      if (OUT) { const sec = page.locator(".kf-txchat").first(); await sec.screenshot({ path: path.join(OUT, "GESTE-danach-" + name + ".png") }).catch(() => {}); }
      const st = JSON.parse((await admin("select value from public.app_state where key = 'state:fuelreq'"))[0].value);
      b.magasin = (st.chats || []).filter((c) => c.zurueckgenommen).map((c) => ({ id: c.id, grund: c.zurueckgenommen.grund }));
      await fuelSetzen();
    }
    b.anfragenListe = anfragen.slice().sort(); b.fehler = fehler; b.schreibend = anfragen.filter((x) => /^(POST|PATCH|PUT|DELETE) /.test(x) && !/\/auth\/|rpc\/.*(lesen|lese|liste|get|sicht|pruef|status|laden)/i.test(x));
  } catch (e) { b.abbruch = String(e).slice(0, 300); if (OUT) await page.screenshot({ path: path.join(OUT, "ECHEC-" + name + ".png") }).catch(() => {}); }
  befund.push(b); await ctx.close();
}
const BREITEN = (process.env.R9_BREITEN || "1280,390").split(",").map(Number); const THEMEN = (process.env.R9_THEMEN || "hell,dunkel").split(",");
for (const drole of PROFILE) for (const an of (process.env.ZR_NUR === "AN" ? [true] : [false, true])) for (const breite of BREITEN) for (const theme of THEMEN) await lauf(drole, breite, theme, an);
fs.writeFileSync(path.join(OUT, `befund-${MODE}-${PROFILE.join("+")}.json`), JSON.stringify({ carte: MODE, clesProdPosees: MODE === "prod" ? Object.keys(schalterProd).length : 0, fremd: fremd.length, befund }, null, 1));
await browser.close(); server.close(); await db.close();
console.log(JSON.stringify(befund.map((b) => ({ n: b.name, nav: b.nav, tx: b.texte, m: b.mess1, g: b.nachGeste, mag: b.magasin, toast: b.toast, okA: b.okAktiv, okF: b.okFehler, fr: b.frage, ab: b.abbruch, f: b.fehler, schr: b.schreibend })), null, 0));
