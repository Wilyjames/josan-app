// ROUGE VOULU (banc NEUF de M2.v03, preuves 1111) : P015-F1 (écran), F2, F3 et F9 (part App.jsx) — à verdir par le Lot C
// (a/lot-c-sid-1111 : 5643109239, 9ac12b3fd2, 9965a220de). Pourquoi un banc neuf : le banc d'origine
// (p015-tl-antraege-schirm.rouge.test.js, copié tel quel de a/parcours-015-1111) ouvre Anträge par la tuile
// « Anträge entscheiden | Keine Anträge offen » ; depuis rev-smart 12 (0299e59672) la tuile d'un profil qui ne décide
// rien s'appelle « Offene Anträge » : sur l'arbre corrigé le banc d'origine ne trouve plus son chemin (délai dépassé)
// et ne juge donc rien. Ce banc-ci reprend le MÊME harnais et les MÊMES assertions pour F3, F2, F1 ; seul le chemin
// vers l'écran accepte aussi « Offene Anträge ». F9b est neuf : la boîte « Antrag genehmigen? » (App.jsx) n'avait
// aucun banc dans le parcours 015 (le F9 d'origine ne regarde que la boîte de la Zeiterfassung).
// Attendu : ROUGE sur l'arbre fondu du train 30 (2a8b95bc09, sans le Lot C), VERT sur un arbre qui porte le Lot C.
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
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import process from "node:process";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const DIST = path.join(os.tmpdir(), "preuves-015-lotc-dist");
const FAKE = "https://bank.supabase.co";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
let browser = null, server = null, db = null, KONTEN = null, PASSWORT = null, PgRest = null, APP = "", grund = "";

async function bauen() {
  if (fs.existsSync(path.join(DIST, "index.html"))) return;
  // Même recette que la boot-bank (scripts/r33/boot-bank/bank.mjs) : un vite build hors du processus de banc.
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$/.test(k))), VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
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
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll("[class*=toast]")].map((e) => e.innerText).filter(Boolean));

beforeAll(async () => {
  if (!CHROME) { grund = "kein Chromium im Container"; return; }
  await bauen();
  ({ KONTEN, PASSWORT } = await import("../../../scripts/r33/boot-bank/welt.mjs"));
  ({ PgRest } = await import("../../../scripts/r33/boot-bank/pgrest.mjs"));
  const { weltBauen } = await import("../../../scripts/r33/boot-bank/welt.mjs");
  ({ db } = await weltBauen({}));
  // Un Mitarbeitergespräch déposé par un Mitarbeiter (comme le fait la MA-App, typ gespraech).
  const liste = await antraegeLesen();
  // F7 : un Urlaub accordé pour le SEUL 19.11.2026 (erfunden).
  liste.push({ id: "p015-u1", typ: "urlaub", status: "genehmigt", name: "Fabian Nack", von: "2026-11-19", bis: "2026-11-19", erstellt: "2026-11-01T08:00:00.000Z", entschieden: "2026-11-02T08:00:00.000Z" });
  liste.push({ id: "p015-g1", typ: "gespraech", status: "eingereicht", name: "Dorian Hellmann", von: "2026-11-12", bis: "2026-11-12", erstellt: new Date().toISOString() });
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
  browser = await chromium.launch({ executablePath: CHROME, args: ["--headless", "--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
}, 300000);

afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); if (db) await db.close().catch(() => {}); });

const ohne = () => { if (!browser) { console.warn("[parcours-015] übersprungen: " + grund); return true; } return false; };

describe("Parcours 015 · Teamleiter · écran Anträge (téléphone)", () => {
  it("F3 · Lage « Anträge entscheiden N » = les demandes que l'écran Anträge le laisse décider", async () => {
    if (ohne()) return;
    const { page, ctx } = await sitzung("teamleiter");
    const lage = await page.locator("body").innerText();
    const m = /Anträge entscheiden\s*\n\s*(\d+)/.exec(lage);
    await page.getByText(/Anträge entscheiden|Offene Anträge|Keine Anträge offen/).first().click();
    await page.waitForSelector('[data-anker="antr"]');
    await page.waitForTimeout(1200);
    const mitKnopf = await page.locator('[data-anker="antr"] .antrag-btns:has(button.ok)').count();
    await ctx.close();
    expect(m ? Number(m[1]) : 0, "« Jetzt erledigen » promet des décisions que l'écran ne propose pas").toBe(mitKnopf);
  }, 180000);

  it("F2 · « ☎ Abwesenheit erfassen » : soit absent, soit la saisie aboutit ou le refus se DIT", async () => {
    if (ohne()) return;
    const { page, ctx, log } = await sitzung("teamleiter");
    await page.getByText(/Anträge entscheiden|Offene Anträge|Keine Anträge offen/).first().click();
    await page.waitForSelector('[data-anker="antr"]');
    const knopf = page.getByRole("button", { name: /Abwesenheit erfassen/ });
    if (!(await knopf.count())) { await ctx.close(); return; }   // corrigé en cachant la saisie : vert
    const vorher = (await antraegeLesen()).length;
    await knopf.first().click();
    await page.locator(".tel-form .jw-knopf").first().click();
    await page.locator("[role=listbox] [role=option]").nth(1).click();
    await page.locator(".tel-form input[type=date]").first().fill("2026-11-16");
    await page.locator(".tel-form input[type=date]").nth(1).fill("2026-11-17");
    const alt = (await toasts(page)).length;
    log.fehler.length = 0;
    await page.getByRole("button", { name: "☎ Erfassen" }).click();
    await page.waitForTimeout(2000);
    const nachher = (await antraegeLesen()).length;
    const neu = (await toasts(page)).slice(alt);
    await ctx.close();
    expect(log.fehler, "erreur non rattrapée au clic « Erfassen »").toEqual([]);
    expect(nachher > vorher || neu.some((t) => /Berechtigung|nicht/i.test(t)),
      `ni écrit (${vorher}→${nachher}) ni refus dit (toasts : ${JSON.stringify(neu)})`).toBe(true);
  }, 180000);

  it("F1 · « Genehmigen » d'un Mitarbeitergespräch : soit absent, soit la décision tient", async () => {
    if (ohne()) return;
    const { page, ctx, log } = await sitzung("teamleiter");
    await page.getByText(/Anträge entscheiden|Offene Anträge|Keine Anträge offen/).first().click();
    await page.waitForSelector('[data-anker="antr"]');
    const zeile = page.locator('[data-anker="antr"] .antrag-btns:has(button.ok)').first();
    if (!(await zeile.count())) { await ctx.close(); return; }
    log.fehler.length = 0;
    await zeile.locator("button.ok").click();
    await page.getByRole("button", { name: /Ja, genehmigen|Ja, bestätigen|Trotzdem genehmigen/ }).click();
    await page.waitForTimeout(2000);
    const g = (await antraegeLesen()).find((a) => a.id === "p015-g1");
    await ctx.close();
    expect(log.fehler, "erreur non rattrapée au clic « Ja, genehmigen »").toEqual([]);
    expect(g.status).toBe("genehmigt");
  }, 180000);


  it("F9b · « Antrag genehmigen? » (profil qui décide) : pas d'icône de suppression sur une boîte qui n'efface rien", async () => {
    if (ohne()) return;
    const { page, ctx } = await sitzung("chefin");
    await page.getByText(/Anträge entscheiden|Offene Anträge|Keine Anträge offen/).first().click();
    await page.waitForSelector('[data-anker="antr"]');
    const knopf = page.locator('[data-anker="antr"] .antrag-btns button.ok:not([disabled])').first();
    await knopf.waitFor({ timeout: 10000 });   // témoin : ce profil a bien un bouton de décision ouvert
    await knopf.click();
    await page.locator(".modal .modal-h").last().waitFor({ timeout: 10000 });
    const kopf = await page.locator(".modal .modal-h").last().innerText();
    await ctx.close();
    expect(kopf).toMatch(/genehmigen|bestätigen/i);
    expect(kopf).not.toContain("🗑");
  }, 180000);
});
