// ============================================================
//  PROFILS 1111 · Teamleiter · axe C (collisions) — LE HARNAIS DES SONDES.
//
//  Local seulement : build de prod (vite build, Supabase factice
//  https://bank.supabase.co), monde de banc PGlite de la boot-bank
//  (scripts/r33/boot-bank/welt.mjs : toutes les migrations, RLS par compte),
//  UN PgRest partagé (ses requêtes passent en série), Chromium préinstallé.
//  Tout appel hors 127.0.0.1 / bank.supabase.co est coupé et COMPTÉ (`fremd`).
//  Rien n'atteint Staging ni la Prod.
//
//  Ce que le harnais ajoute aux outils des parcours (modèle : banc d'écran du
//  parcours 015) :
//   · plusieurs contextes sur LA MÊME base (deux utilisateurs, deux appareils) ;
//   · un journal des ÉCRITURES par contexte (méthode, chemin, clé KV, statut) ;
//   · `netz.verzoegern(regex, ms)` / `netz.halten(regex)` : réponse lente ou
//     retenue (elle arrive après une seconde action) ;
//   · le TEMPS RÉEL joué : après chaque écriture, les clés d'app_state dont la
//     version a bougé sont annoncées sur le websocket des AUTRES contextes
//     (postgres_changes sur app_state_signal, comme src/supabase.js l.512-528) ;
//     `welt.echtzeit = false` le rend muet (le filet de 20 s reste).
//
//  Copie de scripts/profils-1111/tl-c-lib.mjs (m2/p-tl-c-1111) ; seul ajout : NODE_ENV=production au build (sous vitest, NODE_ENV=test donne 277 fichiers > MAX_ASSETS 140 et le banc se tait).
//  Usage : TZ=UTC node scripts/profils-1111/tl-c-<sonde>.mjs
//  DIST : dossier du build (défaut : $TMPDIR/profils-1111-dist, construit au besoin).
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import process from "node:process";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
export const FAKE = "https://bank.supabase.co";
export const DIST = process.env.DIST || fs.mkdtempSync(path.join(os.tmpdir(), "zero-pr-tl-c-dist-"));   // train33 : un dossier NEUF par banc — un dossier partagé servait le bundle d'une autre tête (ou un build vidé par un banc voisin en parallèle)
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));

export function bauen() {
  if (process.env.DIST && fs.existsSync(path.join(DIST, "index.html"))) return;   // un build réutilisé seulement s'il est donné exprès (DIST=)
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
}

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json" };

export async function weltStarten({ weltOptionen = {}, vorbereiten = null } = {}) {
  if (!CHROME) throw new Error("kein Chromium im Container");
  bauen();
  const { KONTEN, PASSWORT, weltBauen } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
  const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
  const { db } = await weltBauen(weltOptionen);
  if (vorbereiten) await vorbereiten(db);
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://bank.staging.localhost:${server.address().port}/`;
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--headless", "--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });

  const welt = { db, rest, browser, APP, KONTEN, PASSWORT, echtzeit: true, fremd: [], sitzungen: [], versionen: new Map() };

  // ---- la base, lue par le harnais (hors RLS : le harnais est le témoin) ----
  welt.kv = async (key) => { const r = (await rest.seriell(() => db.query("select value, version from public.app_state where key = $1", [key]))).rows[0]; return r ? { wert: JSON.parse(r.value), version: Number(r.version) } : null; };
  welt.sql = async (q, p = []) => (await rest.seriell(() => db.query(q, p))).rows;
  welt.kvSetzen = async (key, fn) => { const a = await welt.kv(key); const neu = fn(a ? a.wert : undefined);
    await rest.seriell(() => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now()`, [key, JSON.stringify(neu)]));
    await welt.signale(null); return neu; };
  const versionenLesen = async () => new Map((await welt.sql("select key, version from public.app_state")).map((z) => [z.key, Number(z.version)]));
  welt.versionen = await versionenLesen();
  /** Annonce aux AUTRES contextes les clés dont la version a bougé (temps réel joué). */
  welt.signale = async (von) => {
    const jetzt = await versionenLesen(); const bewegt = [];
    for (const [k, v] of jetzt) if (welt.versionen.get(k) !== v) bewegt.push(k);
    welt.versionen = jetzt;
    if (!welt.echtzeit) return bewegt;
    for (const s of welt.sitzungen) if (s !== von) for (const k of bewegt) s.signal(k);
    return bewegt;
  };

  welt.sitzung = async (drole, { viewport = { width: 390, height: 844 }, uhr = null, name = drole } = {}) => {
    const konto = KONTEN.find((k) => k.drole === drole);
    if (!konto) throw new Error("kein Konto " + drole);
    const ctx = await browser.newContext({ viewport, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    if (uhr) await ctx.clock.install({ time: new Date(uhr) });
    const s = { name, konto, ctx, page: null, log: { fehler: [], konsole: [], schreiben: [], antworten: [] }, ws: [], regeln: [], gehalten: [] };
    // --- websocket : acquitte tout, garde les abonnements pour pouvoir annoncer ---
    await ctx.routeWebSocket(/.*/, (ws) => { const h = { ws, arr: false, kanaele: new Map() }; s.ws.push(h);
      ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); h.arr = arr; const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") { const pc = ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })); h.kanaele.set(topic, { jr, pc }); a({ postgres_changes: pc }); }
        else a({}); }); });
    s.signalTabelle = (tabelle, record = {}, type = "UPDATE") => { let n = 0;
      for (const h of s.ws) for (const [topic, k] of h.kanaele) { const ids = k.pc.filter((x) => x.table === tabelle).map((x) => x.id); if (!ids.length) continue;
        const payload = { ids, data: { schema: "public", table: tabelle, commit_timestamp: new Date().toISOString(), type, columns: [], record, old_record: {}, errors: null } };
        try { h.ws.send(JSON.stringify(h.arr ? [k.jr, null, topic, "postgres_changes", payload] : { topic, event: "postgres_changes", payload, ref: null })); n++; } catch { /* fermé */ } }
      return n; };
    s.signal = (key) => s.signalTabelle("app_state_signal", { key });
    // --- réseau : app locale, Supabase factice → PgRest, le reste coupé et compté ---
    s.netz = {
      /** Retarde de `ms` les réponses dont « MÉTHODE chemin?query corps » matche. */
      verzoegern: (re, ms) => { const r = { re, ms }; s.regeln.push(r); return () => { s.regeln = s.regeln.filter((x) => x !== r); }; },
      /** Retient la réponse (la requête EST exécutée en base) jusqu'à `los()`. */
      halten: (re, { vorDb = false } = {}) => { let los; const tor = new Promise((r) => { los = r; }); const r = { re, tor, vorDb }; s.regeln.push(r); return () => { s.regeln = s.regeln.filter((x) => x !== r); los(); }; },
      /** Fait échouer (coupure réseau) les requêtes qui matchent — avant la base. */
      kappen: (re) => { const r = { re, kappen: true }; s.regeln.push(r); return () => { s.regeln = s.regeln.filter((x) => x !== r); }; },
      /** La requête passe en base, mais la RÉPONSE est perdue (le client croit à un échec). */
      antwortVerlieren: (re) => { const r = { re, verlieren: true }; s.regeln.push(r); return () => { s.regeln = s.regeln.filter((x) => x !== r); }; },
    };
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(APP)) return route.continue();
      if (!url.startsWith(FAKE)) { welt.fremd.push(url.slice(0, 120)); return route.abort(); }
      const u = new URL(url); const body = r.postData(); const methode = r.method();
      const sig = `${methode} ${u.pathname}${u.search} ${body ? body.slice(0, 2000) : ""}`;
      const regel = s.regeln.filter((x) => x.re.test(sig));
      if (regel.some((x) => x.kappen)) return route.abort("internetdisconnected");
      for (const x of regel) if (x.tor && x.vorDb) await x.tor;
      let a; try { a = await rest.behandeln({ method: methode, url, headers: r.headers(), body }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      const schreibt = methode !== "GET" && methode !== "HEAD" && !u.pathname.startsWith("/auth/");
      const eintrag = { t: Date.now(), methode, pfad: u.pathname.replace("/rest/v1/", ""), status: a.status };
      if (schreibt) { let k = null; try { const j = JSON.parse(body || "null"); k = j && (j.key || j.p_key || j.schluessel || (Array.isArray(j) && j[0] && j[0].key)) || null; } catch { /* pas du JSON */ }
        const mk = /key=eq\.([^&]+)/.exec(u.search); if (!k && mk) k = decodeURIComponent(mk[1]);
        eintrag.key = k; eintrag.bytes = body ? body.length : 0; if (a.status >= 400) eintrag.fehler = String(a.body).slice(0, 200);
        s.log.schreiben.push(eintrag);
        if (!/rpc\/(.*lesen|.*_lese|kv_tabellen_lesen|app_state_lesbar)/.test(eintrag.pfad)) await welt.signale(s).catch(() => {}); }
      s.log.antworten.push(eintrag);
      for (const x of regel) if (x.ms) await new Promise((z) => setTimeout(z, x.ms));
      for (const x of regel) if (x.tor && !x.vorDb) await x.tor;
      if (regel.some((x) => x.verlieren)) return route.abort("internetdisconnected");
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    });
    s.neueSeite = async () => {
      const page = await ctx.newPage();
      page.on("pageerror", (e) => s.log.fehler.push(String(e && e.message).slice(0, 300)));
      page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") s.log.konsole.push(m.text().slice(0, 300)); });
      await page.goto(APP, { waitUntil: "domcontentloaded" });
      const da = await Promise.race([page.waitForSelector("input[type=email]", { timeout: 60000 }).then(() => "login"), page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 60000 }).then(() => "app")]);
      if (da === "login") {
        await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
        await page.fill("input[type=email]", konto.email);
        await page.fill("input[type=password]", PASSWORT);
        await page.evaluate(() => document.querySelector("form button[type=submit]").click());
        await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 });
      }
      await page.waitForTimeout(1500);
      return page;
    };
    s.page = await s.neueSeite();
    /** Les écritures (hors lectures par RPC) faites depuis `seit` (ms epoch). */
    s.schreibungen = (seit = 0, re = null) => s.log.schreiben.filter((e) => e.t >= seit && !/rpc\/(.*lesen|kv_tabellen_lesen|.*_lesbar|.*_sehen|.*bilanz|.*_liste|ma_status)/.test(e.pfad) && (!re || re.test(e.pfad + " " + (e.key || ""))));
    // Feuilles seulement : le conteneur des toasts ne compte pas pour un toast.
    s.toasts = (page = s.page) => page.evaluate(() => [...document.querySelectorAll("[class*=toast]")].filter((e) => !e.querySelector("[class*=toast]")).map((e) => e.innerText.trim()).filter(Boolean));
    /** Observe les toasts au fil de l'eau (ils disparaissent vite) : rend ceux vus depuis `start()`. */
    s.toastSpur = async (page = s.page) => { await page.evaluate(() => { window.__ts = []; if (window.__to) window.__to.disconnect();
      window.__to = new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { const l = n.matches && n.matches("[class*=toast]") ? [n] : [...(n.querySelectorAll ? n.querySelectorAll("[class*=toast]") : [])];
        for (const e of l) if (!e.querySelector("[class*=toast]") && e.innerText.trim()) window.__ts.push(e.innerText.trim()); } });
      window.__to.observe(document.body, { childList: true, subtree: true }); }); return () => page.evaluate(() => window.__ts.slice()); };
    welt.sitzungen.push(s);
    return s;
  };

  welt.schliessen = async () => { await browser.close().catch(() => {}); server.close(); await db.close().catch(() => {}); if (!process.env.DIST && DIST.startsWith(os.tmpdir())) fs.rmSync(DIST, { recursive: true, force: true }); };
  return welt;
}

/** Ouvre un écran par le menu (bureau : barre latérale ; téléphone : « Mehr »). */
export async function menue(page, text) {
  // Le clic passe par le DOM : un groupe replié ou une entrée hors du cadre ne bloque pas la sonde.
  const ok = await page.evaluate((t) => {
    const alle = [...document.querySelectorAll("nav button, nav a, nav [role=button], nav li, nav div")];
    const e = alle.find((x) => x.children.length <= 3 && [...x.childNodes].some((n) => (n.textContent || "").trim() === t) && (x.innerText || "").trim().replace(/\s*\d+$/, "").trim() === t)
      || alle.filter((x) => (x.innerText || "").trim().replace(/\s*\d+$/, "").trim() === t).sort((a, b) => a.innerHTML.length - b.innerHTML.length)[0];
    if (!e) return false; (e.closest("button,a,[role=button]") || e).click(); return true; }, text);
  await page.waitForTimeout(900);
  return ok;
}

export const warte = (ms) => new Promise((r) => setTimeout(r, ms));
export function relevé(datei, daten) {
  const ziel = path.join(ROOT, "docs/PROFILS-1111/mesures", datei);
  fs.mkdirSync(path.dirname(ziel), { recursive: true });
  fs.writeFileSync(ziel, JSON.stringify(daten, null, 1) + "\n");
  return ziel;
}
