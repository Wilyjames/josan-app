// process : global de node (eslint le connaît déjà hors .rouge)
// VERT (M2.fix-app-a, 11.11.2026, correctif m2/zero-p076-086-1111) — était ROUGE : la QM-Übersicht dit « Mitarbeiter nicht planbar — nicht gemessen » pendant que le radar Dokumente en compte, et les gestes de la Vorschau perdent leur contexte — à verdir par la correction dans src/legacy/App.jsx (menueWeltBau l.4565, onVorschauAktion l.6072) et src/modules/verwaltung/components/VerwaltungBereich.jsx (l.489)
// ============================================================
//  PARCOURS 076 (11.11.2026) — QM · Dokumente, Pflichten, Sperre — AU NAVIGATEUR.
//
//  L'app CONSTRUITE (vite build, adresse de staging factice), le monde de
//  banc PGlite (scripts/r33/boot-bank : toutes les migrations, RLS par
//  compte), le compte « p-rolle-qm ». Aucune requête ne quitte 127.0.0.1 :
//  tout ce qui vise Supabase est servi par le double PgRest, le reste est
//  coupé et compté. DONNÉES INVENTÉES (deux pièces, deux personnes).
//
//  F1 · MAJEUR — l'espace « Qualifikationen und Entwicklung » de la
//       QM-Übersicht (son écran métier) et la Lage disent
//       « Mitarbeiter nicht planbar — … — nicht gemessen » et
//       « Nachweis läuft vor einer geplanten Schicht ab — nicht gemessen »,
//       alors que « Dokumente & Befähigungen » montre au même compte
//       « WER IST NICHT PLANBAR (1) » et la Vorschau. Cause : la coque
//       (App.jsx, `menueWeltBau`, l.4524-4574) ne produit jamais les sources
//       `maNichtPlanbar` ni `nachweisLaeuftAb` ; seul le GF-Cockpit les bâtit
//       (GfCockpit.jsx:258/278/337/345). La QM-Übersicht reçoit `menueWelt`
//       (App.jsx:5709).
//  F3 · MAJEUR — Vorschau « Nachweise, die vor einer geplanten Schicht
//       ablaufen » : « Erneuerung prüfen » n'a AUCUN effet (personne n'est
//       ouvert dans le Unterlagenkasten) ; « Betroffene Einsätze öffnen »
//       ouvre la semaine COURANTE, pas celle de la vacation touchée. Cause :
//       l'action porte `kontext` (maId, weekTag — vorschauAblauf.js:475-485),
//       l'hôte n'en lit que la vue : `onVorschauAktion={(a)=>go(a.ziel)}`
//       (App.jsx:6072), et `go("dokumente")` depuis `dokumente` ne fait rien.
//
//  Le banc reconstruit l'app à chaque passage (≈ 10 s) dans $BANK_TMP (défaut : le dossier temporaire du système).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-parcours-076-dist");
const FAKE = "https://bank.supabase.co";
const tag = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

let server, browser, db, APP, page, fremd = [];
const text = () => page.evaluate(() => document.body.innerText);
const geh = async (pfad, ms = 3500) => {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, pfad);
  await page.waitForTimeout(ms);
};
const knopf = (anfang, n = 0) => page.evaluate(({ anfang, n }) => {
  const b = [...document.querySelectorAll("button")].filter((x) => x.offsetParent && x.innerText.trim().startsWith(anfang))[n];
  if (!b) return false; b.click(); return true; }, { anfang, n });
const PERSON_GESPERRT = { idx: 0 }, PERSON_VORSCHAU = { idx: 3 };
// Monde daté : weltBauen ne garantit des Schichten que jusqu'à aujourd'hui + 12 jours (fenêtre glissante de welt.mjs ; avant le
// 03.01.2027, au plus loin jusqu'au dimanche 03.01). À J+20, la pièce de B n'était suivie d'aucune Schicht dès le 14.12 (J+20 =
// 03.01) : pas de carte Vorschau pour B, rouge. À J+7, l'échéance tombe toujours avant des Schichten du monde (J+8 à J+12) et
// dans l'horizon Vorschau (30 jours), quel que soit le jour où le banc tourne.
const B_TAGE = 7;

beforeAll(async () => {
  {   // TOUJOURS reconstruit (≈ 10 s) : un build gardé d'un autre état du code jugerait autre chose que le code présent
    // comme scripts/r33/boot-bank/bank.mjs : un vrai `vite build` de production, hors du processus de vitest
    execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  ({ db } = await weltBauen({ log: () => {} }));
  // Le catalogue et les pièces (INVENTÉS) : une Pflicht échue (A, bloqué aujourd'hui) et un Prüfungsschein à J+B_TAGE (B, Vorschau).
  const sd = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
  const ma = sd.mitarbeiter.map((m) => m.id);
  PERSON_GESPERRT.id = ma[PERSON_GESPERRT.idx]; PERSON_GESPERRT.name = sd.mitarbeiter[PERSON_GESPERRT.idx].name;
  PERSON_VORSCHAU.id = ma[PERSON_VORSCHAU.idx]; PERSON_VORSCHAU.name = sd.mitarbeiter[PERSON_VORSCHAU.idx].name;
  const AUF = { id: "bank-t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
  const SIPO = { id: "bank-t-sipo", name: "Prüfungsschein 100 SI Sicherungsposten", kategorie: "pruefung", pflicht: false, warnungTage: [30, 7], voraussetzungFuerFunktionen: ["100"] };
  const g = { status: "geprueft", wer: "Bank Prüfer", am: "2026-10-01T08:00:00Z" };
  const docs = [];
  for (const id of ma) {
    docs.push({ id: "bank-auf-" + id, mitarbeiterId: id, typId: AUF.id, ausgestelltAm: "2025-01-10", ablaufAm: id === PERSON_GESPERRT.id ? tag(-3) : tag(500), pruefung: g, createdAt: "2026-10-01T08:00:00Z" });
    docs.push({ id: "bank-sipo-" + id, mitarbeiterId: id, typId: SIPO.id, ausgestelltAm: "2025-01-10", ablaufAm: id === PERSON_VORSCHAU.id ? tag(B_TAGE) : tag(200), pruefung: g, createdAt: "2026-10-01T08:00:00Z" });
  }
  const vw = { dokumentTypen: [AUF, SIPO], maDokumente: docs, maFunktionen: Object.fromEntries(ma.map((id) => [id, ["100 SI"]])),
    schulungen: [], kostenPositionen: [], urlaubKonto: {}, urlaubFreigaben: {}, medizinischZugriffe: [], psaArtikel: [], psaBestellungen: [],
    schulungenPapierkorb: [], kostenPapierkorb: [], dokumentTypenPapierkorb: [], psaArtikelPapierkorb: [], psaBestellungenPapierkorb: [],
    dokumentTypenStandardVersion: 4, dokumentTypenDublettenVersion: 1 };
  await db.query("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 5000) on conflict (key) do update set value = excluded.value, version = excluded.version", [JSON.stringify(vw)]);

  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}/`;

  const konto = KONTEN.find((k) => k.drole === "qm");
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block" });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  }));
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  page = await ctx.newPage();
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 });
  await page.waitForTimeout(2000);
}, 300000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); });

const NICHT_PLANBAR_UNGEMESSEN = "Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert — nicht gemessen";
const VORSCHAU_UNGEMESSEN = "Nachweis läuft vor einer geplanten Schicht ab — nicht gemessen";

describe("Parcours 076 · QM au navigateur", () => {
  it("témoin : « Dokumente & Befähigungen » montre au QM la personne bloquée et la Vorschau", async () => {
    await geh("/dokumente", 5000);
    const t = await text();
    expect(t).toMatch(/WER IST NICHT PLANBAR \(1\)/i);
    expect(t).toContain(PERSON_GESPERRT.name);
    expect(t).toContain("Nachweis läuft vor einer geplanten Schicht ab");
    expect(fremd).toEqual([]);
  }, 60000);

  it("F1 · la QM-Übersicht (son écran métier) ne dit pas « nicht gemessen » ce que le radar mesure", async () => {
    await geh("/qmcockpit", 5000);
    const t = await text();
    expect(t).toContain("Qualifikationen");
    expect(t, "QM-Übersicht : la règle ma_nicht_planbar reste « nicht gemessen »").not.toContain(NICHT_PLANBAR_UNGEMESSEN);
    expect(t, "QM-Übersicht : la Vorschau reste « nicht gemessen »").not.toContain(VORSCHAU_UNGEMESSEN);
  }, 60000);

  it("F1 · la Lage non plus", async () => {
    await geh("/lage", 5000);
    const t = await text();
    expect(t).toContain("Lage");
    expect(t).not.toContain(NICHT_PLANBAR_UNGEMESSEN);
  }, 60000);

  it("F3 · « Erneuerung prüfen » ouvre le Unterlagenkasten de la personne nommée", async () => {
    await geh("/lage", 1500); await geh("/dokumente", 4000);
    // le bouton de la carte de B (Prüfungsschein à J+B_TAGE), pas celle de A
    expect(await page.evaluate((name) => { const b = [...document.querySelectorAll("button")].find((x) => x.offsetParent && x.innerText.trim() === "Erneuerung prüfen"
      && (x.closest(".kf-item") || x.parentElement.parentElement).innerText.includes(name)); if (!b) return false; b.click(); return true; }, PERSON_VORSCHAU.name)).toBe(true);
    await page.waitForTimeout(2000);
    const gewaehlt = await page.evaluate(() => { const s = document.querySelector('[data-anker="verwaltung.ma-wahl"]'); return s ? (s.value != null ? s.value : s.innerText) : null; });
    const t = await text();
    const i = t.indexOf("UNTERLAGENKASTEN");
    expect(t.slice(i, i + 200), "le bouton n'a rien ouvert").not.toContain("Erst einen Mitarbeiter wählen.");
    expect(String(gewaehlt || "") + t.slice(i, i + 200)).toContain(PERSON_VORSCHAU.name);
  }, 60000);

  it("F3 · « Betroffene Einsätze öffnen » montre la semaine de la vacation touchée", async () => {
    await geh("/lage", 1500); await geh("/dokumente", 4000);
    // la première vacation touchée, telle que la carte la nomme (« TT.MM.JJ · Baustelle · Funktion »)
    const erste = await page.evaluate(() => { const e = [...document.querySelectorAll("*")].find((x) => x.children.length === 0 && /^\d\d\.\d\d\.\d\d · /.test(x.innerText || "")); return e ? e.innerText.slice(0, 8) : null; });
    expect(erste).toMatch(/^\d\d\.\d\d\.\d\d$/);
    expect(await knopf("Betroffene Einsätze öffnen")).toBe(true);
    await page.waitForTimeout(3500);
    expect(new URL(page.url()).pathname).toMatch(/^\/plan\//);
    const kopf = (await text()).split("\n").find((z) => /^KW \d+ · \d\d\.\d\d-\d\d\.\d\d\.\d\d/.test(z));
    const m = /(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d)/.exec(kopf || "");
    expect(m).toBeTruthy();
    // L'en-tête ne porte que l'année de FIN (« KW 53 · 28.12-03.01.27 ») : une semaine à cheval commence l'année d'avant.
    const [, d1, m1, d2, m2, j] = m; const jBis = 2000 + Number(j), jVon = Number(m1) > Number(m2) ? jBis - 1 : jBis;
    const iso = (d, mo, jahr) => `${jahr}-${mo}-${d}`;
    const [ed, em, ej] = erste.split(".");
    const z = `20${ej}-${em}-${ed}`;
    expect(z >= iso(d1, m1, jVon) && z <= iso(d2, m2, jBis), `vacation ${erste} hors de la semaine ouverte « ${kopf} »`).toBe(true);
  }, 60000);
});
