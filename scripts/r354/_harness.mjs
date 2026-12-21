// R3.5.4 EXT-24 — gemeinsamer Harness: Welt (PGlite + alle Migrationen), vite, Sitzung als master.
// Nach dem Muster von scripts/r35/view-as-ma-browser-bank.mjs. DONNÉES INVENTÉES, kein Netz.
import { anwendenOhneLesen as __anwenden } from "../paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import net from "node:net";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

export const ROOT = process.cwd();
export const FAKE = "https://bank.supabase.co";
export const HOST = "bank.staging.localhost";
const PASSWORT = "bank";   // nur für das Double

export async function weltBauen(konten, werte, extraSql = []) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const MIG = path.join(ROOT, "supabase", "migrations");
  for (const f of await migrationsReihenfolge(MIG)) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f}: ${String(e.message || e).split("\n")[0]}`); }
  }
  await db.exec(__anwenden(() => fs.readFileSync(path.join(ROOT, "supabase", "seed.sql"), "utf8")));
  for (const k of konten) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, true)
      on conflict (id) do update set role = excluded.role, drole = excluded.drole, mitarbeiter_id = excluded.mitarbeiter_id`,
    [k.id, k.email, k.role, k.drole, k.maId, k.name || null]);
  }
  let v = 1;
  for (const [k, w] of Object.entries(werte))
    await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [k, JSON.stringify(w), v++]);
  for (const s of extraSql) await db.exec(s);
  return db;
}

// 3.5.5 : unter 700 px ist es ein Telefon (wie RETEST-354b) : mobile Darstellung, Touch, doppelte Dichte.
export const telefon = (viewport) => (viewport.width < 700 ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {});

const freierPort = () => new Promise((r) => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });

export async function viteStarten() {
  const port = await freierPort();
  // vite direkt (nicht über npx) und in eigener Prozessgruppe : beenden() trifft die ganze Gruppe — sonst
  // überlebt der vite-Server unter npx jeden Lauf, und die übrig gebliebenen Server bremsen die nächsten Läufe.
  const kind = spawn(path.join(ROOT, "node_modules", ".bin", "vite"), ["--host", "127.0.0.1", "--port", String(port), "--strictPort"], {
    cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true,
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", BROWSER: "none" } });
  let log = "";
  kind.stdout.on("data", (d) => { log += d; }); kind.stderr.on("data", (d) => { log += d; });
  const bis = Date.now() + 120000;
  while (Date.now() < bis && !/Local:|ready in/i.test(log)) {
    if (kind.exitCode != null) throw new Error("vite beendet: " + log.slice(-400));
    await new Promise((r) => setTimeout(r, 200));
  }
  if (!/Local:|ready in/i.test(log)) throw new Error("vite startet nicht: " + log.slice(-400));
  const beenden = () => { try { process.kill(-kind.pid, "SIGTERM"); } catch { /* schon weg */ } };
  return { kind, port, beenden };
}

/** Kontext mit Double-Routing; meldet an (Dispo-Konto) und liefert page + ruhig(). */
export async function anmelden(browser, db, port, konto, konten, viewport, vorher = null) {
  const rest = new PgRest(db, new Map(konten.map((k) => [k.email, k])));
  const APP = `http://${HOST}:${port}/`;
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", ...telefon(viewport) });
  const page = await ctx.newPage();
  const fremd = []; const fehler = []; let offen = 0; let letzter = Date.now();
  await ctx.routeWebSocket(/.*/, (ws) => {
    if (!ws.url().startsWith(FAKE.replace("https", "wss"))) { ws.connectToServer(); return; }
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://${HOST}:${port}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    offen++; letzter = Date.now();
    let antwort;
    try { antwort = (vorher && await vorher({ method: r.method(), url })) || await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    offen--; letzter = Date.now();
    if (antwort.status >= 400) fehler.push(`${antwort.status} ${r.method()} ${new URL(url).pathname}`);
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  const ruhig = async (min = 1200) => { const bis = Date.now() + 30000; await page.waitForTimeout(300);
    while (Date.now() < bis) { if (offen === 0 && Date.now() - letzter > min) return; await page.waitForTimeout(100); } };
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  // vite optimiert beim ersten Aufruf Abhängigkeiten nach und lädt dann neu : einmal neu laden, wenn die Maske ausbleibt
  if (!(await page.waitForSelector("input[type=email]", { timeout: 90000 }).catch(() => null))) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
  }
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  return { ctx, page, ruhig, fremd, fehler };
}
