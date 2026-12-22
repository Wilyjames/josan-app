// ============================================================
//  C2-PS-KONZEPT-KRISE P1 · 21.12.2026 — BANC SUR L'APP MONTÉE de planspiel:konzept_krise_1221.
//  Build de prod local (faux hôte de staging, aucun hôte réel) + coque réelle + monde de banc PGlite INVENTÉ
//  (scripts/r33/boot-bank/welt.mjs) + double PostgREST. read_from = le monde + les clés AN de la prod (--karte, TSV
//  « clé<TAB>valeur » : docs/plan-1217/controle/CLES-PROD-1330.tsv du bus) ; la clé du lot : AN (et une session AUS).
//  Le geste : Planspiel › Karte › « Störungen » (rk.stoerung) › « Krise durchspielen » ; attendu AN : la section du pied,
//  le calcul, le résultat dans le tiroir (quatre parties, trois cases de plan, ou « nicht gelesen ») et la marque sur la ville.
//  Attendu AUS : aucune section, aucune marque. Aucun réseau hors 127.0.0.1 ; aucun vrai nom, aucun montant.
//  node scripts/planspiel-konzept-1221/krise-app.mjs --karte <tsv> [--dist <dir>] [--neu-bauen] [--aus <captures>] [--json <f>]
// ============================================================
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
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-konzept-krise-dist")));
const AUS = arg("aus", "") ? path.resolve(arg("aus")) : null;
const FAKE = "https://bank.supabase.co";
const SCHALTER = "planspiel:konzept_krise_1221";
const MIT_1640 = flag("mit-1640");   // P2 : + planspiel:konzept_krise_1640_1221 (choix d'un plan, 16:40, chronique, dossier réel)
const S1640 = "planspiel:konzept_krise_1640_1221";
const INVERSE = flag("inverse");
const FIN = flag("fin"); const SFIN = "planspiel:krise_finanzende_1222";   // C2-KONZEPT : partie 9, fin financière   // P3 : planspiel:konzept_inverse_1221 — Karte › « Der Zwilling » › « Vom Ziel her rechnen »
const SINV = "planspiel:konzept_inverse_1221";
const NEU_AB = flag("neu-ab");   // P4 : planspiel:konzept_neu_ab_1221 — partie 8 de la crise (variantes A et B)
const SNAB = "planspiel:konzept_neu_ab_1221";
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
delete BASIS[SFIN]; delete BASIS[SCHALTER]; delete BASIS[S1640]; delete BASIS[SINV]; delete BASIS[SNAB];
log(`carte : ${Object.keys(BASIS).length} clés (prod AN : ${Object.values(PROD).filter((v) => v === "an" || v === "ein").length})`);
async function karte(an) { const k = { ...BASIS, ...(an ? { [SCHALTER]: "an", ...(MIT_1640 ? { [S1640]: "an" } : {}), ...(INVERSE ? { [SINV]: "an" } : {}), ...(NEU_AB ? { [SNAB]: "an" } : {}), ...(FIN ? { [SFIN]: "an" } : {}) } : {}) }; await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); }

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
    if (r.method() !== "GET" && r.method() !== "HEAD" && !/\/rpc\/([a-z0-9_]*_lesen|zwilling_verteilung_stempel)$/.test(new URL(url).pathname)) schreiben.push(`${r.method()} ${new URL(url).pathname}`);   // un RPC « …_lesen » est une lecture ; le tampon de la Verteilung (zwillingRegler/laden.js, toutes les 30 s, toute l'app) aussi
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
    if (INVERSE) return await inverseWeg(page, { an, drole, breite, ruhig, schreiben, konsole, http4 });
    const geklickt = await page.evaluate(() => { const g = document.querySelector('.ps1215 .o[data-o="rk.stoerung"]'); if (!g) return false;
      for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; });
    if (!geklickt) return { griff: "lieu « Störungen » introuvable", konsole, http4 };
    await page.waitForTimeout(2500); await ruhig();
    const sektion = await page.waitForSelector("[data-planspiel-krise-1221]", { timeout: an ? 30000 : 4000 }).then(() => true, () => false);
    const innen = await page.evaluate(() => !!document.querySelector(".pli, .pl-innen"));
    if (!an) return { griff: "ok", sektion, innen, marken: await page.evaluate(() => document.querySelectorAll("[data-krise-1221]").length), konsole, http4, schreiben };
    if (!sektion) return { griff: "section absente", innen, konsole, http4 };
    await page.evaluate(() => document.querySelector("[data-planspiel-krise-1221]").scrollIntoView({ block: "start" }));
    if (AUS) { fs.mkdirSync(AUS, { recursive: true }); await page.screenshot({ path: path.join(AUS, `${drole}-${breite}-1-vorher.png`) }); }
    const vorSchreiben = schreiben.length;
    await page.click('[data-geste="krise-1221"]');
    await page.waitForSelector("[data-planspiel-krise-1221] [data-ergebnis]", { timeout: 60000 });
    await page.waitForTimeout(800);
    const erg = await page.evaluate(() => { const s = document.querySelector("[data-planspiel-krise-1221]"); const e = s.querySelector("[data-ergebnis]");
      return { art: e.getAttribute("data-ergebnis"), plaene: [...s.querySelectorAll("[data-plan]")].map((p) => ({ key: p.getAttribute("data-plan"), fehlt: p.hasAttribute("data-fehlt"), text: p.textContent.replace(/\s+/g, " ").trim().slice(0, 200) })),
        text: s.textContent.replace(/\s+/g, " ").trim().slice(0, 3000), select: s.querySelectorAll("select").length,
        isoDaten: (s.textContent.match(/\b\d{4}-\d{2}-\d{2}\b/g) || []).length, marken: [...document.querySelectorAll("g[data-krise-1221]")].map((g) => `${g.getAttribute("data-o")}:${g.getAttribute("data-krise-1221")}`) }; });
    if (AUS) {
      await page.evaluate(() => document.querySelector("[data-planspiel-krise-1221] [data-ergebnis]").scrollIntoView({ block: "start" })); await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(AUS, `${drole}-${breite}-2-ergebnis.png`) });
      await page.screenshot({ path: path.join(AUS, `${drole}-${breite}-2b-ergebnis-voll.png`), fullPage: true });
    }
    if (MIT_1640 && erg.art === "gelesen") {   // P2 : choisir un plan, l'écran de 16:40, la chronique, le dossier réel
      const knopf = await page.$('[data-geste="krise-1640-wahl"]');
      erg.wahlKnopf = !!knopf;
      if (knopf) { await knopf.click(); await page.waitForTimeout(800); }
      erg.p2 = await page.evaluate(() => { const b = document.querySelector("[data-krise-1640]"); return b ? { text: b.textContent.replace(/\s+/g, " ").trim().slice(0, 1500), spalten: b.querySelectorAll("[data-spalte]").length, chronik: b.querySelectorAll("[data-chronik] li").length,
        etikett: [...document.querySelectorAll('.ps1215 text[data-krise-1221]')].map((t) => t.textContent) } : null; });
      if (AUS) { await page.evaluate(() => document.querySelector("[data-krise-1640]").scrollIntoView({ block: "start" })); await page.waitForTimeout(300); await page.screenshot({ path: path.join(AUS, `${drole}-${breite}-4-1640.png`) }); }
      await page.click('[data-geste="krise-1640-echt"]');
      await page.waitForTimeout(3000); await ruhig();
      erg.echt = await page.evaluate(() => { const e = document.querySelector("[data-krise-echt-1221]"); return e ? e.innerText.replace(/\s+/g, " ").trim().slice(0, 600) : null; });
      if (AUS) { await page.evaluate(() => document.querySelector("[data-krise-echt-1221]").scrollIntoView({ block: "start" })); await page.waitForTimeout(300); await page.screenshot({ path: path.join(AUS, `${drole}-${breite}-5-echt.png`) }); }
    }
    if (NEU_AB) {   // P4 : variantes A et B (§7.7) : charger, choisir deux personnes dans A, un jour fixe dans B
      await page.click('[data-geste="neu-ab"]'); await page.waitForSelector("[data-varianten-ab]", { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(800);
      const teamA = await page.$$('[data-variante="A"] [data-geste="neu-ab-team"]');
      for (const b of teamA.slice(0, 2)) { await b.click(); await page.waitForTimeout(400); }
      const teamB = await page.$$('[data-variante="B"] [data-geste="neu-ab-team"]');
      for (const b of teamB.slice(0, 3)) { await b.click(); await page.waitForTimeout(400); }
      const termB = await page.$$('[data-variante="B"] [data-geste="neu-ab-termin"]'); if (termB[1]) { await termB[1].click(); await page.waitForTimeout(400); }
      erg.ab = await page.evaluate(() => { const v = (n) => { const e = document.querySelector(`[data-variante="${n}"]`); return e ? e.innerText.replace(/\s+/g, " ").trim().slice(0, 700) : null; };
        return { A: v("A"), B: v("B"), euro: /€/.test((document.querySelector("[data-neu-ab-1221]") || {}).innerText || ""), stdA: !!document.querySelector('[data-variante="A"] [data-std-bereit]'), stdB: !!document.querySelector('[data-variante="B"] [data-std-bereit]') }; });
      if (AUS) { await page.evaluate(() => document.querySelector("[data-neu-ab-1221]").scrollIntoView({ block: "start" })); await page.waitForTimeout(300); await page.screenshot({ path: path.join(AUS, `${drole}-${breite}-6-neu-ab.png`) }); }
    }
    if (FIN && an) {   // C2-KONZEPT : partie 9 — registre INVENTÉ pour les Baustellen de la nuit, puis « Von allein abspielen »
      const bs = await page.evaluate(() => { const p = document.querySelector("[data-stadt-marke]"); const m = p && /Baustellen der Nacht \((.*)\)\./.exec(p.textContent); return m ? m[1].split(", ") : []; });
      erg.finBaustellen = bs;
      const rows = []; bs.forEach((b, i) => { rows.push({ nr: `T-${i + 1}1`, baustelle: b, status: "", offen: "0", faellig: "2026-12-01" }, { nr: `T-${i + 1}2`, baustelle: b, status: "", offen: "100", faellig: "2026-12-10" }, { nr: `T-${i + 1}3`, baustelle: b, status: "Storniert", offen: "", faellig: "2026-12-01" }); });
      if (flag("ohne-register")) await db.query("delete from public.app_state where key = 'state:rechnreg'");
      else await db.query("insert into public.app_state (key, value) values ('state:rechnreg', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify({ stand: "22.12.2026", rows })]);
      const vorFin = schreiben.length;
      await page.waitForSelector('[data-geste="krise-finanzende"]', { timeout: 30000 }).catch(() => {});
      erg.finKnopf = !!(await page.$('[data-geste="krise-finanzende"]'));
      if (erg.finKnopf) { await page.click('[data-geste="krise-finanzende"]'); await page.waitForTimeout(6000); await ruhig(); }
      erg.fin = await page.evaluate(() => { const e = document.querySelector("[data-krise-finanzende-1222]"); return e ? { text: e.innerText.replace(/\s+/g, " ").trim().slice(0, 2500), schritte: [...e.querySelectorAll("[data-schritt]")].map((s) => `${s.getAttribute("data-schritt")}:${s.getAttribute("data-stufe")}`), ergebnis: !!e.querySelector("[data-finanzende-ergebnis]"), euro: /€/.test(e.innerText), select: e.querySelectorAll("select").length } : null; });
      erg.finSchreiben = schreiben.slice(vorFin);
      if (AUS) { await page.evaluate(() => { const e = document.querySelector("[data-krise-finanzende-1222]"); if (e) e.scrollIntoView({ block: "start" }); }); await page.waitForTimeout(300); await page.screenshot({ path: path.join(AUS, `${drole}-${breite}-9-finanzende.png`) }); }
    }
    // la ville : fermer le tiroir et regarder la marque
    const karteKnopf = await page.$('[data-geste="krise-1221-karte"]');
    if (karteKnopf) await karteKnopf.click(); erg.karteKnopf = !!karteKnopf;
    erg.innenNachKarte = await page.waitForFunction(() => !document.querySelector("[data-planspiel-krise-1221]"), null, { timeout: 5000 }).then(() => false, () => true);
    await page.waitForTimeout(2000);
    const markenNachZu = await page.evaluate(() => document.querySelectorAll("g[data-krise-1221]").length);
    erg.hausLabels = await page.evaluate(() => [...document.querySelectorAll(".ps1215 g.o-bau")].map((g) => (g.getAttribute("aria-label") || "").slice(0, 60)).slice(0, 12));
    if (AUS) await page.screenshot({ path: path.join(AUS, `${drole}-${breite}-3-stadt.png`) });
    return { griff: "ok", sektion, ...erg, markenNachZu, schreibenWaehrend: schreiben.slice(vorSchreiben), konsole, http4 };
  } finally { await browser.close(); }
}

/** P3 : Karte › « Der Zwilling » › les cinq gestes du ch. 8 ; la ville marquée par la fragilité. */
async function inverseWeg(page, { an, drole, breite, ruhig, schreiben, konsole, http4 }) {
  const geklickt = await page.evaluate(() => { const g = document.querySelector('.ps1215 .o[data-o="zw.tuerme"]'); if (!g) return false;
    for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; });
  if (!geklickt) return { griff: "lieu « Der Zwilling » introuvable", konsole, http4 };
  await page.waitForTimeout(2500); await ruhig();
  const sektion = await page.waitForSelector("[data-planspiel-inverse-1221]", { timeout: an ? 30000 : 4000 }).then(() => true, () => false);
  if (!an) return { griff: "ok", sektion, marken: await page.evaluate(() => document.querySelectorAll("[data-krise-1221]").length), konsole, http4, schreiben };
  if (!sektion) return { griff: "section absente", konsole, http4 };
  const vor = schreiben.length;
  const klick = async (g, warte) => { await page.click(`[data-geste="${g}"]`); await page.waitForTimeout(warte); await ruhig(); };
  await klick("inverse-ziel", 4000); await klick("inverse-fragil", 8000); await klick("inverse-fristen", 1500); await klick("inverse-strategie-30", 4000);
  await page.waitForFunction(() => !/rechnet …/.test(document.querySelector("[data-planspiel-inverse-1221]").textContent), null, { timeout: 60000 }).catch(() => {});
  const erg = await page.evaluate(() => { const s = document.querySelector("[data-planspiel-inverse-1221]"); const t = (q) => { const e = s.querySelector(q); return e ? e.textContent.replace(/\s+/g, " ").trim().slice(0, 700) : null; };
    return { art: "gelesen", teile: [...s.querySelectorAll("[data-teil]")].map((x) => x.getAttribute("data-teil")), text: s.textContent.replace(/\s+/g, " ").trim().slice(0, 3000),
      ziel: t('[data-teil="8-1"]'), rang: t('[data-teil="8-2"]'), frag: t('[data-teil="8-3"]'), fristen: t('[data-teil="8-4"]'), strat: t('[data-teil="8-5"]'),
      select: s.querySelectorAll("select").length, isoDaten: (s.textContent.match(/\b\d{4}-\d{2}-\d{2}\b/g) || []).length, nullEuro: /(^|[^\d,])0 € bekannt/.test(s.textContent),
      marken: [...document.querySelectorAll("g[data-krise-1221]")].map((g) => `${g.getAttribute("data-o")}:${g.getAttribute("data-krise-1221")}`), plaene: [] }; });
  if (AUS) for (const [i, teil] of ["8-1", "8-2", "8-3", "8-4", "8-5"].entries()) { await page.evaluate((q) => document.querySelector(`[data-teil="${q}"]`).scrollIntoView({ block: "start" }), teil); await page.waitForTimeout(300); await page.screenshot({ path: path.join(AUS, `inverse-${drole}-${breite}-${i + 1}-${teil}.png`) }); }
  const karte = await page.$('[data-geste="inverse-karte"]'); erg.karteKnopf = !!karte;
  if (karte) { await karte.click(); erg.innenNachKarte = await page.waitForFunction(() => !document.querySelector("[data-planspiel-inverse-1221]"), null, { timeout: 5000 }).then(() => false, () => true); await page.waitForTimeout(2000); }
  erg.markenNachZu = await page.evaluate(() => document.querySelectorAll("g[data-krise-1221]").length);
  if (AUS) await page.screenshot({ path: path.join(AUS, `inverse-${drole}-${breite}-6-stadt.png`) });
  return { griff: "ok", sektion, ...erg, schreibenWaehrend: schreiben.slice(vor), konsole, http4 };
}

const ERG = [];
for (const breite of BREITEN) for (const an of (breite === BREITEN[0] ? [false, true] : [true])) {
  await karte(an); const t0 = Date.now();
  const r = await sitzung(arg("rolle", "chefin"), breite, an).catch((e) => ({ griff: "erreur : " + String(e).slice(0, 200) }));
  ERG.push({ breite, schalter: an ? "AN" : "AUS", ...r });
  log(`${breite} · ${an ? "AN " : "AUS"} : ${r.griff} · section ${r.sektion} · ergebnis ${r.art || "-"} · plans ${(r.plaene || []).length} · marques ${Array.isArray(r.marken) ? r.marken.length : r.marken} (après fermeture ${r.markenNachZu ?? "-"}) · écritures ${(r.schreibenWaehrend || []).length} · console ${(r.konsole || []).length} · ${Math.round((Date.now() - t0) / 1000)} s`);
  if (r.text) log("   ↳ " + r.text.slice(r.text.indexOf("Krise durchspielen ·"), r.text.indexOf("Krise durchspielen ·") + 1500));
  if (r.hausLabels) log("   maisons : " + r.hausLabels.join(" | "));
  if (r.p2) log("   16:40 : " + JSON.stringify(r.p2).slice(0, 1200));
  if (r.echt) log("   dossier réel : " + r.echt);
  if (r.ab) log("   A/B : " + JSON.stringify(r.ab));
  if (r.fin !== undefined) log("   FIN : " + JSON.stringify({ bs: r.finBaustellen, knopf: r.finKnopf, fin: r.fin, schreiben: r.finSchreiben }));
  if (r.ziel) for (const k of ["ziel", "rang", "frag", "fristen", "strat"]) log(`   ${k} : ${r[k]}`);
  for (const k of (r.konsole || [])) log("   console : " + k);
}
const j = arg("json", ""); if (j) fs.writeFileSync(j, JSON.stringify({ karte: KARTE_TSV, schalter: SCHALTER, erg: ERG }, null, 1));
const rotInverse = INVERSE ? ERG.filter((e) => e.schalter === "AN" && (e.griff !== "ok" || !e.sektion || e.select || e.isoDaten || e.nullEuro || (e.schreibenWaehrend || []).length || (e.teile || []).length !== 5 || !e.ziel || !e.frag || !e.strat || !e.marken.length || !e.karteKnopf || e.innenNachKarte || !e.markenNachZu)) : null;
const rot = rotInverse ? [...ERG.filter((e) => e.schalter === "AUS" && (e.griff !== "ok" || e.sektion || e.marken)), ...rotInverse] : [...ERG.filter((e) => e.schalter === "AUS" && (e.griff !== "ok" || e.sektion || e.marken)),
  ...ERG.filter((e) => e.schalter === "AN" && (e.griff !== "ok" || !e.sektion || !e.art || e.select || e.isoDaten || (e.schreibenWaehrend || []).length || (e.art === "gelesen" && (e.plaene.length !== 3 || !e.marken.length || !e.karteKnopf || e.innenNachKarte || !e.markenNachZu || (NEU_AB && (!e.ab || !e.ab.A || !e.ab.B || e.ab.euro || !e.ab.stdA || !e.ab.stdB)) || (MIT_1640 && (!e.wahlKnopf || !e.p2 || e.p2.spalten !== 3 || e.p2.chronik < 2 || !e.echt || /wird geladen|nicht geladen/.test(e.echt)))))))];
log(rot.length ? `ROUGE : ${rot.length} sessions` : "VERT : AUS sans section ni marque ; AN : geste → calcul → tiroir + ville, aucune écriture");
server.close(); process.exit(rot.length ? 1 : 0);
