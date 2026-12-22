// ============================================================
//  C2-PLAN-QUELLEN (22.12.2026) — le Planspiel monté dans la vraie app (build local, monde PGlite INVENTÉ, aucune requête hors
//  127.0.0.1, aucune écriture réelle ; même coque que scripts/c2-nicht-gelesen/bank.mjs) quand des lectures tombent ou traînent.
//    1. ouverture normale : l'état de chaque source (PL_APP.quellenStand), les « nicht gelesen » de la ville ;
//    2. PANNE : toutes les lectures répondent 503, la ville relit tout → combien de « nicht gelesen » en plus ;
//    3. la panne finit : la ville se remet-elle seule ?
//    4. LENT (--langsam-ms) : la ville rouverte, une lecture traîne → les autres sont-elles là ?
//    node scripts/c2-plan-quellen/app.mjs --dist <dist> --cles <liste> --karte <tsv> [--an k] [--ohne k] [--rollen] [--breiten]
//        [--tz UTC] [--bilder <dossier>] [--langsam-ms 25000]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { weltErgaenzen, lesetuerWieProd } from "../c2-nicht-gelesen/weltKomplett.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const liste = (n, d) => String(arg(n, d) || "").split(",").map((x) => x.trim()).filter(Boolean);
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", "dist"));
const ROLLEN = liste("rollen", "chefin,einsatzleiter,verwaltung,mitarbeiter");
const BREITEN = liste("breiten", "390,1280").map(Number);
const ZONEN = liste("tz", "UTC,Europe/Berlin");
const NUR_OBJEKTE = liste("objekte", "");
const SEITEN_FEST = liste("seiten", "");
const NACHLAUF = Number(arg("nachlauf-ms", 8000));
const ANS = liste("an", ""), OHNE = liste("ohne", "");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => console.error(s);

{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { log("le build porte un hôte Supabase réel ; arrêt."); process.exit(2); } }
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".mjs": "text/javascript", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}`;
const { db } = await weltBauen({ log: (s) => log("[welt] " + s) });
// monde COMPLET : complément inventé (Fuhrpark, Material, Unterkünfte, Verwaltung), puis la porte de lecture des tables de la prod
// (--karte <tsv> : les lignes « kvs:<domaine>\ttables ») ; --unvollstaendig : le monde de banc tel quel (pour comparer).
if (!flag("unvollstaendig")) {
  await weltErgaenzen(db, { log: (s) => log("[welt+] " + s) });
  const karte = arg("karte", null);
  if (karte) await lesetuerWieProd(db, fs.readFileSync(path.resolve(karte), "utf8").split("\n").map((l) => l.split("\t")).filter((z) => /^kvs:[a-z_0-9]+$/.test(z[0] || "") && String(z[1] || "").trim() === "tables").map((z) => z[0].slice(4)), { log: (s) => log("[welt+] " + s) });
}

const cles = !arg("cles") ? [] : fs.readFileSync(path.resolve(arg("cles")), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
const neu = { ...rf };
for (const k of cles) neu[k] = "an";
for (const k of ANS) neu[k] = "an";
for (const k of OHNE) delete neu[k];
neu.verlauf = "tables";   // comme la prod (CLES-PROD-1330) : le journal lu dans sa table
await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]);
log(`[read_from] ${Object.keys(neu).length} clés`);

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

const SAMMELN = (bereichSel) => {
  const RX = /nicht gelesen|wird gelesen|werden gelesen|noch nicht gelesen|ungelesen/i;
  const wurzel = (bereichSel && document.querySelector(bereichSel)) || document.body;
  const sicht = (e) => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") return false; } return e.getClientRects().length > 0; };
  const anker = (e) => { const a = []; for (let x = e; x && a.length < 4; x = x.parentElement) { const v = x.getAttribute && (x.getAttribute("data-anker") || x.getAttribute("data-teil") || x.getAttribute("data-quelle")); if (v) a.push(v); } return a; };
  const raus = [];
  const tw = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!RX.test(n.nodeValue)) continue;
    const e = n.parentElement; if (!e || e.closest("script,style,noscript,template") || !sicht(e)) continue;
    const block = e.closest("li,p,tr,section,article,div") || e;
    raus.push({ text: block.textContent.replace(/\s+/g, " ").trim().slice(0, 140), roh: n.nodeValue.replace(/\s+/g, " ").trim().slice(0, 80), anker: anker(e), cls: String(e.className || "").slice(0, 40) });
  }
  // dédoublonne (même bloc)
  const s = new Set(); return raus.filter((r) => { const k = r.text + "|" + r.anker.join(">"); if (s.has(k)) return false; s.add(k); return true; });
};
async function fall(drole, breite, tz) {
  const konto = KONTEN.find((k) => k.drole === drole);
  if (!konto) return { fehler: "aucun compte " + drole };
  const rest = new PgRest(db, nutzer);
  const tel = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: tel ? 844 : 900 }, serviceWorkers: "block", reducedMotion: "reduce", deviceScaleFactor: 1, isMobile: tel, hasTouch: tel, timezoneId: tz, locale: "de-DE" });
  const page = await ctx.newPage();
  const fehler = []; let netz = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 160)));
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  let imFlug = 0, panne = { rx: null, ms: 0, n: 0 }, letzte = performance.now();
  await ctx.route("**/*", async (route) => {
    const rq = route.request(); const url = rq.url();
    if (url.startsWith(APP)) { letzte = performance.now(); return route.continue(); }
    if (!url.startsWith(FAKE)) return route.abort();
    imFlug++;
    let a;
    const ziel = new URL(url).pathname + decodeURIComponent(new URL(url).search);
    if (panne.rx && panne.rx.test(ziel) && !/client_fehler|auth/.test(ziel)) { panne.n += 1; if (panne.ms) await warten(panne.ms); else { await route.fulfill({ status: 503, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: '{"message":"Service Unavailable"}' }).catch(() => {}); imFlug--; return; } }
    try { a = await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    const pf = new URL(url).pathname;
    if (a.status >= 400) { let code = ""; try { const j = JSON.parse(a.body); code = (j.code || "") + " " + String(j.message || "").slice(0, 90); } catch { /* */ } netz.push({ s: a.status, m: rq.method(), p: pf, code }); }
    await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    imFlug--; letzte = performance.now();
  });
  const ruhe = async (stille = 1500, max = 30000) => { const ende = performance.now() + max; await warten(200);
    while (performance.now() < ende) { if (!imFlug && performance.now() - letzte > stille) return; await warten(50); } };
  const SCR = () => [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0] || document.scrollingElement;
  const durchrollen = async () => { const h = await page.evaluate(`(${SCR})().scrollHeight`).catch(() => 0);
    for (let y = 0; y < h + 1400; y += 900) { await page.evaluate(`(${SCR})().scrollTop = ${y}`).catch(() => {}); await warten(100); }
    await ruhe(1200); await page.evaluate(`(${SCR})().scrollTop = 0`).catch(() => {}); };
  const zweimal = async (bereich) => { const t1 = await page.evaluate(SAMMELN, bereich || null).catch(() => []); await warten(NACHLAUF); await ruhe(1000, 15000);
    const t2 = await page.evaluate(SAMMELN, bereich || null).catch(() => []);
    const k = (r) => r.text + "|" + r.anker.join(">");
    const k2 = new Set(t2.map(k));
    return { bleibt: t2, course: t1.filter((r) => !k2.has(k(r))) }; };
  const geh = async (ort) => { await page.evaluate((o) => { history.pushState({ josanOrt: o }, "", o); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: o } })); }, ort); await warten(1500); await ruhe(1500); };

  await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (drole !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const drin = await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 }).then(() => true, () => false);
  if (!drin) { await ctx.close(); return { fehler: "connexion impossible" }; }
  await ruhe(3000, 60000);
  const lage = async () => ({ stadt: (await page.evaluate(SAMMELN, ".ps1215")).length, texte: [...new Set((await page.evaluate(SAMMELN, ".ps1215")).map((r) => r.text))].slice(0, 12), leiste: await page.evaluate(() => { const e = document.querySelector('[data-anker="planspiel-quellen-1222"] [role=status]'); return e && e.textContent; }),
    quellen: await page.evaluate(() => (window.PL_APP && window.PL_APP.quellenStand ? window.PL_APP.quellenStand().map((x) => `${x.quelle}:${x.zustand}${x.teile ? "[" + x.teile.map((t) => t.teil + "=" + t.zustand) + "]" : ""}${x.grund ? "(" + x.grund + ")" : ""} ${x.dauerMs ?? ""}`) : null)),
    q: await page.evaluate(() => { const q = (window.PL_APP && window.PL_APP._q) || {}; return Object.fromEntries(["leitstand", "soll", "regler", "selbst", "autonomie", "meinZwilling", "dossiers", "modelle", "eskalation", "draehte", "netzVerlauf", "verteilung", "ereignisStarts", "katalog", "verteilungLesung", "autopilotStufen", "baustellenNamen", "innenStamm"].map((n) => [n, q[n] == null ? "null" : n === "leitstand" ? Object.entries(q[n]).filter(([, v]) => v == null).map(([k]) => k).join(",") || "ganz" : "da"]).filter(([, v]) => v !== "da" && v !== "ganz")); }) });
  const bild = async (n) => { const d = arg("bilder", null); if (!d) return; fs.mkdirSync(d, { recursive: true }); await page.screenshot({ path: path.join(d, `${n}-${drole}-${breite}.png`) }); };
  const aus = {};
  const oeffnen = async () => { await geh("/mein_zwilling"); await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 }); await page.click('[data-geste="planspiel-reiter-planspiel"]'); await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }).catch(() => {}); };
  await oeffnen(); await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 60000 }).catch(() => {}); await ruhe(1500);
  aus.normal = await lage();
  const auf = await page.$('[data-geste="planspiel-quellen-auf"]');
  if (auf) { await auf.scrollIntoViewIfNeeded(); await auf.click(); await warten(300); await bild("offen"); }
  panne.rx = /\/rest\/v1\//; panne.n = 0;
  const neu = await page.$('[data-geste="planspiel-quellen-neu"]');
  if (neu) await neu.click(); else await page.evaluate(() => window.PL_APP.pulsRelesen && window.PL_APP.pulsRelesen([{ quelle: "wieder" }]));
  await warten(3000); await ruhe(1500, 20000); aus.panne = { ...(await lage()), abgelehnt: panne.n }; await bild("panne");
  panne.rx = null; await warten(9000); await ruhe(1500, 20000); aus.danach = await lage();
  const ms = Number(arg("langsam-ms", 0));
  if (ms) { await geh("/lage"); await page.evaluate(() => { delete window.PL_APP._q; }); panne.rx = /rpc\/zwilling_katalog_lesen/; panne.ms = ms; await oeffnen(); await warten(15500); aus.langsam = await lage(); panne.rx = null; await warten(Math.max(0, ms - 13000)); await ruhe(1500, 15000); aus.spaet = await lage(); }
  aus.fehler = fehler;
  await ctx.close();
  return aus;
}
const alles = {};
for (const r of ROLLEN) for (const b of BREITEN) for (const tz of ZONEN) alles[`${r}|${b}|${tz}`] = await fall(r, b, tz).catch((e) => ({ fehler: String(e).slice(0, 300) }));
await browser.close(); server.close();
console.log(JSON.stringify(alles, null, 1));
process.exit(0);
