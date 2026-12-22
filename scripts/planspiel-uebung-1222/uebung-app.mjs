// PLANSPIEL · ÜBUNG AUF DER KOPIE DIESER MINUTE — banc sur l'app montée (monde PGlite INVENTÉ, clés AN de la prod). AUS : aucun bloc.
//  AN : starten → répondre → changer d'onglet et revenir (réponses gardées) → comparer → cas suivant → beenden ; aucune écriture ;
//  la personne qui tombe n'est jamais son propre remplaçant.
//  node scripts/planspiel-uebung-1222/uebung-app.mjs --karte <tsv> [--dist <dir>] [--neu-bauen] [--aus <captures>] [--breiten 390,1440]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const flag = (n) => process.argv.includes("--" + n);
const log = (s) => console.error(s);
/** La personne qui tombe est-elle proposée comme SON remplaçant ? « … statt <elle> » dit qui est remplacé : ce n'est pas une proposition. */
export const selbstErsatz = (t) => { const n = (/: (.+?) fällt aus\./.exec(t || "") || [])[1]; return !!n && String(t).split("Ersatz möglich: ").slice(1).some((x) => x.split(" · ")[0].split(`statt ${n}`).join("").includes(n)); };
if (process.argv.includes("--selbsttest")) {
  const f = "Fall 1 von 3: Enno S fällt aus. ", soll = [[f + "Ersatz möglich: Enno S (100 SI)", true], [f + "Ersatz möglich: Enno S statt Enno S (100 SI) · x", true], [f + "Ersatz möglich: Arvid B, Enno S", true], [f + "Ersatz möglich: Arvid B (offen) statt Enno S (100 SI) 0 von 1 richtig", false], [f + "es fehlt: 1 × 100 SI", false]];
  const falsch = soll.filter(([t, w]) => selbstErsatz(t) !== w); log(falsch.length ? `SELBSTTEST ROUGE ${JSON.stringify(falsch)}` : "SELBSTTEST VERT 5/5"); process.exit(falsch.length ? 1 : 0);
}
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const KARTE_TSV = arg("karte", ""); if (!KARTE_TSV) { log("--karte <CLES-PROD….tsv> manque"); process.exit(2); }
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-karte-fragen-dist")));
const AUS = arg("aus", "") ? path.resolve(arg("aus")) : null;
const FAKE = "https://bank.supabase.co";
const SCHALTER = "planspiel:karte_fuenf_fragen_1222";
const BREITEN = String(arg("breiten", "390,1280")).split(",").map(Number);

if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  log("vite build → " + DIST);
  const cfg = path.join(path.dirname(DIST), "vite.konzept-krise.config.mjs");
  fs.writeFileSync(cfg, `import basis from ${JSON.stringify(path.join(WURZEL, "vite.config.js"))};\nexport default async (env) => { const c = typeof basis === "function" ? await basis(env) : basis; return { ...c, cacheDir: ${JSON.stringify(path.join(path.dirname(DIST), ".vite-konzept-krise"))} }; };\n`);
  execSync(`npx vite build --config ${JSON.stringify(cfg)} --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { log("le build porte un hôte Supabase réel ; arrêt."); process.exit(2); } }
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".wasm": "application/wasm", ".mjs": "text/javascript", ".pdf": "application/pdf" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;

const { db } = await weltBauen({ log: (s) => log("[welt] " + s), lesetuer: LESETUER_STAGING });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const PROD = Object.fromEntries(fs.readFileSync(KARTE_TSV, "utf8").split("\n").filter((l) => l && !l.startsWith("#") && l.includes("\t")).map((l) => { const i = l.indexOf("\t"); const roh = l.slice(i + 1).trim(); let v; try { v = JSON.parse(roh); } catch { v = roh; } return [l.slice(0, i).trim(), v]; }));
const OHNE_K = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/;
const BASIS = { ...welt0, ...Object.fromEntries(Object.entries(PROD).filter(([k, v]) => (v === "an" || v === "ein") && !OHNE_K.test(k))) };
delete BASIS[SCHALTER];
log(`carte : ${Object.keys(BASIS).length} clés (prod AN : ${Object.values(PROD).filter((v) => v === "an" || v === "ein").length})`);
async function karte(an) { const k = { ...BASIS, ...(an ? { "planspiel:uebung_minute_1222": "an", "fix:ersatz_echte_personen_1222": "an", "fix:szenarien_ausfall_fenster_1222": "an", ...(flag("josan") ? { "planspiel:karte_josan_frage_1222": "an" } : {}) } : {}) }; await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); }

async function sitzung(drole, breite, an) {
  const konto = KONTEN.find((k) => k.drole === drole); if (!konto) throw new Error("aucun compte pour " + drole);
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const mobil = breite <= 414;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: mobil, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const konsole = [], http4 = []; let offen = 0, letzte = performance.now();
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  const schreiben = [];
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
    offen++; letzte = performance.now(); let a;
    if (r.method() !== "GET" && r.method() !== "HEAD" && !/\/rpc\/([a-z0-9_]*_lesen|zwilling_verteilung_stempel)$/.test(new URL(url).pathname) && !(/\/functions\/v1\/admin-accounts$/.test(new URL(url).pathname) && /^\{"action":"list"\}$/.test(String(r.postData())))) schreiben.push(`${r.method()} ${new URL(url).pathname}${/app_state/.test(url) ? ` ${(String(r.postData()).match(/"key":"([^"]+)"/) || [])[1] || new URL(url).searchParams.get("key") || ""}` : ""}`);   // un RPC « …_lesen » est une lecture ; le tampon de la Verteilung (zwillingRegler/laden.js, toutes les 30 s, toute l'app) aussi
    try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    offen--; letzte = performance.now(); if (a.status >= 400) http4.push(`${a.status} ${r.method()} ${new URL(url).pathname}`);
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  page.on("console", (c) => { if (c.type() === "error") konsole.push(c.text().replace(/\s+/g, " ").slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e && e.message || e).slice(0, 200)));
  const ruhig = async (max = 12000) => { const bis = performance.now() + max; while (performance.now() < bis) { if (offen === 0 && performance.now() - letzte > 600) return; await page.waitForTimeout(150); } };
  const geh = async (ort) => { await page.evaluate((o) => { window.history.pushState({ josanOrt: o }, "", o); window.dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: o } })); }, ort); await page.waitForTimeout(400); await ruhig(); };
  try {
    await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 90000 });
    await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300);
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav, nav.tabbar, nav", { timeout: 90000 }).catch(() => {}); await ruhig(15000);
    if (!flag("ohne-plan")) { await geh("/plan"); await page.waitForTimeout(2500); await ruhig(); }   // le Wochenplan : l'app dépose la semaine lue (relais appStand)
    await geh("/mein_zwilling");
    if (!(await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 }).then(() => true, () => false))) return { griff: "onglet Planspiel absent", konsole, http4 };
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    if (!(await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }).then(() => true, () => false))) return { griff: "ville non prête", konsole, http4 };
    await page.waitForTimeout(1200); await ruhig();
    const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click().catch(() => {}); await page.waitForTimeout(200); }
    await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 60000 }).catch(() => {});
    // le vrai geste du clavier sur le lieu (Eingabe) : même chemin que le clic (ruf « klick »), sans dépendre de la caméra
    const tippe = async (o) => { const da = await page.evaluate((o) => { const g = document.querySelector(`.ps1215 svg [data-o="${o}"]`); if (!g) return false; g.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); return true; }, o); await page.waitForTimeout(2600); return da; };
    const lies = () => page.evaluate(() => { const s = document.querySelector(".ps1215 .kf"); return { id: window.PL.blatt.id(), innen: !!document.querySelector(".pl-innen"), text: s ? s.innerText.replace(/\s+/g, " ").trim().slice(0, 1400) : null, fragen: s ? s.querySelectorAll(".kf-fragen li").length : 0,
      licht: document.querySelectorAll(".ps1215 svg .o:not(.aus)").length, zustaende: [...document.querySelectorAll(".ps1215 svg text")].map((t) => t.textContent).filter((t) => /^(geprüft|offen|unbekannt|hier beginnt es|hier wirkt es|gibt es weiter)$/.test(t)), pfeile: document.querySelectorAll(".ps1215 svg .bz").length, stand: window.PL.fragen.stand() }; });
    const bild = async (n) => { if (AUS) { fs.mkdirSync(AUS, { recursive: true }); await page.screenshot({ path: path.join(AUS, `${breite}-${n}.png`) }); } };
    const klick = async (sel) => { const k = await page.$(sel); if (!k) return false; await k.evaluate((e) => e.click()); await page.waitForTimeout(2600); return true; };
    const O = {}, vor = schreiben.length; await page.evaluate(() => window.PL_SEITE.frage("wenn", true)); await page.waitForSelector("[data-planspiel-wenn-sim]", { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(1500);
    const T = () => page.evaluate(() => { const e = document.querySelector("[data-planspiel-uebung]"); return e ? e.innerText.replace(/\s+/g, " ") : null; });
    const zeig = async (n) => { await page.evaluate(() => { const e = document.querySelector("[data-planspiel-uebung]"); if (e) e.scrollIntoView({ block: "start" }); }); await page.waitForTimeout(300); await bild(n); };
    O.start = await T(); O.wenn = !!(await page.$("[data-planspiel-wenn-sim]")); if (!an) return { griff: "ok", O, konsole, http4, schreiben: [] };
    await zeig("uebung-start"); await klick('[data-uebung="start"]'); O.fall = await T(); await zeig("uebung-fall");
    const n = await page.$$eval("[data-planspiel-uebung] [role=group]", (L) => L.length); for (let k = 0; k < n; k += 1) await page.$$eval("[data-planspiel-uebung] [role=group]", (L, k) => L[k].querySelector("[data-uebung-antwort=ja]").click(), k);
    await page.evaluate(() => { window.PL_SEITE.frage("ueberblick", true); }); await page.waitForTimeout(800); await page.evaluate(() => window.PL_SEITE.frage("wenn", true)); await page.waitForTimeout(1500);
    O.nachWechsel = await page.$$eval('[data-uebung-antwort=ja][aria-pressed="true"]', (L) => L.length); O.n = n;
    await klick('[data-uebung="loesen"]'); O.loesung = await T(); await zeig("uebung-loesung"); await klick('[data-uebung="weiter"]'); O.weiter = await T(); await klick('[data-uebung="ende"]'); O.ende = await T();
    return { griff: "ok", O, konsole, http4, schreiben: schreiben.slice(vor) };
  } finally { await browser.close(); }
}

let rot = 0;
await Promise.resolve();
for (const an of [false, true]) {
  await karte(an);
  const R = await Promise.all((an ? BREITEN : BREITEN.slice(0, 1)).map((b) => sitzung(arg("rolle", "chefin"), b, an).then((r) => [b, r], (e) => [b, { griff: "erreur : " + String(e).slice(0, 300) }])));
  for (const [b, r] of R) {
    const O = r.O || {}, gut = r.griff === "ok" && O.wenn && (an ? /Fall 1 von/.test(O.fall) && O.n > 0 && O.nachWechsel === O.n && / von \d+ richtig/.test(O.loesung) && O.ende === O.start && ![O.loesung, O.weiter].some(selbstErsatz) && !(r.schreiben || []).some((x) => !/praesenz|\/rpc\//.test(x)) : O.start === null);
    if (!gut) rot += 1;
    log(`${b} · ${an ? "AN" : "AUS"} : ${gut ? "VERT" : "ROUGE"} · ${r.griff} · écritures hors rpc ${JSON.stringify([...new Set((r.schreiben || []).filter((x) => !/\/rpc\//.test(x)))])} · console ${JSON.stringify(r.konsole)}`); log(JSON.stringify(O, null, 1));
  }
}
server.close(); process.exit(rot ? 1 : 0);
