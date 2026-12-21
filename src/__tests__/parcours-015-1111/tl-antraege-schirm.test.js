// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) pour les DEUX cas du
// domaine antraege : F5 (plus d'appel `ma_status_lesen` sans schreiben.plan — checkinStatus.js statusLesenFuer) et
// F6 (le champ dit « Tausch & Vorschuss suchen » — SonstigeAntraegeBereich.jsx). Banc repris de a/parcours-015-1111
// (tl-antraege-schirm.rouge.test.js) : même harnais, mêmes assertions pour F5 et F6. Les cas F1 (écran), F2, F3, F7,
// F8, F9 appartiennent à d'autres fenêtres (App.jsx, abwesenheit) : ils restent dans le banc rouge de leur branche.
// ============================================================
//  PARCOURS 015 (11.11.2026) · Teamleiter · Anträge — le banc d'ÉCRAN.
//
//  Le build de production RÉEL (vite build, Supabase factice
//  https://bank.supabase.co), le monde de banc PGlite de la boot-bank
//  (scripts/r33/boot-bank : toutes les migrations, RLS par compte), un vrai
//  Chromium au téléphone (390 × 844), le compte p-rolle-teamleiter@bank.test.
//  Tout appel hors 127.0.0.1 / bank.supabase.co est coupé. Rien n'atteint
//  Staging ni la Prod.
//
//  F2 — « ☎ Abwesenheit erfassen » : le formulaire est offert au Teamleiter ;
//       Mitarbeiter + Krankmeldung + von/bis + « Erfassen » → rien n'est
//       écrit, AUCUN message, une erreur non rattrapée (pageerror « Keine
//       Berechtigung … Abwesenheiten »). La saisie part dans le vide.
//  F1 — « Genehmigen » d'un Mitarbeitergespräch : même silence (banc module :
//       tl-gespraech-entscheiden.rouge.test.js).
//  F3 — Lage › Jetzt erledigen : « Anträge entscheiden N » compte toute
//       demande VISIBLE ; le Teamleiter ne peut en décider aucune.
//  F5 — chaque ouverture d'Anträge appelle `ma_status_lesen` (droit
//       schreiben.plan) : 403 et erreur console chez le Teamleiter.
//  F6 — la recherche « Anträge durchsuchen » ne cherche que Tausch/Vorschuss :
//       « Keine Treffer für „Hellmann“ » sous trois Anträge de Hellmann.
//
//  F7 — Abwesenheiten : « Heute abwesend » ne change pas de jour à minuit —
//       l'écran resté ouvert le 20.11 à 00:02 nomme encore l'absent du 19.11
//       (AbwesenheitenView.jsx l.489-497 : `heute: new Date()` figé dans un
//       useMemo sans le jour dans ses dépendances).
//
//  F8 — Abwesenheiten (Übersicht, téléphone) : « · 1 Tage » (AbwesenheitenView
//       l.63) — au singulier, « 1 Tag ».
//  F9 — Zeiterfassung › « Abwesenheit über einen Zeitraum » : la boîte
//       s'ouvre sous l'icône 🗑 et un bouton rouge (FrageHost : `gefahr` vaut
//       vrai par défaut) alors qu'elle n'efface rien.
//
//  Sans navigateur dans le conteneur, le banc le dit et se tait (modèle
//  ext11.ma-mobil-390.test.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import os from "node:os";
import path from "node:path";
import { FAUX_URL, FAUX_KEY, istFalscheAdresse } from "../../../scripts/lib/banc-ohne-prod.mjs";
import crypto from "node:crypto";
import http from "node:http";
import process from "node:process";
import { execSync } from "node:child_process";
import { gardeP015, viteBin, bauUmgebung } from "./_garde-p015.mjs";   // 12.11 · garde p099 (M1.ba-02) : sous lanceur-sur.sh seulement, sans VITE_SUPABASE_*

const ROOT = process.cwd();
// zéro rouge (FAUTE A.u-app1 18:16Z) : le build en cache se lisait par son seul nom — celui d'un AUTRE arbre était rejoué.
// Le dossier porte désormais l'empreinte de ce que vite construit (sources hors bancs, public, recette) : un arbre, un build.
const empreinte = () => {
  const h = crypto.createHash("sha256");
  const lauf = (rel) => {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) return;
    if (fs.statSync(abs).isDirectory()) {
      for (const n of fs.readdirSync(abs).sort()) if (n !== "__tests__" && !/\.test\.[cm]?[jt]sx?$/.test(n)) lauf(path.join(rel, n));
      return;
    }
    h.update(rel + "\0"); h.update(fs.readFileSync(abs)); h.update("\0");
  };
  for (const r of ["src", "public", "index.html", "vite.config.js", "package.json", "package-lock.json"]) lauf(r);
  return h.digest("hex").slice(0, 16);
};
const DIST = path.join(os.tmpdir(), "parcours-015-antraege-dist-" + empreinte());
const FAKE = "https://bank.supabase.co";
// 12.11.2026 (M1.ba-14, garde navigateur, modèle p047/p099) : plus de Chromium COMPLET (chemin de lancement explicite) — le headless-shell
// par défaut de Playwright ; le build ne reçoit AUCUNE VITE_SUPABASE_* du conteneur (la prod et les anciennes aux adresses MORTES de banc-ohne-prod : sinon src/supabase.js garde la prod écrite en dur comme repli ; la staging au faux hôte), et un dist n'est
// réutilisé que s'il porte la marque de ce build-là (un dist plus ancien, bâti avec les adresses du conteneur, est jeté).
let browser = null, server = null, db = null, KONTEN = null, PASSWORT = null, PgRest = null, APP = "", grund = "";

async function bauen() {
  const MARKE = path.join(DIST, ".bank-ohne-container-env-prod-tot");
  if (fs.existsSync(path.join(DIST, "index.html")) && fs.existsSync(MARKE)) return;
  fs.rmSync(DIST, { recursive: true, force: true });
  // Même recette que la boot-bank (scripts/r33/boot-bank/bank.mjs) : un vite build hors du processus de banc.
  execSync(`${JSON.stringify(viteBin(ROOT))} build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, {   // train 36 : vite LOCAL (test -x), plus de lanceur de paquets cwd: ROOT, stdio: ["ignore", "ignore", "inherit"],
    env: bauUmgebung({ ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^VITE_SUPABASE_/.test(k))), VITE_SUPABASE_URL_PRODUKTION: FAUX_URL, VITE_SUPABASE_KEY_PRODUKTION: FAUX_KEY, VITE_SUPABASE_URL: FAUX_URL, VITE_SUPABASE_KEY: FAUX_KEY, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" }) });   // train 36 : proxys d'outils retirés, piège gardé, NODE_USE_ENV_PROXY=1
  fs.writeFileSync(MARKE, "bâti sans les VITE_SUPABASE_* du conteneur\n");
}

async function sitzung(drole, { uhr = null } = {}) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  if (uhr) await ctx.clock.install({ time: new Date(uhr) });
  const log = { fehler: [], antworten: [] };
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    a(event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) } : {}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    log.antworten.push({ pfad: new URL(url).pathname, status: a.status });
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => log.fehler.push(String(e && e.message)));
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  return { page, ctx, log };
}

const antraegeLesen = async () => JSON.parse((await db.query("select value from public.app_state where key = 'state:antraege'")).rows[0].value);

beforeAll(async () => {
  gardeP015();   // REFUS avant tout build et tout navigateur (le fichier rougit, la raison est nommée)
  await bauen();
  ({ KONTEN, PASSWORT } = await import("../../../scripts/r33/boot-bank/welt.mjs"));
  ({ PgRest } = await import("../../../scripts/r33/boot-bank/pgrest.mjs"));
  const { weltBauen } = await import("../../../scripts/r33/boot-bank/welt.mjs");
  ({ db } = await weltBauen({}));
  // Un Mitarbeitergespräch déposé par un Mitarbeiter (comme le fait la MA-App, typ gespraech).
  const liste = await antraegeLesen();
  // F7 : un Urlaub accordé pour le SEUL 19.11.2026 (erfunden).
  liste.push({ id: "p015-u1", typ: "urlaub", status: "genehmigt", name: "Arvid Brachfeld", von: "2026-11-19", bis: "2026-11-19", erstellt: "2026-11-01T08:00:00.000Z", entschieden: "2026-11-02T08:00:00.000Z" });
  liste.push({ id: "p015-g1", typ: "gespraech", status: "eingereicht", name: "Enno Sandmark", von: "2026-11-12", bis: "2026-11-12", erstellt: new Date().toISOString() });
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:antraege'", [JSON.stringify(liste)]);
  const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json" };
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}/`;
  const { chromium } = await import("playwright");
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
}, 300000);

afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); if (db) await db.close().catch(() => {}); });

const ohne = () => { if (!browser) { console.warn("[parcours-015] übersprungen: " + grund); return true; } return false; };

describe("Parcours 015 · Teamleiter · écran Anträge (téléphone) — cas du domaine antraege", () => {
  it("garde : le dist ne porte aucune valeur VITE_SUPABASE_* du conteneur", () => {
    expect(fs.existsSync(path.join(DIST, ".bank-ohne-container-env-prod-tot")), "dist sans la marque de ce build").toBe(true);
    const werte = Object.entries(process.env).filter(([k, v]) => /^VITE_SUPABASE_/.test(k) && v && v.length > 3 && v !== FAUX_KEY && !(/_URL/.test(k) && istFalscheAdresse(v))).map(([, v]) => v);   // les valeurs mortes (banc-ohne-prod) ne comptent pas
    const dateien = []; const lauf = (d) => { for (const n of fs.readdirSync(d)) { const f = path.join(d, n); if (fs.statSync(f).isDirectory()) lauf(f); else if (/\.(js|html|json|webmanifest)$/.test(n)) dateien.push(f); } };
    lauf(DIST);
    expect(dateien.length, "dist vide").toBeGreaterThan(0);
    const treffer = dateien.filter((f) => { const t = fs.readFileSync(f, "utf8"); return werte.some((v) => t.includes(v)); });
    expect(treffer, "une valeur VITE_SUPABASE_* du conteneur est dans le dist").toEqual([]);
  });

  it("F5 · ouvrir Anträge ne déclenche aucun refus serveur (403) chez le Teamleiter", async () => {
    if (ohne()) return;
    const { page, ctx, log } = await sitzung("teamleiter");
    log.antworten.length = 0;
    await page.getByText(/Anträge entscheiden|Offene Anträge|Keine Anträge offen/).first().click();   // u-app1-d : P015-F3 — la Lage du Teamleiter dit « Offene Anträge » (il ne décide pas) ; même ligne, même lien
    await page.waitForSelector('[data-anker="antr"]');
    await page.waitForTimeout(2000);
    const refus = log.antworten.filter((a) => a.status >= 400).map((a) => `${a.status} ${a.pfad}`);
    await ctx.close();
    expect(refus).toEqual([]);
  }, 180000);

  it("F6 · « Anträge durchsuchen » trouve les Anträge affichés juste au-dessus", async () => {
    if (ohne()) return;
    const { page, ctx } = await sitzung("teamleiter");
    await page.getByText(/Anträge entscheiden|Offene Anträge|Keine Anträge offen/).first().click();
    await page.waitForSelector('[data-anker="antr"]');
    const sichtbar = await page.locator('[data-anker="antr"]').innerText();
    const feld = page.locator('[data-modulsuche="antraege"] input');
    await feld.first().waitFor({ timeout: 10000 });
    const verspricht = /Anträge/.test(String(await feld.first().getAttribute("placeholder")));
    let antwort = "";
    if (verspricht) { await feld.first().fill("Hellmann"); await page.waitForTimeout(900); antwort = await page.locator(".msuche-pop").innerText().catch(() => ""); }
    await ctx.close();
    expect(sichtbar).toContain("Enno Sandmark");
    // Soit le champ ne promet plus « Anträge », soit il trouve ce qu'on voit.
    expect(verspricht && /Keine Treffer/.test(antwort) ? "aveugle" : "ok", `champ « Anträge durchsuchen » : ${antwort}`).toBe("ok");
  }, 180000);
});
