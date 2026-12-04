// ============================================================
//  M10-C2 (04.12.2026) · OFFENBACH — LE MONDE DU BANC CHROMIUM DE BOUT EN BOUT.
//  Gabarit : src/__tests__/hotfix-ln-papier-3-1113/sicht/rendu-lnp3.mjs (app CONSTRUITE servie sur 127.0.0.1,
//  monde PGlite scripts/r33/boot-bank/welt.mjs = TOUTES les migrations + un compte par rôle, double PostgREST).
//  Tout ce qui n'est ni l'app locale ni le double est ABANDONNÉ et compté (`fremd`) : aucune requête ne quitte
//  127.0.0.1. L'edge function `ln-mail` (Microsoft Graph) n'existe pas ici : elle est SIMULÉE par `edge` (donné par
//  le banc) — jamais un envoi réel, jamais un secret.
//
//  DONNÉES INVENTÉES SEULEMENT : 4 projets « BS TEST … » de la FORME des 4 projets posés en prod le 04.12 par
//  scripts/daten/offenbach-projekte-anlegen.mjs (Kunde « Infrago », ln_modus infrago_buero, 1 Los de 17 positions),
//  avec des numéros de projet, des prix et des quantités inventés ; les personnes sont celles de demoData (inventées).
//  Comme en prod au 04.12 : ni lettre LN, ni case « Nachtrag-Modell », ni budget par Los (gestes de la Leitung).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

export const FAKE = "https://bank.supabase.co";
export const HOST = "bank.staging.localhost";
export { KONTEN };

/** Les clés que le journal des poses (bus, CMP-PAIE-1122, 03.12–04.12) dit AN en prod pour ce circuit. */
export const SCHLUESSEL_PROD = Object.freeze({
  "ln:projekt_buero_1203": "an", "ln:mail_ms_1203": "an", "auth:einladung_ms_1203": "an",
  "projekte:nachtrag_modell_1203": "an", "projekte:nachtrag_motiv_server_1203": "an",
  "plan:sakra_gsmr_auto_1203": "an", "ln:struktur_1203": "an", "projekte:nachtrag_tracker": "an",
});

/** Les 17 positions du LV (structure de docs/NACHTRAG-TRACKER-SPEC.md §2.2) ; PRIX ET QUANTITÉS INVENTÉS. */
const LV = [
  ["01.01.0010", "h", "Einsatz Sicherungsaufsicht", 20, 1000], ["01.01.0020", "ZSS", "Zulage Sicherungsaufsicht, Nebenkosten", 10, 100],
  ["01.01.0030", "h", "Zulage Sicherungsaufsicht, Nachtarbeit", 2, 300], ["01.01.0040", "h", "Zulage Sicherungsaufsicht, Sonntag", 3, 100],
  ["01.01.0050", "h", "Zulage Sicherungsaufsicht, gesetzlicher Feiertag", 20, 50], ["01.02.0010", "h", "Einsatz Sicherungspersonal", 15, 800],
  ["01.02.0020", "ZSS", "Zulage Sicherungspersonal, Nebenkosten", 10, 80], ["01.02.0030", "h", "Zulage Sicherungspersonal, Nachtarbeit", 2, 200],
  ["01.02.0040", "h", "Zulage Sicherungspersonal, Sonntag", 3, 80], ["01.02.0050", "h", "Zulage Sicherungspersonal, Feiertag", 15, 40],
  ["03.01.0010", "St", "Schutzhaltsignal (Sh2), auf- und abbauen", 5, 10], ["03.01.0020", "d", "Schutzhaltsignal (Sh 2), vorhalten und betreiben", 1, 100],
  ["03.01.0030", "St", "Schutzhaltsignal (Sh 2), umsetzen", 1, 20], ["03.01.0040", "St", "Schutzhaltsignal (Sh 2), außer/in Betrieb setzen", 2, 10],
  ["03.02.0010", "ZSS", "Zulage Bahnerdungsberechtigter", 10, 50], ["03.02.0020", "d", "Erdungsvorrichtung", 5, 50],
  ["03.02.0030", "d", "zusätzliches Erdungsseil einsetzen", 3, 50],
].map(([nr, einheit, text, preis, mengeLV]) => ({ nr, kurztext: `[${einheit}] ${text}`, einheit, preis, mengeLV, mengeNT: 0 }));
export const LV_NETTO = LV.reduce((s, p) => s + p.preis * p.mengeLV, 0);

/** 4 projets inventés ; les mots Frankfurt / Kaiserlei / Ledermuseum / Marktplatz font proposer F / K / L / M (lnNummer.js). */
export const PROJEKTE = Object.freeze([
  { pnr: "G990000010", titel: "BS TEST Frankfurt-Probe", kurz: "Los 010", buchstabe: "F" },
  { pnr: "G990000011", titel: "BS TEST Kaiserlei-Probe", kurz: "Los 011", buchstabe: "K" },
  { pnr: "G990000012", titel: "BS TEST Ledermuseum-Probe", kurz: "Los 012", buchstabe: "L" },
  { pnr: "G990000013", titel: "BS TEST Marktplatz-Probe", kurz: "Los 013", buchstabe: "M" },
]);
const ZEITRAUM = { von: "2026-12-01", bis: "2027-12-31" };
export const projektId = (pnr) => `banc-${pnr.toLowerCase()}`;
export function projektEintrag(p) {
  return {
    id: projektId(p.pnr), titel: p.titel, kunde: "Infrago", pnr: p.pnr, shareId: "", sap: "", anrs: [],
    zeitraum: { ...ZEITRAUM }, budget: { gesamt: 0 }, preise: {}, sollStunden: {}, sollMaterial: [], sollPersonal: "", anforderungen: "",
    angelegt: "2026-12-04T11:35:00.000Z", von_wem: null, ln_modus: "infrago_buero",
    vertrag: { auftraggeber: "Testbahn Infra AG", vergabeNr: "99TST00001", massnahme: "Banc Probe - Musterstadt" },
    lose: [{ id: `los_${p.pnr}`, projektNr: p.pnr, titel: p.titel, kurz: p.kurz, zeitraum: { ...ZEITRAUM }, bestellNr: "",
      positionen: LV.map((x) => ({ ...x })), abrufe: [], rechnungsSchluessel: [] }],
  };
}

const pad = (n) => String(n).padStart(2, "0");
/** Le tag « TT.MM-TT.MM.JJ » de la semaine du jour donné (même règle que welt.mjs). */
export function wochenTagVon(tag = new Date()) {
  const mo = new Date(tag.getFullYear(), tag.getMonth(), tag.getDate() - ((tag.getDay() + 6) % 7));
  const so = new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + 6);
  return { tag: `${pad(mo.getDate())}.${pad(mo.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`, montag: mo };
}

/** Un Kasten du plan (forme packWeek) pour un projet : Mo–Fr 06:00–14:30, 1 Sicherungsaufsicht + 2 Sicherungsposten.
 *  `mitPnr` false = le Kasten existe SANS Projekt-Nr. (l'Einsatzleitung la saisit à l'écran pendant le banc). */
export function kasten(p, { tage = [0, 1, 2, 3, 4], mitPnr = true, nr = 0 } = {}) {
  const leer = () => ["", "", "", ""];
  const zeile = (funktion, name) => Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? [funktion, name, name, ""] : leer()));
  return {
    a: "Bahnhof Musterstadt " + (nr + 1), rn: "", t: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? p.titel : "")),
    d: Array.from({ length: 7 }, (_, d) => (tage.includes(d)
      ? ["06:00-14:30", "Infrago", "", "", "", "", "", "", "", "", mitPnr ? p.pnr : "", "", "", `banc-${p.pnr}-${d}`]
      : ["", "", "", "", "", "", "", "", "", "", "", "", "", `banc-${p.pnr}-${d}`])),
    p: [zeile("150 SA", "Arvid Brachfeld"), zeile("100 SI", "Enno Sandmark"), zeile("100 SI", "Linus Tannreich")], m: [],
  };
}

export function bauen(dist, wurzel) {
  if (fs.existsSync(path.join(dist, "index.html"))) return false;
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", dist, "--emptyOutDir"], { cwd: wurzel, stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
  return true;
}

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".pdf": "application/pdf", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".woff2": "font/woff2" };

/** Le monde + le serveur de l'app construite + Chromium. `edge(name, { sub, konto, body, db })` simule une edge function. */
export async function weltStarten({ dist, schluessel = SCHLUESSEL_PROD, projekte = PROJEKTE, plan = null, planTag = null, edge = null, log = () => {} } = {}) {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(dist, p);
    if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({ log });
  // PostgREST rend une colonne `date` telle quelle (« 2026-11-23 ») ; PGlite en ferait un Date JS (→ « 2026-11-23T00:00:00.000Z »).
  db.parsers = { ...db.parsers, 1082: (x) => x };
  const kv = async (key, wert) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 900000)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(wert)]);
  const kette = (fn) => { const k = db.__kette || Promise.resolve(); const p = k.then(fn, fn); db.__kette = p.catch(() => {}); return p; };   // une seule connexion : la file de la base
  const kvLesen = async (key) => { const r = (await kette(() => db.query("select value from public.app_state where key = $1", [key]))).rows[0]; if (!r) return null; return typeof r.value === "string" ? JSON.parse(r.value) : r.value; };
  const sqlLesen = async (text, params = []) => (await kette(() => db.query(text, params))).rows;
  /** SQL sous l'identité d'un compte (rôle authenticated, RLS et droits de colonne actifs) : { ok, rows } ou { ok: false, code, message }. */
  const sqlAls = (drole, text, params = []) => kette(async () => {
    const konto = KONTEN.find((k) => k.drole === drole);
    try {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto.id, role: "authenticated" })]);
      await db.exec("set role authenticated");
      return { ok: true, rows: (await db.query(text, params)).rows };
    } catch (e) { return { ok: false, code: e.code || null, message: String(e.message || e).slice(0, 300) }; }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  });
  if (schluessel) await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(schluessel)]);
  // les projets : à la fin de la liste du monde (vide dans demoData), sans rien d'autre
  const liste = (await kvLesen("state:projekte")) || [];
  await kv("state:projekte", [...(Array.isArray(liste) ? liste : []), ...projekte.map(projektEintrag)]);
  // le plan : les Kästen du banc ajoutés à UNE semaine du monde (`planTag`, défaut : la semaine courante), par les VRAIES
  // RPC du plan (plan_woche_lesen puis plan_woche_schreiben, comme l'app : la semaine relue fait foi) + la copie KV
  const tag = planTag || wochenTagVon(new Date()).tag;
  /** Ajoute des Kästen à la semaine `t` par les VRAIES RPC du plan, sous l'identité du master : plan_woche_lesen, puis
   *  plan_woche_schreiben avec les EMPREINTES relues (`gelesen`), puis la copie KV `plan:week:<t>` de la semaine relue. */
  const planSchreiben = async (kaesten, t = tag) => {
    const master = KONTEN.find((k) => k.drole === "master");
    const ausfuehren = async () => {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
      await db.exec("set role authenticated");
      try {
        const g = (await db.query("select public.plan_woche_lesen($1) as r", [t])).rows[0].r;
        const gelesen = g && g.woche ? g.woche : g;
        if (!gelesen || !Array.isArray(gelesen.blocks)) throw new Error("plan_woche_lesen(" + t + "): " + JSON.stringify(g).slice(0, 200));
        const neu = { ...gelesen, blocks: [...gelesen.blocks, ...kaesten] };
        // p_gelesen = les EMPREINTES rendues par la lecture (`gelesen` : struktur + bloecke), pas la semaine (sinon struktur_geaendert)
        const r = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [t, JSON.stringify(neu), JSON.stringify(g && g.gelesen ? g.gelesen : null)])).rows[0].r;
        if (!(r && r.ok)) throw new Error("plan_woche_schreiben: " + JSON.stringify(r).slice(0, 300));
        const nach = (await db.query("select public.plan_woche_lesen($1) as r", [t])).rows[0].r;
        await db.exec("reset role");
        await kv("plan:week:" + t, nach && nach.woche ? nach.woche : nach);
        return nach && nach.woche ? nach.woche : nach;
      } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    };
    // PGlite n'a qu'une connexion : passer par la file de la base (même mécanique que PgRest.seriell / l'edge simulée)
    const k = db.__kette || Promise.resolve(); const p = k.then(ausfuehren, ausfuehren); db.__kette = p.catch(() => {}); return p;
  };
  if (plan && plan.length) await planSchreiben(plan, tag);
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-dev-shm-usage", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const rufe = [];      // tous les appels RPC / edge, dans l'ordre : { wer, art, name, body }
  const fremdAlle = []; // tout ce qui a voulu quitter 127.0.0.1 (abandonné)

  async function anmelden(drole, { breite = 1280, hoehe = 900, dunkel = false } = {}) {
    const konto = KONTEN.find((k) => k.drole === drole);
    if (!konto) throw new Error("pas de compte " + drole);
    const rest = new PgRest(db, nutzer);
    const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, serviceWorkers: "block", colorScheme: dunkel ? "dark" : "light", deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const fremd = []; const konsole = [];
    page.on("console", (m) => { const t = m.text(); if (m.type() === "error") konsole.push(t.slice(0, 300)); if (t.startsWith("[planFolger]")) konsole.push(t.slice(0, 400)); });
    page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 300)));
    await ctx.routeWebSocket(/.*/, (ws) => {
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
        else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
      });
    });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(APP.slice(0, -1)) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 140)); fremdAlle.push(url.slice(0, 140)); return route.abort(); }
      const u = new URL(url);
      if (r.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" }, body: "" });
      if (u.pathname.startsWith("/functions/v1/")) {
        const name = u.pathname.slice(14); let body = null; try { body = JSON.parse(r.postData() || "null"); } catch { body = null; }
        rufe.push({ wer: drole, art: "edge", name, body });
        let a = { status: 404, body: { message: "edge non simulée" } };
        if (edge) { try { a = await edge(name, { sub: rest.subAus(r.headers().authorization || ""), konto, body, db }); } catch (e) { a = { status: 500, body: { message: String(e && e.message || e) } }; } }
        return route.fulfill({ status: a.status || 200, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify(a.body) });
      }
      // Le double PostgREST ne sait pas les sélections imbriquées ; la SEULE de ce circuit est celle du badge d'envoi
      // (LnVersandBadge : ln_mail_versand_ln?select=version,ln_mail_versand(status,gesendet_am)&dok_id=eq.<id>). Elle est
      // jouée ici en SQL sous le rôle du compte (les RLS des deux tables jugent), rendue dans la forme de PostgREST.
      if (r.method() === "GET" && u.pathname === "/rest/v1/ln_mail_versand_ln" && /ln_mail_versand\(/.test(u.searchParams.get("select") || "")) {
        const dok = String(u.searchParams.get("dok_id") || "").replace(/^eq\./, "");
        let zeilen = [], status = 200;
        try { zeilen = await rest.alsKonto(rest.subAus(r.headers().authorization || ""), async (tx) => (await tx.query(
          `select l.version, case when v.id is null then null else json_build_object('status', v.status, 'gesendet_am', v.gesendet_am) end as ln_mail_versand
             from public.ln_mail_versand_ln l left join public.ln_mail_versand v on v.id = l.versand_id where l.dok_id = $1`, [dok])).rows); }
        catch (e) { status = 403; zeilen = { message: String(e && e.message || e) }; }
        return route.fulfill({ status, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify(zeilen) });
      }
      if (u.pathname.startsWith("/rest/v1/rpc/")) { let body = null; try { body = JSON.parse(r.postData() || "null"); } catch { body = null; } rufe.push({ wer: drole, art: "rpc", name: u.pathname.slice(13), body }); }
      let antwort;
      try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      if (antwort.status >= 400 && u.pathname.startsWith("/rest/v1/rpc/")) rufe[rufe.length - 1].fehler = String(antwort.body).slice(0, 300);
      await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
    });
    await page.goto(APP, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    if (drole !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 });
    return { ctx, page, fremd, konsole, konto, rest, drole, breite };
  }
  const schliessen = async () => { await browser.close().catch(() => {}); await new Promise((r) => server.close(r)); await db.close().catch(() => {}); };
  return { db, APP, browser, anmelden, schliessen, rufe, fremdAlle, kvLesen, sqlLesen, sqlAls, kv, tag, planSchreiben };
}
