// M1.ba-01 · gestes du terrain, local seulement. Usage : node gesten.mjs --dist D --sortie O --geste name[,name] [--w 390 --h 844]
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
import { chromium } from "/home/user/josan-app/node_modules/playwright/index.mjs";
import { weltBauen, KONTEN, PASSWORT } from "/home/user/josan-app/scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "/home/user/josan-app/scripts/r33/boot-bank/pgrest.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist")); const SORTIE = path.resolve(arg("sortie")); fs.mkdirSync(SORTIE, { recursive: true });
const FAKE = "https://bank.supabase.co"; const W = Number(arg("w", 390)), H = Number(arg("h", 844));
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
export const APP = `http://bank.staging.localhost:${server.address().port}`;
const { db } = await weltBauen({ groessen: {}, log: () => {} });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const rest = new PgRest(db, nutzer);
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const fremd = [];   // requêtes coupées vers un hôte étranger (condition 3)
// SW=1 seulement si le build porte PRODUKTION ET STAGING sur le faux hôte (condition 1, vérifiée dans le dist) ; routes au niveau du contexte (condition 2).
const SW_ERLAUBT = (() => { if (!process.env.SW) return false;
  const js = fs.readdirSync(path.join(DIST, "assets")).filter((n) => n.endsWith(".js")).map((n) => fs.readFileSync(path.join(DIST, "assets", n), "utf8")).join("");
  // le repli codé en dur de src/supabase.js (URL et clé publiable de prod) disparaît au build quand la variable est posée (elle devient une chaîne non vide, le « || » est retiré) ; on le compte quand même : tout hôte réel ou toute clé autre que celle du banc refuse SW=1.
  const echt = [...(js.match(/[a-z0-9]{20}\.supabase\.co/g) || []), ...((js.match(/sb_publishable_[A-Za-z0-9_]+/g) || []).filter((k) => k !== "sb_publishable_bank"))];
  if (!echt.length) return true;
  { console.error(`SW=1 refusé : le dist porte ${new Set(echt).size} hôte(s) ou clé(s) supabase réel(s) — rebuild avec PRODUKTION et STAGING sur le faux hôte`); process.exit(4); }
  return true; })();
const log = []; let schritt = "boot"; let offline = false;
async function kontext(rolle, w = W, h = H) {
  const mobil = w < 700;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, serviceWorkers: SW_ERLAUBT ? "allow" : "block" /* M1 06:10Z : SW seulement pour les bancs hors ligne qui l'exigent */, hasTouch: mobil, isMobile: mobil, locale: "de-DE", timezoneId: "Europe/Berlin", permissions: ["geolocation"], geolocation: { latitude: 49.0, longitude: 8.4 } });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) }); else antwort({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.replace(/[?#].*/, "").slice(0, 80)); return route.abort(); }
    if (offline) { log.push({ rolle, schritt, m: r.method(), u: url.replace(FAKE, "").slice(0, 120), s: "OFFLINE" }); return route.abort("internetdisconnected"); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    if (r.method() !== "GET" && !/_lesen|lesen_|viele_lesen|_schlank|token\?/.test(url)) log.push({ rolle, schritt, m: r.method(), u: url.replace(FAKE, "").slice(0, 120), q: String(r.postData() || "").slice(0, 300), s: a.status, a: a.status >= 400 ? String(a.body).slice(0, 300) : undefined });
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage(); page.kons = [];
  page.on("console", (m) => { if (m.type() === "error") page.kons.push(schritt + ": " + m.text().slice(0, 200)); });
  page.on("pageerror", (e) => page.kons.push(schritt + " PAGEERROR: " + String(e).slice(0, 200)));
  page.on("dialog", (d) => d.accept());
  return { ctx, page };
}
async function anmelden(page, drole) {
  const k = KONTEN.find((x) => x.drole === drole);
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 90000 });
  if (drole === "mitarbeiter") await page.click("[data-welt=mitarbeiter]").catch(() => {}); else await page.click("[data-welt=disposition]").catch(() => {});
  await page.fill("input[type=email]", k.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector(drole === "mitarbeiter" ? ".maapp .macontent" : "main, .app, nav", { timeout: 120000 }); await page.waitForTimeout(2500);
}
const tab = async (page, id) => { await page.evaluate((id) => document.querySelector(`[data-anker="ma-tab-${id}"]`)?.click(), id); await page.waitForTimeout(1800); };
const klickText = async (page, re, sel = "button, a, [role=button], label") => page.evaluate(([src, sel]) => { const rx = new RegExp(src, "i");
  const b = [...document.querySelectorAll(sel)].filter((x) => x.getBoundingClientRect().width > 0 && rx.test((x.innerText || x.getAttribute("aria-label") || "").trim()));
  if (!b.length) return null; b[b.length > 1 ? 0 : 0].scrollIntoView({ block: "center" }); b[0].click(); return (b[0].innerText || "").trim().slice(0, 60) + (b[0].disabled ? " [DISABLED:" + (b[0].title || "") + "]" : ""); }, [re.source, sel]);
const texte = (page) => page.evaluate(() => document.body.innerText);
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert], .mx-toast, .tst")].map((t) => t.innerText.trim()).filter(Boolean).slice(-4));
const bild = (page, n) => page.screenshot({ path: path.join(SORTIE, n + ".png") });
export const ctxAll = { browser, kontext, anmelden, tab, klickText, texte, toasts, bild, log, setSchritt: (s) => { schritt = s; }, setOffline: (v) => { offline = v; }, db, APP, SORTIE, nutzer, PASSWORT };   // nutzer + PASSWORT : un scénario peut ouvrir un compte (cas 4, premier jour)
const gesten = String(arg("geste", "")).split(",").filter(Boolean);
// M1 06:10Z, condition 3 : 0 requête vers un autre hôte que 127.0.0.1 / le faux hôte, sinon le banc échoue (vérifié au départ et à la fin).
const pruefeFremd = (wann) => { if (fremd.length) { console.error(`BANC ÉCHOUÉ (${wann}) : ${fremd.length} requête(s) vers un hôte étranger, coupées : ${[...new Set(fremd)].slice(0, 5).join(" | ")}`); process.exit(3); } };
pruefeFremd("départ");
const mod = await import(path.resolve(arg("skript")));
const res = {};
for (const g of gesten) { try { res[g] = await mod[g](ctxAll); } catch (e) { res[g] = { fehler: String(e).slice(0, 400) }; } }
fs.writeFileSync(path.join(SORTIE, "gesten.json"), JSON.stringify({ res, log, fremd }, null, 1));
pruefeFremd("fin");
console.log(JSON.stringify(res, null, 1).slice(0, 6000));
console.log("--- écritures ---"); for (const l of log) console.log(l.rolle, l.schritt, l.m, l.s, l.u, (l.q || "").slice(0, 150), l.a || "");
await browser.close(); server.close(); process.exit(0);
