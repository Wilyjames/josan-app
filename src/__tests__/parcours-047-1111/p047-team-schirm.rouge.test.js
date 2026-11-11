// ROUGE VOULU : Verwaltung › Kommunikation › Team — ① « Schwarzes Brett » ouvre Team › Anfragen (le Brett n'est plus joignable), ② « Nachrichten beantworten » mène à Anfragen sans le message, ③ Lage dit « Alle Nachrichten gelesen » avec un Postfach non lu — à verdir par la correction dans src/modules/dispoteam/komm/KommTeam.jsx (l.444 et l.933) et src/legacy/App.jsx (l.4335, fenêtre App.jsx)
// ============================================================
//  PARCOURS 047 (11.11.2026) · Verwaltung · Team, Chat, Mitteilungen, cloche.
//
//  Le build de production RÉEL (vite build, Supabase factice
//  https://bank.supabase.co), le monde de banc PGlite de la boot-bank
//  (scripts/r33/boot-bank : toutes les migrations, RLS par compte), un vrai
//  Chromium au bureau (1366 × 768), le compte p-rolle-verwaltung@bank.test.
//  Tout appel hors 127.0.0.1 / bank.supabase.co est coupé. Données inventées.
//
//  ① BRETT — Team › Chats › ligne « Schwarzes Brett » : l'écran s'ouvre sur
//     Team › Anfragen (« Wähle eine Anfrage aus. »). Aucun Aushang, aucun
//     « Veröffentlichen ». La Verwaltung a pourtant le droit d'écrire
//     `anschlaege` (roles.js l.1372) et la recherche globale ne connaît pas
//     « Schwarzes Brett » : le Brett Dispo n'a plus aucune porte.
//     CAUSE : KommTeam.jsx l.933 `if (id === FIX.brett) go("msgs")` ; App.jsx
//     l.4124 change toute cible msgs en Team + `anfrAuf` ; KommTeam.jsx l.444
//     ouvre alors le panneau « anfr ». Le conteneur `ref={anfr}` qui recevait
//     le portail `MitteilungenZentrale` + `MsgsView` (App.jsx l.5810-5824,
//     où vit <SchwarzesBrett>, l.13765) a été retiré par 7e4be64d68 (KOMM-12,
//     « Anfragen natifs dans Team ») : `anfrZiel` reste null, MsgsView ne se
//     monte plus jamais.
//  ② MITTEILUNGEN — un message Mitarbeiter (state:msgs, from "ma", non lu) :
//     Lage › Jetzt erledigen dit « Nachrichten beantworten 1 » ; le clic
//     (cible {view:"msgs"}) ouvre Team › Anfragen, où le message n'est pas.
//     Il est dans Team › Chats (ligne du Mitarbeiter). Même cause (l.444).
//  ③ POSTFACH — un Mitarbeiter écrit à l'Abteilung Verwaltung
//     (chat:konv:a_verwaltung_<personne>) : le rail Team dit « Postfach 1 »,
//     Lage dit « Alle Nachrichten gelesen » et le menu Kommunikation ne bouge
//     pas. CAUSE : App.jsx l.4335 `unread` ne compte que state:msgs ;
//     `altZaehler.showroom` (l.4624) en hérite.
//
//  Sans navigateur dans le conteneur, le banc le dit et se tait (modèle
//  parcours-015-1111/tl-antraege-schirm.test.js, dont le harnais est repris).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import process from "node:process";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const DIST = path.join(os.tmpdir(), "parcours-047-team-dist");
const FAKE = "https://bank.supabase.co";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
let browser = null, server = null, db = null, KONTEN = null, PASSWORT = null, PgRest = null, APP = "", grund = "";

async function bauen() {
  if (fs.existsSync(path.join(DIST, "index.html"))) return;
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$/.test(k))), VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
}

async function sitzung(drole) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const log = { fehler: [] };
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    a(event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) } : {}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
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
  await page.waitForTimeout(2500);
  return { page, ctx, log };
}

async function teamOeffnen(page) {
  await page.locator("nav :text-is('Kommunikation'):visible").first().click();
  await page.waitForTimeout(1200);
  await page.locator(":text-is('Team'):visible").first().click();
  await page.waitForSelector('[data-anker="team.rail.chats"]', { timeout: 30000 });
  await page.waitForTimeout(2000);
}
const jetztErledigen = async (page) => ((await page.evaluate(() => document.body.innerText)).match(/Jetzt erledigen[\s\S]{0,160}/) || [""])[0];
async function kvSetzen(key, wert) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2::jsonb, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(wert)]);
}

beforeAll(async () => {
  if (!CHROME) { grund = "kein Chromium im Container"; return; }
  await bauen();
  ({ KONTEN, PASSWORT } = await import("../../../scripts/r33/boot-bank/welt.mjs"));
  ({ PgRest } = await import("../../../scripts/r33/boot-bank/pgrest.mjs"));
  const { weltBauen } = await import("../../../scripts/r33/boot-bank/welt.mjs");
  ({ db } = await weltBauen({}));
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

const ohne = () => { if (!browser) { console.warn("[parcours-047] übersprungen: " + grund); return true; } return false; };

describe("Parcours 047 · Verwaltung · Team (bureau 1366×768)", () => {
  it("① « Schwarzes Brett » ouvre le Brett (Aushänge, Veröffentlichen)", async () => {
    if (ohne()) return;
    const { page, ctx, log } = await sitzung("verwaltung");
    await teamOeffnen(page);
    await page.locator('[data-anker="team.rail.chats"]').first().click();
    await page.waitForTimeout(1200);
    await page.locator(":text-is('Schwarzes Brett'):visible").first().click();
    const brett = await page.waitForSelector('[data-anker="teamleiter-schwarzes-brett"], [data-anker="pm-aushang-veroeffentlichen"]', { state: "visible", timeout: 10000 }).then(() => true, () => false);
    await ctx.close();
    expect(log.fehler).toEqual([]);
    expect(brett, "aucun Aushang ni « Veröffentlichen » visible après le clic").toBe(true);
  }, 240000);

  it("③ un message d'un Mitarbeiter à l'Abteilung Verwaltung, non lu : Lage ne dit pas « Alle Nachrichten gelesen »", async () => {
    if (ohne()) return;
    // Bertil Bornemann (Mitarbeiter du monde de banc, ERFUNDEN) écrit au Postfach Verwaltung.
    const ts = new Date().toISOString();
    await kvSetzen("chat:konv:a_verwaltung_bertil-bornemann", { messages: [{ id: "c-p047-1", sendeSchluessel: "s_p047_1", text: "Postfach-Frage p047 (erfunden)",
      vonName: "Bertil Bornemann", vonId: "bertil-bornemann", vonRolle: null, ts, dateiName: null, dateiId: null, gepinnt: false, gelesenVon: ["bertil-bornemann"] }] });
    const idx = (await db.query("select value from public.app_state where key = 'state:chatindex'")).rows[0];
    const liste = idx ? (typeof idx.value === "string" ? JSON.parse(idx.value) : idx.value) : [];
    await kvSetzen("state:chatindex", [...new Set([...(Array.isArray(liste) ? liste : []), "a_verwaltung_bertil-bornemann"])]);
    const { page, ctx } = await sitzung("verwaltung");
    const lage = await jetztErledigen(page);
    await teamOeffnen(page);
    const post = await page.locator('[data-anker="team.rail.post"]').first().innerText();
    await ctx.close();
    expect(post.replace(/\s+/g, " "), "témoin : le rail Team compte le fil non lu").toMatch(/Postfach.*1|1.*Postfach/);
    expect(lage, "Lage › Jetzt erledigen").not.toMatch(/Alle Nachrichten gelesen/);
    expect(lage).toMatch(/Nachrichten beantworten\s*\n?\s*1/);
  }, 240000);

  it("② « Nachrichten beantworten » (message Mitarbeiter, state:msgs) met le message à l'écran", async () => {
    if (ohne()) return;
    const roh = (await db.query("select value from public.app_state where key = 'state:msgs'")).rows[0].value;
    const msgs = typeof roh === "string" ? JSON.parse(roh) : roh;
    msgs.push({ id: "p047-m1", maId: "bertil-bornemann", name: "Bertil Bornemann", from: "ma", topic: "allgemein",
      text: "Adresse geändert p047 (erfunden)", ts: new Date().toISOString(), rd: false, rm: true });
    await kvSetzen("state:msgs", msgs);
    const { page, ctx } = await sitzung("verwaltung");
    expect(await jetztErledigen(page), "témoin : Lage annonce le message").toMatch(/Nachrichten beantworten/);
    await page.getByText("Nachrichten beantworten").first().click();
    await page.waitForTimeout(3500);
    const sichtbar = await page.getByText("Adresse geändert p047", { exact: false }).first().isVisible().catch(() => false);
    await ctx.close();
    expect(sichtbar, "le message du Mitarbeiter n'est pas à l'écran après le clic").toBe(true);
  }, 240000);
});
