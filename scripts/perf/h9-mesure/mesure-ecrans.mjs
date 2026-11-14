// ============================================================
//  H9 (train 42) — LES MESURES JAMAIS FAITES, FAITES.
//
//  Cinq constats de l'audit du 04.11 sont restés OUVERTS parce que PERSONNE
//  n'a remesuré (BUSINESS-AUDIT-20261104/BEFUNDE.csv) :
//    · AUD-D19-G1-001  Verlauf 10–25 s (64–66 req, ≈ 0,9–1 Mo, 53–64 req > 1 s)
//    · AUD-D19-G1-002  Diagnose 7,6–21 s (76–80 req, ≈ 0,95 Mo, 71–74 > 1 s)
//    · AUD-D19-G1-011  démarrage à froid de la Dispo jusqu'au menu 6,5–19,6 s
//    · AUD-D19-G1-013  « Target crashed » pendant la mesure à chaud de la Dispo
//    · AUD-D03-G1-005  « Dokumente & Befähigungen » 4,3–4,5 s
//  et une réserve de relecture (preuves-lenteur PREUVE-T4.md:46) :
//    · le « +530 ms » du démarrage en rôle mémorisée, à confirmer par la
//      MÉDIANE d'au moins 5 tirages.
//
//  CE QUE CETTE MESURE EST, ET CE QU'ELLE N'EST PAS — à lire avant d'en citer
//  un chiffre :
//   · Monde de banc LOCAL (PGlite + PgRest, scripts/r33/boot-bank/welt.mjs),
//     build de prod servi depuis 127.0.0.1, tout le réseau extérieur coupé.
//     JAMAIS le staging, JAMAIS la prod : ce lot n'y touche pas.
//   · Donc les SECONDES ne sont pas comparables à celles de l'audit : PgRest
//     répond en millisecondes là où le staging mettait des secondes. Le
//     « req > 1 s » de l'audit ne peut pas se reproduire ici, et le banc ne
//     prétend pas le reproduire : il écrit `-` dans cette colonne.
//   · Ce qui EST comparable, parce que structurel : le NOMBRE de requêtes, les
//     OCTETS reçus, les tâches longues, les nœuds du DOM, et le fait que le
//     moteur de rendu tienne ou non. C'est là que se trouvent les correctifs
//     du train 42 ; la « mesure finale » du train 43 revient à qui a le droit
//     d'ouvrir le staging.
//
//  node scripts/perf/h9-mesure/mesure-ecrans.mjs [--dist DIR] [--neu-bauen]
//      [--cpu 4] [--tirages 1] [--ecrans verlauf,diagnose,dokumente]
//      [--csv f.csv] [--json f.json] [--rolle master]
//  Code 0 = mesure faite · 2 = banc cassé (jamais un chiffre inventé).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../r33/boot-bank/welt.mjs";
import { PgRest } from "../../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
/** Toutes les valeurs d'un drapeau RÉPÉTÉ (même leçon que la porte du rendu). */
const viele = (n) => { const a = []; for (let i = 0; i < process.argv.length; i++) { if (process.argv[i] !== n) continue; for (let j = i + 1; j < process.argv.length && !process.argv[j].startsWith("--"); j++) a.push(process.argv[j]); } return a; };
const flag = (n) => process.argv.includes("--" + n);
const CPU = Number(arg("cpu", 4));
const TIRAGES = Math.max(1, Number(arg("tirages", 1)));
const ROLLE = arg("rolle", "master");
const ECRANS = String(arg("ecrans", "verlauf,diagnose,dokumente")).split(",").filter(Boolean);
const TELEFON = flag("telefon");   // 390x844 : le départ du salarié se mesure au téléphone, pas au bureau
// --schalter cle=an : pose un interrupteur dans read_from du monde de banc (MESURE SEULE).
// --statik <motif> : note l'INSTANT où un fichier statique dont le nom contient <motif>
//   est demandé — c'est ainsi qu'on voit quand part un chunk (maKatalog, par exemple).
// --ma-tap <onglet> : tape cet onglet dès que la barre est debout, et mesure jusqu'au calme.
const SCHALTER = viele("--schalter");
const STATIK_MOTIF = arg("statik", null);
const MA_TAP = arg("ma-tap", null);
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-h9-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}) : ${e && e.message ? e.message : e}`); process.exit(2); };
const med = (l) => { const s = [...l].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2); };

// Le build du banc, comme scripts/faul-hors-ligne/ma-offline.mjs l.69 : l'adresse du
// serveur est celle du DOUBLE LOCAL. Un dist bâti avec l'adresse réelle pointerait
// vers le staging — ce lot n'y touche pas, et la route de ce banc coupe de toute façon
// tout ce qui n'est pas le double (c'est ainsi que le premier essai s'est arrêté).
if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build (adresse = double local) → " + DIST);
  try {
    Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
    const { build } = await import("vite");
    const ROOT = process.cwd();
    const base = (await import(path.join(ROOT, "vite.config.js"))).default;
    const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
    await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
    // `npm run build` étampe sw.js après vite : le banc fait de même, sinon le SW n'a pas d'empreinte.
    const sw = path.join(DIST, "sw.js");
    if (fs.existsSync(sw)) {
      const marke = (/assets\/index-([A-Za-z0-9_-]+)\.js/.exec(fs.readFileSync(path.join(DIST, "index.html"), "utf8")) || [])[1] || "h9";
      fs.writeFileSync(sw, fs.readFileSync(sw, "utf8").replaceAll("__BUILD__", marke));
    }
  } catch (e) { kaputt("build", e); }
}
if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", DIST + " absent — relancer avec --neu-bauen");

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".map": "application/json" };
let statik = { n: 0, b: 0, karten: 0, kartenB: 0 };
let statikZeiten = [];
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  const corps = fs.readFileSync(f);
  if (STATIK_MOTIF && path.basename(f).includes(STATIK_MOTIF)) statikZeiten.push({ f: path.basename(f), t: Date.now() });
  const karte = path.extname(f) === ".map";
  statik = { n: statik.n + 1, b: statik.b + corps.length, karten: statik.karten + (karte ? 1 : 0), kartenB: statik.kartenB + (karte ? corps.length : 0) };
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(corps);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://${HOST}:${PORT}/`;

let db;
try { ({ db } = await weltBauen({ log: (s) => console.error("[welt] " + s) })); } catch (e) { kaputt("welt", e); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === ROLLE);
if (!konto) { await db.close(); kaputt("compte", "aucun compte de rôle " + ROLLE + " dans le monde de banc"); }
if (SCHALTER.length) {
  // MESURE SEULEMENT, dans le monde de banc local : jamais le staging, jamais la prod.
  const karte = {};
  for (const s of SCHALTER) { const i = s.indexOf("="); if (i > 0) karte[s.slice(0, i)] = s.slice(i + 1); }
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(karte)]);
  console.error("[monde] interrupteurs posés pour la mesure : " + JSON.stringify(karte));
}
const rest = new PgRest(db, nutzer);

const browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

/** Un tirage complet : démarrage à froid (contexte neuf, aucun cache) puis les écrans demandés. */
async function tirage(nr) {
  const ctx = await browser.newContext({ ...(TELEFON ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } }),
    serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript(() => {
    window.__lt = []; window.__mutT = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ["longtask"] }); } catch { /* sans */ }
    const an = () => { new MutationObserver(() => { window.__mutT = performance.now(); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); };
    if (document.documentElement) an(); else document.addEventListener("readystatechange", an, { once: true });
  });
  const fremd = []; let anfragen = []; let offen = 0;
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else antwort({});
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://${HOST}:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    offen++; let a; const t0 = Date.now();
    try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    const u = new URL(url);
    anfragen.push({ m: r.method(), p: u.pathname.replace("/rest/v1", "") + (u.search ? decodeURIComponent(u.search).slice(0, 110) : ""), s: a.status, b: (a.body || "").length, ms: Date.now() - t0 });
    try { await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); } finally { offen--; }
  });

  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const fehler = []; let abgestuerzt = false;
  page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 160)));
  page.on("crash", () => { abgestuerzt = true; });

  async function ruhe(still = 900, max = 45000) {
    const t0 = Date.now(); let seit = Date.now(); let letzte = await page.evaluate(() => window.__mutT);
    for (;;) {
      await warten(100);
      let m; try { m = await page.evaluate(() => window.__mutT); } catch { return letzte; }
      if (m !== letzte || offen > 0) { letzte = m; seit = Date.now(); }
      if (Date.now() - seit >= still || Date.now() - t0 > max) return letzte;
    }
  }
  /** Les agrégats, PLUS les 12 requêtes les plus lourdes : un total ne dit pas quoi corriger. */
  const summe = (l) => ({ req: l.length, ko: Math.round(l.reduce((s, a) => s + a.b, 0) / 102.4) / 10, lang: l.filter((a) => a.ms > 1000).length,
    schwer: [...l].sort((x, y) => y.b - x.b).slice(0, 12).map((a) => ({ p: a.p.slice(0, 90), ko: Math.round(a.b / 102.4) / 10 })),
    doppelt: Object.entries(l.reduce((m, a) => { const k = a.m + " " + a.p.split("?")[0]; m[k] = (m[k] || 0) + 1; return m; }, {})).filter(([, n2]) => n2 > 1).sort((x, y) => y[1] - x[1]).slice(0, 10) });
  const dom = () => page.evaluate(() => ({ knoten: document.querySelectorAll("*").length }));

  const erg = { nr, ecrans: {} };
  try {
    // ---------- G1-011 : démarrage À FROID jusqu'au menu ----------
    anfragen = []; statikZeiten = [];
    await page.goto(APP, { waitUntil: "load" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    // L'écran d'accueil a DEUX mondes (AuthGate.jsx l.1163) : « Mitarbeiter » et
    // « Disposition ». Un compte de bureau refusé sur l'onglet Mitarbeiter répond
    // « Dieses Konto ist mit keiner Mitarbeiter-Akte verknüpft » : on choisit le monde
    // AVANT de taper, sinon la connexion échoue et il n'y a rien à mesurer.
    const welt = ROLLE === "mitarbeiter" ? "mitarbeiter" : "disposition";
    await page.evaluate((w) => { const b = document.querySelector(`[data-welt="${w}"]`); if (b) b.click(); }, welt);
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    const t0 = Date.now();
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector(ROLLE === "mitarbeiter" ? '[data-anker="ma-tabbar"]' : '[data-view], [data-anker="schale-schirm-titel"], .content', { timeout: 120000 });
    const menuMs = Date.now() - t0;
    await ruhe(1500, 60000);
    const lt0 = await page.evaluate(() => window.__lt.reduce((s, e) => s + e[1], 0));
    erg.ecrans["dispo-froid"] = { ms: menuMs, calmeMs: Date.now() - t0 - 1500, ...summe(anfragen), ltMs: lt0, ...(await dom()) };
    // L'INSTANT du chunk guetté, compté depuis le clic de connexion.
    if (STATIK_MOTIF) {
      const z = statikZeiten.filter((x) => x.t >= t0);
      erg.statikMs = z.length ? Math.min(...z.map((x) => x.t)) - t0 : null;
      erg.statikFichiers = [...new Set(z.map((x) => x.f))].slice(0, 4);
    }

    // ---------- le tap d'un onglet dès que la barre est debout (coût du report) ----------
    if (MA_TAP) {
      const vor = await page.evaluate(() => ({ t: performance.now(), lt: window.__lt.length }));
      await page.evaluate((i) => { const b = document.querySelector(`[data-anker="ma-tab-${i}"]`); if (b) { b.click(); return; } window.history.pushState({}, "", "/ma/" + i); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, MA_TAP);
      const letzte = await ruhe();
      const lt = await page.evaluate((n2) => window.__lt.slice(n2), vor.lt);
      erg.ecrans["tap-" + MA_TAP] = { ms: Math.max(0, Math.round(letzte - vor.t)), ...summe(anfragen), ltMs: lt.reduce((s, e) => s + e[1], 0), ...(await dom()) };
    }

    // ---------- les écrans de l'audit ----------
    for (const v of ECRANS) {
      anfragen = [];
      const vor = await page.evaluate(() => ({ t: performance.now(), lt: window.__lt.length }));
      const da = await page.evaluate((x) => { const b = document.querySelector(`[data-view="${x}"]`); if (!b) return false; b.click(); return true; }, v);
      if (!da) { erg.ecrans[v] = { fehlt: "aucun [data-view=\"" + v + "\"] dans le menu de ce rôle" }; continue; }
      const letzte = await ruhe();
      const lt = await page.evaluate((n) => window.__lt.slice(n), vor.lt);
      erg.ecrans[v] = { ms: Math.max(0, Math.round(letzte - vor.t)), ...summe(anfragen),
        ltMs: lt.reduce((s, e) => s + e[1], 0), ltMax: lt.reduce((s, e) => Math.max(s, e[1]), 0), ...(await dom()) };
    }
    // ---------- G1-013 : le moteur de rendu a-t-il tenu ? ----------
    erg.absturz = abgestuerzt;
    erg.fehler = [...new Set(fehler)].slice(0, 6);
    erg.fremd = [...new Set(fremd)];
  } catch (e) {
    erg.gebrochen = String((e && e.message) || e).slice(0, 200);
    erg.absturz = abgestuerzt || /crash|Target closed/i.test(erg.gebrochen);
  }
  await ctx.close();
  return erg;
}

const tirages = [];
for (let i = 1; i <= TIRAGES; i++) {
  console.error(`[tirage ${i}/${TIRAGES}]`);
  const t = await tirage(i);
  tirages.push(t);
  const d = t.ecrans["dispo-froid"];
  console.error(`  dispo-froid ${d ? d.ms + " ms · " + d.req + " req · " + d.ko + " Ko" : "—"}` +
    ECRANS.map((v) => { const e = t.ecrans[v]; return ` | ${v} ${e && e.fehlt ? "ABSENT" : e ? e.ms + " ms · " + e.req + " req · " + e.ko + " Ko" : "—"}`; }).join(""));
  if (t.absturz) console.error("  ⚠ le moteur de rendu s'est arrêté (G1-013 reproduit)");
  if (t.gebrochen) console.error("  ⚠ tirage interrompu : " + t.gebrochen);
}

await browser.close(); server.close(); await db.close();

const bons = tirages.filter((t) => !t.gebrochen);
if (!bons.length) kaputt("parcours", "aucun tirage n'est allé au bout — rien à écrire");

if (STATIK_MOTIF) {
  const z = bons.map((t) => t.statikMs).filter((x) => x != null);
  console.error(`instant du statique « ${STATIK_MOTIF} » depuis le clic de connexion : ` +
    (z.length ? `médiane ${med(z)} ms (${Math.min(...z)}–${Math.max(...z)}, ${z.length} tirage(s)) · ${(bons.find((t) => t.statikFichiers && t.statikFichiers.length) || {}).statikFichiers || ""}` : "JAMAIS demandé"));
}
const NOMS = ["dispo-froid", ...(MA_TAP ? ["tap-" + MA_TAP] : []), ...ECRANS];
const lignes = NOMS.map((v) => {
  const l = bons.map((t) => t.ecrans[v]).filter((e) => e && !e.fehlt);
  if (!l.length) return { ecran: v, tirages: 0 };
  return { ecran: v, tirages: l.length,
    msMed: med(l.map((e) => e.ms)), msMin: Math.min(...l.map((e) => e.ms)), msMax: Math.max(...l.map((e) => e.ms)),
    reqMed: med(l.map((e) => e.req)), koMed: med(l.map((e) => e.ko)),
    ltMsMed: med(l.map((e) => e.ltMs || 0)), knotenMed: med(l.map((e) => e.knoten || 0)) };
});

const JETZT = new Date().toISOString().replace(/\.\d+Z$/, "Z");
const entete = [
  "# PERF.csv — H9, train 42. Monde de banc LOCAL (PGlite + PgRest), build de prod servi depuis 127.0.0.1.",
  "# NI staging NI prod. Les SECONDES ne sont donc PAS comparables à l'audit du 04.11 ; le nombre de",
  "# requetes, les octets, les taches longues et les noeuds du DOM le sont. La colonne req_plus_1s vaut",
  "# '-' : PgRest repond en millisecondes, ce banc ne peut pas reproduire la latence du staging.",
  `# mesure=${JETZT} role=${ROLLE} ecran=${TELEFON ? "telephone 390x844" : "bureau 1440x900"} cpu=x${CPU} tirages=${TIRAGES} aboutis=${bons.length} dist=${path.basename(DIST)}`,
  "ecran,tirages,ms_median,ms_min,ms_max,req_median,ko_median,req_plus_1s,taches_longues_ms_median,noeuds_dom_median",
].join("\n");
const csv = entete + "\n" + lignes.map((l) => l.tirages
  ? [l.ecran, l.tirages, l.msMed, l.msMin, l.msMax, l.reqMed, l.koMed, "-", l.ltMsMed, l.knotenMed].join(",")
  : [l.ecran, 0, "", "", "", "", "", "-", "", ""].join(",")).join("\n") + "\n";

const CSV = arg("csv", null);
if (CSV) { fs.writeFileSync(path.resolve(CSV), csv); console.error("CSV écrit : " + path.resolve(CSV)); }
else console.log(csv);
const JSON_OUT = arg("json", null);
if (JSON_OUT) fs.writeFileSync(path.resolve(JSON_OUT), JSON.stringify({ mesure: JETZT, rolle: ROLLE, cpu: CPU, tirages, lignes, statik }, null, 1));

console.error(`statique servi : ${statik.n} fichier(s), ${Math.round(statik.b / 104857.6) / 10} Mo — dont ${statik.karten} sourcemap(s) (${Math.round(statik.kartenB / 104857.6) / 10} Mo), qu'un navigateur ne prend qu'avec les outils ouverts`);
const absturz = tirages.filter((t) => t.absturz).length;
console.error(`\nG1-013 (« Target crashed ») : ${absturz ? absturz + " tirage(s) sur " + tirages.length + " — REPRODUIT" : "aucun arrêt du moteur de rendu sur " + tirages.length + " tirage(s)"}`);
const fremd = [...new Set(bons.flatMap((t) => t.fremd || []))];
console.error(`réseau extérieur : ${fremd.length ? fremd.length + " appel(s) BLOQUÉ(S) — " + fremd.slice(0, 4).join(" ") : "0 sortant"}`);
process.exit(0);
