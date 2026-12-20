// ============================================================
//  HOTFIX ARBEITSZEITREGELUNG (13.11.2026, M4.hotfix-arbzg-schalter) — BANC DE RENDU (navigateur).
//  À jouer par M2.nav37 / M2.nav37b SEULEMENT : par vitest, arbre gardé (@6dfaaf9adb), env -u des
//  VITE_SUPABASE_*, sous le lanceur-piège v2. Infrastructure copiée du banc Tank (b537a8eaa8) :
//  l'app CONSTRUITE (staging factice), le monde PGlite (scripts/r33/boot-bank), réseau coupé hors 127.0.0.1.
//  Le monde reçoit AUJOURD'HUI une Schicht de 18,5 h pour le compte MA : une infraction ArbZG (> 10 h).
//  À 390×844 et 1440×900, clair et sombre (html[data-theme=dark] vérifié) :
//   PLAN (chefin, einsatzleiter) : ① Wochenplan, read_from["planung:arbzg_streng"] ABSENTE (= AUS) ;
//     ② le Kasten du jour ouvert ; ③ la même chose, clé « an » (les marques ArbZG peuvent revenir).
//     APRÈS, en AUS : aucun « ⚠ ArbZG », aucun title « Arbeitszeitgesetz », aucune pastille de repos,
//     aucune phrase « Arbeitszeitgesetz » / « Ruhezeit » dans la page.
//   STAMMDATEN (chefin, master, einsatzleiter) : ④ la section « Arbeitszeitregelung (ArbZG-Prüfung) — an / aus ».
//     APRÈS : chefin et master la voient (Jetzt: Aus.) ; einsatzleiter ne la voit pas.
//     Z1 audit-fix 13.12 (e75909c02d) : planung:arbzg_streng est une clé VERROUILLÉE par la propriétaire (src/lib/gesperrteSchalter.js,
//     migration 20261213110000) — elle ne s'allume plus depuis l'app. Hier ⑤/⑥ la chefin cliquait « An » (la clé valait « an ») puis
//     « Aus » ; ce geste est désormais interdit. ⑤ : « An » grisé (disabled, title « Von der Inhaberin gesperrt »), la note
//     arbzg-regelung-gesperrt visible, Jetzt: Aus., la clé reste ABSENTE au serveur ; aucune écriture (PORTE-2, rouge-t4 13.12).
//  AVANT (prod 1e9ec7af02 + copie de ce banc) : seulement les captures, le défilement et les comptes (befund).
//  Captures : RENDU_DIR=<dossier> → arbzg-<n>-<rolle>-<breite>-<theme>.png. DONNÉES INVENTÉES.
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
const NACHHER = fs.existsSync(path.join(WURZEL, "src/modules/assistent/arbzgRegelung.js"));
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-hotfix-arbzg-regelung-dist");
const FAKE = "https://bank.supabase.co";
const DIR = process.env.RENDU_DIR || "";
const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });

let server, browser, db, APP, rest, MA = null, SCHICHT = null, BAUSTELLE = "", TAG = 0;
const fremd = [];
const seitenFehler = [];
const konsolenFehler = [];   // React journalise ici l'erreur que sa frontière attrape (pas de pageerror)
const fehlerBloecke = [];   // la boîte « Dieser Bereich konnte nicht geladen werden » : son [data-anker] parent, son titre de section   // page.on("pageerror") : une ReferenceError au rendu remplaçait toute la page Stammdaten (@39de7211fe)
const befund = [];
const admin = async (text, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(text, p)).rows; };

/** Une Schicht aujourd'hui de 18,5 h (05:00-23:30 : plus de 10 h, une infraction ArbZG) pour le compte MA ; écrite comme la Dispo (plan_woche_schreiben). Rend { tag, schichtId, baustelle }. */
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
    return { tag, schichtId: e.id, baustelle: e.baustelle || b.a || "", tagIndex: d };
  }
  throw new Error("aucune semaine du monde de banc ne contient aujourd'hui");
}

beforeAll(async () => {
  execFileSync(process.execPath, [path.join(WURZEL, "node_modules/vite/bin/vite.js"), "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  let tags;
  ({ db, tags } = await weltBauen({ log: () => {} }));
  MA = JSON.parse((await admin("select value from public.app_state where key = 'app:stammdaten'"))[0].value).mitarbeiter[0];
  ({ schichtId: SCHICHT, baustelle: BAUSTELLE, tagIndex: TAG } = await schichtHeute(tags));
  await schalter(null);   // Arbeitszeitregelung ABSENTE = AUS (la prod : « aus »)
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
  if (DIR) fs.writeFileSync(path.join(DIR, "arbzg-regelung-befund.json"), JSON.stringify({ nachher: NACHHER, befund, fremd, seitenFehler, konsolenFehler, fehlerBloecke }, null, 2));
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
  page.on("pageerror", (e) => seitenFehler.push({ drole, fehler: String(e && e.message || e).slice(0, 300) }));
  page.on("console", (m) => { if (m.type() === "error") konsolenFehler.push({ drole, breite: viewport.width, text: String(m.text()).slice(0, 400) }); });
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

const schalter = (wert) => admin(`update public.app_config set value = case when $1::text is null
  then coalesce(value, '{}'::jsonb) - 'planung:arbzg_streng' else coalesce(value, '{}'::jsonb) || jsonb_build_object('planung:arbzg_streng', $1::text) end
  where key = 'read_from'`, [wert]);
const ARBZG_TEXT = /⚠ ArbZG|Arbeitszeitgesetz|Ruhezeit unter 11 h|Ruhezeit zwischen zwei Schichten/;

/** Ce que la page montre d'ArbZG : texte visible + titres (puces). */
async function arbzgSpuren(page) {
  return page.evaluate((re) => {
    const r = new RegExp(re);
    const text = (document.body.innerText || "").split("\n").filter((l) => r.test(l)).slice(0, 10);
    const titel = [...document.querySelectorAll("[title]")].map((e) => e.getAttribute("title")).filter((t) => r.test(t)).slice(0, 10);
    return { text, titel };
  }, ARBZG_TEXT.source);
}

async function zuView(page, id) {
  await page.waitForSelector(`[data-view="${id}"]`, { state: "attached", timeout: 120000 }).catch(() => {});
  await page.evaluate((v) => { const e = document.querySelector(`.side [data-view="${v}"]`) || document.querySelector(`[data-view="${v}"]`); if (e) e.click(); }, id);
  await warten(3500);
}

describe("hotfix Arbeitszeitregelung 13.11 — rendu (plan et Stammdaten)", () => {
  for (const breite of [390, 1440]) for (const theme of ["hell", "dunkel"]) {
    const vp = { width: breite, height: breite < 600 ? 844 : 900 };
    const k = (n, r) => `arbzg-${n}-${r}-${breite}-${theme}`;

    for (const rolle of ["chefin", "einsatzleiter"]) it(`plan ${rolle} ${breite} ${theme}`, async () => {
      await schalter(null);
      const { ctx, page } = await angemeldet(rolle, vp, theme);
      try {
        await zuView(page, "plan");
        expect(await bild(page, k(1, rolle), breite, theme)).toBeLessThanOrEqual(breite);
        const aus1 = await arbzgSpuren(page);
        const kasten = page.locator(`#wp-k-0-${TAG}`);
        if (await kasten.count()) { await kasten.first().scrollIntoViewIfNeeded().catch(() => {}); await kasten.first().click().catch(() => {}); await warten(1500); }
        expect(await bild(page, k(2, rolle), breite, theme)).toBeLessThanOrEqual(breite);
        const aus2 = await arbzgSpuren(page);
        befund.push({ name: k("aus", rolle), aus1, aus2 });
        if (NACHHER) { expect(aus1).toEqual({ text: [], titel: [] }); expect(aus2).toEqual({ text: [], titel: [] }); }
        await schalter("an");
        await page.reload({ waitUntil: "domcontentloaded" }); await warten(3000);
        await zuView(page, "plan");
        if (await kasten.count()) { await kasten.first().scrollIntoViewIfNeeded().catch(() => {}); await kasten.first().click().catch(() => {}); await warten(1500); }
        expect(await bild(page, k(3, rolle), breite, theme)).toBeLessThanOrEqual(breite);
        befund.push({ name: k("an", rolle), an: await arbzgSpuren(page) });
      } finally { await schalter(null); await ctx.close(); }
    }, 600000);

    for (const rolle of ["chefin", "master", "einsatzleiter"]) it(`Stammdaten ${rolle} ${breite} ${theme}`, async () => {
      await schalter(null);
      const { ctx, page } = await angemeldet(rolle, vp, theme);
      try {
        await zuView(page, "stamm");
        const sek = page.locator('[data-anker="stammdaten.arbzg_regelung"]');
        if (await sek.count()) { await sek.first().scrollIntoViewIfNeeded().catch(() => {}); await warten(800); }
        expect(await bild(page, k(4, rolle), breite, theme)).toBeLessThanOrEqual(breite);
        const boxen = await page.evaluate(() => [...document.querySelectorAll("body *")]
          .filter((e) => e.children.length < 6 && /Dieser Bereich konnte nicht geladen werden/.test(e.textContent || "") && ![...e.children].some((c) => /Dieser Bereich konnte nicht geladen werden/.test(c.textContent || "")))
          .map((e) => { const a = e.closest("[data-anker]"); const sec = e.closest("section"); const h = sec && sec.querySelector("h1,h2,h3,h4,.sec-t,[class*=titel]");
            return { anker: a ? a.getAttribute("data-anker") : null, abschnitt: h ? String(h.textContent).trim().slice(0, 80) : null, sectionAnker: sec ? sec.getAttribute("data-anker") : null }; }));
        fehlerBloecke.push({ name: k(4, rolle), boxen });
        //  La SECTION Arbeitszeitregelung, elle, doit se rendre sans boîte d'erreur ; les autres blocs sont comptés (befund) et comparés AVANT/APRÈS.
        if (NACHHER && rolle !== "einsatzleiter") expect(boxen.filter((b) => b.sectionAnker === "stammdaten.arbzg_regelung" || b.anker === "stammdaten.arbzg_regelung" || b.anker === "stammdaten.arbzg_regelung.schalter")).toEqual([]);
        if (NACHHER) {
          if (rolle === "einsatzleiter") { expect(await sek.count()).toBe(0); return; }
          expect(await sek.count()).toBe(1);
          await expect.poll(async () => (await page.locator('[data-testid="arbzg-regelung-stand"]').first().textContent()) || "", { timeout: 30000 }).toMatch(/Jetzt: Aus\./);
          if (rolle !== "chefin") return;
          //  Z1 audit-fix 13.12 : la clé est verrouillée — « An » grisé, la note visible, rien n'est écrit (hier : clic « An » puis « Aus »).
          const anKnopf = page.locator('[data-testid="arbzg-regelung-an"]').first();
          await expect.poll(async () => anKnopf.isDisabled(), { timeout: 30000 }).toBe(true);
          expect(await anKnopf.getAttribute("title")).toBe("Von der Inhaberin gesperrt");
          expect(await anKnopf.getAttribute("data-gesperrt")).toBe("ja");
          expect((await page.locator('[data-testid="arbzg-regelung-gesperrt"]').first().textContent()) || "").toMatch(/Von der Inhaberin gesperrt/);
          expect((await page.locator('[data-testid="arbzg-regelung-stand"]').first().textContent()) || "").toMatch(/Jetzt: Aus\./);
          expect(await bild(page, k(5, rolle), breite, theme)).toBeLessThanOrEqual(breite);
          expect((await admin("select value->>'planung:arbzg_streng' as v from public.app_config where key = 'read_from'"))[0]?.v ?? null).toBe(null);
        }
      } finally { await schalter(null); await ctx.close(); }
    }, 600000);
  }

  it("aucune erreur de page (pageerror)", () => {
    expect(seitenFehler).toEqual([]);
  });

  it("aucune requête hors de l'app et du double", () => {
    expect(fremd).toEqual([]);
  });
});
