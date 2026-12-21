// ============================================================
//  H-MAT-VERLUST + AUDIT-MAT A7 (12.11.2026, M1.ba-05, demande M1 08:41Z : « le MA déclare,
//  pas seulement 0 sortie ») — LE GESTE JUSQU'AU BOUT, AU NAVIGATEUR.
//
//  La chaîne réelle : l'app CONSTRUITE (vite build, staging factice), le monde de banc PGlite
//  (scripts/r33/boot-bank, toutes les migrations, RLS par compte), réseau coupé hors 127.0.0.1,
//  la garde navigateur du dépôt (setup-banc-ohne-prod, @6dfaaf9adb). DONNÉES INVENTÉES.
//  Le monde reçoit : une Schicht AUJOURD'HUI pour le compte MA, avec un matériel planifié
//  (block.mat), et une Baustelle PASSÉE au Lager (sortie puis retour, rien dehors).
//  ① A7 AUS : le MA ouvre « Alles zur Schicht » → Material → « Nicht erhalten » : refusé, rien écrit ;
//  ② A7 EIN : le même geste écrit UN signalement (gemeldetVon = le MA) ;
//  ③ le Lager le voit (state:material.nichtErhalten, lu par le compte Material) ;
//  ④ H-MAT-VERLUST EIN : le compte Material déclare « Verlust (nachträglich) » sur la Baustelle passée :
//     Bestand 20 → 18, le tiroir verlusteNachtraeglich, bewegungen intacts.
//  Le banc reconstruit l'app à chaque passage dans $BANK_TMP.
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
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-a7-verlust-dist");
const FAKE = "https://bank.supabase.co";
const ART = "art-a7-gitter", ALT = "A7 Altstadt (beendet)";
const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });
/** Une image pour qui débogue (BANK_BILD=dossier) ; rien sinon. */
const bild = async (page, name) => { if (process.env.BANK_BILD) await page.screenshot({ path: path.join(process.env.BANK_BILD, name + ".png"), fullPage: true }).catch(() => {}); };

let server, browser, db, APP, rest, fremd = [], MA = null;
const admin = async (text, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(text, p)).rows; };
const material = async () => JSON.parse((await admin("select value from public.app_state where key = 'state:material'"))[0].value);
const schalter = (k, v) => admin(v ? `update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text) where key = 'read_from'`
  : `update public.app_config set value = value - $1::text where key = 'read_from'`, v ? [k, v] : [k]);

// Monde daté, un seul « maintenant » pour tout le banc. La Schicht écrite va de 05:00 à 23:30 ; le geste « Nicht erhalten » se
// joue sur la Schicht du moment. Avant : le jour venait du fuseau du processus de test (UTC chez une porte), « Heute » de
// Berlin, et l'heure réelle tombait parfois hors de la Schicht (rouge de 23:30 à 05:00 à Berlin). Maintenant : le jour du
// calendrier de Berlin, à 11:00Z (12:00 ou 13:00 à Berlin, dans la Schicht), pour la Schicht écrite ET pour l'horloge du
// navigateur, posée avant le chargement de la page.
const berlinTag = (x) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(x));
const JETZT = new Date(berlinTag(Date.now()) + "T11:00:00.000Z");
const tageZwischen = (von, bis) => Math.round((Date.parse(bis + "T00:00:00Z") - Date.parse(von + "T00:00:00Z")) / 86400000);

/** Une Schicht aujourd'hui pour le compte MA, avec un matériel planifié ; écrite comme la Dispo (plan_woche_schreiben). */
async function schichtHeute(tags) {
  const heute = berlinTag(JETZT);
  const master = KONTEN.find((k) => k.drole === "master");
  const alsMaster = async (text, p) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return (await db.query(text, p)).rows; } finally { await db.exec("reset role"); }
  };
  for (const tag of tags) {
    const kv = JSON.parse((await admin("select value from public.app_state where key = $1", ["plan:week:" + tag]))[0].value);
    const d = tageZwischen(berlinTag(kv.monday), heute);
    if (d < 0 || d > 6) continue;
    // la Dispo lit d'abord (CAS des tables : « erst_lesen »), puis écrit sur ce qu'elle a lu
    const lese = (await alsMaster("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(kv)]))[0].r;
    const w = lese && lese.woche ? lese.woche : kv;
    const b = w.blocks[0];
    b.d[d] = ["05:00-23:30", "InfraGo", "A-2270", "X", "", "", "", "", "", "", "", "", "", (b.d[d] && b.d[d][13]) || "a7-heute"];
    b.p[0][d] = ["100 SI", MA.name, MA.name, "X"];
    b.m = [...(b.m || []), [String(d), "Absperrgitter", "4", "", "", ART, "", "", "Stück"]];
    const r = (await alsMaster("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [tag, JSON.stringify(w), JSON.stringify(lese && lese.gelesen || null)]))[0].r;
    if (!(r && r.ok)) throw new Error("plan_woche_schreiben : " + JSON.stringify(r).slice(0, 300));
    // la copie KV (plan:week:<tag>) que lit le compte MA, comme l'écrit la Dispo
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify({ ...kv, ...w, tag, monday: kv.monday }), "plan:week:" + tag]);
    return { tag, baustelle: b.a };
  }
  throw new Error("aucune semaine du monde de banc ne contient aujourd'hui");
}

beforeAll(async () => {
  execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  let tags;
  ({ db, tags } = await weltBauen({ log: () => {} }));
  MA = JSON.parse((await admin("select value from public.app_state where key = 'app:stammdaten'"))[0].value).mitarbeiter[0];
  await schichtHeute(tags);
  await admin(`insert into public.app_state (key, value, version) values ('state:material', $1, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify({
    inventar: [{ id: ART, name: "Absperrgitter", kategorie: "absperrung", einheit: "Stück", bestand: 20, mindest: 2 }],
    bewegungen: [
      { id: "a7-b1", artikelId: ART, typ: "ausgabe", menge: 4, baustelle: ALT, wer: "Lager", empfaenger: MA.name, ts: "2026-09-01T08:00:00.000Z" },
      { id: "a7-b2", artikelId: ART, typ: "rueckgabe", menge: 4, baustelle: ALT, wer: "Lager", ts: "2026-09-20T08:00:00.000Z" }],
    rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [] })]);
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
}, 600000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); if (db) await db.close(); });

async function angemeldet(drole, viewport) {
  const ctx = await browser.newContext({ viewport, isMobile: viewport.width < 600, hasTouch: viewport.width < 600, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.clock.install({ time: JETZT });   // le même « maintenant » que la Schicht écrite (voir JETZT)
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

/** Le geste du MA : Heute → « Alles zur Schicht » → Material → « Nicht erhalten ». Rend le texte de la page après le geste. */
async function nichtErhaltenGeste() {
  const { ctx, page } = await angemeldet("mitarbeiter", { width: 390, height: 844 });
  try {
    const heute = page.locator("nav button, nav a, [role=tab], button", { hasText: /^\s*Heute\s*$/ });
    if (await heute.count()) { await heute.first().click(); await warten(1500); }
    const zeile = page.locator('[data-anker="heute.alles-zur-schicht.zeile"][data-k="material"]');
    await zeile.first().waitFor({ timeout: 60000 });
    await zeile.first().click();
    const knopf = page.locator("[data-anker=sakra-mappe-material-nicht-erhalten]");
    await knopf.first().waitFor({ timeout: 30000 });
    await knopf.first().click();
    await warten(2500);
    return await page.evaluate(() => document.body.innerText);
  } finally { await bild(page, "a7-ma"); await ctx.close(); }
}

describe("A7 + H-MAT-VERLUST · le geste au navigateur", () => {
  it("① A7 AUS : « Nicht erhalten » refusé, rien écrit", async () => {
    await schalter("material.ma_nicht_erhalten", null);
    const vor = (await material()).nichtErhalten.length;
    await nichtErhaltenGeste();
    expect((await material()).nichtErhalten.length).toBe(vor);
  }, 300000);

  it("② ③ A7 EIN : le MA déclare, UN signalement écrit à son nom, le Lager le lit", async () => {
    await schalter("material.ma_nicht_erhalten", "ein");
    const vor = (await material()).nichtErhalten.length;
    const text = await nichtErhaltenGeste();
    expect(text).toMatch(/Materialwirtschaft informiert/);
    const ne = (await material()).nichtErhalten;
    expect(ne).toHaveLength(vor + 1);
    expect(ne.at(-1)).toMatchObject({ artikel: "Absperrgitter" });
    expect([ne.at(-1).gemeldetVon, ne.at(-1).person]).toContain(MA.name);
    // ③ le Lager : le compte Material lit la clé sous RLS et y trouve le signalement
    const lager = KONTEN.find((k) => k.drole === "material");
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: lager.id, role: "authenticated" })]);
    await db.exec("set role authenticated");
    const sicht = (await db.query("select value from public.app_state where key = 'state:material'")).rows;
    await db.exec("reset role");
    expect(sicht).toHaveLength(1);
    expect(JSON.parse(sicht[0].value).nichtErhalten.map((x) => x.id)).toContain(ne.at(-1).id);
  }, 300000);

  it("④ H-MAT-VERLUST EIN : le Lager déclare la perte sur la Baustelle passée, Bestand 20 → 18", async () => {
    await schalter("material:verlust_nachtraeglich", "an");
    const vorher = await material();
    const { ctx, page } = await angemeldet("material", { width: 1440, height: 900 });
    try {
      const knopf = page.locator("[data-anker=material-verlust-melden]");
      const bereich = page.getByText(/^\s*Material\s*$/).locator("visible=true");
      if (!(await knopf.count()) && (await bereich.count())) { await bereich.first().click(); await warten(2000); }
      if (!(await knopf.count())) for (const t of await page.locator("button", { hasText: /Lage & Verbrauch|QR-Verfolgung & Verlauf/ }).all()) {
        try { await t.click({ timeout: 2000 }); await warten(800); } catch { /* weiter */ }
        if (await knopf.count()) break;
      }
      await knopf.first().waitFor({ timeout: 30000 });
      await knopf.first().click();
      await page.locator("[data-anker=material-verlust-blatt]").waitFor({ timeout: 15000 });
      await page.fill("[data-anker=material-verlust-baustelle]", ALT);
      await page.locator("[data-anker=material-verlust-artikel]").click();
      await page.locator(`[role=option][data-wert="${ART}"]`).click();
      await page.fill("[data-anker=material-verlust-menge]", "2");
      await page.fill("[data-anker=material-verlust-grund]", "beim Inventar nicht gefunden");
      await page.locator("[data-anker=material-verlust-senden]").click();
      await warten(2500);
    } finally { await bild(page, "verlust-lager"); await ctx.close(); }
    const nachher = await material();
    expect(nachher.inventar.find((a) => a.id === ART).bestand).toBe(18);
    expect(nachher.bewegungen).toEqual(vorher.bewegungen);
    expect(nachher.verlusteNachtraeglich).toHaveLength(1);
    expect(nachher.verlusteNachtraeglich[0]).toMatchObject({ typ: "verlust_nachtraeglich", baustelle: ALT, menge: 2 });
  }, 300000);

  it("aucune requête hors de l'app et du double", () => {
    expect(fremd).toEqual([]);
  });
});
