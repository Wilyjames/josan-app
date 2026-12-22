// ============================================================
//  C2-NICHT-GELESEN (22.12.2026, compte 2) — RECENSEMENT des « nicht gelesen » / « wird gelesen … » qui restent affichés
//  sur l'app montée. Build local (adresses Supabase bidon) + coque réelle + monde de banc PGlite (scripts/r33/boot-bank/welt.mjs,
//  données INVENTÉES) + double PostgREST ; aucune requête hors 127.0.0.1 (tout le reste est coupé), aucune écriture réelle.
//  read_from = le monde + les clés AN de la prod (--cles <liste>, une clé par ligne).
//  Pour chaque profil (--rollen), largeur (--breiten) et fuseau (--tz) :
//    1. chaque page du menu du profil (data-view des entrées « menue-eintrag-* », ou --seiten), ouverte par son adresse ;
//    2. le Planspiel (/mein_zwilling › onglet Planspiel) puis CHAQUE objet de la ville (.ps1215 .o[data-o]) : son tiroir.
//  Chaque lieu est relevé DEUX fois : après le calme du réseau (t1), puis 8 s plus tard (t2). Une mention vue à t1 et partie à
//  t2 = course ; vue à t2 = reste affichée. Avec chaque mention : le texte (80 car.), les ancres data-anker des ancêtres, et
//  les requêtes du lieu en échec (statut, chemin, code). Rend « ERGEBNIS {json} » ; --json <f> : le détail.
//    node scripts/c2-nicht-gelesen/bank.mjs --dist dist --cles <liste> [--rollen chefin,…] [--breiten 390,1280]
//        [--tz UTC,Europe/Berlin] [--seiten a,b] [--ohne-seiten] [--ohne-planspiel] [--json f] [--plan-gesendet] [--spaete-korrektur] [--wert cle=valeur,…] [--ausfall state:durchfuehrung] [--uhr 2026-12-21T09:00:00Z] [--nachlauf-ms 8000]
//        [--karte CLES-PROD-….tsv (porte de lecture kvs: de la prod)] [--unvollstaendig (sans le complément du monde)]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { weltErgaenzen, lesetuerWieProd } from "./weltKomplett.mjs";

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
  await weltErgaenzen(db, { log: (s) => log("[welt+] " + s), planGesendet: flag("plan-gesendet"), spaeteKorrektur: flag("spaete-korrektur") });
  const karte = arg("karte", null);
  if (karte) await lesetuerWieProd(db, fs.readFileSync(path.resolve(karte), "utf8").split("\n").map((l) => l.split("\t")).filter((z) => /^kvs:[a-z_0-9]+$/.test(z[0] || "") && String(z[1] || "").trim() === "tables").map((z) => z[0].slice(4)), { log: (s) => log("[welt+] " + s) });
}

const cles = !arg("cles") ? [] : fs.readFileSync(path.resolve(arg("cles")), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
const neu = { ...rf };
for (const k of cles) neu[k] = "an";
for (const k of ANS) neu[k] = "an";
// P12 : --wert « verlauf=tables,… » : les réglages de la prod qui ne sont pas « an » (le journal se lit dans la table)
for (const z of liste("wert", "")) { const i = z.indexOf("="); if (i > 0) neu[z.slice(0, i)] = z.slice(i + 1); }
for (const k of OHNE) delete neu[k];
await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]);
log(`[read_from] ${Object.keys(neu).length} clés`);

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

/** Dans la page : chaque nœud texte VISIBLE qui dit « nicht gelesen » / « wird gelesen » (et les title/aria visibles). */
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
  // P12 : --ausfall <clé> — chaque objet s'ouvre trois fois : lu, la source en panne (503), puis revenue avec un état corrigé entre-temps
  const AUSFALL = arg("ausfall", null); let stumm = false;
  let imFlug = 0, letzte = performance.now();
  await ctx.route("**/*", async (route) => {
    const rq = route.request(); const url = rq.url();
    if (url.startsWith(APP)) { letzte = performance.now(); return route.continue(); }
    if (!url.startsWith(FAKE)) return route.abort();
    imFlug++;
    let a;
    try { a = stumm && `${decodeURIComponent(url)} ${rq.postData() || ""}`.includes(AUSFALL) ? { status: 503, body: JSON.stringify({ message: "panne de banc" }) } : await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); }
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

  if (arg("uhr")) await page.clock.install({ time: new Date(arg("uhr")) });   // P6 : l'heure du monde, qui avance ensuite normalement
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (drole !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const drin = await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 }).then(() => true, () => false);
  if (!drin) { await ctx.close(); return { fehler: "connexion impossible" }; }
  await ruhe(3000, 60000);
  const seiten = SEITEN_FEST.length ? SEITEN_FEST : await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-anker^="menue-eintrag-"][data-view], [data-view]')].map((e) => e.getAttribute("data-view")).filter(Boolean))]);
  const startPfad = await page.evaluate(() => location.pathname);
  log(`[${drole} ${breite} ${tz}] départ ${startPfad} ; ${seiten.length} pages : ${seiten.join(" ")}`);
  const out = { start: startPfad, seiten: {}, planspiel: null };
  const orte = flag("ohne-seiten") ? [] : [...new Set([startPfad.replace(/^\//, "") || "", ...seiten])].filter((s) => s !== "");
  for (const s of orte) {
    netz = [];
    await geh("/" + s); await durchrollen();
    const r = await zweimal();
    const pfad = await page.evaluate(() => location.pathname);
    const zeitText = await page.evaluate(() => { const e = document.querySelector('[data-anker="v2.zeit"]'); return e ? e.innerText.replace(/\s+/g, " ").trim().slice(0, 3000) : null; }).catch(() => null);
    out.seiten[s] = { pfad, zeitText, ...r, netz: netz.slice(0, 40), fehler: fehler.splice(0) };
    log(`[${drole} ${breite} ${tz} /${s}] → ${pfad} : ${r.bleibt.length} restent, ${r.course.length} course, ${netz.length} échecs réseau`);
  }
  if (!flag("ohne-planspiel")) {
    netz = [];
    await geh("/mein_zwilling");
    const reiter = await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 }).then(() => true, () => false);
    if (!reiter) out.planspiel = { griff: "onglet Planspiel absent", stadt: await zweimal(), netz: netz.slice(0, 40) };
    else {
      await page.click('[data-geste="planspiel-reiter-planspiel"]');
      const bereit = await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }).then(() => true, () => false);
      await ruhe(1500);
      const st = await page.$(".pl-start:not([hidden]) .pl-zu"); if (st) { await st.click().catch(() => {}); await warten(300); }
      await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 60000 }).catch(() => {});
      const stadt = await zweimal(); const stadtNetz = netz.slice(0, 40);
      const objekte = await page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 .o[data-o]")].map((g) => g.getAttribute("data-o")))]);
      log(`[${drole} ${breite} ${tz} planspiel] prêt=${bereit} ; ${objekte.length} objets`);
      const schubladen = {};
      const reihe = NUR_OBJEKTE.length ? objekte.filter((x) => NUR_OBJEKTE.includes(x)) : objekte;
      for (const [o, phase] of reihe.flatMap((x) => (AUSFALL ? [[x, ""], [x, " Ausfall"], [x, " zurück"]] : [[x, ""]]))) {
        netz = []; stumm = phase === " Ausfall";
        if (phase === " zurück") {   // des faits INVENTÉS changent pendant la panne : les entrées de la source sont retirées
          await db.query("update public.app_state set value = '{}', version = version + 1 where key = $1", [AUSFALL]);
        }
        const ok = await page.evaluate((id) => { const g = document.querySelector(`.ps1215 .o[data-o="${CSS.escape(id)}"]`); if (!g) return false;
          for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, o);
        if (!ok) { schubladen[o + phase] = { griff: "objet absent" }; continue; }
        await warten(1200); await ruhe(1200, 20000);
        if (AUSFALL) await page.waitForSelector(".pli[role=dialog] .el-fuss", { timeout: 45000 }).catch(() => {});
        const offen = await page.$(".pli[role=dialog]");
        const r = await zweimal(offen ? ".pli[role=dialog]" : null);
        // hors tiroir : on ne garde que ce qui n'était pas déjà dans la ville
        const kS = new Set(stadt.bleibt.map((x) => x.text + "|" + x.anker.join(">")));
        if (!offen) { r.bleibt = r.bleibt.filter((x) => !kS.has(x.text + "|" + x.anker.join(">"))); r.course = r.course.filter((x) => !kS.has(x.text + "|" + x.anker.join(">"))); }
        const titel = offen ? await page.evaluate(() => document.querySelector(".pli[role=dialog]").getAttribute("aria-label")) : null;
        schubladen[o + phase] = { tiroir: !!offen, titel, ...r, netz: netz.slice(0, 30) };
        if (arg("sonde", null) && offen) schubladen[o + phase].sonde = await page.evaluate(arg("sonde")).catch((e) => "sonde: " + String(e).slice(0, 100));
        if (r.bleibt.length || r.course.length) log(`  [${o}] ${titel || "(sans tiroir)"} : ${r.bleibt.length} restent, ${r.course.length} course`);
        for (let i = 0; i < 4 && (await page.$(".pli[role=dialog]")); i++) { await page.keyboard.press("Escape").catch(() => {}); await page.evaluate(() => { const d = document.querySelector(".pli[role=dialog]"); if (d) d.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); }).catch(() => {}); await warten(300); }
        if (await page.$(".pli[role=dialog]")) { schubladen[o + phase].nichtZu = true; break; }
      }
      out.planspiel = { bereit, stadt, netz: stadtNetz, schubladen, fehler: fehler.splice(0) };
    }
  }
  await ctx.close();
  return out;
}

const aus = {};
for (const r of ROLLEN) for (const b of BREITEN) for (const tz of ZONEN) {
  try { aus[`${r}|${b}|${tz}`] = await fall(r, b, tz); } catch (e) { aus[`${r}|${b}|${tz}`] = { fehler: String(e).slice(0, 300) }; log(`[${r} ${b} ${tz}] ERREUR ${String(e).slice(0, 200)}`); }
  const ziel = arg("json", null); if (ziel) fs.writeFileSync(ziel, JSON.stringify(aus, null, 1));
}
await browser.close(); server.close();
const zahl = (f) => { let b = 0, c = 0; for (const s of Object.values(f.seiten || {})) { b += s.bleibt.length; c += s.course.length; }
  if (f.planspiel && f.planspiel.stadt) { b += f.planspiel.stadt.bleibt.length; c += f.planspiel.stadt.course.length; for (const s of Object.values(f.planspiel.schubladen || {})) { b += (s.bleibt || []).length; c += (s.course || []).length; } } return { bleibt: b, course: c }; };
console.log("ERGEBNIS " + JSON.stringify(Object.fromEntries(Object.entries(aus).map(([k, v]) => [k, v.fehler ? { fehler: v.fehler } : zahl(v)]))));
process.exit(0);
