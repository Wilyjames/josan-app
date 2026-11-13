// ============================================================
//  M2.p-verw-c (11.11.2026) — HARNAIS LOCAL DES SONDES DE COLLISION (copie de gf-c-harnais.mjs, M2.p-gf-c)
//  Profils Verwaltung (`verwaltung`), Lagerist (`material`), Fuhrpark (`fuhrpark`).
//
//  Repris des parcours (a/parcours-084-1111 harnisch.mjs, a/parcours-020-1111) :
//  le VRAI build (vite build, adresse Supabase factice https://bank.supabase.co),
//  le monde de banc PGlite (scripts/r33/boot-bank/welt.mjs : toutes les
//  migrations, RLS par compte), le double PostgREST (pgrest.mjs), Chromium.
//  Tout appel hors 127.0.0.1 est coupé et compté (`fremd`).
//
//  Ce que ce harnais ajoute pour les collisions :
//    · `nutzer(drole)`  : UN CONTEXTE par utilisateur (deux utilisateurs = deux contextes) ;
//    · `n.seite()`      : une page de ce contexte (deux onglets = deux pages) ;
//    · `schreiben`      : le journal de TOUTES les écritures reçues par le faux
//                         serveur (méthode ≠ GET/HEAD, hors /auth/) : qui, quoi, statut ;
//    · `bremse(regex, ms)` : retarde les réponses dont l'URL correspond (ouvre la
//                         fenêtre de course, sans sleep dans le scénario).
//  Aucun fichier écrit dans le dépôt : le build va dans $VERW_C_DIST ou /tmp.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
export const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(process.env.VERW_C_DIST || path.join(os.tmpdir(), "josan-verw-c-dist"));
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
export const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
export const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });

function bauen() {
  if (fs.existsSync(path.join(DIST, "index.html")) && !process.argv.includes("--neu-bauen")) return;
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^TEST$|^NODE_ENV$/.test(k))),
      NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
}

/** Démarre build + serveur + monde + navigateur. */
export async function starten({ viewport = { width: 1440, height: 900 } } = {}) {
  if (!CHROME) throw new Error("Chromium fehlt");
  bauen();
  const { chromium } = await import("playwright");
  const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
  const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({});
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const fremd = []; const schreiben = []; const bremsen = [];
  /** Retarde les réponses dont « MÉTHODE chemin » correspond. Rend une fonction qui lève le frein. */
  const bremse = (regex, ms) => { const b = { regex, ms }; bremsen.push(b); return () => { const i = bremsen.indexOf(b); if (i >= 0) bremsen.splice(i, 1); }; };
  let seq = 0;

  const nutzer = async (drole) => {
    const konto = KONTEN.find((k) => k.drole === drole);
    if (!konto) throw new Error("Konto fehlt: " + drole);
    const ctx = await browser.newContext({ viewport, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.routeWebSocket(/.*/, (ws) => {
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
        ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      });
    });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(APP)) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
      const pfad = url.replace(FAKE, ""); const meth = r.method();
      const marke = `${meth} ${pfad}`;
      const eintrag = (meth !== "GET" && meth !== "HEAD" && meth !== "OPTIONS" && !pfad.startsWith("/auth/"))
        ? { n: ++seq, wer: drole, meth, pfad: pfad.slice(0, 160), body: (r.postData() || "").slice(0, 4000), status: null } : null;
      if (eintrag) schreiben.push(eintrag);
      const b = bremsen.find((x) => x.regex.test(marke));
      if (b) await warten(b.ms);
      let a; try { a = await rest.behandeln({ method: meth, url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      if (eintrag) eintrag.status = a.status;
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    });
    /** Une page (un onglet) connectée. Le premier onglet se connecte ; les suivants partagent la session. */
    const seite = async () => {
      const page = await ctx.newPage();
      page.fehler = [];
      page.on("pageerror", (e) => page.fehler.push(String(e).slice(0, 200)));
      await page.goto(APP, { waitUntil: "domcontentloaded" });
      const ziel = await page.waitForSelector("input[type=email], .side button", { timeout: 120000, state: "attached" });
      if (await ziel.evaluate((e) => e.tagName === "INPUT")) {
        const reiter = page.getByRole("button", { name: "Disposition", exact: true }); if (await reiter.count()) await reiter.first().click();
        await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
        await page.evaluate(() => document.querySelector("form button[type=submit]").click());
      }
      await page.waitForSelector(".side button", { timeout: 120000, state: "attached" });
      await warten(1500);
      return page;
    };
    return { drole, konto, ctx, seite };
  };
  /** Clique une entrée du menu latéral par son libellé exact (première ligne). */
  const menue = async (page, name) => page.evaluate((n) => {
    const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0].trim() === n);
    if (!b) throw new Error("Menü fehlt: " + n + " — da: " + [...document.querySelectorAll(".side button")].map((x) => x.innerText.trim().split("\n")[0]).join(" | "));
    b.click();
  }, name);
  const menueListe = (page) => page.evaluate(() => [...document.querySelectorAll(".side button")].map((x) => x.innerText.trim().split("\n")[0].trim()));
  const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.innerText).join(" || "));
  const kv = async (key) => { const r = (await db.query("select value, version from public.app_state where key = $1", [key])).rows[0]; return r ? { version: Number(r.version), value: typeof r.value === "string" ? JSON.parse(r.value) : r.value } : null; };
  /** Les écritures depuis la marque `ab` (numéro de séquence), filtrées. */
  const seit = (ab, regex) => schreiben.filter((s) => s.n > ab && (!regex || regex.test(`${s.meth} ${s.pfad}`)));
  const marke = () => seq;
  const schliessen = async () => { await browser.close(); server.close(); await db.close(); };
  return { APP, db, fremd, schreiben, bremse, nutzer, menue, menueListe, toasts, kv, seit, marke, schliessen, KONTEN };
}
