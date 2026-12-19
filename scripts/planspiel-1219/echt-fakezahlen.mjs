// ============================================================
//  HOTFIX 19.12. · fix:planspiel_keine_fakezahlen_1219 — LA PREUVE DANS L'APP RÉELLE (COORD 06:04Z : « mesure (b) dans l'app
//  réelle avec la carte de prod (PROD-CLES-0602.tsv) »). Même harnais que le verdict PLANSPIEL (build de l'app sur un faux hôte
//  de staging, banque R33 PGlite, scripts/r33/boot-bank) ; carte = read_from de la banque + les clés AN/ein de la prod 06:02Z
//  (+ la clé du correctif quand « an »). Pour chaque profil × largeur : clé AUS puis clé AN, la ville lue EN ENTIER (écran,
//  chaque fiche, chaque question, chaque histoire proposée telle que le lecteur l'affiche, texte du canvas via fillText),
//  contre la liste interdite (verboten-1215 sans « aufgehoben » + les nombres de daten.json, du monde, de l'or et des compteurs).
//  Usage : node scripts/planspiel-1219/echt-fakezahlen.mjs --karte <PROD-CLES-0602.tsv> [--profile …] [--breiten 1280,390]
//          [--json sortie.json] [--neu-bauen]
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
const WURZEL = process.cwd();
const SCHALTER = "fix:planspiel_keine_fakezahlen_1219";
const PROFILE = String(arg("profile", "chefin,master,teamleiter,einsatzleiter,verwaltung")).split(",");
const BREITEN = String(arg("breiten", "1280,390")).split(",").map(Number);
const KARTE_TSV = arg("karte", ""); if (!KARTE_TSV) { log("--karte <PROD-CLES-….tsv> manque"); process.exit(2); }
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-echt-fakezahlen-dist")));
const FAKE = "https://bank.supabase.co";
const json = (p) => JSON.parse(fs.readFileSync(path.join(WURZEL, p), "utf8"));
const D = json("docs/planspiel-1215/daten.json"), ZR = json("docs/planspiel-1215/zahlen-register.json");
// une entrée « aufgehoben » (avec sa raison) ne compte plus : décision écrite de REPRISE (comme planspiel-1215-sicherheit)
const VERBOTEN = json("src/modules/planspiel1215/host/__tests__/fixtures/verboten-1215.json").eintraege.filter((e) => !e.aufgehoben);

// ---------- la liste interdite (la même que le banc fakezahlen-1219-alles-browser) ----------
const de = (x) => Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const STUNDEN = new Set();
const std = (x) => { if (typeof x === "number" && x !== 0) STUNDEN.add(de(x)); };
D.kette.glieder.forEach((g) => { std(g.stunden); std(g.wirksam); std(g.verlust); });
std(D.kette.luecke);
D.kette.projekte.forEach((p) => { std(p.luecke); std(p.basis); std(p.ende); p.glieder.forEach((g) => { std(g.stunden); std(g.wirksam); std(g.verlust); }); });
D.bedingungen.forEach((b) => std(b.stunden));
Object.values((D.gewichte && D.gewichte.werte) || {}).forEach((w) => { std(w.soll_h); std(w.ist_h); std(w.verlust_h); });
const EINZAHL = { "offene Fälle": "offener Fall", "Belege ohne Betrag": "Beleg ohne Betrag", "Störungen": "Störung" };
const gold = ZR.zeilen.find((z) => z.id === "Z-MON-04");
const Z = D.listen.zaehler;
const MUSTER = [
  ...[...STUNDEN].map((v) => ({ id: `daten.std ${v}`, re: new RegExp(`(?<![\\d,.])${esc(v)}\\s*Std\\b`) })),
  // une heure décimale de daten.json (« 280,5 », « 127,5 »…) ne peut venir d'aucune donnée réelle par hasard : interdite même sans unité
  ...[...STUNDEN].filter((v) => v.includes(",")).map((v) => ({ id: `daten.std.nackt ${v}`, re: new RegExp(`(?<![\\d,.])${esc(v)}(?![\\d])`) })),
  ...D.bedingungen.filter((b) => b.offen > 0).flatMap((b) => [
    { id: `daten.offen ${b.key}`, re: new RegExp(`(?<![\\d,.])${b.offen}\\s+(offen|${esc(b.einheit)}|${esc(EINZAHL[b.einheit] || b.einheit)})\\b`) },
    { id: `daten.offen.label ${b.key}`, re: new RegExp(`${esc(b.label)}\\s*\\(${b.offen}\\)`) },
  ]),
  { id: "daten.welt", re: /Übungswelt|\(erfunden\)|KW 51\/2026|Mo 14\.12\., 05:30/ },
  ...(gold ? [{ id: "gold Z-MON-04", re: new RegExp(esc(gold.gold.anzeige)) }] : []),
  { id: "zaehler", re: new RegExp(`(?<![\\d,.])(${[Z.katalog.ist, Z.schalter.ist, Z.schalter.konzept].join("|")})(?![\\d,])|\\b${Z.signale.ist} Signal|\\b${Z.funktionen.ist} Funktion|\\b(${Z.module.ist}|${Z.module.konzept}) Modul|\\b${Z.ablaeufe.ist} Abl[äa]uf|\\b${Z.ketten.ist} Kette|\\b${Z.starter.ist} Starter`) },
  ...VERBOTEN.map((v) => ({ id: `verboten ${v.id}`, re: new RegExp(v.muster) })),
  { id: "artefakt", re: /\bnull\b|\bundefined\b|\bNaN\b|\[object Object\]/ },
];
// un même nombre peut être une vraie règle de l'app : « Dringlichkeit vor Schichtbeginn 72 Std. » = la Vorwarnung du moteur réel
// (docs/planspiel-1215/stadt/motor-echt.gen.js:327, hier: 72), pas les 72 Std. de la Baustelle B de daten.json
const ECHT = [/Dringlichkeit vor Schichtbeginn\s*$/];
const treffer = (texte) => {
  const out = [];
  for (const [wo, t] of texte) for (const m of MUSTER) { const r = m.re.exec(t); if (r && /^daten\.std /.test(m.id) && ECHT.some((e) => e.test(t.slice(Math.max(0, r.index - 60), r.index)))) continue; if (r) out.push(`${m.id} @ ${wo} : « ${t.slice(Math.max(0, r.index - 40), r.index + r[0].length + 20).replace(/\s+/g, " ")} »`); }
  return out;
};

/** Tout le texte que la ville montre (la même lecture que le banc) */
const allesLesen = (page) => page.evaluate(async () => {
  const T = [], ruhe = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  const sicht = () => { const s = document.querySelector(".ps1215"); return s ? s.innerText || s.textContent || "" : ""; };
  const svg = () => [...document.querySelectorAll(".ps1215 svg text")].map((t) => t.textContent).join(" · ");
  const seite = () => [...document.querySelectorAll(".pl-seite:not([hidden]), .pl-fragen:not([hidden])")].map((e) => e.innerText || e.textContent || "").join(" · ");
  const SPIELE = new Set(), spiele = () => document.querySelectorAll("[data-spiel]").forEach((b) => SPIELE.add(b.getAttribute("data-spiel")));
  T.push(["écran", sicht()], ["ville", svg()]); spiele();
  const ids = (window.PL && window.PL.ids ? window.PL.ids() : []) || [];
  for (const id of ids) { try { window.PL_SEITE.oeffne(id); } catch (e) { T.push([`fiche ${id}`, `FEHLER ${e && e.message}`]); continue; } await ruhe(); T.push([`fiche ${id}`, seite()], [`ville ${id}`, svg()]); spiele(); }
  for (const f of ["laeuft", "platz", "stellen", "ueberblick", "wenn"]) { try { window.PL_SEITE.frage(f); } catch (e) { T.push([`frage ${f}`, `FEHLER ${e && e.message}`]); continue; } await ruhe(); T.push([`frage ${f}`, seite() + " · " + sicht()]); spiele(); }
  // les histoires que la ville PROPOSE (un bouton data-spiel vu à l'écran, dans une fiche ou une question), et leurs suites
  // + les histoires bâties sur la chaîne (stunde, kreis, tour) et celle de chaque profil de la ville, même sans bouton à l'écran :
  // affichées par le même lecteur, elles ne doivent porter aucun nombre de daten.json non plus
  const G = window.PL && window.PL.spiel && window.PL.spiel.geschichte, kenn = [...new Set([...SPIELE, "stunde", "kreis", "tour", ...ids.filter((i) => /^prof\./.test(i)).map((i) => `profil:${i.slice(5)}`)])];
  // chaque histoire telle que le lecteur de l'app l'AFFICHE (PL.spiel.start, étape par étape : .pl-spiel après le nettoyage de
  // l'app, et les états posés sur la ville), avec ses suites (« folge »)
  const spielText = () => { const e = document.querySelector(".pl-spiel"); return e && !e.hidden ? e.innerText || e.textContent || "" : ""; };
  if (G) for (const k of kenn) {
    let ok = false; try { ok = window.PL.spiel.start(k); } catch (e) { T.push([`histoire ${k}`, `FEHLER ${e && e.message}`]); continue; }
    if (!ok) continue; await ruhe();
    for (let n = 0; n < 40; n += 1) {
      const L = window.PL.spiel.lauf(); if (!L) break; const vor = L.i;
      T.push([`histoire ${k} · ${n + 1}`, spielText() + " · " + svg()]);
      (L.schritte[L.i].folge || []).forEach((f) => { if (f && f.spiel && !kenn.includes(f.spiel)) kenn.push(f.spiel); });
      window.PL.spiel.taste({ key: "ArrowRight" }); await ruhe();
      const L2 = window.PL.spiel.lauf(); if (!L2 || L2.i === vor) break;
    }
    try { window.PL.spiel.ende(); } catch (e) { /* déjà fermée */ } await ruhe();
  }
  T.push(["canvas", (window.__canvasTexte || []).join(" · ")]);
  return { T, ids: ids.length, histoires: kenn.length };
});

// ---------- le build (faux hôte de staging, aucun hôte réel ; cache de Vite à part) ----------
if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  log("vite build → " + DIST);
  const cfg = path.join(path.dirname(DIST), "vite.echt-fakezahlen.config.mjs");
  fs.writeFileSync(cfg, `import basis from ${JSON.stringify(path.join(WURZEL, "vite.config.js"))};\nexport default async (env) => { const c = typeof basis === "function" ? await basis(env) : basis; return { ...c, cacheDir: ${JSON.stringify(path.join(path.dirname(DIST), ".vite-echt-fakezahlen"))} }; };\n`);
  execSync(`npx vite build --config ${JSON.stringify(cfg)} --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { log("le build porte un hôte Supabase réel ; arrêt."); process.exit(2); } }
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;

// ---------- le monde et la carte : read_from de la banque + les clés AN de la prod (TSV « clé<TAB>valeur JSON ») ----------
const { db } = await weltBauen({ log: (s) => log("[welt] " + s), lesetuer: LESETUER_STAGING });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const PROD = Object.fromEntries(fs.readFileSync(KARTE_TSV, "utf8").split("\n").filter((l) => l && !l.startsWith("#")).map((l) => { const i = l.indexOf("\t"); let v = null; try { v = JSON.parse(l.slice(i + 1)); } catch { v = null; } return [l.slice(0, i), v]; }));
const OHNE_K = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/;
const BASIS = { ...welt0, ...Object.fromEntries(Object.entries(PROD).filter(([k, v]) => (v === "an" || v === "ein") && !OHNE_K.test(k))) };
delete BASIS[SCHALTER];
log(`carte : ${Object.keys(BASIS).length} clés (prod : ${Object.values(PROD).filter((v) => v === "an" || v === "ein").length} AN/ein) ; Planspiel : ${Object.keys(BASIS).filter((k) => /planspiel|zwilling:q6/.test(k)).join(", ")}`);
async function karte(an) { const k = { ...BASIS, ...(an ? { [SCHALTER]: "an" } : {}) }; await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); }

async function sitzung(drole, breite, an) {
  const konto = KONTEN.find((k) => k.drole === drole); if (!konto) throw new Error("aucun compte pour " + drole);
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const mobil = breite <= 414;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: mobil, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const konsole = [], http4 = []; let offen = 0, letzte = performance.now();
  await page.addInitScript(() => { const T = (window.__canvasTexte = []);
    for (const P of [window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype, window.OffscreenCanvasRenderingContext2D && OffscreenCanvasRenderingContext2D.prototype].filter(Boolean))
      for (const f of ["fillText", "strokeText"]) { const alt = P[f]; P[f] = function (t, ...a) { T.push(String(t)); return alt.call(this, t, ...a); }; } });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
    offen++; letzte = performance.now(); let a;
    try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    offen--; letzte = performance.now(); if (a.status >= 400) http4.push(`${a.status} ${r.method()} ${new URL(url).pathname}`);
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  page.on("console", (c) => { if (c.type() === "error") konsole.push(c.text().replace(/\s+/g, " ").slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e && e.message || e).slice(0, 200)));
  const ruhig = async (max = 12000) => { const bis = performance.now() + max; while (performance.now() < bis) { if (offen === 0 && performance.now() - letzte > 600) return; await page.waitForTimeout(150); } };
  try {
    await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
    await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300);
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav, nav.tabbar, nav", { timeout: 90000 }).catch(() => {}); await ruhig(15000);
    await page.evaluate(() => { window.history.pushState({}, "", "/mein_zwilling"); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
    await page.waitForTimeout(300); await ruhig();
    if (!(await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 }).then(() => true, () => false))) return { griff: "onglet Planspiel absent", konsole, http4 };
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    if (!(await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }).then(() => true, () => false))) return { griff: "ville non prête", konsole, http4 };
    await page.waitForTimeout(1200); await ruhig();
    const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click().catch(() => {}); await page.waitForTimeout(200); }
    const ohne = await page.evaluate(() => !!(window.PL && window.PL.ohneFakezahlen && window.PL.ohneFakezahlen()));
    const r = await allesLesen(page);
    // la banque R33 n'a pas de fonction Edge : l'appel « admin-accounts » de la Leitung y répond 404 (clé AUS comme AN, hors Planspiel) ;
    // ces seules lignes « Failed to load resource … 404 » sont écartées quand TOUS les 404 sont cet appel-là
    const nurAdmin = http4.length > 0 && http4.every((h) => h === "404 POST /functions/v1/admin-accounts");
    const kons = konsole.filter((k) => !(nurAdmin && /^Failed to load resource: the server responded with a status of 404 \(Not Found\)$/.test(k)));
    return { griff: "ok", ohne, ids: r.ids, histoires: r.histoires, treffer: treffer(r.T), fehlerTexte: r.T.filter(([, t]) => /^FEHLER/.test(t)).map(([w]) => w), canvasZeichen: ((r.T.find(([w]) => w === "canvas") || [])[1] || "").length, konsole: kons, konsoleAlle: konsole, http4 };
  } finally { await browser.close(); }
}

const ERG = [];
// clé AUS : une session (le premier profil à la première largeur) suffit à prouver que la lecture voit les nombres ; --aus-alle : partout
for (const drole of PROFILE) for (const breite of BREITEN) for (const an of (flag("nur-an") ? [true] : flag("aus-alle") || (drole === PROFILE[0] && breite === BREITEN[0]) ? [false, true] : [true])) {
  await karte(an); const t0 = Date.now();
  const r = await sitzung(drole, breite, an).catch((e) => ({ griff: "erreur : " + String(e).slice(0, 160) }));
  const daten = (r.treffer || []).filter((x) => /^daten\./.test(x)).length;
  ERG.push({ drole, breite, schalter: an ? "AN" : "AUS", ...r });
  if (an) for (const x of [...(r.treffer || []), ...(r.konsole || []).map((k) => "console : " + k)]) log("   ↳ " + x.slice(0, 260));
  log(`${drole} · ${breite} · ${an ? "AN " : "AUS"} : ${r.griff} · ohneFakezahlen=${r.ohne} · ids ${r.ids} · histoires ${r.histoires} · treffer ${(r.treffer || []).length} (daten ${daten}) · FEHLER ${(r.fehlerTexte || []).length} · console ${(r.konsole || []).length} · canvas ${r.canvasZeichen} car. · ${Math.round((Date.now() - t0) / 1000)} s`);
}
const aus = arg("json", ""); if (aus) fs.writeFileSync(aus, JSON.stringify({ karte: KARTE_TSV, schalter: SCHALTER, erg: ERG }, null, 1));
const rot = [...ERG.filter((e) => e.schalter === "AN" && (e.griff !== "ok" || e.ohne !== true || e.treffer.length || e.fehlerTexte.length || e.konsole.length)),
  ...ERG.filter((e) => e.schalter === "AUS" && (e.griff !== "ok" || e.ohne !== false || !(e.treffer || []).some((x) => /^daten\./.test(x))))];   // AUS : la lecture doit VOIR les nombres
log(rot.length ? `ROUGE : ${rot.length} sessions AN` : "VERT : clé AN, 0 motif interdit, 0 FEHLER, 0 erreur de console sur toutes les sessions");
server.close(); process.exit(rot.length ? 1 : 0);
