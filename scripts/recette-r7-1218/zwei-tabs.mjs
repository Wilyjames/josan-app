// ============================================================
//  18.12.2026 · R7 (B) + (C) — DEUX ONGLETS À L'ÉCRAN, MÊME COMPTE, MÊME KASTEN (LISTE-RESTE-V2-1218 §3.G).
//  Ce que V2-RECETTE prouve déjà au niveau API (scripts/v2-recette-staging : R16/R18/R20, deux JWT) n'est pas
//  rejoué ici. Le trou : l'ÉCRAN. Deux onglets du même navigateur (même session), le Wochenplan réel, le champ
//  « Baustellen-Name » (kasten-titel, StabilesFeld spaetMs 400) du même Kasten.
//  Attendu : un seul effet ; l'autre onglet voit le conflit ; aucune perte silencieuse (juge : zwei-tabs-pruefung.mjs).
//  (C) : un onglet fermé avant l'envoi, puis pendant l'envoi (le serveur finit seul) ; on rouvre et on lit.
//
//  SEMAINE DE TEST SEULEMENT : 06.01-12.01.31 (2031), posée par la RPC plan_woche_schreiben (Kästen « R7 Kasten A »
//  et « R7 Kasten B »), choisie dans le sélecteur de semaine de l'écran. Avant toute frappe, l'écran doit montrer
//  CETTE semaine et CE Kasten — sinon arrêt (code 2), rien n'est tapé. À la fin, les titres sont remis
//  (la semaine 2031 reste, comme KW02-2031 de V2-RECETTE). plan:index n'est pas touché.
//
//  À SEC (--trocken) : vite DEV en mémoire (adresses Supabase factices), le double PostgREST/PGlite de la banque
//  r33 (scripts/r33/boot-bank : weltBauen + PgRest, toutes les migrations) — le SERVEUR, partagé par les onglets.
//  Pas de temps réel (le websocket ne fait que répondre) : l'onglet B a bien l'écran d'avant. Aucun réseau.
//  STAGING : https://josan-app-staging.josan-cockpit.workers.dev, compte de recette (temps réel actif).
//
//  ENVIRONNEMENT (staging seulement, jamais imprimé) : VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING,
//  RECETTE_ADMIN_EMAIL, RECETTE_ADMIN_PASSWORT. Variable manquante → code 3 et son NOM. Production refusée (code 2).
//
//  COMMANDES :
//    à sec   : node scripts/recette-r7-1218/zwei-tabs.mjs --trocken --sortie /tmp/recette-r7-1218/zwei-tabs-trocken
//    staging : node scripts/recette-r7-1218/zwei-tabs.mjs --sortie /tmp/recette-r7-1218/zwei-tabs-staging
//  Options : --faelle gleiches-feld,gleichzeitig,getrennt,zu-vor-senden,zu-im-flug
//  Code 0 = tout vert ; 1 = un cas pas vert ; 2 = garde ; 3 = variable manquante.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { zielPruefen, hostErlaubt, maskieren, STAGING_BASE } from "./ziel.mjs";
import { TEST_TAG, TITEL, FAELLE, SONDE, testWoche, titelVon, zurueckgesetzt, urteilFall, urteil, tabelle } from "./zwei-tabs-pruefung.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const TROCKEN = args.includes("--trocken");
const STEMPEL = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const SORTIE = path.resolve(opt("--sortie", path.join("/tmp", "recette-r7-1218", "zwei-tabs-" + STEMPEL)));
const FAKE = "https://bank.supabase.co";
const SB = TROCKEN ? FAKE : String(process.env.VITE_SUPABASE_URL_STAGING || "").replace(/\/+$/, "");
const ENV = TROCKEN ? {} : { admin: process.env.RECETTE_ADMIN_EMAIL, pw: process.env.RECETTE_ADMIN_PASSWORT, key: process.env.VITE_SUPABASE_KEY_STAGING };
const GEHEIM = [ENV.pw, ENV.key];
const log = (...t) => console.log(maskieren(t.join(" "), GEHEIM));
const raus = (code, grund) => { console.error(maskieren(grund, GEHEIM)); process.exit(code); };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const SCHALTER = String(opt("--schalter", "")).split(",").filter(Boolean).map((x) => x.split("=")).filter(([k, v]) => k && v);   // ROUGES R7-FIX : interrupteurs posés dans le monde À SEC (« clé=valeur », virgules)
const WAHL = String(opt("--faelle", FAELLE.map((f) => f.id).join(","))).split(",").filter((id) => FAELLE.some((f) => f.id === id));

{
  const rel = path.relative(ROOT, SORTIE);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) raus(2, `GARDE : la sortie ${SORTIE} est dans le dépôt — choisis un dossier hors dépôt.`);
  if (!TROCKEN) {
    const fehlt = [["VITE_SUPABASE_URL_STAGING", SB], ["VITE_SUPABASE_KEY_STAGING", ENV.key], ["RECETTE_ADMIN_EMAIL", ENV.admin], ["RECETTE_ADMIN_PASSWORT", ENV.pw]].filter(([, v]) => !v).map(([n]) => n);
    if (fehlt.length) raus(3, "variable d'environnement manquante : " + fehlt.join(", "));
    const z = zielPruefen({ base: STAGING_BASE, supabaseUrl: SB, trocken: false });
    if (!z.ok) raus(2, "GARDE : " + z.grund);
  }
  if (!WAHL.length) raus(2, "--faelle : " + FAELLE.map((f) => f.id).join(", "));
}

// ---------- le serveur : à sec le double PGlite, sur staging la RPC du compte de recette ----------
async function serverTrocken() {
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
    VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" });
  const { createServer } = await import("vite");
  const vite = await createServer({ root: ROOT, configFile: path.join(ROOT, "vite.config.js"), logLevel: "error",
    server: { host: "127.0.0.1", port: 0, hmr: false, allowedHosts: ["bank.staging.localhost"] } });
  await vite.listen();
  const port = vite.httpServer.address().port;
  const z = zielPruefen({ base: `http://127.0.0.1:${port}`, trocken: true });
  if (!z.ok) { await vite.close(); raus(2, "GARDE : " + z.grund); }
  const { weltBauen, KONTEN, PASSWORT } = await import("../r33/boot-bank/welt.mjs");
  const { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
  const { db } = await weltBauen({ log: (s) => log("[welt] " + s) });
  for (const [k, v] of SCHALTER) await db.query("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, v]);   // ROUGES R7-FIX : --schalter k=v (à sec seulement)
  const konto = KONTEN.find((k) => k.drole === "master");
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const rpc = (name, a) => db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify({ sub: konto.id, role: "authenticated" }), konto.id]);
    await tx.query("set local role authenticated");
    const namen = Object.keys(a);
    const r = await tx.query(`select public.${name}(${namen.map((n, i) => `${n} => $${i + 1}${typeof a[n] === "object" && a[n] !== null ? "::jsonb" : ""}`).join(", ")}) as r`,
      namen.map((n) => (typeof a[n] === "object" && a[n] !== null ? JSON.stringify(a[n]) : a[n])));
    return r.rows[0].r;
  });
  return { base: `http://bank.staging.localhost:${port}`, email: konto.email, pw: PASSWORT, rpc, rest, ende: () => vite.close() };
}

async function serverStaging() {
  const r = await fetch(`${SB}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: ENV.key, "content-type": "application/json" }, body: JSON.stringify({ email: ENV.admin, password: ENV.pw }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) raus(1, `connexion du compte de recette refusée (HTTP ${r.status})`);
  const jwt = j.access_token; GEHEIM.push(jwt);
  const rpc = async (name, a) => {
    const x = await fetch(`${SB}/rest/v1/rpc/${name}`, { method: "POST", headers: { apikey: ENV.key, Authorization: `Bearer ${jwt}`, "content-type": "application/json" }, body: JSON.stringify(a) });
    const t = await x.text(); if (!x.ok) throw new Error(`${name} HTTP ${x.status} ${t.slice(0, 160)}`);
    return t ? JSON.parse(t) : null;
  };
  return { base: STAGING_BASE, email: ENV.admin, pw: ENV.pw, rpc, rest: null, ende: async () => {} };
}

/** La semaine de test : créée si elle manque, sinon remise aux titres de départ. Rend les titres lus. */
async function vorbereiten(S) {
  let l = await S.rpc("plan_woche_lesen", { p_tag: TEST_TAG });
  if (!l || !l.woche) {
    const w = await S.rpc("plan_woche_schreiben", { p_tag: TEST_TAG, p_woche: testWoche(), p_gelesen: null });
    if (!w || w.ok !== true) throw new Error("Testwoche nicht anlegbar: " + JSON.stringify(w && { ok: w.ok, code: w.code }));
  } else if (TITEL.some((t, i) => titelVon(l.woche)[i] !== t)) {
    const w = await S.rpc("plan_woche_schreiben", { p_tag: TEST_TAG, p_woche: zurueckgesetzt(l.woche), p_gelesen: l.gelesen });
    if (!w || w.ok !== true) throw new Error("Testwoche nicht zurücksetzbar: " + JSON.stringify(w && { ok: w.ok, code: w.code }));
  }
  l = await S.rpc("plan_woche_lesen", { p_tag: TEST_TAG });
  return titelVon(l.woche);
}
const serverTitel = async (S) => titelVon((await S.rpc("plan_woche_lesen", { p_tag: TEST_TAG })).woche);

// ---------- le navigateur ----------
async function kontext(browser, S) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript(SONDE);
  const fremd = [];
  if (TROCKEN) {
    await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") a({});
    }));
  }
  await ctx.route("**/*", async (route) => {
    const q = route.request(); const url = q.url();
    if (url.startsWith(S.base)) return route.continue();
    if (TROCKEN && url.startsWith(FAKE)) {
      // le SERVEUR : il répond même si l'onglet est déjà fermé (le serveur tourne seul)
      let an; try { an = await S.rest.behandeln({ method: q.method(), url, headers: q.headers(), body: q.postData() }); } catch (e) { an = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      return route.fulfill({ status: an.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(an.headers || {}) }, body: an.body }).catch(() => {});
    }
    if (!TROCKEN && hostErlaubt(url, { base: S.base })) return route.continue();
    fremd.push(url.slice(0, 80)); return route.abort().catch(() => {});
  });
  return { ctx, fremd };
}

async function anmelden(page, S) {
  await page.goto(S.base + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 90000 });
  const welt = page.locator('[data-welt="disposition"]');
  if (await welt.count()) await welt.first().click(); else await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", S.email);
  await page.fill("input[type=password]", S.pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await warte(2500);
  const admin = page.getByRole("button", { name: /^Administrator/ }); if (await admin.count()) await admin.first().click();
}

/** Un onglet ouvert sur le Kasten `titel` de la semaine de test. Garde : la semaine et le Kasten doivent être les bons. */
async function aufKasten(ctx, S, titel) {
  const page = await ctx.newPage();
  await page.goto(S.base + "/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => [...document.querySelectorAll("nav button, nav a")].some((b) => /Disposition/.test(b.textContent)), null, { timeout: 90000 });
  await page.evaluate(() => { const b = [...document.querySelectorAll("nav button, nav a")].find((x) => /^\s*Disposition/.test(x.textContent) || /Wochenplan/.test(x.textContent)); if (b) b.click(); });
  const kachel = page.locator('[data-anker="zentrale.planung.plan"]');
  await kachel.first().waitFor({ timeout: 30000 }).catch(() => {});
  if (await kachel.count()) await kachel.first().click();
  const waehler = page.locator("button").filter({ hasText: /^KW \d+ · .*▾$/ });
  await waehler.first().click({ timeout: 30000 });
  await page.getByText(new RegExp(`KW \\d+ · ${TEST_TAG.replace(/\./g, "\\.")}`)).last().click({ timeout: 10000 });
  await warte(800);
  const kopf = await waehler.first().textContent().catch(() => "");
  if (!String(kopf).includes(TEST_TAG)) throw Object.assign(new Error(`GARDE : la semaine affichée n'est pas la semaine de test (${String(kopf).trim()})`), { garde: true });
  await page.locator(`[data-anker="wochenplan.zeile"][title="${titel}"]`).first().click({ timeout: 20000 });
  const feld = page.locator('[data-anker="kasten-titel"]').first();
  await feld.waitFor({ timeout: 20000 });
  const wert = await feld.inputValue();
  if (wert !== titel) throw Object.assign(new Error(`GARDE : le Kasten ouvert n'est pas « ${titel} » (« ${wert} »)`), { garde: true });
  const schreib = [];
  page.on("request", (q) => { if (/\/rest\/v1\/rpc\/plan_woche_schreiben/.test(q.url())) schreib.push(Math.round(performance.now())); });
  page.on("response", async (r) => { if (/\/rest\/v1\/rpc\/plan_woche_schreiben/.test(r.url())) { const t = await r.text().catch(() => ""); schreib.push(t.slice(0, 120)); } });
  return { page, feld, schreib };
}

const tippen = async (t, text, delay) => { await t.feld.click(); await t.feld.press("Control+a"); await t.page.keyboard.type(text, { delay }); };
const verlassen = (t) => t.feld.evaluate((el) => el.blur());
const meldungen = (page) => page.evaluate(() => (window.__r7tabs ? window.__r7tabs.meldungen.map((m) => m.t) : [])).catch(() => []);
const sichtbar = (t) => t.feld.inputValue().catch(() => null);
async function bisServer(S, i, text, ms = 10000) {
  const ende = Date.now() + ms;
  while (Date.now() < ende) { if ((await serverTitel(S))[i] === text) return true; await warte(250); }
  return false;
}
async function bild(page, name) { await page.screenshot({ path: path.join(SORTIE, name + ".png") }).catch(() => {}); }

// ---------- les cas ----------
async function fall(id, ctx, S) {
  const t0 = await vorbereiten(S);
  const s = STEMPEL.slice(11, 19);
  const A = `R7 A ${s}`, B = `R7 B ${s}`;
  if (id === "gleiches-feld" || id === "getrennt") {
    const kb = id === "getrennt" ? 1 : 0;
    const a = await aufKasten(ctx, S, t0[0]), b = await aufKasten(ctx, S, t0[kb]);
    const bTippt = tippen(b, B, 150);               // B tape lentement (toujours < 400 ms entre deux touches : rien ne part)
    await warte(300);
    await tippen(a, A, 20); await verlassen(a);     // A enregistre pendant la frappe de B
    const aDa = await bisServer(S, 0, A);
    await bTippt; const bVorBlur = await sichtbar(b); await verlassen(b); await warte(300); await bild(b.page, id + "-b-nach-verlassen"); await warte(4700);
    const e = { id, server: await serverTitel(S), aGespeichertVorB: aDa, bVorBlur, schreibAufrufe: { a: a.schreib, b: b.schreib },
      tabs: [{ name: "Tab A", kasten: 0, text: A, meldungen: await meldungen(a.page), sichtbar: await sichtbar(a) },
        { name: "Tab B", kasten: kb, text: B, meldungen: await meldungen(b.page), sichtbar: await sichtbar(b) }] };
    await bild(a.page, id + "-a"); await bild(b.page, id + "-b"); await a.page.close(); await b.page.close();
    return e;
  }
  if (id === "gleichzeitig") {
    const a = await aufKasten(ctx, S, t0[0]), b = await aufKasten(ctx, S, t0[0]);
    await tippen(a, A, 20); await tippen(b, B, 20);
    await Promise.all([verlassen(a), verlassen(b)]); await warte(6000);
    const e = { id, server: await serverTitel(S),
      tabs: [{ name: "Tab A", kasten: 0, text: A, meldungen: await meldungen(a.page), sichtbar: await sichtbar(a) },
        { name: "Tab B", kasten: 0, text: B, meldungen: await meldungen(b.page), sichtbar: await sichtbar(b) }] };
    await bild(a.page, id + "-a"); await bild(b.page, id + "-b"); await a.page.close(); await b.page.close();
    return e;
  }
  // (C) : l'onglet se ferme
  const a = await aufKasten(ctx, S, t0[0]);
  const text = id === "zu-vor-senden" ? `R7 zu ${s}` : `R7 Flug ${s}`;
  let flugGesehen = null;
  if (id === "zu-vor-senden") {
    await tippen(a, text, 10);                      // < 400 ms après la dernière touche : l'envoi n'est pas encore parti
    await a.page.close({ runBeforeUnload: true });
  } else {
    await tippen(a, text, 10);
    const flug = a.page.waitForRequest((q) => /\/rest\/v1\/rpc\/plan_woche_schreiben/.test(q.url()) && q.method() === "POST", { timeout: 8000 }).then(() => true, () => false);
    await verlassen(a);
    flugGesehen = await flug;
    await a.page.close({ runBeforeUnload: true });  // la requête est partie : le serveur finit seul
  }
  await warte(4000);
  // ROUGES R7-FIX (règle COORD 22:15) : APRÈS la réouverture — un onglet fermé ne peut rien envoyer, ce qu'il a déposé part
  // au chargement suivant. On rouvre, on attend le serveur (au plus 20 s), on lit le serveur PUIS l'écran de l'onglet rouvert.
  const vorher = await serverTitel(S);
  const wieder = await aufKasten(ctx, S, vorher[0]).catch((e) => { if (e.garde) throw e; return null; });
  if (wieder) { await bisServer(S, 0, text, 20000); await warte(3000); }
  const server = await serverTitel(S);
  const e = { id, server, flugGesehen, tabs: [{ name: "Tab A", kasten: 0, text, meldungen: [], sichtbar: null }], wiederOffen: { sichtbar: wieder ? await sichtbar(wieder) : null } };
  if (wieder) { await bild(wieder.page, id + "-wieder"); await wieder.page.close(); }
  if (id === "zu-im-flug" && !flugGesehen) e.server = null;   // la requête n'est jamais partie : cas non mesuré
  return e;
}

async function main() {
  fs.mkdirSync(SORTIE, { recursive: true });
  const { chromium } = await import("playwright");
  const S = TROCKEN ? await serverTrocken() : await serverStaging();
  const browser = await chromium.launch({ args: TROCKEN ? ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] : ["--no-sandbox"] });
  const urteile = []; const roh = []; let garde = null; let fremd = [];
  try {
    const k = await kontext(browser, S); fremd = k.fremd;
    const p = await k.ctx.newPage(); await anmelden(p, S); await p.close();
    for (const id of WAHL) {
      log(`— ${id}`);
      let e;
      try { e = await fall(id, k.ctx, S); } catch (err) { if (err.garde) { garde = err.message; break; } e = { id, server: null, fehler: String(err.message || err).slice(0, 300) }; }
      roh.push(e); const u = urteilFall(e); urteile.push(u); log(`  ${u.stufe} · ${u.befund}`);
    }
  } finally {
    await vorbereiten(S).catch((e) => log("Zurücksetzen fehlgeschlagen: " + e.message));
    await browser.close(); await S.ende();
  }
  if (garde) { fs.writeFileSync(path.join(SORTIE, "ergebnis.json"), maskieren(JSON.stringify({ garde }, null, 2), GEHEIM)); raus(2, garde); }
  const g = urteil(urteile.filter((u) => WAHL.includes(u.id)).concat(FAELLE.filter((f) => !WAHL.includes(f.id)).map((f) => ({ id: f.id, ok: true, stufe: "gruen", befund: "nicht gewählt" }))));
  const aus = { stempel: STEMPEL, modus: TROCKEN ? "trocken" : "staging", woche: TEST_TAG, faelle: WAHL, roh, urteile, gruen: g.gruen, fremdeHosts: fremd.slice(0, 20) };
  fs.writeFileSync(path.join(SORTIE, "ergebnis.json"), maskieren(JSON.stringify(aus, null, 2), GEHEIM));
  const md = `# R7 (B)+(C) · Zwei Tabs · ${aus.modus} · ${STEMPEL}\n\nTestwoche ${TEST_TAG}. Zurückgesetzt am Ende.\n\n${tabelle(urteile)}\n`;
  fs.writeFileSync(path.join(SORTIE, "rapport.md"), maskieren(md, GEHEIM));
  log(tabelle(urteile)); log(`Ausgabe: ${SORTIE}`);
  process.exitCode = g.gruen ? 0 : 1;
}

main().catch((e) => { console.error(maskieren(String((e && e.stack) || e), GEHEIM)); process.exitCode = 1; });
