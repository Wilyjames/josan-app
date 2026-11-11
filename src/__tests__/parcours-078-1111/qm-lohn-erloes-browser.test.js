// process : global de node (eslint le connaît déjà hors .rouge)
// VERT (M2.fix-app-a, 11.11.2026, correctif m2/zero-p078-1111) — était ROUGE VOULU : le QM (lecture seule) peut « Hochladen » une Lohnabrechnung (le Mitarbeiter est prévenu d'un bulletin qui n'existe pas), « übernehmen » une Rechnung (l'écran dit « zugeordnet … gespeichert », rien n'est écrit), et « LO setzen » lui est offert — à verdir par la correction dans src/legacy/App.jsx (LohnView l.13848/13852/13880/13921, FinanzenView hôte l.5894 et l.17075/17472, LohnMonatView l.16856) et src/data/repositories/planung.js (l.723)
// ============================================================
//  PARCOURS 078 (11.11.2026) — QM · Lohn, Statistik, Dokumentation — AU NAVIGATEUR.
//
//  L'app CONSTRUITE (vite build, adresse de staging factice), le monde de
//  banc PGlite (scripts/r33/boot-bank : toutes les migrations, RLS par
//  compte), le compte « p-rolle-qm ». Aucune requête ne quitte 127.0.0.1.
//  DONNÉES INVENTÉES : une Lohnabrechnung d'octobre déposée pour la première
//  personne du monde de banc.
//
//  F1 · MAJEUR — Lohn › Lohnabrechnungen : « Hochladen » est offert au QM.
//       Le serveur refuse la liste (state:lohn, RLS), MAIS le binaire est
//       déposé (file:*) et le Mitarbeiter reçoit la cloche « Deine
//       Lohnabrechnung ist da » pour un bulletin qui n'existe pas.
//       Cause : LohnView (App.jsx:13848) n'a aucune garde ; `up` écrit le
//       fichier et envoie la cloche AVANT de savoir si setLohn passera.
//  F2 · MAJEUR — Controlling › Kosten & Erlöse : « Vorschlag: Nr. … übernehmen »
//       → « Rechnung 26005 zugeordnet — auf 25 Kasten übertragen » puis
//       « Zuordnung gespeichert — der Verlauf konnte nicht geschrieben
//       werden » ; le Kasten montre « ✓ im Register » jusqu'au rechargement,
//       puis plus rien : RIEN n'a été écrit (25 semaines refusées).
//       Cause : l'hôte passe `updateWeek` au QM (App.jsx:5894) ; le texte du
//       refus du journal (App.jsx:17075) dit « gespeichert ».
//  F3 · mineur — Lohn-Monat › LOHN-FREIGABE (LO) : « LO setzen ✓ » offert au
//       QM ; le clic finit en « Rolle „qm“ hat kein Schreibrecht » (id brut).
//  F4 · mineur — Lohnabrechnungen : « Noch keine Lohnabrechnungen
//       hochgeladen. » alors qu'une est déposée (masquée au QM, à juste titre).
//
//  F5 · mineur — Monat & Statistik tait les Schichten non constatées qu'il
//       exclut (App.jsx:12532) ; le Lohn-Monat les liste.
//
//  Le banc construit l'app une fois (≈ 15 s) dans $BANK_TMP (défaut /tmp).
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
const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "josan-parcours-078-dist");
const FAKE = "https://bank.supabase.co";

let server, browser, db, APP, page, fremd = [];
const text = () => page.evaluate(() => document.body.innerText);
const geh = async (pfad, ms = 4000) => {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, pfad);
  await page.waitForTimeout(ms);
};
const knopf = (teil) => page.evaluate((teil) => {
  const b = [...document.querySelectorAll("button")].find((x) => x.offsetParent && !x.disabled && x.innerText.includes(teil));
  if (!b) return false; b.click(); return true; }, teil);
const toasts = () => page.evaluate(() => window.__toasts || []);
const toastsLeeren = () => page.evaluate(() => { window.__toasts = []; });
const dateiZeilen = async () => (await db.query("select key from public.app_state where key like 'file:%' and value is not null")).rows.map((r) => r.key).sort();
const PERSON = {};

beforeAll(async () => {
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  ({ db } = await weltBauen({ log: () => {} }));
  const sd = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
  PERSON.id = sd.mitarbeiter[0].id; PERSON.name = sd.mitarbeiter[0].name;
  await db.query("insert into public.app_state (key, value, version) values ('state:lohn', $1, 10) on conflict (key) do update set value = excluded.value",
    [JSON.stringify([{ id: "bank-lohn-1", maId: PERSON.id, name: PERSON.name, monat: "2026-10", fileId: "bank-f-1", fname: "Lohn_Okt.pdf", ts: "2026-11-02T08:00:00Z" }])]);
  await db.query("insert into public.app_state (key, value, version) values ('file:bank-f-1', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ name: "Lohn_Okt.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKJSVFT0YK" })]);

  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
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
  // chaque toast affiché est retenu (ils ne vivent que quelques secondes)
  await ctx.addInitScript(() => {
    window.__toasts = [];
    const lesen = () => document.querySelectorAll(".toast").forEach((e) => { const s = e.innerText.replace(/\s+/g, " ").trim(); if (s && !window.__toasts.includes(s)) window.__toasts.push(s); });
    document.addEventListener("DOMContentLoaded", () => new MutationObserver(lesen).observe(document.body, { subtree: true, childList: true, characterData: true }));
  });
  page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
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

describe("Parcours 078 · QM au navigateur — Lohn et Kosten & Erlöse", () => {
  it("témoin : le QM ouvre Lohnabrechnungen et lit le refus des montants", async () => {
    await geh("/lohn");
    const t = await text();
    expect(t).toContain("Beträge je Person nur für Lohn");
    expect(fremd).toEqual([]);
  }, 60000);

  it("F4 · une Lohnabrechnung masquée n'est pas annoncée « Noch keine … hochgeladen »", async () => {
    await geh("/lohn");
    expect(await text()).not.toContain("Noch keine Lohnabrechnungen hochgeladen.");
  }, 60000);

  it("F1 · « Hochladen » au QM : aucune cloche « Deine Lohnabrechnung ist da », aucun binaire déposé", async () => {
    await geh("/lohn");
    const vorher = await dateiZeilen();
    const datei = path.join(TMP, "parcours-078-lohn.pdf");
    fs.writeFileSync(datei, "%PDF-1.4\n%%EOF\n");
    const feld = await page.$("input[type=file]");
    if (feld) {
      await feld.setInputFiles(datei);
      await knopf("Hochladen");
      await page.waitForTimeout(4000);
    }
    const glocke = (await db.query("select value from public.app_state where key = 'state:notifv2'")).rows.map((r) => String(r.value)).join("");
    expect(glocke, "le Mitarbeiter est prévenu d'un bulletin que le serveur a refusé").not.toContain("lohn_abrechnung");
    expect(await dateiZeilen(), "un bulletin déposé par un profil sans droit, rattaché à rien").toEqual(vorher);
  }, 60000);

  it("F2 · « Vorschlag … übernehmen » au QM : l'écran n'annonce aucune Zuordnung qui n'est pas écrite", async () => {
    await geh("/finanzen", 5000);
    await toastsLeeren();
    const geklickt = await knopf("übernehmen");
    await page.waitForTimeout(4000);
    const t = await toasts();
    if (geklickt) {
      expect(t.filter((s) => /zugeordnet|Zuordnung gespeichert/.test(s)), "succès annoncé, rien d'écrit").toEqual([]);
    }
    // le serveur, lui, n'a rien : aucune semaine ne porte le numéro
    const wochen = (await db.query("select count(*)::int n from public.app_state where key like 'plan:week:%' and value::text like '%26005%'")).rows[0].n;
    expect(wochen).toBe(0);
    expect(geklickt, "le geste d'écriture est offert à un profil qui ne peut pas écrire").toBe(false);
  }, 60000);

  it("F3 · Lohn-Monat : « LO setzen ✓ » n'est pas offert au QM ; un refus nomme le profil en clair", async () => {
    await geh("/lohnmonat", 5000);
    await toastsLeeren();
    const geklickt = await knopf("LO setzen");
    await page.waitForTimeout(3000);
    const t = await toasts();
    expect(t.filter((s) => s.includes("„qm“")), "id brut du profil dans un message").toEqual([]);
    expect(geklickt, "« LO setzen » offert au QM").toBe(false);
  }, 60000);

  it("F5 · Monat & Statistik dit combien de Schichten du mois ne comptent pas encore (le Lohn-Monat les liste)", async () => {
    await geh("/lohnmonat", 5000);
    expect(await text()).toContain("Schichten nicht bestätigt");   // témoin : le Lohn-Monat les montre
    await geh("/monat", 5000);
    expect(await text(), "Monat tait les Schichten exclues : 1 Mitarbeiter en novembre, 5 dans la seule KW45 de la Wochenbilanz").toMatch(/nicht bestätigt|zählen noch nicht|Entscheidung offen/);
  }, 60000);
});
