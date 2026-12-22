// ============================================================
//  C2-PLAN-QUELLEN (22.12.2026) — la ville montée dans la vraie app (build local, monde PGlite INVENTÉ, rien hors de 127.0.0.1) :
//  montre-t-elle les signaux et les Abläufe d'aujourd'hui ? Même coque que scripts/c2-nicht-gelesen/bank.mjs.
//    node scripts/c2-plan-heute/app.mjs --dist <dist> --cles <liste> --karte <tsv> [--an k] [--ohne k] [--rollen] [--breiten] [--bilder d]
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
    if (flag("tagesberichte") && /rpc\/tagesbericht_stand/.test(ziel)) {   // R53 : trois comptes inventés, deux en retard
      const p = JSON.parse(rq.postData() || "{}"), von = Object.entries(p).find(([k]) => /von/.test(k))?.[1], heute = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
      const alle = []; for (let d = new Date(`${von}T12:00:00Z`); d.toISOString().slice(0, 10) <= heute; d.setUTCDate(d.getUTCDate() + 1)) if (![0, 6].includes(d.getUTCDay())) alle.push(d.toISOString().slice(0, 10));
      const personen = KONTEN.slice(0, 3).map((k, i) => ({ profil_id: k.id, email: k.email, soll: alle.length, erfasst: alle.length - i * 4, offen: i ? alle.slice(-i * 4) : [], letzter_tag: alle[alle.length - 1 - i * 4], letzte_erinnerung: null, heute_erinnert: false }));
      await route.fulfill({ status: 200, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ heute, von, bis: heute, personen }) }); imFlug--; letzte = performance.now(); return;
    }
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
  const bild = async (n) => { const d = arg("bilder", null); if (!d) return; fs.mkdirSync(d, { recursive: true }); await page.screenshot({ path: path.join(d, `${n}-${drole}-${breite}.png`) }); };
  const aus = {};
  await geh("/mein_zwilling"); await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 });
  const t0 = performance.now(); await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }).catch(() => {}); aus.stadtNachMs = Math.round(performance.now() - t0);
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP._q), null, { timeout: 60000 }).catch(() => {}); await ruhe(1500); await bild("stadt");
  if (!flag("nur-innen")) { aus.zahlen = await page.evaluate(() => { const PL = window.PL, A = PL.A, ids = PL.ids(); return { heute: !!window.PL_APP.heute, signale: A.signale().length, ablaeufe: A.ablaeufe().length, lichter: ids.filter((x) => /^sig\./.test(x)).length, ablHaeuser: ids.filter((x) => /^abl\./.test(x)).length, haeuser: PL.karte.haeuser().length,
    profile: Object.fromEntries(PL.PROFILE.map((p) => { const r = PL.profil(p); return [p, `${r.signale.length} Signale, ${r.schritte.length} Schritte, ${r.ablaeufe.length} Abläufe`]; })), bahnhoefe: [1, 2, 3, 4, 5, 6, 7].map((n) => PL.ablaeufeAm(n).length), bedingungen: A.bedingungen().map((b) => `${b.label}: ${b.regeln.map((r) => PL.signalName(r)).join(" / ")}`), netz: PL.ORT.get("netz").kurz }; });
  // chaque signal et chaque Ablauf : une fiche et une histoire sans trou
  aus.geschichten = await page.evaluate(() => { const PL = window.PL, S = PL.spiel, schlecht = [], rx = /undefined|\bnull\b|NaN|\[object/; let n = 0;
    const pruef = (k) => { n += 1; let g = null; try { g = S.geschichte(k); } catch (e) { schlecht.push(`${k} : ${e.message}`); return; } if (!g || !g.schritte.length) schlecht.push(`${k} : leer`); else { const t = JSON.stringify(g.schritte.map((s) => [s.titel, s.text])); if (rx.test(t)) schlecht.push(`${k} : ${(t.match(/.{30}(undefined|null|NaN|\[object).{20}/) || [t.slice(0, 80)])[0]}`); } };
    PL.A.signale().forEach((s) => pruef(`sig:${s.typ}`)); PL.A.ablaeufe().forEach((a) => pruef(`abl:${a.id}`)); PL.A.bedingungen().forEach((b) => b.regeln.forEach((r) => pruef(`sig:${r}`))); PL.PROFILE.forEach((p) => pruef(`profil:${p}`));
    const dr = S.ausloeser().filter((d) => d.wirkung === "startet" && !(d.schutz || []).includes("paie")); let stumm = 0; dr.forEach((d) => { const g = S.geschichte(`dr:${d.id}`); if (!g || g.schritte.length < 3) stumm += 1; });
    return { gespielt: n, schlecht: schlecht.slice(0, 12), schlechtZahl: schlecht.length, ausloeser: dr.length, ausloeserOhneAblauf: stumm }; });
  }
  aus.fichen = {};
  for (const id of flag("nur-innen") ? [] : liste("orte", "prof.einsatzleiter,prof.mitarbeiter,netz,bed.fahrzeug,bed.system,org.sinne,g2,sig.ln_fehlt,abl.D2.ln.selbstHochladen")) {
    const z = Date.now(); await page.evaluate((x) => window.PL.ruf("geh", x, "passiert"), id); await warten(700); const t = await page.evaluate(() => { const e = document.querySelector(".pl-seite, .pl-blatt"); return e ? [...e.querySelectorAll(".pl-h4")].map((x) => `${x.textContent.trim()} (${x.nextElementSibling && x.nextElementSibling.matches(".pl-liste") ? x.nextElementSibling.children.length : 0})`) : null; });
    aus.fichen[id] = { ms: Date.now() - z - 700, abschnitte: t }; await bild(`fiche-${id.replace(/\W/g, "-")}`);
  }
  // --innen <ids> : l'intérieur de chaque bâtiment (mots du dessin, Quellen, Belege) ; --panne <regex> : relu, ces lectures en 503
  const innen = liste("innen", ""); if (innen.length) {
    const lies = async (titel) => { const o = {}; for (const id of innen) {
      const ok = await page.evaluate((x) => { const g = document.querySelector(`.ps1215 .o[data-o="${CSS.escape(x)}"]`); if (!g) return "Objekt fehlt"; for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id); if (ok !== true) { o[id] = ok; continue; }
      const z0 = Date.now(); await page.waitForFunction(() => { const w = document.querySelector(".pli"); return w && !/Wird gelesen/.test(w.textContent); }, null, { timeout: 40000 }).catch(() => {}); const ms = Date.now() - z0; await warten(300);
      o[id] = await page.evaluate(() => { const w = document.querySelector(".pli"); if (!w) return "pas ouvert"; w.querySelectorAll("details.pu-quellen").forEach((d) => { d.open = true; });
        return { leer: [...new Set([...w.querySelectorAll(".pu-leer")].map((x) => x.textContent))], haeuser: w.querySelectorAll(".pu-breit [role=button]").length, hinweise: [...w.querySelectorAll("details.pu-quellen")].map((d) => [d.querySelector("summary").textContent, ...[...d.querySelectorAll("li")].map((l) => l.textContent)]), ng: (w.innerText.match(/[^\n]*nicht gelesen[^\n]*/g) || []).slice(0, 12), haus: [...w.querySelectorAll(".el-kopf h2,.el-fuss p")].map((x) => x.textContent), bereiche: (w.innerText.match(/Aus den Bereichen:[^\n]*/) || [""])[0], breit: w.scrollWidth - w.clientWidth }; }); if (typeof o[id] === "object") o[id].ms = ms;
      await bild(`innen-${titel}-${id.replace(/\W/g, "-")}`);
      const d = (await page.$$(".pli details.pu-quellen li, .pli .el-fuss p")).pop(); if (d) { await d.scrollIntoViewIfNeeded().catch(() => {}); await bild(`innen-${titel}-${id.replace(/\W/g, "-")}-quellen`); }
      for (let i = 0; i < 4 && (await page.$(".pli[role=dialog]")); i++) { await page.evaluate(() => { const d = document.querySelector(".pli[role=dialog]"); if (d) d.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); }); await warten(300); }
    } return o; };
    aus.innen = await lies("gut");
    if (arg("panne", null)) { panne = { rx: new RegExp(arg("panne")), ms: 0, n: 0 }; aus.innenPanne = await lies("panne"); aus.panneAntworten = panne.n; }
  }
  aus.quellen = await page.evaluate(() => { const z = window.PL_APP && window.PL_APP.zeitKonzept; return z && z.quellen ? [z.quellen.gesamt.text, ...z.quellen.eintraege.map((e) => `${e.titel}: ${e.zustand} · ${e.stand}`)] : null; }).catch(() => null);   // R23
  aus.fehler = fehler;
  await ctx.close();
  return aus;
}
const alles = {};
for (const r of ROLLEN) for (const b of BREITEN) for (const tz of ZONEN) alles[`${r}|${b}|${tz}`] = await fall(r, b, tz).catch((e) => ({ fehler: String(e).slice(0, 300) }));
await browser.close(); server.close();
console.log(JSON.stringify(alles, null, 1));
process.exit(0);
