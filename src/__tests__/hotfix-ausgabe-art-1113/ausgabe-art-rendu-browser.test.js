// ============================================================
//  HOTFIX AUSGABE-ART (13.11.2026, M4.hotfix-ausgabe-art) — BANC DE RENDU (navigateur). À jouer par M2.nav37 /
//  M2.nav37b SEULEMENT : par vitest, arbre gardé (@6dfaaf9adb), env -u des VITE_SUPABASE_*, sous le lanceur-piège v2.
//  Modèle : hotfix-tank-1113/tank-rendu-browser.test.js (@6fe73f6d54) et h-mat-verlust/a7-und-verlust-browser.test.js.
//  L'app CONSTRUITE (vite build, staging factice), le monde de banc PGlite (scripts/r33/boot-bank), réseau coupé hors
//  127.0.0.1 (compté, refusé). Le monde reçoit une Schicht AUJOURD'HUI (le MA y est planifié) avec un matériel planifié
//  (« Absperrgitter », 4 Stück) et un Lager de 200.
//  ⓪ Interrupteur AUS (1440, clair, Admin) : « Ausgeben » bucht wie heute — kein Auswahlblock.
//  Puis read_from["material:ausgabe_ablage_foto"] = "an". Pour Admin (master) et Material-Manager (material), à 390×844
//  et 1440×900, clair et sombre (html[data-theme=dark] vérifié et reposé si besoin) :
//   ① Material › Übersicht › Baustelle › « ↗ Ausgabe » › Empfänger › « ↗ Ausgeben » : le CHOIX (deux options) ;
//   ② « An einem Ort abgelegt (mit Foto) » : Ablageort + Foto, bouton « Ablage buchen » fermé, motif ⚠️ ;
//   ③ lieu « Container 3 » + photo : bouton ouvert ;
//   ④ « Ablage buchen » : la ligne écrite (uebergabe abgelegt, depot, ablageOrt, fotoId) ; MATERIAL-VERLAUF : « 📍 Abgelegt: Container 3 ».
//  Mesures : aucun défilement de côté ; on ne clique JAMAIS un bouton désactivé.
//  Captures : RENDU_DIR=<dossier> → ausgabe-<n>-<rolle>-<breite>-<theme>.png. DONNÉES INVENTÉES.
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

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const NACHHER = fs.existsSync(path.join(WURZEL, "src/modules/material/ausgabeArt.js"));
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-hotfix-ausgabe-art-dist");
const FAKE = "https://bank.supabase.co";
const DIR = process.env.RENDU_DIR || "";
const ART = "art-ausgabe-gitter";
const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });
// une image PNG 1×1 (inventée) pour le champ photo
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

let server, browser, db, APP, rest, MA = null, BAUSTELLE = "";
const fremd = [];
const befund = [];
const admin = async (text, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(text, p)).rows; };
const material = async () => JSON.parse((await admin("select value from public.app_state where key = 'state:material'"))[0].value);
const schalter = (k, v) => admin(v ? `update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text) where key = 'read_from'`
  : `update public.app_config set value = value - $1::text where key = 'read_from'`, v ? [k, v] : [k]);

/** Une Schicht aujourd'hui pour le compte MA, avec un matériel planifié ; écrite comme la Dispo (plan_woche_schreiben). */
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
    b.d[d] = ["05:00-23:30", "InfraGo", "A-2270", "X", "", "", "", "", "", "", "", "", "", (b.d[d] && b.d[d][13]) || "ausgabe-heute"];
    b.p[0][d] = ["100 SI", MA.name, MA.name, "X"];
    b.m = [...(b.m || []), [String(d), "Absperrgitter", "4", "", "", ART, "", "", "Stück"]];
    const r = (await alsMaster("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [tag, JSON.stringify(w), JSON.stringify(lese && lese.gelesen || null)]))[0].r;
    if (!(r && r.ok)) throw new Error("plan_woche_schreiben : " + JSON.stringify(r).slice(0, 300));
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify({ ...kv, ...w, tag, monday: kv.monday }), "plan:week:" + tag]);
    return { tag, baustelle: b.a };
  }
  throw new Error("aucune semaine du monde de banc ne contient aujourd'hui");
}

beforeAll(async () => {
  execFileSync(process.execPath, [path.join(WURZEL, "node_modules/vite/bin/vite.js"), "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  let tags;
  ({ db, tags } = await weltBauen({ log: () => {} }));
  MA = JSON.parse((await admin("select value from public.app_state where key = 'app:stammdaten'"))[0].value).mitarbeiter[0];
  ({ baustelle: BAUSTELLE } = await schichtHeute(tags));
  await admin(`insert into public.app_state (key, value, version) values ('state:material', $1, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify({
    inventar: [{ id: ART, name: "Absperrgitter", kategorie: "absperrung", einheit: "Stück", bestand: 200, mindest: 2 }],
    bewegungen: [], rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [] })]);
  await schalter("material:ausgabe_ablage_foto", null);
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
  if (DIR) fs.writeFileSync(path.join(DIR, "ausgabe-befund.json"), JSON.stringify({ nachher: NACHHER, befund, fremd }, null, 2));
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
  const d = page.locator("button", { hasText: /^\s*Disposition\s*$/ }); if (await d.count()) await d.first().click(); await warten(300);
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=password]") || !document.querySelector("input[type=password]").offsetParent, null, { timeout: 120000 }).catch(() => {});
  await warten(2500);
  return { ctx, page };
}

/** MESURE (M4 …klt8 (ii)) — défaut 1 de nav37b : le formulaire « Ausgabe auf … » était rogné par la liste des
 *  Baustellen (.kf-liste, max-height 60vh + overflow-y auto). Rend, pour l'élément `sel`, chaque ancêtre qui
 *  coupe (overflow ≠ visible) ET dont la boîte ne contient pas entièrement l'élément. Attendu : []. */
async function rognePar(page, sel) {
  return page.evaluate((s) => {
    const el = document.querySelector(s); if (!el) return ["introuvable:" + s];
    const r = el.getBoundingClientRect(); const out = [];
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.overflowY === "visible" && cs.overflowX === "visible") continue;
      if (p === document.scrollingElement || p === document.documentElement) continue;
      const q = p.getBoundingClientRect();
      if (r.top < q.top - 1 || r.bottom > q.bottom + 1) out.push(`${p.tagName.toLowerCase()}.${String(p.className).trim().replace(/\s+/g, ".")} [${Math.round(q.top)}–${Math.round(q.bottom)}] coupe [${Math.round(r.top)}–${Math.round(r.bottom)}]`);
    }
    return out;
  }, sel);
}

async function bild(page, name, breite, theme) {
  const dunkel = await page.evaluate(() => document.documentElement.getAttribute("data-theme") === "dark");
  let nachgesetzt = false;
  if ((theme === "dunkel") !== dunkel) {
    nachgesetzt = true;
    await page.evaluate((x) => { if (x) document.documentElement.setAttribute("data-theme", "dark"); else document.documentElement.removeAttribute("data-theme"); }, theme === "dunkel");
    await warten(300);
  }
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  befund.push({ name, breite, theme, scrollWidth: sw, themaNachgesetzt: nachgesetzt });
  if (DIR) await page.screenshot({ path: path.join(DIR, name + ".png"), fullPage: true }).catch(() => {});
  return sw;
}

/** Material › Übersicht : la section « Material je Baustelle ». */
async function zuMaterial(page) {
  const ziel = page.locator('[data-anker="material-je-baustelle"]');
  for (const sel of ['[data-view="matverfolgung"]', '[data-view="material"]']) {
    if (await ziel.count()) break;
    await page.evaluate((s) => { const e = document.querySelector(".side " + s) || document.querySelector(s); if (e) e.click(); }, sel);
    await warten(2500);
    const tab = page.locator('[data-anker="material.verfolgung-tab-uebersicht"]');
    if (!(await ziel.count()) && (await tab.count())) { await tab.first().click(); await warten(1500); }
  }
  if (!(await ziel.count())) for (const t of await page.locator("button, a", { hasText: /QR-Verfolgung|Übersicht|^\s*Material\s*$/ }).locator("visible=true").all()) {
    try { await t.click({ timeout: 2000 }); await warten(1200); } catch { /* weiter */ }
    if (await ziel.count()) break;
  }
  await ziel.first().waitFor({ timeout: 60000 });
}

/** Baustelle › « ↗ Ausgabe » › Empfänger = le MA. Rend la ligne de l'article.
 *  Le groupe de la Baustelle n'existe que si du matériel y est dehors ou prévu (baustellenMitPlan) ; s'il n'apparaît
 *  pas, on passe par « Ausgabe: Baustelle wählen … » puis « + Weiteren Artikel » (chemin du contrôle à la main de nav37,
 *  RENDU …qgx8 du 13.11), avec un Grund si l'Empfänger n'est pas planifié. */
async function ausgabeOeffnen(page) {
  const form = page.locator('[data-anker="material-sammel-ausgabe-formular"]');
  const gruppe = page.locator(`[data-anker="material-baustelle-gruppe"][data-baustelle="${BAUSTELLE}"]`);
  const da = await gruppe.first().waitFor({ timeout: 15000 }).then(() => true, () => false);
  befund.push({ weg: da ? "gruppe" : "baustelle-waehlen", baustelle: BAUSTELLE });
  if (da) await gruppe.first().locator('[data-anker="material-sammel-ausgabe-baustelle"]').click();
  else {
    await page.locator(".jw-knopf, button", { hasText: "Ausgabe: Baustelle wählen" }).locator("visible=true").first().click();
    await page.locator('[role="option"]').locator("visible=true").first().waitFor({ timeout: 15000 });
    // la Baustelle du plan si la liste la porte ; sinon la première vraie Baustelle de la liste (RENDU nav37b …7lxa)
    const opt = '[role="option"]:not([disabled]):not([data-wert=""])';
    const alle = await page.locator(opt).locator("visible=true").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-wert") || ""));
    const wahl = alle.find((w) => w === BAUSTELLE) || alle.find((w) => w.includes(BAUSTELLE)) || alle[0];
    befund.push({ optionen: alle.slice(0, 12), gewaehlt: wahl || null });
    if (!wahl) throw new Error("aucune Baustelle dans la liste « Ausgabe: Baustelle wählen »");
    await page.locator(`[role="option"][data-wert="${wahl.replace(/"/g, '\\"')}"]`).locator("visible=true").first().click();
  }
  await form.first().waitFor({ timeout: 30000 });
  await form.first().locator("label", { hasText: "Empfänger" }).locator("button").first().click();
  await page.locator('[role="option"]', { hasText: MA.name }).locator("visible=true").first().click();
  await warten(500);
  const grund = form.first().locator("label", { hasText: "Warum NICHT ein Eingeplanter" }).locator("input");
  if (await grund.count()) await grund.first().fill("Banc : Vertretung");
  const zeile = form.first().locator(`[data-artikel-zeile="${ART}"]`);
  if (!(await zeile.count())) {
    await form.first().locator(".jw-knopf, button", { hasText: "Weiteren Artikel" }).locator("visible=true").first().click();
    await page.locator('[role="option"]', { hasText: "Absperrgitter" }).locator("visible=true").first().click();
    await warten(500);
  }
  await zeile.waitFor({ timeout: 30000 });
  // sans plan, la Menge proposée vaut 0 : on en donne une (on ne clique jamais un bouton fermé)
  const menge = zeile.locator("input").first();
  if (await menge.count() && !String(await menge.inputValue()).trim()) await menge.fill("2");
  return zeile;
}

describe("hotfix Ausgabe-Art 13.11 — rendu (Admin et Material-Manager)", () => {
  it("⓪ AUS : « Ausgeben » bucht wie heute, kein Auswahlblock", async () => {
    const { ctx, page } = await angemeldet("master", { width: 1440, height: 900 }, "hell");
    try {
      await zuMaterial(page);
      const zeile = await ausgabeOeffnen(page);
      const knopf = zeile.locator('[data-anker="material-artikel-ausgeben"]');
      expect(await knopf.isEnabled()).toBe(true);
      const vor = (await material()).bewegungen.length;
      await knopf.click();
      await warten(2500);
      expect(await page.locator('[data-anker="material-ausgabe-art"]').count()).toBe(0);
      expect(await bild(page, "ausgabe-0-master-1440-hell-aus", 1440, "hell")).toBeLessThanOrEqual(1440);
      const nach = (await material()).bewegungen;
      expect(nach.length).toBe(vor + 1);
      expect(nach[nach.length - 1].uebergabeArt).toBe("direkt");
      expect("uebergabe" in nach[nach.length - 1]).toBe(false);
    } finally { await ctx.close(); }
    await schalter("material:ausgabe_ablage_foto", "an");
  }, 600000);

  for (const rolle of ["master", "material"]) for (const breite of [390, 1440]) for (const theme of ["hell", "dunkel"]) {
    const vp = { width: breite, height: breite < 600 ? 844 : 900 };
    const k = (n) => `ausgabe-${n}-${rolle}-${breite}-${theme}`;
    it(`${rolle} ${breite} ${theme}`, async () => {
      const { ctx, page } = await angemeldet(rolle, vp, theme);
      try {
        await zuMaterial(page);
        const zeile = await ausgabeOeffnen(page);
        const knopf = zeile.locator('[data-anker="material-artikel-ausgeben"]');
        expect(await knopf.isEnabled()).toBe(true);
        await knopf.click();
        const wahl = page.locator('[data-anker="material-ausgabe-art"]');
        if (NACHHER) await wahl.first().waitFor({ timeout: 15000 });
        await warten(600);
        // ① le choix
        expect(await bild(page, k(1), breite, theme)).toBeLessThanOrEqual(breite);
        if (!NACHHER) return;
        expect(await page.locator('[data-anker="material-ausgabe-persoenlich"]').textContent()).toContain("Persönlich übergeben");
        expect(await page.locator('[data-anker="material-ausgabe-abgelegt"]').textContent()).toContain("An einem Ort abgelegt (mit Foto)");
        // ② abgelegt : lieu + photo, bouton fermé
        await page.locator('[data-anker="material-ausgabe-abgelegt"]').click();
        await page.locator('[data-anker="material-ausgabe-ablageort"]').waitFor({ timeout: 15000 });
        await warten(400);
        const buchen = page.locator('[data-anker="material-ausgabe-ablage-buchen"]');
        expect(await buchen.isDisabled()).toBe(true);
        expect(await bild(page, k(2), breite, theme)).toBeLessThanOrEqual(breite);
        // ③ lieu + photo : bouton ouvert
        await page.fill('[data-anker="material-ausgabe-ablageort"]', "Container 3");
        await page.setInputFiles('[data-anker="material-ausgabe-ablagefoto"]', { name: "ablage.png", mimeType: "image/png", buffer: PNG });
        await warten(600);
        expect(await buchen.isEnabled()).toBe(true);
        expect(await bild(page, k(3), breite, theme)).toBeLessThanOrEqual(breite);
        // défaut 1 (nav37b …db0w/…g5ux) MESURÉ : formulaire ouvert, la liste des Baustellen ne défile plus dans une boîte,
        // et ni le bloc ni le formulaire entier ne sont coupés par un ancêtre qui défile.
        const liste = await page.evaluate(() => { const f = document.querySelector('[data-anker="material-sammel-ausgabe-formular"]'); const l = f && f.closest(".kf-liste"); return l ? { overflowY: getComputedStyle(l).overflowY, maxHeight: getComputedStyle(l).maxHeight } : null; });
        befund.push({ name: k(3) + "-liste", liste });
        if (liste) expect(liste).toEqual({ overflowY: "visible", maxHeight: "none" });
        expect(await rognePar(page, '[data-anker="material-ausgabe-art"]')).toEqual([]);
        expect(await rognePar(page, '[data-anker="material-sammel-ausgabe-formular"]')).toEqual([]);
        // ④ buchen : la ligne écrite, puis le Journal
        const vor = (await material()).bewegungen.length;
        await buchen.click();
        await page.waitForFunction(() => !document.querySelector('[data-anker="material-ausgabe-art"]'), null, { timeout: 30000 });
        await warten(1500);
        const nach = (await material()).bewegungen;
        expect(nach.length).toBe(vor + 1);
        expect(nach[nach.length - 1]).toMatchObject({ uebergabe: "abgelegt", uebergabeArt: "depot", ablageOrt: "Container 3" });
        expect(String(nach[nach.length - 1].fotoId || "")).not.toBe("");
        // ④ le MATERIAL-VERLAUF (Material › QR-Verfolgung & Verlauf › « Verlauf », App.jsx seg « verlauf ») :
        //    colonne « Aktion » = « Ausgabe · 📍 Abgelegt: Container 3 » (visible à 390 ; nav37 …v76m 1, …eqa0 1).
        // Le bouton « Verlauf » du groupe verfolgung peut être masqué par la barre « Überblick · Prüfen & Entscheiden ·
        // Journal & Artikel » (RENDU nav37b …x09k) : clic par le DOM ; sinon « Journal & Artikel » (le Journal porte la puce).
        const geklickt = await page.evaluate(() => {
          const b = [...document.querySelectorAll('button[data-gruppe="verfolgung"]')].find((x) => /^\s*Verlauf\s*$/.test(x.textContent || ""));
          if (b) { b.click(); return true; } return false;
        });
        await warten(2000);
        befund.push({ name: k(4) + "-weg", verlaufKnopf: geklickt });
        if (!(await page.getByText("📍 Abgelegt: Container 3").locator("visible=true").count())) {
          const tab = page.locator("button, a, [role=tab]", { hasText: /Journal & (Artikel|Verlauf)/ }).locator("visible=true");
          if (await tab.count()) { await tab.first().click(); await warten(2000); }
          const j = page.locator('[data-anker="material.verfolgung-tab-journal"]').locator("visible=true");
          if (await j.count()) { await j.first().click(); await warten(2000); }
        }
        const doku = page.getByText("📍 Abgelegt: Container 3").locator("visible=true");
        await doku.first().waitFor({ timeout: 30000 });
        await doku.first().scrollIntoViewIfNeeded().catch(() => {});
        expect(await bild(page, k(4), breite, theme)).toBeLessThanOrEqual(breite);
        // défaut 2 (nav37b …db0w/…g5ux) MESURÉ : en cartes (≤ 620 px), chaque cellule du Journal a une marge intérieure,
        // donc ni le libellé ni le texte ne touchent le bord du fond gris.
        if (!(await page.locator(".mv-journal tbody td").locator("visible=true").count())) {
          const tabJ = page.locator("button, a, [role=tab]", { hasText: /Journal & (Artikel|Verlauf)/ }).locator("visible=true");
          if (await tabJ.count()) { await tabJ.first().click(); await warten(1500); }
          const j = page.locator('[data-anker="material.verfolgung-tab-journal"]').locator("visible=true");
          if (await j.count()) { await j.first().click(); await warten(1500); }
          if (DIR) await page.screenshot({ path: path.join(DIR, k(4) + "-journal.png"), fullPage: true }).catch(() => {});
        }
        const zellen = await page.evaluate(() => [...document.querySelectorAll(".mv-journal tbody td")].filter((td) => td.offsetParent)
          .slice(0, 12).map((td) => parseFloat(getComputedStyle(td).paddingLeft) || 0));
        befund.push({ name: k(4) + "-journal-padding", zellen });
        if (breite <= 620) { expect(zellen.length).toBeGreaterThan(0); expect(Math.min(...zellen)).toBeGreaterThanOrEqual(8); }
        expect(await doku.count()).toBeGreaterThan(0);
      } finally { await ctx.close(); }
    }, 600000);
  }

  it("aucune requête hors de l'app et du double", () => {
    expect(fremd).toEqual([]);
  });
});
