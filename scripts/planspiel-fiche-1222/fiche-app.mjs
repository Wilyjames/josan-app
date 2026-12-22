// PLANSPIEL · DIE SECHS GESTEN AUF DER FICHE — banc sur l'app montée (monde PGlite INVENTÉ, clés AN de la prod), par de vrais clics (audit AU-4.3, AU-6.16).
//  AUS : la fiche d'hier, aucun des six. AN : dans dix bâtiments, un objet, les cinq réponses puis les six mêmes gestes, chacun répond ; « Frage an Josan »
//  écrit la phrase dans le vrai assistant et le retour rend l'objet ; « Was wäre, wenn? » ouvre la simulation, l'événement déjà choisi. Aucune écriture.
//  node scripts/planspiel-fiche-1222/fiche-app.mjs --karte <tsv> [--dist <dir>] [--neu-bauen] [--aus <captures>] [--breiten 1440,390] [--rolle chefin]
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
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const KARTE_TSV = arg("karte", ""); if (!KARTE_TSV) { log("--karte <CLES-PROD….tsv> manque"); process.exit(2); }
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-karte-fragen-dist")));
const AUS = arg("aus", "") ? path.resolve(arg("aus")) : null;
const FAKE = "https://bank.supabase.co";
const SCHALTER = "planspiel:fiche_sechs_gesten_1222";
const ORTE = String(arg("orte", "prof.einsatzleiter,g2,prof.fuhrpark,prof.unterkunft,prof.material,prof.kraftstoff,prof.fahrgemeinschaft,prof.verwaltung,prof.qm,prof.lnb,prof.projektmanager,prof.statistiker,prof.chefin,org.sinne,ort.kanal,prof.mitarbeiter,prof.sakra,prof.teamleiter,prof.master,g1,g5,zw.tuerme")).split(",");
const BREITEN = String(arg("breiten", "1440,390")).split(",").map(Number);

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
async function karte(an) { const k = { ...BASIS, "planspiel:innen_modell_1222": "an", "planspiel:wenn_eins_1222": "an", ...(an ? { [SCHALTER]: "an" } : {}) }; await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); }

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
    const bild = async (n) => { if (AUS) { fs.mkdirSync(AUS, { recursive: true }); await page.screenshot({ path: path.join(AUS, `${breite}-${n}.png`) }); } };
    const vor = schreiben.length, O = [], druck = async (l) => { await l.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {}); await l.click({ timeout: 8000 }).catch(async () => { await l.evaluate((e) => e.click(), null, { timeout: 4000 }).catch(() => {}); }); };
    // le vrai geste du clavier sur le lieu (Eingabe) : même chemin que le clic, sans dépendre de la caméra
    const hinein = async (o) => { await page.evaluate(() => { window.PL_SEITE.innenZu(); if (window.PL.blatt.id()) window.PL.blatt.schliessen(); }); await page.waitForTimeout(300);
      const da = await page.evaluate((o) => { const g = document.querySelector(`.ps1215 svg [data-o="${o}"]`); if (!g) return false; g.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); return true; }, o);
      return da && page.waitForSelector(".pl-innen [data-einsatzmodell]", { timeout: 20000 }).then(() => true, () => false); };
    const fiche = () => page.evaluate(() => { const f = document.querySelector(".el-fiche"); return f ? { id: f.getAttribute("data-el-fiche"), name: (f.querySelector("h3") || {}).innerText, fuenf: [...f.querySelectorAll(".el-frage dt")].map((x) => x.innerText), sechs: [...f.querySelectorAll("[data-geste6]")].map((x) => x.innerText) } : null; });
    for (const ort of ORTE) {
      const z = { ort, innen: await hinein(ort) }; O.push(z); if (!z.innen) continue; await page.waitForTimeout(700);
      const s = page.locator('.pl-innen .gb-schild[data-z="blockiert"]:not(.gb-gruppe), .pl-innen .gb-schild[data-z="offen"]:not(.gb-gruppe), .pl-innen .gb-schild[data-z]:not(.gb-gruppe)').first();
      if (!await s.count()) { z.leer = true; continue; }
      for (let v = 0; v < 4; v++) { await s.evaluate((e) => e.click()); await page.waitForTimeout(600); z.f = await fiche(); if (z.f && z.f.fuenf.some((x) => /Was fehlt/.test(x))) break; await page.waitForTimeout(900); }
      if (!an || !z.f || !z.f.sechs.length) continue; z.antworten = {};
      for (const g of ["kurz", "wirkung", "stunden", "warum", "wenn", "verlauf"]) { await druck(page.locator(`[data-geste6="${g}"]`)); await page.waitForTimeout(120); z.antworten[g] = await page.evaluate((g) => { const e = document.querySelector(`[data-antwort6="${g}"]`); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; }, g);
        if (g === "warum") { z.kette = await page.locator("[data-antwort6] [data-kette]").count(); await page.locator("[data-antwort6]").scrollIntoViewIfNeeded().catch(() => {}); await bild(`${ort}-warum`); } }
      if (!O.some((x) => x.josan)) { await druck(page.locator('[data-geste6="warum"]')); const f = page.locator("[data-josan] button").first(); if (await f.count()) { const phrase = (await f.locator("span").first().innerText()).trim(); await druck(f); await page.waitForTimeout(3500); await ruhig();
        const dort = await page.evaluate((p) => ({ pfad: location.pathname, feld: [...document.querySelectorAll("input,textarea")].some((e) => e.value === p) }), phrase); await bild("josan"); const zk = page.locator("#ps-rueckweg-1222 button").first(); const kn = await zk.count(); if (kn) await druck(zk); await page.waitForTimeout(4000); await ruhig(); z.josan = { phrase, ...dort, knopf: kn, zurueck: await fiche() }; } }
      if (!O.some((x) => x.wenn && x.wenn.gewaehlt)) { if (!(await fiche())) { await hinein(ort); await s.evaluate((e) => e.click()); await page.waitForTimeout(400); } await page.locator('[data-geste6="wenn"][aria-expanded="false"]').evaluate((e) => e.click()).catch(() => {}); const w = page.locator('[data-antwort6="wenn"] .el-hin').filter({ hasNotText: "auswählen" }).first();
        if (await w.count()) { const text = (await w.locator("span").first().innerText()).trim(); await druck(w); await page.waitForSelector("[data-wenn-eins]", { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(3000); z.wenn = { text, ...(await page.evaluate(() => { const e = document.querySelector("[data-wenn-eins]"), q = (s) => { const x = e && e.querySelector(s); return x ? x.innerText.replace(/\s+/g, " ").trim().slice(0, 300) : null; }; return { da: !!e, gewaehlt: q(".we-ev"), frage: q('.we-frage[aria-pressed="true"]'), hinweis: q("[data-we-hinweis]") }; })) }; await bild("wenn"); await page.evaluate(() => window.PL_SEITE.frage(null)); } }
    }
    const breit = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    return { griff: "ok", O, breit, konsole, http4, schreiben: schreiben.slice(vor) };
  } finally { await browser.close(); }
}

let rot = 0;
await Promise.resolve();
for (const an of [false, true]) {
  await karte(an);
  const R = await Promise.all((an ? BREITEN : BREITEN.slice(0, 1)).map((b) => sitzung(arg("rolle", "chefin"), b, an).then((r) => [b, r], (e) => [b, { griff: "erreur : " + String(e).slice(0, 300) }])));
  for (const [b, r] of R) {
    const O = r.O || [], mit = O.filter((z) => z.f), f = [], SECHS = "Kurz gesagt|Was hängt daran?|Nach Stunden|Warum?|Was wäre, wenn?|Verlauf";
    if (r.griff !== "ok") f.push(r.griff); if (mit.length < (an ? 10 : 1)) f.push(`seulement ${mit.length} bâtiments avec un objet : ${O.map((z) => `${z.ort}${z.f ? "" : z.leer ? "(leer)" : "(zu)"}`).join(" ")}`);
    for (const z of mit) { if (!an) { if (z.f.sechs.length) f.push(`${z.ort} : AUS, un geste de plus`); continue; }
      if (z.f.sechs.join("|") !== SECHS) f.push(`${z.ort} : gestes ${z.f.sechs.join("|")}`); if (z.kette !== 4) f.push(`${z.ort} : chaîne de ${z.kette} pas`);
      for (const [g, t] of Object.entries(z.antworten || {})) if (!t || t.length < 20 || /undefined|NaN|\bnull\b/.test(t)) f.push(`${z.ort} ${g} : ${t}`); }
    if (an) { const j = (O.find((z) => z.josan) || {}).josan, je = O.find((z) => z.josan), w = (O.find((z) => z.wenn && z.wenn.gewaehlt) || {}).wenn; if (!j || !/^\/assistent/.test(j.pfad) || !j.feld) f.push(`Josan : ${JSON.stringify(j)}`); else if (!j.zurueck || j.zurueck.id !== je.f.id) f.push(`retour de Josan : ${JSON.stringify(j.zurueck)} au lieu de ${je.f.id}`);
      if (!w || !w.da || !w.gewaehlt) f.push(`Wenn : ${JSON.stringify(w)}`); }
    // state:eventlog : le journal des lectures de l'app, écrit aussi clé AUS
    if (r.breit > 0) f.push(`${r.breit} px de débordement`); const w2 = (r.schreiben || []).filter((x) => !/praesenz|\/rpc\/|state:eventlog/.test(x)); if (w2.length) f.push(`écritures ${JSON.stringify(w2)}`);
    if (f.length) rot += 1; log(`${b} · ${an ? "AN" : "AUS"} : ${f.length ? "ROUGE" : "VERT"} · ${mit.length} bâtiments · console ${JSON.stringify(r.konsole)}`); f.forEach((x) => log("   " + x)); if (AUS) fs.mkdirSync(AUS, { recursive: true }); if (AUS) fs.writeFileSync(path.join(AUS, `${b}-${an ? "an" : "aus"}.json`), JSON.stringify(O, null, 1));
  }
}
server.close(); process.exit(rot ? 1 : 0);
