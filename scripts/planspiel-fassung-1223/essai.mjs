// ============================================================
//  PLANSPIEL-FASSUNG 1223 — L'ESSAI DE BOUT EN BOUT, DANS UN VRAI NAVIGATEUR, SANS RÉSEAU RÉEL (23.12.2026).
//
//  Ce que l'essai prouve, d'un bout à l'autre de la chaîne livrée :
//    le VRAI build (vite build, adresse Supabase de banc https://bank.supabase.co), servi comme Cloudflare le sert
//    (tous les blocs de dist/_headers, CSP comprise ; dossier → /dossier/ ; chemin inconnu → la coquille de l'app),
//    le Service Worker de l'app ACTIF, le monde de banc PGlite (scripts/r33/boot-bank/welt.mjs : toutes les migrations,
//    donc la table public.planspiel_fassung et sa politique), le double PostgREST (pgrest.mjs : RLS par compte), Chromium.
//  Parcours :
//    ① Leitung (chefin), clé planspiel:fassung_1223 AUS : pas de bouton dans « Mein digitaler Zwilling ».
//    ② clé AN : le bouton ; clic → /planspiel-fassung/ → /planspiel-fassung-laden?code=… → /planspiel-fassung/?von=laden ;
//       la page est construite, le paquet est retiré du sessionStorage, le Worker part par URL, le Service Worker tient
//       l'onglet, le plein écran s'ouvre, aucune violation de la CSP, aucune erreur de page ; capture 1440.
//    ③ la même page à 390 de large (rechargée : l'aller-retour se rejoue) ; capture 390.
//    ④ « ‹ JOSAN » ramène à l'app, toujours connectée.
//    ⑤ réseau LENT (la page met plus longtemps que l'échéance du Service Worker) : la page, pas l'accueil de l'app.
//    ⑥ /planspiel-fassung/?von=laden sans paquet : une phrase, pas de boucle.
//    ⑦ un code sans lignes : la phrase « nicht freigegeben … », « Zurück zur App » ramène à l'app.
//    ⑧ réseau TOMBÉ : la page vient de sa copie, la route dit qu'elle n'a pas pu lire ; réseau revenu, « Noch einmal
//       versuchen » finit l'aller-retour.
//    ⑨ un profil du bureau qui n'est pas la Leitung (einsatzleiter) : pas de bouton ; l'adresse tapée à la main rend
//       la phrase « nicht freigegeben … » (la RLS ne rend aucune ligne).
//    ⑩ sans session : retour à l'accueil (écran de connexion), sans boucle.
//
//  LES DONNÉES ne sont PAS dans le dépôt : FASSUNG_DATEN = un fichier JSON {"d1","d2","d3"} (les trois blocs d'un
//  exemplaire ANONYMISÉ de la maquette), lu ici, déposé dans la table du monde de banc, jamais imprimé.
//  LA PAGE servie sous /planspiel-fassung/ est public/planspiel-fassung/ du dépôt, ou le dossier nommé par FASSUNG_SEITE
//  (une page d'une autre version, dont on a les blocs : les blocs ne se lisent qu'avec le programme de LEUR version).
//  Le dossier est recopié dans le build de l'essai, comme il le sera dans public/ : aucun nom à empreinte n'est écrit ici.
//
//  LANCER (toujours sous le lanceur-piège : aucune variable Supabase, tout trafic sortant refusé et compté) :
//    FASSUNG_DATEN=/chemin/bloecke.json FASSUNG_BILDER=/chemin/captures \
//      bash scripts/profils-1111/lanceur-sur.sh node scripts/planspiel-fassung-1223/essai.mjs [--neu-bauen]
//  Le build va dans $FASSUNG_DIST ou le dossier temporaire du système ; aucun fichier n'est écrit dans le dépôt.
//  Sortie : une ligne par contrôle, puis un bilan JSON ; code 0 = tout vert, 1 = un contrôle rouge, 2 = essai cassé.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const SPEICHER = "josan-planspiel-fassung";
const SATZ_LEER = "Für dein Profil ist diese Ansicht nicht freigegeben, oder die Daten dieser Fassung sind noch nicht hinterlegt.";
const MIME = { ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".txt": "text/plain; charset=utf-8" };
const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** Refuse tout lancement hors du lanceur-piège (aucune variable Supabase, proxys au piège local). */
export function garde(env = process.env) {
  const supa = Object.keys(env).filter((k) => /^VITE_SUPABASE|^SUPABASE_/.test(k));
  if (supa.length) throw new Error(`garde : ${supa.length} variable(s) Supabase dans l'environnement — lancer sous scripts/profils-1111/lanceur-sur.sh`);
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(env.HTTPS_PROXY || "")) throw new Error("garde : pas sous lanceur-sur.sh (proxy-piège absent)");
}

/** Le vrai build, adresse de banc ; rien si le dossier porte déjà un build (sauf --neu-bauen). */
function bauen(dist, neu) {
  if (fs.existsSync(path.join(dist, "index.html")) && !neu) return false;
  try {
    execFileSync(process.execPath, [path.join(ROOT, "node_modules/vite/bin/vite.js"), "build", "--outDir", dist, "--emptyOutDir"], { cwd: ROOT, stdio: ["ignore", "ignore", "pipe"], maxBuffer: 64 * 1024 * 1024,
      env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^TEST$|^NODE_ENV$/.test(k))),
        NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  } catch (e) { throw new Error("le build a échoué : " + String((e && e.stderr) || e).slice(-1500)); }   // les avertissements d'un build réussi ne sont pas montrés
  return true;
}

/** dist/_headers, tous ses blocs : [{ re, kopf }]. Un « * » par règle, comme Cloudflare ; les règles qui s'appliquent se cumulent. */
export function kopfRegeln(text) {
  const regeln = []; let akt = null;
  for (const z of String(text).split("\n")) {
    if (!z.trim() || /^\s*#/.test(z)) continue;
    if (!/^\s/.test(z)) { akt = { muster: z.trim(), kopf: [] }; regeln.push(akt); continue; }
    const i = z.indexOf(":");
    if (akt && i > 0) akt.kopf.push([z.slice(0, i).trim().toLowerCase(), z.slice(i + 1).trim()]);
  }
  for (const r of regeln) r.re = new RegExp("^" + r.muster.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("(.*)") + "$");
  return regeln;
}
export function kopfFuer(regeln, pfad) {
  const h = {};
  for (const r of regeln) if (r.re.test(pfad)) for (const [k, v] of r.kopf) h[k] = h[k] ? `${h[k]}, ${v}` : v;
  return h;
}

/** Ce que Cloudflare rend pour un chemin (html_handling par défaut) : { datei } · { um } · null (→ la coquille de l'app). */
export function aufloesen(dist, pfad) {
  const voll = (p) => path.join(dist, p);
  const da = (p) => { try { return voll(p).startsWith(dist) && fs.statSync(voll(p)).isFile(); } catch { return false; } };
  if (pfad === "/") return { datei: voll("/index.html") };
  if (pfad.endsWith("/index.html")) return { um: pfad.slice(0, -"index.html".length) };
  if (pfad.endsWith("/")) return da(pfad + "index.html") ? { datei: voll(pfad + "index.html") } : null;
  if (pfad.endsWith(".html") && da(pfad)) return { um: pfad.slice(0, -".html".length) };
  if (da(pfad)) return { datei: voll(pfad) };
  if (da(pfad + ".html")) return { datei: voll(pfad + ".html") };
  if (da(pfad + "/index.html")) return { um: pfad + "/" };
  return null;
}

async function serverStarten(dist) {
  const regeln = kopfRegeln(fs.readFileSync(path.join(dist, "_headers"), "utf8"));
  const lage = { aus: false, bremse: null, anfragen: [] };
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, "http://x"); let pfad = "/";
    try { pfad = decodeURIComponent(u.pathname); } catch { pfad = u.pathname; }
    lage.anfragen.push(pfad);
    if (lage.aus) { req.socket.destroy(); return; }
    if (lage.bremse && lage.bremse.re.test(pfad)) await warten(lage.bremse.ms);
    const kopf = kopfFuer(regeln, pfad);
    const a = aufloesen(dist, pfad);
    if (a && a.um) { res.writeHead(307, { ...kopf, location: a.um + u.search }); res.end(); return; }
    const datei = a ? a.datei : path.join(dist, "index.html");
    res.writeHead(200, { ...kopf, "content-type": MIME[path.extname(datei)] || "application/octet-stream" });
    res.end(fs.readFileSync(datei));
  });
  await new Promise((r) => { server.listen(0, "127.0.0.1", r); });
  return { server, lage, port: server.address().port, regeln };
}

/** L'essai. Rend { code, pruefungen, bilder }. */
export async function lauf({ dist = process.env.FASSUNG_DIST || path.join(os.tmpdir(), "josan-planspiel-fassung-dist"), daten = process.env.FASSUNG_DATEN || "", seite = process.env.FASSUNG_SEITE || "",
  bilder = process.env.FASSUNG_BILDER || path.join(os.tmpdir(), "josan-planspiel-fassung-bilder"), neu = process.argv.includes("--neu-bauen"), log = console.log } = {}) {
  garde();
  if (!daten || !fs.existsSync(daten)) throw new Error("FASSUNG_DATEN manque : un fichier JSON {\"d1\",\"d2\",\"d3\"} (blocs d'un exemplaire anonymisé)");
  const bloecke = JSON.parse(fs.readFileSync(daten, "utf8"));
  for (const t of ["d1", "d2", "d3"]) if (typeof bloecke[t] !== "string" || !bloecke[t]) throw new Error("FASSUNG_DATEN : bloc " + t + " absent");
  dist = path.resolve(dist); bilder = path.resolve(bilder);
  if (dist.startsWith(ROOT + path.sep) || bilder.startsWith(ROOT + path.sep)) throw new Error("le build et les captures restent hors du dépôt");
  fs.mkdirSync(bilder, { recursive: true });
  const gebaut = bauen(dist, neu);
  // la page servie : le dossier nommé, sinon celui du dépôt ; il REMPLACE celui du build (rien n'en reste)
  const quelle = path.resolve(seite || path.join(ROOT, "public/planspiel-fassung")); const zielSeite = path.join(dist, "planspiel-fassung");
  if (!fs.existsSync(path.join(quelle, "index.html")) || !fs.existsSync(path.join(quelle, "version.json"))) throw new Error("FASSUNG_SEITE : index.html ou version.json manque dans " + quelle);
  fs.rmSync(zielSeite, { recursive: true, force: true }); fs.mkdirSync(zielSeite, { recursive: true });
  for (const f of fs.readdirSync(quelle)) if (fs.statSync(path.join(quelle, f)).isFile()) fs.copyFileSync(path.join(quelle, f), path.join(zielSeite, f));
  const { distPruefen } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/banc-ohne-prod.mjs")).href);
  const echt = distPruefen(dist);
  if (echt.length) throw new Error(`garde : le build porte un hôte Supabase réel (${echt.length} fichier(s))`);
  const version = JSON.parse(fs.readFileSync(path.join(dist, "planspiel-fassung/version.json"), "utf8"));
  const CODE = String(version.code || "");
  if (!/^[0-9A-Za-z._-]{4,64}$/.test(CODE)) throw new Error("version.json : code illisible");
  if (typeof bloecke.code === "string" && bloecke.code && bloecke.code !== CODE) throw new Error(`FASSUNG_DATEN porte le code ${bloecke.code}, la page servie le code ${CODE} : ces blocs sont ceux d'une autre version`);

  const pruefungen = []; const aufnahmen = [];
  const pruefe = (name, ok, detail = "") => { pruefungen.push({ name, ok: !!ok, detail: String(detail).slice(0, 300) }); log(`${ok ? "VERT " : "ROUGE"} ${name}${detail ? " — " + String(detail).slice(0, 300) : ""}`); };

  const { chromium } = await import("playwright");
  const { weltBauen, KONTEN, PASSWORT } = await import(pathToFileURL(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs")).href);
  const { PgRest } = await import(pathToFileURL(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs")).href);
  const { server, lage, port } = await serverStarten(dist);
  const APP = `http://${HOST}:${port}/`;
  const { db } = await weltBauen({});
  const schalter = (an) => db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(an)]);
  await schalter({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "concept:planspiel_1215": "an" });   // l'écran « Mein digitaler Zwilling » et sa porte du Planspiel, comme en production
  await db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ($1, 'd1', $2), ($1, 'd2', $3), ($1, 'd3', $4)", [CODE, bloecke.d1, bloecke.d2, bloecke.d3]);
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const fremd = []; const netz = { aus: false }; const gelesen = []; const offen = [];

  /** Un contexte par utilisateur ; `drole` null = personne n'est connecté. */
  const nutzer = async (drole, { viewport = { width: 1440, height: 900 } } = {}) => {
    const konto = drole ? KONTEN.find((k) => k.drole === drole) : null;
    if (drole && !konto) throw new Error("Konto fehlt: " + drole);
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, locale: "de-DE", timezoneId: "Europe/Berlin" });
    const stoerung = { csp: [], fehler: [] };
    await ctx.exposeFunction("__fassungCsp", (d) => { stoerung.csp.push(String(d).slice(0, 200)); });
    await ctx.addInitScript(() => { document.addEventListener("securitypolicyviolation", (e) => { try { window.__fassungCsp(`${e.violatedDirective} ← ${e.blockedURI}`); } catch { /* fenêtre fermée */ } }); });
    await ctx.routeWebSocket(/.*/, (ws) => {
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
        ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      });
    });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(APP) || /^(data|blob|about):/.test(url)) return route.continue();
      if (!url.startsWith(FAKE)) { let h = url.slice(0, 60); try { h = new URL(url).host; } catch { /* tel quel */ } fremd.push(h); return route.abort(); }
      if (netz.aus) return route.abort("internetdisconnected");
      const pfad = url.replace(FAKE, "");
      if (pfad.startsWith("/rest/v1/planspiel_fassung")) gelesen.push({ wer: drole || "niemand", meth: r.method(), pfad: pfad.slice(0, 120) });
      let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    });
    const seite = async () => {
      const page = await ctx.newPage();
      page.wege = []; offen.push({ page, drole: drole || "niemand", stoerung });
      page.on("pageerror", (e) => stoerung.fehler.push((String(e) + " @ " + String((e && e.stack) || "").split("\n").slice(1, 3).map((z) => z.trim().replace(/https?:\/\/[^/]+/, "")).join(" ‹ ")).slice(0, 320)));
      page.on("console", (m) => { const t = m.text(); if (/Content Security Policy|Content-Security-Policy/i.test(t)) stoerung.csp.push("console: " + t.slice(0, 200)); });
      page.on("framenavigated", (f) => { if (f === page.mainFrame()) { const u = new URL(f.url()); page.wege.push(u.pathname + u.search); } });
      return page;
    };
    /** Ouvre l'app et connecte le compte (premier onglet du contexte). */
    const anmelden = async (page) => {
      await page.goto(APP, { waitUntil: "domcontentloaded" });
      const ziel = await page.waitForSelector("input[type=email], .side button", { timeout: 120000, state: "attached" });
      if (await ziel.evaluate((e) => e.tagName === "INPUT")) {
        const reiter = page.getByRole("button", { name: "Disposition", exact: true }); if (await reiter.count()) await reiter.first().click();
        await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
        await page.evaluate(() => document.querySelector("form button[type=submit]").click());
      }
      await page.waitForSelector(".side button", { timeout: 120000, state: "attached" });
      await warten(1500);
    };
    return { drole, ctx, seite, anmelden, stoerung };
  };
  const menueListe = (page) => page.evaluate(() => [...document.querySelectorAll(".side button")].map((x) => x.innerText.trim().split("\n")[0].trim()));
  const menue = async (page, name) => page.evaluate((n) => {
    const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0].trim() === n);
    if (!b) throw new Error("Menü fehlt: " + n + " — da: " + [...document.querySelectorAll(".side button")].map((x) => x.innerText.trim().split("\n")[0]).join(" | "));
    b.click();
  }, name);
  /** « Mein digitaler Zwilling » ouvert : la porte du Planspiel est là (clé concept:planspiel_1215 AN). */
  const ZWILLING = "Mein digitaler Zwilling";
  const zumZwilling = async (page) => {
    await menue(page, ZWILLING);
    await page.waitForSelector('[data-anker="planspiel-1215.tor"]', { timeout: 60000, state: "attached" });
  };
  const knopf = '[data-geste="planspiel-fassung-oeffnen"]';
  /** La page statique est construite : le voile « Die Stadt wird aufgebaut … » est retiré, l'adresse est propre. */
  const seiteSteht = (page, frist = 90000) => page.waitForFunction(() => location.pathname === "/planspiel-fassung/" && !location.search && !document.getElementById("laden") && !!document.getElementById("rahmen"), null, { timeout: frist });
  const stand = (page, frist = 60000) => page.waitForSelector('[data-anker="planspiel-fassung.laden"]:not([data-stand="laedt"])', { timeout: frist, state: "attached" }).then((e) => e.getAttribute("data-stand"));
  const bild = async (page, name) => { const f = path.join(bilder, name); await page.screenshot({ path: f }); aufnahmen.push(f); return f; };
  /** Les adresses parcourues, sans les réécritures sans rechargement (replaceState rend deux fois la même adresse). */
  const ohneDoppel = (wege) => wege.filter((w, i) => w !== wege[i - 1]);
  /** Revenu à l'app : la première adresse est « / » (elle écrit ensuite celle de sa vue d'accueil), connectée, plus aucun détour par la page. */
  const inDerApp = async (page) => {
    await page.waitForSelector(".side button", { timeout: 120000, state: "attached" });
    const w = ohneDoppel(page.wege);
    return w[0] === "/" && !w.some((x) => x.startsWith("/planspiel-fassung")) && (await page.locator("input[type=email]").count()) === 0;
  };
  const inOrdnung = (wege, soll) => { let i = 0; for (const w of wege) if (i < soll.length && w === soll[i]) i++; return i === soll.length; };

  let code = 0;
  try {
    // ── ① ② Leitung ────────────────────────────────────────────────
    const leitung = await nutzer("chefin");
    const p = await leitung.seite();
    await leitung.anmelden(p);
    const liste = await menueListe(p);
    pruefe("① l'app est ouverte, la Leitung connectée", liste.includes(ZWILLING), `${liste.length} entrées de menu`);
    await zumZwilling(p);
    pruefe("① clé planspiel:fassung_1223 AUS : pas de bouton", (await p.locator(knopf).count()) === 0);
    await schalter({ "planspiel:fassung_1223": "an" });
    await p.reload({ waitUntil: "domcontentloaded" });
    await p.waitForSelector(".side button", { timeout: 120000, state: "attached" });
    await warten(1500);
    await zumZwilling(p);
    await p.waitForSelector(knopf, { timeout: 60000, state: "visible" }).catch(() => null);
    const text = (await p.locator(knopf).count()) === 1 ? (await p.locator(knopf).innerText()).trim() : "";
    pruefe("② clé AN + Leitung : le bouton", text === "Neue Fassung des Planspiels öffnen", text || "absent");
    await bild(p, "app-knopf-1440.png");
    const kontrolliert = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!(r && r.active) && !!navigator.serviceWorker.controller; }).catch(() => false);
    pruefe("② le Service Worker de l'app tient l'onglet avant le clic", kontrolliert);
    p.wege.length = 0; gelesen.length = 0;
    await p.locator(knopf).click();
    await seiteSteht(p);
    pruefe("② aller-retour : page → route de chargement → page", inOrdnung(p.wege, ["/planspiel-fassung/", `/planspiel-fassung-laden?code=${CODE}`, "/planspiel-fassung/?von=laden"]), ohneDoppel(p.wege).join("  →  "));
    pruefe("② une seule lecture de la table, par la session de la Leitung", gelesen.length === 1 && gelesen[0].wer === "chefin" && gelesen[0].meth === "GET" && gelesen[0].pfad.includes(`fassung=eq.${CODE}`), gelesen.map((g) => `${g.wer} ${g.meth} ${g.pfad}`).join(" | "));
    const nach = await p.evaluate((k) => ({ paket: sessionStorage.getItem(k), schilder: document.querySelectorAll("#schilder > *").length, modi: document.querySelectorAll("#modi button").length,
      sw: !!navigator.serviceWorker.controller, titel: document.title, zurApp: (document.getElementById("zurApp") || {}).getAttribute ? document.getElementById("zurApp").getAttribute("href") : null }), SPEICHER);
    pruefe("② le paquet est retiré du sessionStorage après lecture", nach.paket === null);
    pruefe("② la ville est peuplée (enseignes et vues)", nach.schilder > 0 && nach.modi > 0, `${nach.schilder} enseignes, ${nach.modi} vues`);
    pruefe("② le Service Worker tient aussi la page statique", nach.sw);
    for (let i = 0; i < 40 && !p.workers().some((w) => /\/planspiel-fassung\/kern-[0-9a-z]+\.js$/.test(new URL(w.url()).pathname)); i++) await warten(250);
    const arbeiter = p.workers().map((w) => { try { const u = new URL(w.url()); return u.protocol + u.pathname; } catch { return w.url().slice(0, 40); } });
    pruefe("② le Worker part par URL (kern-<empreinte>.js), pas par blob", arbeiter.some((w) => /^http:\/planspiel-fassung\/kern-[0-9a-z]+\.js$/.test(w)) && !arbeiter.some((w) => w.startsWith("blob:")), arbeiter.join(" | "));
    await warten(2500);
    await bild(p, "seite-1440.png");
    // Plein écran : la page n'est pas dans une iframe et la Permissions-Policy de l'app ne nomme pas « fullscreen » ; prouvé par une vraie demande après un vrai clic (dans le vide de la barre du haut).
    await p.mouse.click(275, 31);
    const voll = await p.evaluate(async () => {
      const darf = document.fullscreenEnabled === true && window.top === window;
      try { await document.documentElement.requestFullscreen(); } catch (e) { return { darf, an: false, warum: String(e).slice(0, 120) }; }
      const an = document.fullscreenElement === document.documentElement; await document.exitFullscreen().catch(() => {}); return { darf, an, warum: "" };
    });
    pruefe("② le plein écran est permis à la page, et il s'ouvre", voll.darf && voll.an, voll.warum);

    // ── ③ 390 de large ─────────────────────────────────────────────
    await p.setViewportSize({ width: 390, height: 844 });
    p.wege.length = 0;
    await p.reload({ waitUntil: "domcontentloaded" });
    await seiteSteht(p);
    pruefe("③ rechargée à 390 : l'aller-retour se rejoue", inOrdnung(p.wege, ["/planspiel-fassung/", `/planspiel-fassung-laden?code=${CODE}`, "/planspiel-fassung/?von=laden"]), ohneDoppel(p.wege).join("  →  "));
    await warten(2500);
    await bild(p, "seite-390.png");
    await p.setViewportSize({ width: 1440, height: 900 });

    // ── ④ retour à l'app ───────────────────────────────────────────
    p.wege.length = 0;
    await p.locator("#zurApp").click();
    pruefe("④ « ‹ JOSAN » ramène à l'app, toujours connectée", (await inDerApp(p)) && nach.zurApp === "/", ohneDoppel(p.wege).join("  →  "));

    // ── ⑤ réseau lent ──────────────────────────────────────────────
    lage.bremse = { re: /^\/planspiel-fassung\/$/, ms: 3200 };
    p.wege.length = 0;
    await p.goto(APP + "planspiel-fassung/", { waitUntil: "domcontentloaded", timeout: 60000 });
    const lent = await seiteSteht(p).then(() => true, () => false);
    lage.bremse = null;
    pruefe("⑤ réseau lent (3,2 s) : la page, pas l'accueil de l'app", lent, ohneDoppel(p.wege).join("  →  "));

    // ── ⑥ ?von=laden sans paquet ──────────────────────────────────
    p.wege.length = 0;
    await p.goto(APP + "planspiel-fassung/?von=laden", { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => { const l = document.getElementById("laden"); return !!l && /konnten nicht geladen werden/.test(l.textContent || ""); }, null, { timeout: 30000 }).catch(() => null);
    await warten(1500);
    const ohne = await p.evaluate(() => ({ satz: (document.getElementById("laden") || { textContent: "" }).textContent, weg: location.pathname + location.search }));
    pruefe("⑥ ?von=laden sans paquet : une phrase, pas de boucle", /konnten nicht geladen werden/.test(ohne.satz) && ohne.weg === "/planspiel-fassung/?von=laden" && p.wege.length === 1, `${p.wege.length} navigation(s)`);

    // ── ⑦ un code sans lignes ──────────────────────────────────────
    await p.goto(APP + "planspiel-fassung-laden?code=ohne-zeilen-0000", { waitUntil: "domcontentloaded" });
    const s7 = await stand(p).catch(() => "?");
    const satz7 = await p.locator('[data-anker="planspiel-fassung.laden"]').innerText().catch(() => "");
    pruefe("⑦ un code sans lignes : « nicht freigegeben … »", s7 === "leer" && satz7.includes(SATZ_LEER), s7);
    p.wege.length = 0;
    await p.locator('[data-geste="planspiel-fassung-zurueck"]').click();
    pruefe("⑦ « Zurück zur App » ramène à l'app, toujours connectée", await inDerApp(p), ohneDoppel(p.wege).join("  →  "));

    // ── ⑧ réseau tombé, puis revenu ───────────────────────────────
    lage.aus = true; netz.aus = true;
    p.wege.length = 0;
    await p.goto(APP + "planspiel-fassung/", { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => null);
    const s8 = await stand(p, 45000).catch(() => "?");
    pruefe("⑧ réseau tombé : la page vient de sa copie, la route dit qu'elle n'a pas pu lire", s8 === "fehler" && inOrdnung(p.wege, ["/planspiel-fassung/", `/planspiel-fassung-laden?code=${CODE}`]), `${s8} ; ${ohneDoppel(p.wege).join("  →  ")}`);
    lage.aus = false; netz.aus = false;
    if (s8 === "fehler") {
      await p.locator('[data-geste="planspiel-fassung-nochmal"]').click();
      const wieder = await seiteSteht(p).then(() => true, () => false);
      pruefe("⑧ réseau revenu : « Noch einmal versuchen » finit l'aller-retour", wieder);
    } else pruefe("⑧ réseau revenu : « Noch einmal versuchen » finit l'aller-retour", false, "état « fehler » non atteint");
    pruefe("② … ⑧ aucune violation de la CSP (Leitung)", leitung.stoerung.csp.length === 0, leitung.stoerung.csp.slice(0, 3).join(" | "));
    pruefe("② … ⑧ aucune erreur de page (Leitung)", leitung.stoerung.fehler.length === 0, leitung.stoerung.fehler.slice(0, 3).join(" | "));
    await leitung.ctx.close();

    // ── ⑨ un profil du bureau qui n'est pas la Leitung ────────────
    const el = await nutzer("einsatzleiter");
    const q = await el.seite();
    await el.anmelden(q);
    await zumZwilling(q);
    await warten(1000);
    pruefe("⑨ einsatzleiter, clé AN : pas de bouton", (await q.locator(knopf).count()) === 0);
    gelesen.length = 0; q.wege.length = 0;
    await q.goto(APP + "planspiel-fassung/", { waitUntil: "domcontentloaded" });
    const s9 = await stand(q).catch(() => "?");
    const satz9 = await q.locator('[data-anker="planspiel-fassung.laden"]').innerText().catch(() => "");
    pruefe("⑨ einsatzleiter, adresse tapée : la RLS ne rend rien, « nicht freigegeben … »", s9 === "leer" && satz9.includes(SATZ_LEER) && gelesen.length === 1 && gelesen[0].wer === "einsatzleiter", `${s9} ; ${ohneDoppel(q.wege).join("  →  ")}`);
    pruefe("⑨ rien n'est resté dans le sessionStorage", (await q.evaluate((k) => sessionStorage.getItem(k), SPEICHER)) === null);
    await bild(q, "leer-1440.png");
    await q.setViewportSize({ width: 390, height: 844 });
    await warten(400);
    await bild(q, "leer-390.png");
    pruefe("⑨ aucune violation de la CSP, aucune erreur de page (einsatzleiter)", el.stoerung.csp.length === 0 && el.stoerung.fehler.length === 0, [...el.stoerung.csp, ...el.stoerung.fehler].slice(0, 3).join(" | "));
    await el.ctx.close();

    // ── ⑩ sans session ─────────────────────────────────────────────
    const niemand = await nutzer(null);
    const r = await niemand.seite();
    gelesen.length = 0;
    await r.goto(APP + "planspiel-fassung/", { waitUntil: "domcontentloaded" });
    await r.waitForSelector("input[type=email]", { timeout: 120000, state: "attached" }).catch(() => null);
    await warten(1500);
    pruefe("⑩ sans session : l'écran de connexion à « / », sans boucle, sans lecture", new URL(r.url()).pathname === "/" && (await r.locator("input[type=email]").count()) > 0 && gelesen.length === 0 && ohneDoppel(r.wege).join(" ") === `/planspiel-fassung/ /planspiel-fassung-laden?code=${CODE} /`, ohneDoppel(r.wege).join("  →  "));
    pruefe("⑩ aucune violation de la CSP, aucune erreur de page (sans session)", niemand.stoerung.csp.length === 0 && niemand.stoerung.fehler.length === 0, [...niemand.stoerung.csp, ...niemand.stoerung.fehler].slice(0, 3).join(" | "));
    await niemand.ctx.close();

    pruefe("aucun appel hors de la machine", fremd.length === 0, [...new Set(fremd)].slice(0, 6).join(" | "));
    if (pruefungen.some((x) => !x.ok)) code = 1;
  } catch (e) {
    log("ESSAI CASSÉ : " + String(e && e.stack ? e.stack : e).slice(0, 900));
    for (const o of offen) {   // où en était chaque onglet : adresse, chemin parcouru, ce que l'écran disait
      if (o.page.isClosed()) continue;
      const lage2 = await o.page.evaluate(() => ({ weg: location.pathname + location.search, laden: (document.getElementById("laden") || { textContent: null }).textContent,
        stand: (document.querySelector('[data-anker="planspiel-fassung.laden"]') || { getAttribute: () => null }).getAttribute("data-stand"), text: (document.body ? document.body.innerText : "").slice(0, 200) })).catch((x) => ({ fehler: String(x).slice(0, 120) }));
      log(`  onglet ${o.drole} : ${JSON.stringify(lage2)} ; chemin : ${o.page.wege.join("  →  ")} ; CSP : ${o.stoerung.csp.slice(0, 4).join(" | ")} ; erreurs : ${o.stoerung.fehler.slice(0, 4).join(" | ")}`);
      await o.page.screenshot({ path: path.join(bilder, `kaputt-${o.drole}.png`) }).catch(() => {});
    }
    code = 2;
  } finally {
    await browser.close().catch(() => {}); server.close(); await db.close().catch(() => {});
  }
  const bilan = { code, version: version.version, fassung: CODE, seite: seite ? "FASSUNG_SEITE" : "public/planspiel-fassung", gebaut, vert: pruefungen.filter((x) => x.ok).length, rouge: pruefungen.filter((x) => !x.ok).map((x) => x.name), bilder: aufnahmen };
  log(JSON.stringify(bilan));
  return { code, pruefungen, bilder: aufnahmen };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  lauf().then((r) => process.exit(r.code), (e) => { console.error("essai : " + String(e && e.message ? e.message : e)); process.exit(2); });
}
