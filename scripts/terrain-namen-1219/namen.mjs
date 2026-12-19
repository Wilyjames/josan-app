#!/usr/bin/env node
// ============================================================
//  19.12.2026 · V2-TERRAIN · APP RÉELLE — NAMEN (preuve pose n, demande COORD).
//  Même méthode que scripts/terrain-app-reelle-1218/verwaltung.mjs : un build factice (Supabase https://bank.supabase.co,
//  clés bidon) SERVI en statique sous bank.staging.localhost → 127.0.0.1, chaque appel Supabase répondu par le double
//  PGlite r33 (toutes les migrations du commit, RLS par compte). Tout autre hôte est coupé et compté.
//  Données INVENTÉES (monde r33). Les noms sont MASQUÉS dans les captures et dans le json (P1…Pn).
//
//   ① BUERO : les profils viennent de public.role_permissions (rôles distincts → drole par ROLLE_ZU_DROLE de welt.mjs),
//      pas d'une liste écrite ici. Pour chacun : connexion avec son compte, Mein digitaler Zwilling › Planspiel,
//      l'intérieur « Wochenplan » (élément bed.gleis, ouvert par la fonction de la ville PL_SEITE.innen) : chaque
//      Mitarbeiter des Stammdaten y paraît sous son vrai nom. La Liste (planspiel:liste_1218) : bascule « Liste » cherchée.
//   ② Mitarbeiter : connexion MA. Aucun Planspiel (ni entrée, ni ville) ; onglet Plan (sa liste de Schichten) et Heute :
//      « Du » pour lui, aucun autre nom des Stammdaten, aucun motif d'absence (Krank…, Urlaub…, Kur…).
//   ③ la carte Leitung « Heute auf den Baustellen » (V2-TERRAIN, téléphone) : aucune Kennung (id d'un Mitarbeiter) ;
//      le Mitarbeiter n'a pas cette carte. Le Sakra de SA Schicht est nommé chez le MA : voulu (COORD 19.12), sans
//      ville ni motif sur ses lignes.
//   ④ 0 pageerror, 0 hôte extérieur. Clés : la prod (--prod, relevé read_from) + DAZU (ci-dessous).
//
//   node scripts/terrain-namen-1219/namen.mjs --dist <dist> --sortie <dossier hors dépôt> [--name pose-n] [--breite 1280]
//   Code 0 = tout vert ; 1 = un cas pas vert ; 2 = garde.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", ""));
const SORTIE = path.resolve(arg("sortie", "/tmp/app-reelle-namen"));
const NAME = arg("name", "lauf");
const BREITEN = String(arg("breite", "390,1280")).split(",").map(Number);
const NUR = arg("nur", "");
const WELT = path.resolve(arg("welt", "scripts/r33/boot-bank"));
const FAKE = "https://bank.supabase.co";
// les clés : celles de la PROD (relevé read_from, --prod <json> : { cles: { clé: valeur } }) + celles que la preuve allume
const PROD = arg("prod", "");
const DAZU = ["concept:planspiel_1215", "planspiel:liste_1218", "planspiel:innen_ansicht_1218", "planspiel:innen_wochenplan_1218",
  "concept:v2_ecran_terrain_1217", "concept:v2_echte_daten_1217", "fix:v2_leitung_kennung_1219"];
const SCHALTER = DAZU;
const raus = (c, t) => { console.error(t); process.exit(c); };
if (!fs.existsSync(path.join(DIST, "index.html"))) raus(2, "GARDE : --dist sans index.html");
if (!path.relative(process.cwd(), SORTIE).startsWith("..")) raus(2, "GARDE : --sortie dans le dépôt");
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) raus(2, "GARDE : le build porte un hôte Supabase réel — arrêt."); }
fs.mkdirSync(SORTIE, { recursive: true });

const { weltBauen, KONTEN, PASSWORT } = await import(path.join(WELT, "welt.mjs"));
const { ROLLE_ZU_DROLE } = await import(path.resolve("src/lib/rechteSpeicher.js"));   // la table rôle → drole de l'app
const { PgRest } = await import(path.join(WELT, "pgrest.mjs"));

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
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
const prodKarte = PROD ? (JSON.parse(fs.readFileSync(PROD, "utf8")).cles || {}) : {};
await db.query("update public.app_config set value = value || $1::jsonb || $2::jsonb where key = 'read_from'", [JSON.stringify(prodKarte), JSON.stringify(Object.fromEntries(DAZU.map((k) => [k, "an"])))]);
const sdRoh = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
const sd = sdRoh ? (typeof sdRoh.value === "string" ? JSON.parse(sdRoh.value) : sdRoh.value) : null;
const LEUTE = ((sd && sd.mitarbeiter) || []).map((m) => ({ id: String(m.id), name: String(m.name || "").trim() })).filter((m) => m.name);
if (LEUTE.length < 2) raus(2, "GARDE : le monde n'a pas deux personnes");
const MASKE = new Map(LEUTE.map((m, i) => [m.name, `P${i + 1}`]));
const maske = (s) => { let t = String(s == null ? "" : s); for (const [n, p] of MASKE) t = t.split(n).join(p); return t; };
// BUERO : depuis role_permissions (rôle → drole, la table du monde r33 = celle de l'app)
const rollen = (await db.query("select distinct rolle from public.role_permissions order by rolle")).rows.map((r) => r.rolle);
const BUERO = rollen.map((r) => ROLLE_ZU_DROLE ? ROLLE_ZU_DROLE[r] : null).filter((d) => d && d !== "mitarbeiter");
const ohneKonto = rollen.filter((r) => !ROLLE_ZU_DROLE || !ROLLE_ZU_DROLE[r]);
const MA_KONTO = KONTEN.find((k) => k.drole === "mitarbeiter");
const selbstId = String(((await db.query("select mitarbeiter_id from public.profiles where id = $1", [MA_KONTO.id])).rows[0] || {}).mitarbeiter_id);
const SELBST = LEUTE.find((m) => m.id === selbstId);
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));

const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1`] });
const ergebnis = { name: NAME, prod: PROD ? path.basename(PROD) : null, prodSchluessel: Object.keys(prodKarte).length, dazu: DAZU, rollenAusRolePermissions: rollen, buero: BUERO, ohneKonto, personen: LEUTE.map((m) => MASKE.get(m.name)), selbst: SELBST ? MASKE.get(SELBST.name) : null, faelle: [], pageerror: [], fremd: [] };

async function seite(viewport) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block", deviceScaleFactor: 1 });
  const rest = new PgRest(db, nutzer);
  const log = { fehler: [] };
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else antwort({}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { ergebnis.fremd.push(url.slice(0, 80)); return route.abort(); }
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => { const t = maske(String(e && e.message || e).slice(0, 200)); log.fehler.push(t); ergebnis.pageerror.push(`${viewport.width}: ${t}`); });
  return { ctx, page, log };
}
const text = (p) => p.evaluate(() => document.body.innerText).catch(() => "");
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
async function warteBis(p, f, ms = 30000) { const ende = Date.now() + ms; while (Date.now() < ende) { if (await p.evaluate(f).catch(() => false)) return true; await warte(300); } return false; }
// capture MASQUÉE : chaque nom des Stammdaten est remplacé à l'écran par P1…Pn (après les mesures, juste avant la photo)
async function bild(p, n) {
  await p.evaluate((paare) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const ks = [];
    while (w.nextNode()) ks.push(w.currentNode);
    for (const k of ks) { let t = k.nodeValue; for (const [a, b] of paare) t = t.split(a).join(b); if (t !== k.nodeValue) k.nodeValue = t; } }, [...MASKE]).catch(() => {});
  await p.screenshot({ path: path.join(SORTIE, `${NAME}-${n}.png`), fullPage: false }).catch(() => {});
}
async function einloggen(p, konto, ma = false) {
  await p.goto(APP, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("input[type=email]", { timeout: 90000 });
  await p.getByText(ma ? "Mitarbeiter" : "Disposition", { exact: true }).first().click().catch(() => {});
  await warte(300);
  await p.fill("input[type=email]", konto.email);
  await p.fill("input[type=password]", PASSWORT);
  await p.evaluate(() => document.querySelector("form button[type=submit]").click());
  await warteBis(p, () => !document.querySelector("input[type=password]"), 60000);
  await warte(4000);
}


// la carte « Heute auf den Baustellen » : aucune Kennung (id d'un Mitarbeiter) ; une personne nommée l'est par son vrai nom
const IDS = LEUTE.map((m) => m.id).filter((id) => id.length >= 3);
async function leitungKarte(p, drole, viewport) {
  const r = { host: null };
  for (const [host, anker] of [["plan", "menue-eintrag-plan"], ["lage", "menue-eintrag-lage"]]) {
    const ok = await p.evaluate((a) => { const b = document.querySelector(`[data-anker="${a}"]`); if (b) { b.click(); return true; } return false; }, anker);
    if (!ok) continue;
    r.host = host;
    await warteBis(p, () => !!document.querySelector('[data-anker="v2.terrain.leitung"]'), 20000);
    await warte(2500);
    break;
  }
  const k = await p.evaluate(() => { const e = document.querySelector('[data-anker="v2.terrain.leitung"]'); return e ? { da: true, sichtbar: !!(e.offsetParent || e.getClientRects().length), text: e.innerText || "" } : { da: false, sichtbar: false, text: "" }; });
  r.da = k.da; r.sichtbar = k.sichtbar;
  r.kennungen = IDS.filter((id) => k.text.includes(id)).length;
  r.namen = LEUTE.filter((m) => k.text.includes(m.name)).map((m) => MASKE.get(m.name));
  r.einePerson = (k.text.match(/eine Person/g) || []).length;
  r.text = maske(k.text).replace(/\s+/g, " ").slice(0, 400);
  if (k.da && k.sichtbar) await p.evaluate(() => document.querySelector('[data-anker="v2.terrain.leitung"]').scrollIntoView());
  await bild(p, `buero-${drole}-${viewport.width}-3-leitung`);
  // vert : aucune Kennung ; à 390 la carte est là (téléphone), à 1280 elle est cachée (v2t-nurtel) — rien à lire
  r.ok = r.kennungen === 0 && (viewport.width > 600 || (r.da && r.sichtbar) || r.host === null);
  return r;
}

// ① un profil du bureau
async function buero(drole, viewport) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const fall = { id: `buero-${drole}-${viewport.width}`, profil: drole };
  if (!konto) { fall.ok = false; fall.fehler = "kein Konto im Monde r33"; ergebnis.faelle.push(fall); return; }
  const { ctx, page: p, log } = await seite(viewport);
  try {
    await einloggen(p, konto);
    // l'entrée « Mein digitaler Zwilling » : le menu (bureau), sinon la barre mobile
    fall.eintrag = await p.evaluate(() => { const b = document.querySelector('[data-anker="menue-eintrag-mein_zwilling"]') || document.querySelector('[data-anker="mobbar-mein_zwilling"]'); if (b) { b.click(); return true; } return false; });
    if (!fall.eintrag) { await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Mehr/.test(x.innerText || "")); if (b) b.click(); }); await warte(800);
      fall.eintrag = await p.evaluate(() => { const b = document.querySelector('[data-anker="menue-eintrag-mein_zwilling"]'); if (b) { b.click(); return true; } return false; }); }
    await warte(3000);
    fall.planspielTab = await p.evaluate(() => { const t = document.querySelector('[data-anker="planspiel-1215.tor"]'); const b = t && [...t.querySelectorAll("button, [role=tab]")].find((x) => (x.innerText || "").trim() === "Planspiel"); if (b) { b.click(); return true; } return false; });
    fall.stadt = await warteBis(p, () => !!(window.PL_SEITE && typeof window.PL_SEITE.innen === "function"), 60000);
    fall.duBist = /Du bist /.test(await text(p));
    await bild(p, `buero-${drole}-${viewport.width}-1-stadt`);
    fall.listeKnopf = await p.evaluate(() => !!document.querySelector('[data-geste="planspiel-liste-liste"]'));
    if (fall.stadt) {
      await warte(5000);   // la ville lit ses données après son montage (comme un humain qui attend qu'elle soit posée)
      for (let i = 0; i < 4 && !fall.wochenplanOffen; i++) {
        await p.evaluate(() => window.PL_SEITE.innen("bed.gleis")).catch(() => {});
        fall.wochenplanOffen = await warteBis(p, () => /Wochenplan/.test(document.body.innerText) && /KW \d+ · Abdeckung/.test(document.body.innerText), 15000);
      }
      await warte(1500);
    }
    // seulement le conteneur du Planspiel (le menu « MITARBEITER-ANSICHT » nomme aussi tout le monde : il ne compte pas)
    const t = await p.evaluate(() => { const e = document.querySelector('[data-anker="planspiel-1215"]'); return e ? e.innerText : ""; }).catch(() => "");
    fall.wochenplan = /Wochenplan/.test(t) && /KW \d+ · Abdeckung/.test(t);
    fall.verweigert = /verweigert|kein Zugriff|Kein Zugriff/i.test(t);
    fall.namenSichtbar = LEUTE.filter((m) => t.includes(m.name)).map((m) => MASKE.get(m.name));
    fall.namenFehlen = LEUTE.filter((m) => !t.includes(m.name)).map((m) => MASKE.get(m.name));
    await bild(p, `buero-${drole}-${viewport.width}-2-wochenplan`);
    // la carte Leitung (V2-TERRAIN, téléphone seulement) : hôte Wochenplan (Disposition) sinon Lage
    fall.leitung = await leitungKarte(p, drole, viewport);
    fall.ok = !log.fehler.length && fall.eintrag && fall.planspielTab && fall.stadt && fall.wochenplan && !fall.namenFehlen.length && fall.leitung.ok;
  } catch (e) { fall.fehler = maske(String(e && e.message || e).slice(0, 300)); fall.ok = false; }
  fall.pageerror = log.fehler.slice();
  ergebnis.faelle.push(fall);
  await ctx.close();
}

// ② le Mitarbeiter
const MOTIV = /Krank|krank|Urlaub|Kur\b|Elternzeit|Mutterschutz|Arzt/;
async function mitarbeiter(viewport) {
  const fall = { id: `mitarbeiter-${viewport.width}`, profil: "mitarbeiter", selbst: SELBST ? MASKE.get(SELBST.name) : null };
  const { ctx, page: p, log } = await seite(viewport);
  try {
    await einloggen(p, MA_KONTO, true);
    const pruef = async (wo) => { const t = await text(p);
      // tranché par COORD (19.12) : le Sakra de SA Schicht est nommé (sécurité du métier) — « voulu » ; toute autre ligne nominative = fuite
      const zeilenMit = (m) => t.split("\n").filter((z) => z.includes(m.name));
      const sakra = (z) => /Sakra|⭐/.test(z);
      const andere = LEUTE.filter((m) => (!SELBST || m.id !== SELBST.id) && zeilenMit(m).some((z) => !sakra(z))).map((m) => MASKE.get(m.name));
      const sakraNamen = LEUTE.filter((m) => (!SELBST || m.id !== SELBST.id) && zeilenMit(m).length && zeilenMit(m).every(sakra)).map((m) => MASKE.get(m.name));
      const sakraOrt = LEUTE.filter((m) => (!SELBST || m.id !== SELBST.id)).flatMap(zeilenMit).filter((z) => /\b\d{5}\b|stra(ß|ss)e \d|weg \d|, [A-ZÄÖÜ][a-zäöüß]+(-[A-ZÄÖÜ][a-zäöüß]+)?$/.test(z)).map(maske);
      const sakraMotiv = LEUTE.filter((m) => (!SELBST || m.id !== SELBST.id)).flatMap(zeilenMit).filter((z) => MOTIV.test(z)).map(maske);
      const motiv = (t.match(new RegExp(MOTIV.source, "g")) || []);
      const zeilen = t.split("\n").filter((z) => LEUTE.some((m) => (!SELBST || m.id !== SELBST.id) && z.includes(m.name))).map(maske).slice(0, 10);
      return { wo, du: /\bDu\b/.test(t), andere, sakraNamen, sakraOrt, sakraMotiv, andereZeilen: zeilen, motiv: [...new Set(motiv)], abwesenheitWort: /Abwesenheit|abwesend/.test(t) }; };
    fall.tabs = await p.evaluate(() => [...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((x) => x.getAttribute("data-anker")).filter((a) => !/badge/.test(a)));
    fall.planspiel = await p.evaluate(() => !!document.querySelector('[data-anker="planspiel-1215"], [data-anker="planspiel-1215.tor"], [data-anker="menue-eintrag-mein_zwilling"], [data-anker="mobbar-mein_zwilling"]') || [...document.querySelectorAll("button, a")].some((x) => /Planspiel/.test(x.innerText || "")));
    fall.schritte = [];
    for (const tab of ["ma-tab-heute", "ma-tab-plan"]) {
      const ok = await p.evaluate((a) => { const b = document.querySelector(`[data-anker="${a}"]`); if (b) { b.click(); return true; } return false; }, tab);
      await warte(3500);
      fall.schritte.push({ tab, offen: ok, ...(await pruef(tab)) });
      await bild(p, `mitarbeiter-${viewport.width}-${tab.replace("ma-tab-", "")}`);
    }
    fall.planspielNachTabs = await p.evaluate(() => !!document.querySelector('[data-anker="planspiel-1215"]'));
    fall.leitungKarte = await p.evaluate(() => !!document.querySelector('[data-anker="v2.terrain.leitung"]'));
    const plan = fall.schritte.find((s) => s.tab === "ma-tab-plan") || {};
    fall.ok = !log.fehler.length && !fall.planspiel && !fall.planspielNachTabs && plan.offen && plan.du && fall.schritte.every((s) => !s.andere.length && !s.motiv.length && !s.sakraOrt.length && !s.sakraMotiv.length) && !fall.leitungKarte;
  } catch (e) { fall.fehler = maske(String(e && e.message || e).slice(0, 300)); fall.ok = false; }
  fall.pageerror = log.fehler.slice();
  ergebnis.faelle.push(fall);
  await ctx.close();
}

const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 900 } };
for (const b of BREITEN) {
  const vp = VP[b] || { width: b, height: 900 };
  if (!NUR || NUR.split(",").includes("mitarbeiter")) await mitarbeiter(vp);
  for (const d of BUERO) if (!NUR || NUR.split(",").includes(d)) await buero(d, vp);
}
await browser.close(); server.close();
ergebnis.fremd = [...new Set(ergebnis.fremd)];
ergebnis.gruen = ergebnis.faelle.every((f) => f.ok) && !ergebnis.pageerror.length && !ergebnis.fremd.length;
fs.writeFileSync(path.join(SORTIE, `${NAME}-ergebnis.json`), JSON.stringify(ergebnis, null, 2));
console.log(JSON.stringify({ gruen: ergebnis.gruen, faelle: ergebnis.faelle.map((f) => [f.id, f.ok, f.fehler || ""]), pageerror: ergebnis.pageerror.length, fremd: ergebnis.fremd.length }));
process.exit(ergebnis.gruen ? 0 : 1);
