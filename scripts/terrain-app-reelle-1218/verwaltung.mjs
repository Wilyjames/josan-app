#!/usr/bin/env node
// ============================================================
//  18.12.2026 · V2-TERRAIN · APP RÉELLE — VERWALTUNG (preuve pose m, demande COORD).
//  Les bancs kontoview-team-rollen-laedt-1207 et b4-madokumente-personwechsel-browser jouent leurs gestes sur un
//  composant extrait et bundlé à part ; ROUGES dit qu'ils échouent sur l'ASSEMBLAGE. Ici, les mêmes gestes dans la
//  VRAIE app : un build factice (Supabase https://bank.supabase.co, clés bidon) SERVI en statique sous
//  bank.staging.localhost → 127.0.0.1, chaque appel Supabase répondu par le double PGlite r33 (toutes les migrations,
//  RLS par compte) ; la fonction admin-accounts (liste des accès) répondue depuis public.profiles du même monde.
//  Rien ne sort : tout autre hôte est coupé et compté. Données INVENTÉES (monde r33 : « Bank Person … »).
//
//   ① Konten : un compte Admin à plusieurs profils (einsatzleiter, master, chefin, qm). Profil master → « Konto » :
//      TEAM & ROLLEN montre la liste ; « Profil wechseln » → chefin → la liste est relue pour chefin ; → qm (lecture) →
//      liste lue ; → einsatzleiter → pas de bloc. Compté : les appels admin-accounts:list et l'état « Lädt … ».
//   ② Personalakte : Verwaltung › Personal, personne A avec une pièce contrôlée ; ✎ sur la pièce ; passer à la personne B ;
//      « Speichern » (s'il est encore là) n'écrit RIEN chez B : aucune écriture de state:verwaltung portant la pièce
//      de A avec mitarbeiterId = B.
//   0 pageerror attendu ; captures 390 et 1280.
//
//   node scripts/terrain-app-reelle-1218/verwaltung.mjs --dist <dist> --sortie <dossier hors dépôt> [--name pose-m]
//   (le dist : vite build avec VITE_SUPABASE_URL_STAGING=https://bank.supabase.co, clés bidon — voir le rapport)
//   Code 0 = tout vert ; 1 = un cas pas vert ; 2 = garde.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", ""));
const SORTIE = path.resolve(arg("sortie", "/tmp/app-reelle"));
const NAME = arg("name", "lauf");
const WELT = path.resolve(arg("welt", "scripts/r33/boot-bank"));
const FAKE = "https://bank.supabase.co";
const raus = (c, t) => { console.error(t); process.exit(c); };
// GARDE DE PAIE (A8, compte 3, 19.12 — REGLES-FENETRES-C3) : tout nom de paie est écarté PAR SON NOM avant toute lecture.
const PAIE_NAME = /lohn|(^|[\\/])woche\.js$/i;
// Le monde par défaut (scripts/r33/boot-bank/welt.mjs) importe src/lib/woche.js et lit TOUTES les migrations sans tester
// PAIE_NAME : il lit la paie. Refus tant qu'un monde gardé n'est pas fourni (--welt) — et le monde fourni est refusé
// aussi s'il importe un module de paie ou lit supabase/migrations sans PAIE_NAME. NON PROUVÉ sous la garde de paie.
{ const w = path.join(WELT, "welt.mjs");
  const quelle = fs.existsSync(w) ? fs.readFileSync(w, "utf8") : "";
  if (!quelle || /from\s+["'][^"']*(lohn|woche\.js)[^"']*["']/i.test(quelle) || (/migrations/.test(quelle) && !/PAIE_NAME/.test(quelle)))
    raus(2, "GARDE DE PAIE : le monde " + path.relative(process.cwd(), WELT) + " lit la paie (woche.js / migrations non filtrées) — arrêt, NON PROUVÉ."); }
if (!fs.existsSync(path.join(DIST, "index.html"))) raus(2, "GARDE : --dist sans index.html");
if (!path.relative(process.cwd(), SORTIE).startsWith("..")) raus(2, "GARDE : --sortie dans le dépôt");
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js") && !PAIE_NAME.test(f)).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) raus(2, "GARDE : le build porte un hôte Supabase réel — arrêt."); }
fs.mkdirSync(SORTIE, { recursive: true });

const { weltBauen, KONTEN, PASSWORT } = await import(path.join(WELT, "welt.mjs"));
const { PgRest } = await import(path.join(WELT, "pgrest.mjs"));

// --- le serveur statique (SPA) ---
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (PAIE_NAME.test(p)) { res.writeHead(404); res.end(); return; }
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://bank.staging.localhost:${PORT}/`;

// --- le monde ---
const { db } = await weltBauen({ ma: 4, log: () => {} });
const admin = KONTEN.find((k) => k.drole === "master");
const PROFILE = ["einsatzleiter", "master", "chefin", "qm"];
await db.query("update public.profiles set droles = $2 where id = $1", [admin.id, PROFILE]).catch(async () => {
  await db.query("update public.profiles set droles = $2::text[] where id = $1", [admin.id, `{${PROFILE.join(",")}}`]); });
const sdRoh = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
const sd = sdRoh ? (typeof sdRoh.value === "string" ? JSON.parse(sdRoh.value) : sdRoh.value) : null;
const leute = ((sd && sd.mitarbeiter) || []).slice(0, 2);
if (leute.length < 2) raus(2, "GARDE : le monde n'a pas deux personnes");
const [A, B] = leute;
const SIPO = { id: "t-sipo-app", name: "Prüfungsschein Sicherungsposten", kategorie: "pruefung", voraussetzungFuerFunktionen: ["100"], warnungTage: [30, 7] };
const DOK = { id: "d-app-a", mitarbeiterId: String(A.id), typId: SIPO.id, createdAt: "2026-01-15T08:00:00.000Z", ausgestelltAm: "2025-05-01", ablaufAm: "2027-05-01",
  pruefung: { status: "geprueft", wer: "Bank", am: "2026-01-16T08:00:00.000Z" } };
{ const roh = (await db.query("select value from public.app_state where key = 'state:verwaltung'")).rows[0];
  const vw = roh ? (typeof roh.value === "string" ? JSON.parse(roh.value) : roh.value) : {};
  const neu = { ...vw, dokumentTypen: [...(vw.dokumentTypen || []).filter((t) => t.id !== SIPO.id), SIPO], maDokumente: [...(vw.maDokumente || []), DOK] };
  await db.query(`insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 99000) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify(neu)]); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));

// --- le navigateur ---
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1`] });
const ergebnis = { name: NAME, faelle: [], pageerror: [], fremd: [] };

async function seite(viewport) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block", deviceScaleFactor: 1 });
  const rest = new PgRest(db, nutzer);
  const log = { aufrufe: [], schreib: [], fehler: [] };
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { ergebnis.fremd.push(url.slice(0, 80)); return route.abort(); }
    const u = new URL(url);
    if (u.pathname === "/functions/v1/admin-accounts") {
      let b = {}; try { b = JSON.parse(r.postData() || "{}"); } catch { b = {}; }
      const wer = (await page.evaluate(() => { try { return (window.__drole_bank || ""); } catch { return ""; } }).catch(() => "")) || "";
      log.aufrufe.push("admin-accounts:" + (b.action || ""));
      if (r.method() === "OPTIONS") return route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: "" });
      const rows = (await db.query("select id, email, role, drole, droles, aktiv from public.profiles order by email")).rows;
      const body = b.action === "list" ? { profiles: rows.map((x) => ({ ...x, droles: x.droles || [x.drole].filter(Boolean), confirmed: true, created_at: "" })) } : { ok: true };
      void wer;
      return route.fulfill({ status: 200, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify(body) });
    }
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    if (r.method() !== "GET" && r.method() !== "HEAD" && /\/rest\/v1\//.test(u.pathname)) log.schreib.push({ m: r.method(), p: u.pathname, body: String(r.postData() || "").slice(0, 20000), st: antwort.status });
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => { log.fehler.push(String(e && e.message || e).slice(0, 200)); ergebnis.pageerror.push(`${viewport.width}: ${String(e && e.message || e).slice(0, 200)}`); });
  return { ctx, page, log };
}
const text = (p) => p.evaluate(() => document.body.innerText).catch(() => "");
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
async function warteText(p, s, ms = 30000) { const ende = Date.now() + ms; while (Date.now() < ende) { if ((await text(p)).includes(s)) return true; await warte(250); } return false; }
async function klickText(p, sel, t) { return p.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").trim() === t || (x.innerText || "").includes(t)); if (el) { el.scrollIntoView(); el.click(); } return !!el; }, { sel, t }).catch(() => false); }
const bild = (p, n) => p.screenshot({ path: path.join(SORTIE, `${NAME}-${n}.png`), fullPage: false }).catch(() => {});

async function einloggen(p) {
  await p.goto(APP, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("input[type=email]", { timeout: 90000 });
  await p.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await warte(300);
  await p.fill("input[type=email]", admin.email);
  await p.fill("input[type=password]", PASSWORT);
  await p.evaluate(() => document.querySelector("form button[type=submit]").click());
}
const LABEL = { master: "Administrator", chefin: "Geschäftsführung", qm: "Qualitätsmanagement", einsatzleiter: "Einsatzleitung" };
async function profilWaehlen(p, d) {
  // l'écran de choix : un bouton par profil (libellé de l'app) — on essaie le libellé, puis le code
  const ok = await warteText(p, "Profil", 30000);
  void ok;
  const klick = await p.evaluate((ws) => { const b = [...document.querySelectorAll("button")].find((x) => ws.some((w) => (x.innerText || "").includes(w))); if (b) b.click(); return b ? b.innerText.slice(0, 60) : null; }, [LABEL[d], d]).catch(() => null);
  await warte(2500);
  return klick;
}

// ① Konten
async function konten(viewport) {
  const { ctx, page: p, log } = await seite(viewport);
  const fall = { id: "konten-" + viewport.width, schritte: [] };
  try {
    await einloggen(p);
    await warteText(p, "Profil", 60000);
    await bild(p, `konten-${viewport.width}-0-profilwahl`);
    for (const d of ["master", "chefin", "qm", "einsatzleiter"]) {
      const vorher = log.aufrufe.length;
      const gewaehlt = await profilWaehlen(p, d);
      await p.evaluate(() => { const h = location.hash; void h; });
      // Konto : la vue « konto » (menu du compte)
      let offen = await klickText(p, "button, a, [role=button]", "Mein Konto");
      if (!offen) offen = await klickText(p, "button, a, [role=button]", "Konto");
      await warte(1500);
      await p.evaluate(() => { const s = [...document.querySelectorAll("*")].find((x) => x.children.length === 0 && /TEAM & ROLLEN/.test(x.textContent || "")); if (s) s.scrollIntoView(); });
      await warte(2500);
      const t = await text(p);
      const block = t.includes("TEAM & ROLLEN");
      const laedt = /TEAM & ROLLEN[\s\S]{0,400}Lädt …/.test(t);
      const liste = t.includes(admin.email) || /@bank\.test/.test(t);
      fall.schritte.push({ profil: d, gewaehlt, kontoOffen: offen, block, laedt, liste, listAufrufe: log.aufrufe.slice(vorher).filter((x) => x === "admin-accounts:list").length });
      await bild(p, `konten-${viewport.width}-${d}`);
      // retour au choix de profil
      const w = await klickText(p, "button", "Profil wechseln");
      if (!w) { await klickText(p, "button, [role=button]", "☰"); await warte(400); await klickText(p, "button", "Profil wechseln"); }
      await warte(1500);
    }
  } catch (e) { fall.fehler = String(e && e.message || e).slice(0, 300); }
  fall.pageerror = log.fehler.slice();
  const s = fall.schritte;
  const by = (d) => s.find((x) => x.profil === d) || {};
  fall.ok = !fall.fehler && !fall.pageerror.length
    && by("master").block && by("master").liste && !by("master").laedt
    && by("chefin").block && by("chefin").liste && !by("chefin").laedt
    && by("qm").block && by("qm").liste && !by("qm").laedt
    && !by("einsatzleiter").block;
  ergebnis.faelle.push(fall);
  await ctx.close();
}

// ② Personalakte
async function akte(viewport) {
  const { ctx, page: p, log } = await seite(viewport);
  const fall = { id: "personalakte-" + viewport.width, schritte: [] };
  try {
    await einloggen(p);
    await warteText(p, "Profil", 60000);
    await profilWaehlen(p, "master");
    const s = (x) => fall.schritte.push(x);
    // menu : « Personal » (groupe) puis l'entrée « dokumente » (Personalakte › Dokumente)
    let menu = await p.evaluate(() => { const b = document.querySelector('[data-anker="menue-eintrag-dokumente"]'); if (b) { b.click(); return true; } return false; });
    if (!menu) { await klickText(p, "nav button, .side-nav button, button", "Personal"); await warte(800); menu = await p.evaluate(() => { const b = document.querySelector('[data-anker="menue-eintrag-dokumente"]'); if (b) { b.click(); return true; } return false; }); }
    s({ menueDokumente: menu });
    await warte(2500);
    const person = async (name) => { const knopf = p.locator('[data-anker="verwaltung.ma-wahl"]').first(); await knopf.scrollIntoViewIfNeeded().catch(() => {}); await knopf.click({ timeout: 15000 }); await warte(500);
      const ok = await p.evaluate((n) => { const o = [...document.querySelectorAll('[role="option"]')].find((x) => (x.innerText || "").trim() === n); if (o) { o.click(); return true; } return false; }, name); await warte(1500); return ok; };
    s({ personA: await person(A.name) });
    await bild(p, `akte-${viewport.width}-1-a`);
    s({ pieceSichtbar: await p.evaluate(() => [...document.querySelectorAll('[data-anker="verwaltung.dokument"]')].some((d) => /Sicherungsposten/.test(d.innerText || ""))) });
    s({ stift: await p.evaluate(() => { const d = [...document.querySelectorAll('[data-anker="verwaltung.dokument"]')].find((x) => /Sicherungsposten/.test(x.innerText || "")); const b = d && [...d.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "✎"); if (b) { b.scrollIntoView(); b.click(); } return !!b; }) });
    await warte(1200);
    s({ formularOffenBeiA: await p.evaluate(() => !!document.querySelector('[data-anker="verwaltung.dokument-form"]')) });
    await bild(p, `akte-${viewport.width}-2-bearbeiten`);
    const vorher = log.schreib.length;
    s({ personB: await person(B.name) });
    s({ formularOffenBeiB: await p.evaluate(() => !!document.querySelector('[data-anker="verwaltung.dokument-form"]')) });
    await bild(p, `akte-${viewport.width}-3-b`);
    const speichern = await p.evaluate(() => { const b = document.querySelector('[data-anker="verwaltung.dokument-speichern"]'); if (b && b.offsetParent) { b.click(); return true; } return false; }).catch(() => false);
    s({ speichernSichtbarBeiB: speichern });
    await warte(2500);
    await bild(p, `akte-${viewport.width}-4-nach-speichern`);
    const neu = log.schreib.slice(vorher);
    const zuB = neu.filter((w) => w.body.includes(DOK.id) && w.body.includes(`"mitarbeiterId":"${B.id}"`));
    s({ schreibungenNachWechsel: neu.length, dokVonAbeiB: zuB.length });
    const st = Object.assign({}, ...fall.schritte);
    fall.ok = !log.fehler.length && st.menueDokumente && st.personA && st.pieceSichtbar && st.stift && st.formularOffenBeiA && st.personB && zuB.length === 0;
  } catch (e) { fall.fehler = String(e && e.message || e).slice(0, 300); fall.ok = false; }
  fall.pageerror = log.fehler.slice();
  ergebnis.faelle.push(fall);
  await ctx.close();
}

for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) { await konten(vp); await akte(vp); }
await browser.close(); server.close();
ergebnis.gruen = ergebnis.faelle.every((f) => f.ok) && !ergebnis.pageerror.length;
fs.writeFileSync(path.join(SORTIE, `${NAME}-ergebnis.json`), JSON.stringify(ergebnis, null, 2));
console.log(JSON.stringify(ergebnis, null, 1));
process.exit(ergebnis.gruen ? 0 : 1);
