// ============================================================
//  REVUE dispoteam (11.11.2026) — P077-2 repris du parcours 077 (a/parcours-077-1111 @f93fc6c509), part P077-2 seule.
//  Team, téléphone 390×844, compte QM du monde de banc : ouvrir un fil puis Retour (geste Android / bouton du
//  navigateur) doit fermer le fil et rester dans Team — avant : on quittait Team pour l'écran d'avant, fil perdu.
//  Correction : src/modules/dispoteam/komm/KommTeam.jsx:939 (mod-dispoteam 14/17, une étape d historique tant que le fil est ouvert ;
//  la même correction posée par la revue l. 442 a été retirée pour ne pas doubler l étape).
//  L'app CONSTRUITE, le monde PGlite (scripts/r33/boot-bank), aucune requête hors 127.0.0.1. Monde inventé.
//  Le banc construit l'app une fois (≈ 15 s) dans $BANK_TMP (défaut /tmp) ; DT_NEUBAU=1 force la reconstruction.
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
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-rev-dispoteam-077-dist");
const FAKE = "https://bank.supabase.co";

let server, browser, db, rest, APP;
const fremd = [];

async function kontext(viewport) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block" });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  }));
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { if (!/whatsapp\.com/.test(url)) fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  const konto = KONTEN.find((k) => k.drole === "qm");
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 });
  await page.waitForTimeout(2000);
  return page;
}
// navigation interne de l'app (le menu fait la même chose : pushState + popstate)
const geh = async (page, pfad, ms = 3500) => {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, pfad);
  await page.waitForTimeout(ms);
};
const sichtbar = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].some((x) => x.offsetParent), sel);

beforeAll(async () => {
  if (process.env.DT_NEUBAU === "1" || !fs.existsSync(path.join(DIST, "index.html"))) {
    execFileSync("node", ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  ({ db } = await weltBauen({ log: () => {} }));
  rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}/`;
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
}, 300000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); });

describe("Revue dispoteam · P077-2 · Retour au téléphone", () => {
  it("P077-2 · Team, téléphone : Retour depuis un fil ramène à la liste des Chats, on reste dans Team", async () => {
    const page = await kontext({ width: 390, height: 844 });
    await geh(page, "/abwesenheiten", 2500);
    await geh(page, "/showroom", 4000);
    expect(await sichtbar(page, '[data-anker="team.zeile.team"]'), "témoin : la liste des Chats").toBe(true);
    await page.evaluate(() => [...document.querySelectorAll('[data-anker="team.zeile.team"]')].find((x) => x.offsetParent).click());
    await page.waitForTimeout(2500);
    expect(await sichtbar(page, "textarea"), "témoin : le fil « Ganzes Team » est ouvert").toBe(true);
    await page.goBack();
    await page.waitForTimeout(3000);
    expect(new URL(page.url()).pathname, "Retour a quitté Team").toBe("/showroom");
    expect(await sichtbar(page, '[data-anker="team.zeile.team"]'), "Retour ramène à la liste").toBe(true);
    expect(fremd).toEqual([]);
    await page.context().close();
  }, 180000);
  it("P077-2 ② · le bouton « Zurück » de l'app ferme le fil SANS laisser d'étape morte : le Retour suivant quitte Team comme avant", async () => {
    const page = await kontext({ width: 390, height: 844 });
    await geh(page, "/abwesenheiten", 2500);
    await geh(page, "/showroom", 4000);
    await page.evaluate(() => [...document.querySelectorAll('[data-anker="team.zeile.team"]')].find((x) => x.offsetParent).click());
    await page.waitForTimeout(2500);
    expect(await sichtbar(page, "textarea"), "témoin : le fil est ouvert").toBe(true);
    await page.evaluate(() => [...document.querySelectorAll('button[aria-label="Zurück"]')].find((x) => x.offsetParent).click());
    await page.waitForTimeout(2500);
    expect(await sichtbar(page, '[data-anker="team.zeile.team"]'), "« Zurück » ramène à la liste").toBe(true);
    expect(new URL(page.url()).pathname).toBe("/showroom");
    await page.goBack();
    await page.waitForTimeout(3000);
    expect(new URL(page.url()).pathname, "le Retour suivant quitte Team (aucune étape morte)").toBe("/abwesenheiten");
    expect(fremd).toEqual([]);
    await page.context().close();
  }, 180000);
});
