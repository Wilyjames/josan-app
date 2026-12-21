// ============================================================
//  HOTFIX TANK (13.11.2026, M4.hotfix-tank) — BANC DE RENDU (navigateur). À jouer par M2.nav37 / M2.nav37b SEULEMENT :
//  par vitest, arbre gardé (@6dfaaf9adb), env -u des VITE_SUPABASE_*, sous le lanceur-piège v2.
//  La chaîne réelle (modèle : h-mat-verlust/a7-und-verlust-browser.test.js) : l'app CONSTRUITE (vite build, staging
//  factice), le monde de banc PGlite (scripts/r33/boot-bank, toutes les migrations, RLS par compte), réseau coupé hors
//  127.0.0.1 (compté, refusé). Interrupteur read_from["kraftstoff:anfrage_korrektur"] = "ein".
//  Le monde reçoit une Schicht AUJOURD'HUI pour le compte MA, une Tankanfrage OFFEN sur elle (déjà corrigée une fois)
//  et une Tankanfrage ABGELEHNT sur une autre Schicht.
//  À 390×844 et 1440×900, clair et sombre (html[data-theme=dark] vérifié) :
//   DEMANDEUR (mitarbeiter) : ① page Tank ; ② « Neue Anfrage », étape ① ; ③ clic sur la Schicht déjà demandée ;
//     ④ feuille de la demande offen ; ⑤ « Anfrage korrigieren » (assistant prérempli) ;
//   CONTRÔLEUR (kraftstoff) : ⑥ Kraftstoff-Leitstand, la carte de la demande (pastille « korrigiert »).
//  Mesures : aucun défilement de côté ; APRÈS (src/modules/kraftstoff/anfrageKorrektur.js présent) : pastille
//  rouge sur la Schicht, refus allemand au clic, bouton « Anfrage korrigieren », assistant à l'étape ②, pastille
//  « korrigiert ». AVANT (prod 1e9ec7af02 + copie de ce banc) : seulement les captures et le défilement.
//  Captures : RENDU_DIR=<dossier> → tank-<n>-<rolle>-<breite>-<theme>.png. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import process from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";
import { weekEinsaetze, unpackWeek } from "../../lib/woche.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const NACHHER = fs.existsSync(path.join(WURZEL, "src/modules/kraftstoff/anfrageKorrektur.js"));
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-hotfix-tank-dist");
const FAKE = "https://bank.supabase.co";
const DIR = process.env.RENDU_DIR || "";
const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });

let server, browser, db, APP, rest, MA = null, SCHICHT = null, BAUSTELLE = "";
const fremd = [];
const befund = [];
const admin = async (text, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(text, p)).rows; };

/** Une Schicht aujourd'hui pour le compte MA ; écrite comme la Dispo (plan_woche_schreiben). Rend { tag, schichtId, baustelle }. */
async function schichtHeute(tags) {
  const jetzt = new Date();
  const master = KONTEN.find((k) => k.drole === "master");
  const alsMaster = async (text, p) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return (await db.query(text, p)).rows; } finally { await db.exec("reset role"); }
  };
  for (const tag of tags) {
    const kv = JSON.parse((await admin("select value from public.app_state where key = $1", ["plan:week:" + tag]))[0].value);
    const d = Math.floor((jetzt - new Date(kv.monday)) / 86400000);
    if (d < 0 || d > 6) continue;
    const lese = (await alsMaster("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(kv)]))[0].r;
    const w = lese && lese.woche ? lese.woche : kv;
    const b = w.blocks[0];
    b.d[d] = ["05:00-23:30", "InfraGo", "A-2270", "X", "", "", "", "", "", "", "", "", "", (b.d[d] && b.d[d][13]) || "tank-heute"];
    b.p[0][d] = ["100 SI", MA.name, MA.name, "X"];
    const r = (await alsMaster("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [tag, JSON.stringify(w), JSON.stringify(lese && lese.gelesen || null)]))[0].r;
    if (!(r && r.ok)) throw new Error("plan_woche_schreiben : " + JSON.stringify(r).slice(0, 300));
    const woche = { ...kv, ...w, tag, monday: kv.monday };
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(woche), "plan:week:" + tag]);
    const e = weekEinsaetze(unpackWeek(woche)).find((x) => x && String(x.name || "").trim() === MA.name && x.tag === d);
    if (!e) throw new Error("Schicht du MA introuvable dans la semaine " + tag + " : " + JSON.stringify(weekEinsaetze(unpackWeek(woche)).map((x) => [x.name, x.tag]).slice(0, 12)));
    return { tag, schichtId: e.id, baustelle: e.baustelle || b.a || "" };
  }
  throw new Error("aucune semaine du monde de banc ne contient aujourd'hui");
}

beforeAll(async () => {
  execFileSync(process.execPath, [path.join(WURZEL, "node_modules/vite/bin/vite.js"), "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  let tags;
  ({ db, tags } = await weltBauen({ log: () => {} }));
  MA = JSON.parse((await admin("select value from public.app_state where key = 'app:stammdaten'"))[0].value).mitarbeiter[0];
  ({ schichtId: SCHICHT, baustelle: BAUSTELLE } = await schichtHeute(tags));
  const jetzt = new Date().toISOString();
  await admin(`insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify({
    anfragen: [
      { id: "tank-offen", maId: String(MA.id), name: MA.name, maName: MA.name, status: "eingereicht", schichtId: SCHICHT, besonderheit: false,
        schichtInfo: { baustelle: BAUSTELLE }, startAdresse: "Hauptstraße 1, 30159 Hannover", zielAdresse: "Am Kai 4, 20457 Hamburg",
        hinRueck: true, umwege: [], kmBerechnet: 296, betragVorschlag: 47.36, createdAt: jetzt,
        korrektur: { am: jetzt, anzahl: 1, felder: ["startAdresse"] } },
      { id: "tank-abgelehnt", maId: String(MA.id), name: MA.name, maName: MA.name, status: "abgelehnt", schichtId: "bank-alt-schicht", besonderheit: false,
        schichtInfo: { baustelle: "Nordkai (alt)" }, startAdresse: "Hauptstraße 1, 30159 Hannover", zielAdresse: "Nordkai 2, 20457 Hamburg",
        betragVorschlag: 30, ablehnungsgrund: "Fahrgemeinschaft vorhanden", bearbeiter: "Kraftstoff-Manager", createdAt: "2026-11-02T07:00:00.000Z" },
    ],
    transaktionen: [], belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {} })]);
  await admin(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:anfrage_korrektur":"ein"}'::jsonb where key = 'read_from'`);
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}`;
  rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
}, 900000);
afterAll(async () => {
  if (browser) await browser.close(); if (server) server.close(); if (db) await db.close();
  if (DIR) fs.writeFileSync(path.join(DIR, "tank-befund.json"), JSON.stringify({ nachher: NACHHER, befund, fremd }, null, 2));
});

async function angemeldet(drole, viewport, theme) {
  const ctx = await browser.newContext({ viewport, isMobile: viewport.width < 600, hasTouch: viewport.width < 600, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  }));
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  const konto = KONTEN.find((k) => k.drole === drole);
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (drole !== "mitarbeiter") { const d = page.locator("button", { hasText: /^\s*Disposition\s*$/ }); if (await d.count()) await d.first().click(); await warten(300); }
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=password]") || !document.querySelector("input[type=password]").offsetParent, null, { timeout: 120000 }).catch(() => {});
  await warten(2500);
  return { ctx, page };
}

/** Le thème voulu est-il posé ? (l'app peut le remettre : on le repose, et on le dit). Puis la capture et la mesure. */
async function bild(page, name, breite, theme) {
  const dunkel = await page.evaluate(() => document.documentElement.getAttribute("data-theme") === "dark");
  let nachgesetzt = false;
  if ((theme === "dunkel") !== dunkel) {
    nachgesetzt = true;
    await page.evaluate((d) => { if (d) document.documentElement.setAttribute("data-theme", "dark"); else document.documentElement.removeAttribute("data-theme"); }, theme === "dunkel");
    await warten(300);
  }
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  befund.push({ name, breite, theme, scrollWidth: sw, themaNachgesetzt: nachgesetzt });
  if (DIR) await page.screenshot({ path: path.join(DIR, name + ".png"), fullPage: true }).catch(() => {});
  return sw;
}

async function zuTank(page) {
  const tab = page.locator('[data-anker="ma-tab-tank"]').locator("visible=true");
  if (await tab.count()) { await tab.first().click(); await warten(1500); return; }
  const txt = page.locator("nav button, nav a, [role=tab], button", { hasText: /^\s*Tank\s*$/ }).locator("visible=true");
  if (await txt.count()) { await txt.first().click(); await warten(1500); }
}

describe("hotfix Tankanfrage 13.11 — rendu (demandeur et contrôleur)", () => {
  for (const breite of [390, 1440]) for (const theme of ["hell", "dunkel"]) {
    const vp = { width: breite, height: breite < 600 ? 844 : 900 };
    const k = (n, r) => `tank-${n}-${r}-${breite}-${theme}`;

    it(`demandeur ${breite} ${theme}`, async () => {
      const { ctx, page } = await angemeldet("mitarbeiter", vp, theme);
      try {
        await zuTank(page);
        await page.locator('[data-a="tkNew"]').first().waitFor({ timeout: 60000 });
        expect(await bild(page, k(1, "ma"), breite, theme)).toBeLessThanOrEqual(breite);
        // ② « Neue Anfrage », étape ①
        await page.locator('[data-a="tkNew"]').first().click();
        await page.locator(".mxb3-nk").first().waitFor({ timeout: 30000 });
        await warten(1500);
        const heute = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());   // la carte du JOUR (le monde a d'autres Schichten sur la même Baustelle)
        const karte = page.locator(`[data-anker="kraftstoff.schicht"][data-datum="${heute}"]`, { hasText: BAUSTELLE || "InfraGo" });
        await karte.first().waitFor({ timeout: 30000 });
        expect(await bild(page, k(2, "ma"), breite, theme)).toBeLessThanOrEqual(breite);
        const karten = await page.$$eval('[data-anker="kraftstoff.schicht"]', (bs) => bs.map((x) => [x.getAttribute("data-datum"), x.getAttribute("data-baustelle"), !!x.querySelector('[data-anker="kraftstoff.schicht-gesperrt"]'), !!x.querySelector('[data-anker="kraftstoff.schicht-schon-angefragt"]')]));
        befund.push({ name: k(2, "ma") + "-karten", heute, schicht: SCHICHT, karten });
        if (NACHHER) expect(await karte.first().locator('[data-anker="kraftstoff.schicht-gesperrt"]').count(), JSON.stringify({ heute, karten })).toBe(1);
        // ③ clic sur la Schicht déjà demandée : la carte est désactivée (aria-disabled) APRÈS ; le clic est forcé pour montrer le refus
        await karte.first().click({ force: true });
        await warten(800);
        expect(await bild(page, k(3, "ma"), breite, theme)).toBeLessThanOrEqual(breite);
        if (NACHHER) expect(await page.locator(".errbox").first().textContent()).toMatch(/^Für diese Schicht gibt es schon eine Kraftstoff-Anfrage/);
        if (NACHHER) expect(await page.locator(".mxb3-nk button.kfs-weiter").first().isDisabled(), "« Weiter › » grisé sous le refus").toBe(true);
        await page.locator('[data-a="nkAbbrechen"]').first().click();
        await warten(800);
        // ④ la feuille de la demande offen
        await page.locator('[data-a="tkDet"][data-v="tank-offen"]').first().click();
        await warten(1200);
        expect(await bild(page, k(4, "ma"), breite, theme)).toBeLessThanOrEqual(breite);
        const korr = page.locator('[data-a="tkAnfrageKorrigieren"]');
        if (NACHHER) expect(await korr.count()).toBe(1);
        // ⑤ « Anfrage korrigieren » : l'assistant prérempli, étape ②
        if (await korr.count()) {
          await korr.first().click();
          await page.locator(".mxb3-nk").first().waitFor({ timeout: 30000 });
          await warten(1200);
          expect(await bild(page, k(5, "ma"), breite, theme)).toBeLessThanOrEqual(breite);
          expect(await page.locator(".mxb3-nk input[value='Hauptstraße 1, 30159 Hannover']").count()).toBeGreaterThan(0);
        }
      } finally { await ctx.close(); }
    }, 600000);

    it(`contrôleur ${breite} ${theme}`, async () => {
      const { ctx, page } = await angemeldet("kraftstoff", vp, theme);
      try {
        await page.waitForSelector('.side [data-view="fuel"], [data-view="fuel"]', { state: "attached", timeout: 120000 }).catch(() => {});
        await page.evaluate(() => { const e = document.querySelector('.side [data-view="fuel"]') || document.querySelector('[data-view="fuel"]'); if (e) e.click(); });
        await warten(3000);
        const chip = page.locator('[data-anker="kraftstoff.anfrage-korrigiert"]');
        if (await chip.count()) await chip.first().scrollIntoViewIfNeeded().catch(() => {});
        expect(await bild(page, k(6, "kontrolle"), breite, theme)).toBeLessThanOrEqual(breite);
        if (NACHHER) expect(await chip.count()).toBeGreaterThan(0);
      } finally { await ctx.close(); }
    }, 600000);
  }

  it("aucune requête hors de l'app et du double", () => {
    expect(fremd).toEqual([]);
  });
});
