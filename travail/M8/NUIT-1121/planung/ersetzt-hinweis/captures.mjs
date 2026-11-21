// CAPTURES LOCALES — planung:ersetzt_hinweis_1121 (AUS / AN), profil Disposition, Wochenplan. Monde de banc PGlite + build de banc (adresse factice) + Chromium.
// Aucune base réelle : tout appel hors 127.0.0.1 est coupé et compté. DONNÉES INVENTÉES (monde de démonstration).
// X avait confirmé la case ; Y l'y a remplacé (conf2 du monde de banc, PGlite local).
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
const ROOT = "/home/user/josan-app";
const { chromium } = await import(path.join(ROOT, "node_modules/playwright/index.mjs"));
const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
const DIST = process.env.R9_DIST; const FAKE = "https://bank.supabase.co";
const OUT = process.env.R9_OUT; const CLE = "planung:ersetzt_hinweis_1121";
const PROD = JSON.parse(fs.readFileSync("/home/user/bus/travail/M8/NUIT-1121/cartes/read_from-prod-1121T0003Z.json", "utf8"));
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const befund = []; const fremd = [];

const { db, tags } = await weltBauen({ log: () => {} });
const admin = async (t, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(t, p)).rows; };
const SD = JSON.parse((await admin("select value from public.app_state where key = 'app:stammdaten'"))[0].value);
const M0 = SD.mitarbeiter[0], M1 = SD.mitarbeiter[1], M2 = SD.mitarbeiter[2];
// la semaine d'aujourd'hui (jour de Berlin) : X (M0) avait confirmé la case b0 / aujourd'hui / p0 ; Y (M1) l'y a remplacé.
const heute = new Date(); const wd = (heute.getDay() + 6) % 7;
const tagW = (await admin("select key, value from public.app_state where key like 'plan:week:%'")).map((r) => JSON.parse(r.value)).find((w) => { const m = new Date(w.monday); const d = (heute - m) / 864e5; return d >= 0 && d < 7; });
if (!tagW) throw new Error("pas de semaine courante dans le monde de banc");
// Le plan du monde de banc vit dans les tables ; pour ces captures d'AFFICHAGE la carte passe « planung » en kv et la
// semaine s'écrit dans la copie KV du PGlite local (la RPC d'écriture veut les empreintes lues par l'écran).
const W = tagW;
const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
const zelle = (f, n, id) => [f, n, "", "", id, ""]; const leerZ = () => ["", "", "", ""];
for (const b of W.blocks) for (const r of b.p) r[wd] = leerZ();
W.blocks[0].t[wd] = "Erfunden Nord"; W.blocks[0].d[wd][0] = "07:00-15:00"; W.blocks[0].d[wd][1] = W.blocks[0].d[wd][1] || "InfraGo"; W.blocks[0].d[wd][6] = "";
W.blocks[0].p[0][wd] = zelle("100 SI", M1.name, String(M1.id)); W.blocks[0].p[1][wd] = zelle("150 SA", M2.name, String(M2.id));
await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(W), "plan:week:" + W.tag]);
{ const alt = (await admin("select value from public.app_state where key = 'state:conf2'"))[0]; const c2 = alt ? JSON.parse(alt.value) : {};
  c2[`${W.tag}_${String(M0.name).trim().toLowerCase()}`] = { ts: heute.toISOString(), schichten: { [`b0:t${wd}:p0`]: { st: "bestaetigt", ts: heute.toISOString(), quelle: "app", snap: { d: iso(heute), u: "07:00-15:00", b: "Erfunden Nord", t: "", f: "100 SI" } } } };
  await admin("insert into public.app_state (key, value, version) values ('state:conf2', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(c2)]); }
console.error("semaine " + W.tag + " jour " + wd);
const basis = (await admin("select value from public.app_config where key = 'read_from'"))[0]?.value || {};
const schalterProd = Object.fromEntries(Object.entries(PROD).filter(([k, v]) => (v === "an" || v === "ein") && k !== CLE));
const karteSetzen = async (an) => { const k = { ...basis, ...schalterProd, planung: "kv", ...(an ? { [CLE]: "an" } : {}) }; if (!an) delete k[CLE]; await admin("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); };

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(fs.readFileSync(f)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });

async function lauf(breite, theme, an) {
  await karteSetzen(an);
  const vp = { width: breite, height: breite < 600 ? 844 : 900 };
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
  const konto = KONTEN.find((k) => k.drole === (process.env.R9_PROFIL || "einsatzleiter"));
  const name = `${an ? "AN" : "AUS"}-plan-${breite}-${theme}`;
  const b = { name, breite, theme, an };
  try {
    await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    const dsp = page.locator("button", { hasText: /^\s*Disposition\s*$/ }); if (await dsp.count()) await dsp.first().click(); await warten(300);
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=password]") || !document.querySelector("input[type=password]").offsetParent, null, { timeout: 120000 }).catch(() => {});
    await warten(4000);
    const klick = (re) => page.evaluate((q) => { const r = new RegExp(q); const x = [...document.querySelectorAll("button, a, [role=tab]")].find((e) => r.test(((e.innerText || "").split("\n")[0] || "").trim()) && e.offsetParent); if (x) { x.click(); return true; } return false; }, re);
    if (!(await page.locator("[data-anker='k2-funktion']").count())) { b.gruppe = await klick("^Disposition$"); await warten(1500); b.menue = await klick("^(Wochenplan|Wochenplanung|Planung|Plan|Einsatzplanung)$"); await warten(5000); }
    b.nordVor = await page.evaluate(() => (document.body.innerText.match(/Erfunden Nord/g) || []).length);
    b.fach = await page.evaluate((wd) => { const f = [...document.querySelectorAll(".wm-fach")].filter((e) => e.offsetParent && /07:00/.test(e.innerText || "") && e.getAttribute("data-tag") === String(wd))[0] || [...document.querySelectorAll(".wm-fach")].filter((e) => e.offsetParent && /07:00/.test(e.innerText || "")).pop(); if (!f) return null; const z = f.querySelector(".wm-zeit") || f; z.click(); return f.className + " tag=" + f.getAttribute("data-tag"); }, wd);
    await page.waitForSelector("[data-anker='k2-funktion']", { timeout: 15000 }).catch(() => {});
    await warten(1500);
    b.mess = await page.evaluate(() => {
      const txt = (e) => (e.innerText || "").replace(/\s+/g, " ").trim();
      const marken = [...document.querySelectorAll("[data-zuvor-bestaetigt]")].map((m) => { const r = m.getBoundingClientRect(); const cs = getComputedStyle(m); const tr = m.closest("tr"); return { text: txt(m), w: Math.round(r.width), h: Math.round(r.height), farbe: cs.color, grund: cs.backgroundColor, zeileH: tr ? Math.round(tr.getBoundingClientRect().height) : null }; });
      const zeilen = [...document.querySelectorAll("select[data-anker='k2-funktion'][data-kasten='0']")].length;
      return { marken, k2: document.querySelectorAll("[data-anker='k2-funktion']").length, zeilen, nord: (txt(document.body).match(/Erfunden Nord/g) || []).length, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, thema: document.documentElement.getAttribute("data-theme") }; });
    if (OUT) { await page.screenshot({ path: path.join(OUT, name + ".png"), fullPage: true });
      const m = page.locator("[data-zuvor-bestaetigt]").first(); if (await m.count()) { await m.scrollIntoViewIfNeeded(); await warten(300); const box = await m.boundingBox(); if (box) await page.screenshot({ path: path.join(OUT, name + "-detail.png"), clip: { x: Math.max(0, box.x - 420), y: Math.max(0, box.y - 160), width: Math.min(breite, 900), height: 340 } }); } }
    b.fehler = fehler; b.anfragen = anfragen.length; b.schreibend = anfragen.filter((x) => /^(POST|PATCH|PUT|DELETE) /.test(x) && !/\/auth\//.test(x)).sort();
  } catch (e) { b.abbruch = String(e).slice(0, 300); if (OUT) await page.screenshot({ path: path.join(OUT, "ECHEC-" + name + ".png") }).catch(() => {}); }
  befund.push(b); await ctx.close();
}
const BREITEN = (process.env.R9_BREITEN || "390,1280").split(",").map(Number); const THEMEN = (process.env.R9_THEMEN || "hell,dunkel").split(",");
for (const an of [false, true]) for (const breite of BREITEN) for (const theme of THEMEN) await lauf(breite, theme, an);
fs.writeFileSync(path.join(OUT, "befund.json"), JSON.stringify({ clesProdPosees: Object.keys(schalterProd).length, fremd: fremd.length, fremdHotes: [...new Set(fremd.map((u) => { try { return new URL(u).host; } catch { return "?"; } }))], befund }, null, 1));
await browser.close(); server.close(); await db.close();
console.log(JSON.stringify(befund.map((b) => ({ n: b.name, m: b.mess && b.mess.marken, k2: b.mess && b.mess.k2, fach: b.fach, nordVor: b.nordVor, nord: b.mess && b.mess.nord, menue: b.menue, sw: b.mess && b.mess.scrollWidth, ab: b.abbruch, f: b.fehler && b.fehler.length, kn: b.mess && !b.mess.k2 ? b.knoepfe : undefined }))));
