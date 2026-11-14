// ============================================================
//  M1.allumage (13.11.2026, ordre M4 …qnjw « tout l'allumage maintenant ») — BANC DE RENDU DES CLÉS SERVEUR LIVRÉES AUS.
//  Dérivé de rendu-37.mjs (même build local, même monde PGlite scripts/r33/boot-bank/welt.mjs, même double PostgREST).
//  Une clé à la fois :  node rendu-serveur.mjs --dist <dir> --satz <notiz|maregel|austritt> [--ein] [--neu-bauen] [--bilder <dir>]
//    notiz    : fuhrpark:fahrzeug_notiz_eng = "an"       (migration 432910) — MA : Tank, Neue Anfrage ; fuhrpark : Fuhrpark.
//    maregel  : app_state.ma_schreiben_nur_regel = "ein" (migration 432530) — MA : Heute, Plan, Anträge, Tank, Profil.
//    austritt : verlauf:austritt_satz_maske = "an"       (migration 432360) — Verlauf chez teamleiter, qm, lohn, master ;
//               les deux mondes portent verlauf:lohnsatz_maske = "an" (état de prod depuis 13.11 06:01Z) et une ligne
//               mitarbeiter_entfernt INVENTÉE avec details.stundenlohn = 17.5.
//  En plus des mesures de rendu-37 (kahl, kleber, fokus, zeichen, console, sorties), JOURNAL REST : chaque appel au double
//  PostgREST (méthode, chemin, statut, nombre de lignes) ; pour austritt, le Stundenlohn TROUVÉ dans les réponses du Verlauf.
//  Tous les écrans à 390 px. DONNÉES INVENTÉES (le monde du banc, rien de plus). Rend une ligne « ERGEBNIS {json} ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";


// ==== COPIE LOCALE NON COMMITTÉE (M2.nav37, 14.11) — captures des 11 interrupteurs du 38, AUS puis EIN, 390/1440, clair/sombre ====
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const SAETZE_ARG = arg("saetze", "").split(",").filter(Boolean);
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", "/tmp/r38-dist"));
const BILDER = arg("bilder", "/tmp/r38-bilder");
const BREITEN = (arg("breiten", "390,1440")).split(",");
const SCHEMEN = (arg("schemen", "light,dark")).split(",");
let PW_MODE = null;
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const PROD = JSON.parse(fs.readFileSync(new URL("./prod-read-from-1112.json", import.meta.url), "utf8")).read_from;
// ---------------- mesure dans la page (aucun réseau) ----------------
function messen(wurzelSel) {
  const w = document.querySelector(wurzelSel);
  if (!w) return null;
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const name = (el) => (el.tagName.toLowerCase() + (el.getAttribute("data-anker") ? `[${el.getAttribute("data-anker")}]` : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "") + " «" + (el.textContent || "").trim().slice(0, 30) + "»");
  const UA_FOND = new Set(["rgb(239, 239, 239)", "rgb(240, 240, 240)", "rgb(233, 233, 237)", "rgb(221, 221, 221)"]);
  const knoepfe = [...w.querySelectorAll("button")].filter(sichtbar);
  const kahl = knoepfe.filter((b) => { const s = getComputedStyle(b); return s.borderTopStyle === "outset" || (UA_FOND.has(s.backgroundColor) && s.borderTopWidth === "2px"); }).map(name);
  // carte = bordure visible ou ombre ; texte direct à moins de 4 px de son bord gauche/droit intérieur.
  const karte = (el) => { const s = getComputedStyle(el); return (parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== "none") || (s.boxShadow && s.boxShadow !== "none"); };
  const kleber = [];
  const walker = document.createTreeWalker(w, NodeFilter.SHOW_TEXT);
  let n; const gesehen = new Set();
  while ((n = walker.nextNode()) && kleber.length < 20) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement; if (!el || !sichtbar(el) || el.closest("button,input,select,textarea,svg")) continue;
    let a = el; while (a && a !== w.parentElement && !karte(a)) a = a.parentElement;
    if (!a || a === w.parentElement || gesehen.has(el)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect(); const k = a.getBoundingClientRect();
    if (!t.width) continue;
    const s = getComputedStyle(a);
    const innenL = k.left + parseFloat(s.borderLeftWidth); const innenR = k.right - parseFloat(s.borderRightWidth);
    if (t.left - innenL < 4 || innenR - t.right < 0) { gesehen.add(el); kleber.push(name(el) + " ⊂ " + name(a)); }
  }
  // règles CSS connues (feuilles du même domaine), pour « ohne ».
  const sel = []; const lauf = (rules) => { for (const r of rules) { if (r.selectorText) sel.push(r.selectorText); if (r.cssRules) lauf(r.cssRules); } };
  for (const sh of document.styleSheets) { try { lauf(sh.cssRules); } catch { /* étrangère */ } }
  const alle = sel.join("\n");
  const klassen = new Set(); for (const el of w.querySelectorAll("[class]")) for (const c of String(el.getAttribute("class")).split(/\s+/)) if (c) klassen.add(c);
  const ohne = [...klassen].filter((c) => !new RegExp("\\." + c.replace(/[^\w-]/g, "\\$&") + "(?![\\w-])").test(alle));
  return { knoepfe: knoepfe.length, kahl, kleber, ohne: ohne.slice(0, 40), breite: Math.round(w.getBoundingClientRect().width) };
}
function fokusMessen(wurzelSel) {
  const w = document.querySelector(wurzelSel); if (!w) return [];
  const out = [];
  for (const b of [...w.querySelectorAll("button:not([disabled])")].filter((x) => x.getBoundingClientRect().width > 0).slice(0, 6)) {
    b.focus();
    const s = getComputedStyle(b);
    const sichtbar = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none");
    if (!sichtbar) out.push((b.getAttribute("data-anker") || b.className || "button") + " «" + (b.textContent || "").trim().slice(0, 30) + "»");
    b.blur();
  }
  return out;
}

// ---------------- build, serveur, monde ----------------
if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir"], { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      // jamais les vraies clés PROD de la machine dans ce build.
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));

//({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

async function anmelden(drole, bwRoh = 390, sch = "light") {
  const [bw, bh] = String(bwRoh).split("x").map(Number);
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: bw, height: bh || (bw < 760 ? 844 : 900) }, isMobile: bw < 760 && (bh || 844) > 320, hasTouch: bw < 760 || !!process.env.R38_TOUCH, colorScheme: sch, serviceWorkers: "block" });
  if (process.env.R38_CLS) await ctx.addInitScript(() => {
    if (window.__n37) return; window.__n37 = true; const t0 = performance.now(); const K = "n37";
    const lies = () => { try { return JSON.parse(sessionStorage.getItem(K) || "null") || { cls: [], proben: [] }; } catch { return { cls: [], proben: [] }; } };
    const schr = (d) => { try { sessionStorage.setItem(K, JSON.stringify(d)); } catch {} };
    try { const rs = history.replaceState.bind(history); history.replaceState = (st, ti, u) => { const d = lies(); (d.ers = d.ers || []).push({ t: Math.round(performance.now()), u: String(u) }); schr(d); return rs(st, ti, u); }; } catch {}
    try { new PerformanceObserver((l) => { const d = lies(); for (const e of l.getEntries()) d.cls.push({ t: Math.round(e.startTime), v: Math.round(e.value * 1000) / 1000, ohneEingabe: !e.hadRecentInput, quellen: (e.sources || []).map((q) => (q.node && (q.node.className || q.node.nodeName) || "?").toString().slice(0, 40)) }); schr(d); }).observe({ type: "layout-shift", buffered: true }); } catch {}
    const probe = () => { const d = lies(); const nav = document.querySelector("nav.mx-tabbar"); const r = nav && nav.getBoundingClientRect(); const boot = document.querySelector(".boot"); const content = document.querySelector(".macontent"); const cr = content && content.getBoundingClientRect();
      d.proben.push({ t: Math.round(performance.now()), nav: r ? [Math.round(r.top), Math.round(r.height), Math.round(r.width)] : null, boot: !!boot, inhalt: cr ? [Math.round(cr.top), Math.round(cr.height)] : null, chunks: performance.getEntriesByType("resource").filter((x) => /\.js/.test(x.name)).length }); schr(d); if (performance.now() - t0 < 12000) setTimeout(probe, 100); else { const d2 = lies(); d2.res = performance.getEntriesByType("resource").map((x) => [Math.round(x.startTime), (x.name.split("/").pop() || "").split("?")[0].slice(0, 50), x.initiatorType]); schr(d2); } };
    probe();
  });

  const page = await ctx.newPage();
  const fremd = []; const konsole = []; const rest_log = [];
  page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));
  await ctx.routeWebSocket(/.*/, (ws) => {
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
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    if (r.method() === "PUT" && /\/auth\/v1\/user/.test(url) && PW_MODE) {   // C7 : refus Auth SIMULÉ, jamais un vrai serveur
      const K = { weak: { code: 422, error_code: "weak_password", msg: "Password should contain at least one character of each: abcdefghijklmnopqrstuvwxyz, ABCDEFGHIJKLMNOPQRSTUVWXYZ, 0123456789.", weak_password: { reasons: ["characters"] } },
        same: { code: 422, error_code: "same_password", msg: "New password should be different from the old password." } }[PW_MODE];
      return route.fulfill({ status: 422, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify(K) });
    }
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    try {
      const u = new URL(url); let n = null; let lohn = false;
      try { const b = JSON.parse(antwort.body || "null"); n = Array.isArray(b) ? b.length : (b == null ? 0 : 1); lohn = /"stundenlohn"\s*:\s*17\.5/.test(antwort.body || ""); } catch { /* pas du JSON */ }
      rest_log.push({ m: r.method(), pfad: u.pathname.replace(/^\/rest\/v1\//, ""), status: antwort.status, n, lohn, nummer: /X0000TEST[12]/.test(antwort.body || ""), maske: /"nummer"\s*:\s*"•••"/.test(antwort.body || ""), kosten: /"kosten"\s*:\s*222|"betrag"\s*:\s*111/.test(antwort.body || "") });
    } catch { /* journal seul */ }
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (drole !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const fertig = drole === "mitarbeiter" ? '[data-anker="ma-tabbar"]' : "nav.side-nav";
  await page.waitForFunction((f) => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector(f), fertig, { timeout: 120000 });
  await warten(5000);
  let thema = await page.evaluate(() => document.documentElement.dataset.theme || null);
  if (sch === "dark" && thema !== "dark") {
    if (drole === "mitarbeiter") {   // le réglage du MA vit dans son Profil (ProfilMaquette « Dunkel »)
      await klick(page, '[data-anker="ma-kopf-menu"]'); await warten(800);
      await klick(page, '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]') || await klick(page, '[data-anker="ma-avatar"]'); await warten(2500);
      await page.getByRole("button", { name: "Dunkel", exact: true }).first().click({ timeout: 10000 }).catch(() => {}); await warten(1500);
      await klick(page, '[data-anker="ma-tab-heute"]'); await warten(1500);
    } else { await page.evaluate(() => { const b = document.querySelector('[title="Hell / Dunkel"]'); if (b) b.click(); }); await warten(1500); }
    thema = await page.evaluate(() => document.documentElement.dataset.theme || null);
  }
  return { ctx, page, fremd, konsole, rest_log, thema };
}

const klick = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
// passe 92 : l'écran Team (KommTeam) se charge à la demande ; on attend l'élément avant de le cliquer.
const klickWarten = async (page, sel, ms = 20000) => { await page.waitForSelector(sel, { timeout: ms, state: "attached" }).catch(() => {}); return klick(page, sel); };


async function schirm(sitz, s, tag) {
  const { page } = sitz; const k0 = sitz.konsole.length; const f0 = sitz.fremd.length;
  const r = { tag, nr: s.nr, drole: s.drole, schritte: [], thema: sitz.thema };
  r.navigiert = s.view ? ((await klick(page, `[data-anker="menue-eintrag-${s.view}"]`)) || (await klick(page, `[data-view="${s.view}"]`))) : await klick(page, `[data-anker="ma-tab-${s.tab}"]`);
  await warten(3000);
  for (const sel of s.schritte || []) { if (sel.startsWith("tab:")) { const ok = await page.evaluate((t) => { const el = [...document.querySelectorAll("*")].filter((x) => (x.textContent || "").trim() === t && x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().top < 200).pop(); if (el) el.click(); return !!el; }, sel.slice(4)); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(2500); continue; } if (sel.startsWith("tippe:")) { const ok = await page.locator("textarea:visible").last().fill(sel.slice(6), { timeout: 15000 }).then(() => true).catch(() => false); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(800); continue; } if (sel.startsWith("select:") || sel.startsWith("btn:")) { const kind = sel.split(":")[0]; const [a, b] = sel.slice(kind.length + 1).split("|"); const ok = kind === "select" ? await page.selectOption(a, b, { timeout: 15000 }).then(() => true).catch(() => false) : await page.evaluate((t) => { const el = [...document.querySelectorAll("button.btn-prim")].find((x) => (x.textContent || "").includes(t)); if (el) el.click(); return !!el; }, a); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1500); continue; } const ok = sel.startsWith("text=") ? await page.getByText(sel.slice(5)).first().click({ timeout: 15000 }).then(() => true).catch(() => false) : await klickWarten(page, sel); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1500); }
  PW_MODE = s.pw || null;
  for (const [sel, txt] of s.tippen || []) { await page.waitForSelector(sel, { timeout: 15000 }).catch(() => {}); await page.fill(sel, txt).catch(() => r.schritte.push("tippen absent " + sel)); }
  for (const sel of s.nach || []) { const ok = sel.startsWith("text=") ? await page.getByText(sel.slice(5), { exact: true }).first().click({ timeout: 15000 }).then(() => true).catch(() => false) : await klickWarten(page, sel); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1200); }
  r.wurzel = await page.waitForSelector(s.wurzel, { timeout: 20000 }).then(() => true).catch(() => false);
  await warten(1500);
  if (s.text) { const loc = page.getByText(s.text).first(); r.textDa = await loc.count().then((n) => n > 0); if (r.textDa) await loc.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {}); await warten(800); }
  r.zeilen = await page.evaluate(() => (document.body.innerText || "").split("\n").map((x) => x.trim()).filter((x) => /passwort|password|sitzung|speichern fehlgeschlagen/i.test(x)).slice(0, 12));
  r.mass = r.wurzel ? await page.evaluate(messen, s.wurzel) : null;
  r.texte = r.wurzel ? await page.evaluate((w) => ((document.querySelector(w) || {}).innerText || "").replace(/\s+/g, " ").trim().slice(0, 1500), s.wurzel) : null;
  fs.mkdirSync(BILDER, { recursive: true });
  await page.screenshot({ path: path.join(BILDER, tag + ".png") }).catch(() => {});
  const nVorSonde = sitz.rest_log.length; const kVorSonde = sitz.konsole.length;
  if (s.sonde === "notiz") {   // lecture DIRECTE (session du profil) : la liste des véhicules et la colonne notiz
    r.sonde = await page.evaluate(async (fake) => {
      const k = Object.keys(localStorage).find((x) => /auth-token/.test(x));
      const tok = k ? (JSON.parse(localStorage.getItem(k)) || {}).access_token : null;
      if (!tok) return { fehler: "kein Token" };
      const h = { apikey: "sb_publishable_bank", Authorization: "Bearer " + tok };
      const liste = await fetch(fake + "/rest/v1/fahrzeuge?select=id,kennzeichen,tuev_bis&kennzeichen=like.RB-RN*", { headers: h }); const lt = await liste.text(); let ln = null; try { const b = JSON.parse(lt); ln = Array.isArray(b) ? b.length : null; } catch { /* rien */ }
      const notiz = await fetch(fake + "/rest/v1/fahrzeuge?select=kennzeichen,notiz&kennzeichen=like.RB-RN*", { headers: h }); const nt = await notiz.text();
      return { listeStatus: liste.status, listeN: ln, notizStatus: notiz.status, notizGesehen: /Rendu Notiz/.test(nt) };
    }, FAKE).catch((e) => ({ fehler: String(e).slice(0, 200) }));
  }
  r.fahrzeugRest = sitz.rest_log.slice(0, nVorSonde).filter((x) => /fahrzeuge/.test(x.pfad)).map((x) => x.m + " " + x.pfad.slice(0, 70) + " " + x.status);
  r.konsole = sitz.konsole.slice(k0, kVorSonde);   /* sans les messages de la sonde elle-même */ r.fremd = sitz.fremd.slice(f0);
  r.serverSah = { nummerKlar: sitz.rest_log.some((x) => x.nummer), nummerMaske: sitz.rest_log.some((x) => x.maske), kostenKlar: sitz.rest_log.some((x) => x.kosten), fuhrparkLesungen: sitz.rest_log.filter((x) => /app_state|fuhrpark|fuehrerschein/.test(x.pfad)).length };
  r.restFehler = [...new Set(sitz.rest_log.slice(0, typeof nVorSonde === "number" ? nVorSonde : undefined).filter((x) => x.status >= 400).map((x) => x.m + " " + x.pfad + " " + x.status))];
  if (s.neueNotiz) {   // A11Y ① : eine Benachrichtigung kommt WÄHREND der Sitzung an → Toast .nbell-ruf, sofort vermessen
    const konto = KONTEN.find((k) => k.drole === s.drole);
    await db.query("insert into public.notifications (empfaenger_id, typ, titel, text) values ($1, 'info', $2, $3)", [konto.id, "Rendu A11Y Toast", "Probe"]);
    r.toast = await page.evaluate(() => new Promise((ok) => {
      const t0 = Date.now(); const tick = () => {
        window.dispatchEvent(new Event("focus")); document.dispatchEvent(new Event("visibilitychange"));
        const t = document.querySelector(".nbell-ruf");
        if (t) { const rr = t.getBoundingClientRect(); const cs = getComputedStyle(t);
          const sel = (e) => e.tagName.toLowerCase() + (e.getAttribute("data-anker") ? '[data-anker="' + e.getAttribute("data-anker") + '"]' : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
          const pts = [[0.1, 0.2], [0.5, 0.2], [0.9, 0.2], [0.1, 0.8], [0.5, 0.8], [0.9, 0.8]].map(([fx, fy]) => { const x = rr.left + rr.width * fx, y = rr.top + rr.height * fy; const alle = document.elementsFromPoint(x, y).map(sel); return { x: Math.round(x), y: Math.round(y), oben: alle[0], darunter: alle.filter((q) => !/nbell/.test(q)).slice(0, 3) }; });
          const unter = [...document.querySelectorAll("main *, .content *, header *")].filter((e) => !t.contains(e) && !/nbell/.test(typeof e.className === "string" ? e.className : "")).map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.width > 20 && r.height > 12 && r.left < rr.right && r.right > rr.left && r.top < rr.bottom && r.bottom > rr.top && e0(r) ).slice(0, 0);
          return ok({ da: true, nachMs: Date.now() - t0, pos: cs.position, x: Math.round(rr.left), y: Math.round(rr.top), w: Math.round(rr.width), h: Math.round(rr.height), z: cs.zIndex, pts, vw: innerWidth, vh: innerHeight }); }
        if (Date.now() - t0 > 40000) return ok({ da: false });
        setTimeout(tick, 700); };
      function e0() { return true; }
      tick(); }));
  }
  if (s.nachLaden) { await page.evaluate(() => { sessionStorage.removeItem("n37"); }); await page.goto(APP, { waitUntil: "domcontentloaded" }); await warten(13000); r.lauf = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem("n37") || "null"); } catch { return null; } }); }
  if (s.mess) r.mess = await page.evaluate(s.mess).catch((e) => ({ fehler: String(e).slice(0, 200) }));
  r.breite = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, sicht: window.innerWidth }));
  return r;
}

const MA0 = String((await db.query("select mitarbeiter_id from public.profiles where drole is null and role = 'mitarbeiter' limit 1")).rows[0].mitarbeiter_id);
const stamm = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
const MA1 = stamm.mitarbeiter.find((m) => String(m.id) !== MA0) || {};
const kvLesen = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? JSON.parse(r.value) : null; };
const kvSchreiben = async (k, v) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
let fuhrparkGesaet = false;
async function fuhrparkSaat() {   // 2 véhicules et 1 panne INVENTÉS ; le MA du banc conduit RB-RS 101
  if (fuhrparkGesaet) return; fuhrparkGesaet = true;
  const fp = (await kvLesen("state:fuhrpark")) || {};
  fp.fahrzeuge = [...(fp.fahrzeuge || []), { id: "r38-fz1", kennzeichen: "RB-RS 101", typ: "auto", mitarbeiterId: MA0 }, { id: "r38-fz2", kennzeichen: "RB-RS 202", typ: "bus" }];
  fp.ereignisse = [...(fp.ereignisse || []), { id: "r38-ev1", typ: "panne", schadenArt: "schaden", fahrzeugId: "r38-fz1", kennzeichen: "RB-RS 101", text: "Rendu 38 : Kratzer hinten", datum: "2026-11-12", meldungMaId: MA0, status: "offen" }];
  await kvSchreiben("state:fuhrpark", fp);
}
let fuhrpark2Gesaet = false;
async function fuhrparkSaat2() {   // permis et coûts INVENTÉS (numéro fictif), pour voir ce que TL et EL perdent sous EIN
  await fuhrparkSaat();
  if (fuhrpark2Gesaet) return; fuhrpark2Gesaet = true;
  const fp = (await kvLesen("state:fuhrpark")) || {};
  fp.fuehrerscheine = { ...(fp.fuehrerscheine || {}), [MA0]: { nummer: "X0000TEST1", klasse: "B", gueltigBis: "2029-05-01" }, [String(MA1.id)]: { nummer: "X0000TEST2", klasse: "C1", gueltigBis: "2027-02-01" } };
  fp.kfzKosten = [...(fp.kfzKosten || []), { id: "r38-k1", fahrzeugId: "r38-fz1", art: "reparatur", datum: "2026-11-10", betrag: 111, text: "Rendu 38" }];
  fp.ereignisse = (fp.ereignisse || []).map((e) => (e.id === "r38-ev1" ? { ...e, kosten: 222 } : e));
  await kvSchreiben("state:fuhrpark", fp);
}
let fahrzeugeGesaet = false;
async function fahrzeugeTabelle() {   // notiz : 3 véhicules INVENTÉS dans la table (comme le banc rendu-serveur)
  if (fahrzeugeGesaet) return; fahrzeugeGesaet = true;
  for (const [kz, typ, l100, tuev, notiz] of [["RB-RN 101", "auto", 6.5, "2027-06-30", "Rendu Notiz eins"], ["RB-RN 202", "bus", 9.8, "2026-02-01", "Rendu Notiz zwei"], ["RB-RN 303", "auto", null, "2027-12-31", null]])
    await db.query(`insert into public.fahrzeuge (kennzeichen, typ, verbrauch_l_100km, tuev_bis, notiz, daten) values ($1, $2::public.fahrzeug_typ, $3, $4::date, $5, $6::jsonb)`, [kz, typ, l100, tuev, notiz, JSON.stringify({ kennzeichen: kz, notiz })]);
}
const MA = (nr, tab, extra = {}) => ({ nr, drole: "mitarbeiter", tab, wurzel: `.macontent[data-ma-tab="${tab}"]`, ...extra });
// clé → { wert, mode (clés de prod reprises dans les deux mondes), vorbereiten, schirme, nachSetzen }
const SAETZE = {
  fallreal: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    vorbereiten: async () => {
      const tag = "09.11-15.11.26";
      const w = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
      for (const b of w.blocks) b.a = "76133 Karlsruhe, Güterbahnhof";
      await kvSchreiben("plan:week:" + tag, w);
      await db.query("update public.plan_bloecke set adresse = $1", ["76133 Karlsruhe, Güterbahnhof"]);
      for (const m of stamm.mitarbeiter) m.start = "20095 Hamburg, Musterstraße 1";
      await kvSchreiben("app:stammdaten", stamm);
    },
    schirme: [{ nr: "fall-real", drole: "einsatzleiter", view: "plan", schritte: ["tab:Wochenplan"], wurzel: "main.main .content", mess: () => { const r1 = (n) => Math.round(n * 10) / 10; const pills = [...document.querySelectorAll(".wchip")].filter((e) => e.querySelector("button.linkbtn")).map((e) => { const b = e.getBoundingClientRect(); const bt = e.querySelector("button.linkbtn").getBoundingClientRect(); const cs = getComputedStyle(e); return { cls: e.className, txt: (e.textContent || "").trim().slice(0, 40), h: r1(b.height), w: r1(b.width), btnH: r1(bt.height), pad: cs.padding }; }); const ueber = [...document.querySelectorAll(".wchip.red")].filter((e) => /überfällig/.test(e.textContent || "")).map((e) => ({ txt: e.textContent.trim(), h: r1(e.getBoundingClientRect().height) })); const row = [...document.querySelectorAll(".geld-banner.reihe")].find((e) => /Unterkunft-F/.test(e.textContent || "")); return { pills, ueber, zeile: row ? r1(row.getBoundingClientRect().height) : null, zeilenText: row ? row.textContent.trim().slice(0, 120) : null, coarse: matchMedia("(pointer:coarse)").matches }; } }] },
  pillinj: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: "pill-inj", drole: "einsatzleiter", view: "plan", schritte: ["tab:Wochenplan"], wurzel: "main.main .content", mess: () => { const r1 = (n) => Math.round(n * 10) / 10; const rows = [...document.querySelectorAll(".geld-banner.reihe")]; const host = rows.find((e) => /Unterkunft-F/.test(e.textContent || "")) || rows[0]; if (!host) return { fehler: "pas de ligne" }; const mk = (cls, inner) => { const sp = document.createElement("span"); sp.className = cls; sp.innerHTML = inner; host.appendChild(sp); return sp; }; const ueber = mk("wchip red", "26× überfällig"); const fall = mk("wchip red", 'Karlsruhe West · 2026-11-09 (2)<em style="font-style:normal;margin-left:4px">💬1</em><button class="linkbtn" style="margin-left:4px">Antworten</button>'); const fall2 = mk("wchip amber", 'Karlsruhe West · 2026-11-10 (1)<button class="linkbtn" style="margin-left:4px">Antworten</button>'); const meas = (e) => { const b = e.getBoundingClientRect(); const bt = e.querySelector("button"); const bb = bt ? bt.getBoundingClientRect() : null; const cs = getComputedStyle(e); return { h: r1(b.height), w: r1(b.width), pad: cs.padding, fs: cs.fontSize, btnH: bb ? r1(bb.height) : null, btnMinH: bt ? getComputedStyle(bt).minHeight : null, btnPad: bt ? getComputedStyle(bt).padding : null, btnMargin: bt ? getComputedStyle(bt).margin : null, display: cs.display }; }; const out = { ueberfaellig: meas(ueber), fall: meas(fall), fallAmber: meas(fall2), zeile: r1(host.getBoundingClientRect().height) }; [ueber, fall, fall2].forEach((e) => e.remove()); return out; } }] },
  pa2: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: "pa2-zutun", drole: "einsatzleiter", view: "plan", schritte: ["tab:Wochenplan", '[data-anker="planung.tiroir-oeffnen"]'], wurzel: '[data-anker="planung.panel"]', mess: () => { const k = document.querySelector(".pa2-koerper"); if (k) k.scrollTop = k.scrollHeight; window.scrollTo(0, 1e6); document.scrollingElement.scrollTop = 1e6; const sc = document.querySelector("main.main"); if (sc) sc.scrollTop = 1e6; const r1 = (n) => Math.round(n * 10) / 10; const bubble = [...document.querySelectorAll("*")].filter((e) => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return cs.position === "fixed" && r.width >= 36 && r.width <= 90 && r.bottom > innerHeight - 160 && r.right > innerWidth - 160; }).map((e) => { const r = e.getBoundingClientRect(); return { l: r1(r.left), t: r1(r.top), r: r1(r.right), b: r1(r.bottom) }; }); const rows = [...document.querySelectorAll(".pa2-koerper li, .pa2-koerper .pa2-zeile, .pa2-block")].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0); const last = rows.sort((a, b) => b.bottom - a.bottom)[0]; const kr = k ? k.getBoundingClientRect() : null; const was = [...document.querySelectorAll(".pa2-zeile>.pa2-was")].map((e) => r1(e.getBoundingClientRect().height)); return { vw: innerWidth, vh: innerHeight, koerper: kr ? { t: r1(kr.top), b: r1(kr.bottom), h: r1(kr.height), sh: k.scrollHeight, padb: getComputedStyle(k).paddingBottom } : null, bubble, lastRow: last ? { t: r1(last.top), b: r1(last.bottom), r: r1(last.right) } : null, overlap: !!(bubble[0] && last && bubble[0].t < last.bottom && bubble[0].l < last.right && bubble[0].b > last.top), was }; } },
      { nr: "pa2-vergleich", drole: "einsatzleiter", view: "plan", schritte: ["tab:Wochenplan", '[data-anker="planung.tiroir-oeffnen"]', '[data-anker="planung.reiter-vergleich"]'], wurzel: '[data-anker="planung.panel"]', mess: () => { const k = document.querySelector(".pa2-koerper"); if (k) k.scrollTop = k.scrollHeight; window.scrollTo(0, 1e6); document.scrollingElement.scrollTop = 1e6; const sc = document.querySelector("main.main"); if (sc) sc.scrollTop = 1e6; const r1 = (n) => Math.round(n * 10) / 10; const bubble = [...document.querySelectorAll("*")].filter((e) => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return cs.position === "fixed" && r.width >= 36 && r.width <= 90 && r.bottom > innerHeight - 160 && r.right > innerWidth - 160; }).map((e) => { const r = e.getBoundingClientRect(); return { l: r1(r.left), t: r1(r.top), r: r1(r.right), b: r1(r.bottom) }; }); const rows = [...document.querySelectorAll(".pa2-koerper li, .pa2-koerper .pa2-zeile, .pa2-block")].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0); const last = rows.sort((a, b) => b.bottom - a.bottom)[0]; const kr = k ? k.getBoundingClientRect() : null; const was = [...document.querySelectorAll(".pa2-zeile>.pa2-was")].map((e) => r1(e.getBoundingClientRect().height)); return { vw: innerWidth, vh: innerHeight, koerper: kr ? { t: r1(kr.top), b: r1(kr.bottom), h: r1(kr.height), sh: k.scrollHeight, padb: getComputedStyle(k).paddingBottom } : null, bubble, lastRow: last ? { t: r1(last.top), b: r1(last.bottom), r: r1(last.right) } : null, overlap: !!(bubble[0] && last && bubble[0].t < last.bottom && bubble[0].l < last.right && bubble[0].b > last.top), was }; } }] },
  dispopill: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: "pill-plan", drole: "einsatzleiter", view: "plan", schritte: ["tab:Wochenplan"], wurzel: "main.main .content", mess: () => { const out = []; for (const e of document.querySelectorAll("*")) { if (e.children.length > 3) continue; const t = (e.textContent || "").trim(); if (!/Antworten|Karlsruhe West/.test(t) || t.length > 120) continue; const r = e.getBoundingClientRect(); if (!r.height) continue; const cs = getComputedStyle(e); out.push({ t: e.tagName.toLowerCase() + "." + String(e.className).trim().split(/\s+/).slice(0, 3).join("."), h: Math.round(r.height * 10) / 10, w: Math.round(r.width), pad: cs.padding, fs: cs.fontSize, txt: t.slice(0, 50) }); } return { out: out.slice(0, 30) }; } },
      { nr: "pill-postfach", drole: "einsatzleiter", view: "plan", wurzel: "main.main .content", mess: () => { const out = []; for (const e of document.querySelectorAll("*")) { if (e.children.length > 3) continue; const t = (e.textContent || "").trim(); if (!/Antworten|Karlsruhe West/.test(t) || t.length > 120) continue; const r = e.getBoundingClientRect(); if (!r.height) continue; const cs = getComputedStyle(e); out.push({ t: e.tagName.toLowerCase() + "." + String(e.className).trim().split(/\s+/).slice(0, 3).join("."), h: Math.round(r.height * 10) / 10, w: Math.round(r.width), pad: cs.padding, fs: cs.fontSize, txt: t.slice(0, 50) }); } return { out: out.slice(0, 30) }; } }] },
  dispofein: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: "dispo-plan", drole: "einsatzleiter", view: "plan", schritte: ["tab:Wochenplan"], wurzel: "main.main .content", mess: () => { const r1 = (n) => Math.round(n * 10) / 10; const rows = [...document.querySelectorAll(".geld-banner")]; const info = (e) => { const cs = getComputedStyle(e); const b = e.getBoundingClientRect(); const kids = [...e.children].map((c) => { const k = c.getBoundingClientRect(); const kc = getComputedStyle(c); return { t: c.tagName.toLowerCase() + (c.className ? "." + String(c.className).trim().split(/\s+/).slice(0, 2).join(".") : ""), h: r1(k.height), w: r1(k.width), fs: kc.fontSize, fw: kc.fontWeight, tt: kc.textTransform, txt: (c.textContent || "").trim().slice(0, 14) }; }); return { cls: String(e.className).trim(), top: r1(b.top + scrollY), h: r1(b.height), w: r1(b.width), pad: cs.padding, gap: cs.gap, mb: cs.marginBottom, fs: cs.fontSize, wrap: cs.flexWrap, kids }; }; const list = rows.map(info); const gaps = []; for (let i = 1; i < list.length; i++) gaps.push(r1(list[i].top - (list[i - 1].top + list[i - 1].h))); return { n: list.length, rows: list.slice(0, 14), gaps: gaps.slice(0, 14), docW: document.documentElement.scrollWidth, vw: innerWidth }; } }] },
  iso2: { cle: "abwesenheit:krank_df_zuruecknehmen", wert: "an", mode: /^abwesenheit:krank_df_zuruecknehmen$/, nurEin: false,
    schirme: [{ nr: "iso-df2", drole: "master", view: "durchfuehrung", wurzel: "main.main .content", mess: () => { const out = []; const mb = document.querySelector(".mainbar"); const mk = (e, t) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { t, cls: String(e.className).slice(0, 40), anker: e.getAttribute("data-anker"), top: Math.round(r.top * 10) / 10, h: Math.round(r.height * 10) / 10, mt: cs.marginTop, mb: cs.marginBottom, pt: cs.paddingTop, pb: cs.paddingBottom, disp: cs.display, pos: cs.position, minH: cs.minHeight }; }; const par = mb && mb.parentElement; if (par) for (const c of par.children) out.push(mk(c, "enfant-de-main")); for (const e of document.querySelectorAll(".nav-faden, .nav-faden *")) out.push(mk(e, "faden")); out.push(mk(mb, "mainbar")); return { out: out.slice(0, 40) }; } }] },
  iso1440: { cle: "abwesenheit:krank_df_zuruecknehmen", wert: "an", mode: /^abwesenheit:krank_df_zuruecknehmen$/, nurEin: false,
    schirme: [{ nr: "iso-df", drole: "master", view: "durchfuehrung", wurzel: "main.main .content", mess: () => { const r = (e) => e ? Math.round(e.getBoundingClientRect().top * 10) / 10 : null; const h = (e) => e ? Math.round(e.getBoundingClientRect().height * 10) / 10 : null; const q = (x) => document.querySelector(x); const banner = [...document.querySelectorAll("*")].filter((e) => e.children.length < 4 && /NEUE BENACHRICHTIGUNG/i.test(e.textContent || "") && (e.textContent || "").length < 120).pop(); return { vh: innerHeight, mainbar: [r(q(".mainbar")), h(q(".mainbar"))], faden: [r(q(".nav-faden")), h(q(".nav-faden"))], content: [r(q("main.main .content")), h(q("main.main .content"))], erstSec: r(q("main.main .content .sec, main.main .content section")), dfSchichten: r(q('[data-anker="df.schichten"]')), banner: banner ? [r(banner), h(banner)] : null, scrollY: scrollY, docH: document.documentElement.scrollHeight }; } },
      { nr: "iso-abw", drole: "master", view: "abwesenheiten", wurzel: "main.main .content", mess: () => { const r = (e) => e ? Math.round(e.getBoundingClientRect().top * 10) / 10 : null; const h = (e) => e ? Math.round(e.getBoundingClientRect().height * 10) / 10 : null; const q = (x) => document.querySelector(x); const banner = [...document.querySelectorAll("*")].filter((e) => e.children.length < 4 && /NEUE BENACHRICHTIGUNG/i.test(e.textContent || "") && (e.textContent || "").length < 120).pop(); return { vh: innerHeight, mainbar: [r(q(".mainbar")), h(q(".mainbar"))], faden: [r(q(".nav-faden")), h(q(".nav-faden"))], content: [r(q("main.main .content")), h(q("main.main .content"))], erstSec: r(q("main.main .content .sec, main.main .content section")), dfSchichten: r(q('[data-anker="df.schichten"]')), banner: banner ? [r(banner), h(banner)] : null, scrollY: scrollY, docH: document.documentElement.scrollHeight }; } },
      { nr: "iso-plan", drole: "master", view: "plan", wurzel: "main.main .content", mess: () => { const r = (e) => e ? Math.round(e.getBoundingClientRect().top * 10) / 10 : null; const h = (e) => e ? Math.round(e.getBoundingClientRect().height * 10) / 10 : null; const q = (x) => document.querySelector(x); const banner = [...document.querySelectorAll("*")].filter((e) => e.children.length < 4 && /NEUE BENACHRICHTIGUNG/i.test(e.textContent || "") && (e.textContent || "").length < 120).pop(); return { vh: innerHeight, mainbar: [r(q(".mainbar")), h(q(".mainbar"))], faden: [r(q(".nav-faden")), h(q(".nav-faden"))], content: [r(q("main.main .content")), h(q("main.main .content"))], erstSec: r(q("main.main .content .sec, main.main .content section")), dfSchichten: r(q('[data-anker="df.schichten"]')), banner: banner ? [r(banner), h(banner)] : null, scrollY: scrollY, docH: document.documentElement.scrollHeight }; } },
      { nr: "iso-koord", drole: "master", view: "koord", wurzel: "main.main .content", mess: () => { const r = (e) => e ? Math.round(e.getBoundingClientRect().top * 10) / 10 : null; const h = (e) => e ? Math.round(e.getBoundingClientRect().height * 10) / 10 : null; const q = (x) => document.querySelector(x); const banner = [...document.querySelectorAll("*")].filter((e) => e.children.length < 4 && /NEUE BENACHRICHTIGUNG/i.test(e.textContent || "") && (e.textContent || "").length < 120).pop(); return { vh: innerHeight, mainbar: [r(q(".mainbar")), h(q(".mainbar"))], faden: [r(q(".nav-faden")), h(q(".nav-faden"))], content: [r(q("main.main .content")), h(q("main.main .content"))], erstSec: r(q("main.main .content .sec, main.main .content section")), dfSchichten: r(q('[data-anker="df.schichten"]')), banner: banner ? [r(banner), h(banner)] : null, scrollY: scrollY, docH: document.documentElement.scrollHeight }; } }] },
  krankdf: { cle: "abwesenheit:krank_df_zuruecknehmen", wert: "an", mode: /^abwesenheit:krank_df_zuruecknehmen$/,
    schirme: [{ nr: "df-1-vorher", drole: "master", view: "durchfuehrung", wurzel: "main.main .content" },
      { nr: "df-2-krank", drole: "master", view: "durchfuehrung", schritte: ['[data-anker="df.nicht-durchgefuehrt"]', '.kf-lt-form .jw-knopf', '.jw-zeile[data-wert="krank"]', "text=Speichern & Mitarbeiter informieren", "btn:Nicht durchgeführt festhalten", '[data-anker="df.filter-offen"] + button'], wurzel: "main.main .content", text: "⛔" },
      { nr: "df-3-zurueck", drole: "master", view: "durchfuehrung", schritte: ['[data-anker="df.filter-offen"] + button', '[data-anker="df.zuruecknehmen"]', "tippe:Rendu Test", "btn:Feststellung zurücknehmen"], wurzel: "main.main .content", text: "Noch nicht festgestellt" }] },
  p26: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    vorbereiten: async () => {
      const { namensSchluessel } = await import("../../lib/format.js");
      const tag = "09.11-15.11.26";
      const wa = (await kvLesen("state:wa")) || {};
      for (const m of stamm.mitarbeiter) { wa[`${tag}_${namensSchluessel(m.name)}`] = { gesendet: new Date().toISOString(), von: "bank" }; m.tel = "+49 151 00000000"; }
      await kvSchreiben("state:wa", wa);
      await kvSchreiben("app:stammdaten", stamm);
    },
    schirme: [{ nr: "p26-qm", drole: "qm", view: "qmcockpit", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-unbest", drole: "master", view: "unbest", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-datencenter", drole: "master", view: "datencenter", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-postfach", drole: "master", view: "postfach", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-material-miete", drole: "master", view: "material", schritte: ["text=Miete"], wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-stamm", drole: "master", view: "stamm", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() }, { nr: "p26-wa-unbest", drole: "master", view: "unbest", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() }] },
  aenderung: { cle: "abwesenheit:aenderung_nach_genehmigung", wert: "an", mode: /^(antraege|abwesenheit:selbstrueckzug|eigen_eintrag\.state:antraege|antraege_eigen_strikt)$/,
    vorbereiten: async () => {
      const a = (await kvLesen("state:antraege")) || [];
      const jetzt = new Date().toISOString();
      a.push({ id: "r38-u1", typ: "urlaub", art: "Urlaub", maId: MA0, name: (stamm.mitarbeiter.find((m) => String(m.id) === MA0) || {}).name, status: "genehmigt", erstellt: jetzt, von: "2026-12-07", bis: "2026-12-11", detail: "Urlaub (Rendu 38)" });
      a.push({ id: "r38-u2", typ: "urlaub", art: "Urlaub", maId: String(MA1.id), name: MA1.name, status: "genehmigt", erstellt: jetzt, von: "2026-12-14", bis: "2026-12-18", detail: "Urlaub (Rendu 38)",
        aenderung: { status: "offen", art: "kuerzen", von: "2026-12-14", bis: "2026-12-16", grund: "Rendu 38 : verkürzen", am: jetzt } });
      await kvSchreiben("state:antraege", a);
    },
    schirme: [MA("aenderung-ma-gesendet", "chat", { schritte: ["text=Für dich", "text=Gesendet", "text=Urlaub"], wurzel: '[data-anker="ma-team-b1.gesendet-blatt"]' }), { nr: "aenderung-buero", drole: "master", view: "abwesenheiten", wurzel: "main.main .content", text: "Rendu 38" }] },
  wis320: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: "wis-wirtschaft", drole: "master", view: "defizit", wurzel: '[data-anker="statistik.wirtschaft"]', mess: () => { const q = (s) => document.querySelector(s); const rr = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), pos: cs.position, top: cs.top, z: cs.zIndex }; }; const f = q(".nav-faden"); const k = q(".wis-kopf"); const teile = [...document.querySelectorAll(".nav-faden-teil, .nav-faden-zurueck")].map((e) => (e.innerText || "").trim() + " " + e.offsetHeight + "px"); const fr = f && f.getBoundingClientRect(), kr = k && k.getBoundingClientRect(); const c = q("main.main .content") || q("main.main"); const sy = c ? c.scrollTop : 0; c && (c.scrollTop = 400); window.scrollTo(0, 400); const fr2 = f && f.getBoundingClientRect(), kr2 = k && k.getBoundingClientRect(); return { vw: innerWidth, vh: innerHeight, faden: rr(f), kopf: rr(k), fadenTeile: teile, ueberlappt: fr && kr ? Math.max(0, Math.min(fr.bottom, kr.bottom) - Math.max(fr.top, kr.top)) : null, nachScroll400: { fadenTop: fr2 && Math.round(fr2.top), fadenH: fr2 && Math.round(fr2.height), kopfTop: kr2 && Math.round(kr2.top), kopfH: kr2 && Math.round(kr2.height), ueberlappt: fr2 && kr2 ? Math.max(0, Math.min(fr2.bottom, kr2.bottom) - Math.max(fr2.top, kr2.top)) : null }, scrollQuelle: c ? c.className : null }; } },
      MA("wis-ma-abteilung", "chat", { schritte: ['[data-anker="ma-team-b1.abteilungen"] .mx-row'], wurzel: '.macontent[data-ma-tab="chat"]', mess: () => { const out = []; for (const e of document.querySelectorAll("*")) { if (e.children.length > 3) continue; const t = (e.innerText || "").trim(); if (!/Mitglie/i.test(t) || t.length > 80) continue; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); out.push({ text: t, tag: e.tagName.toLowerCase(), cls: (typeof e.className === "string" ? e.className : "").slice(0, 60), anker: e.getAttribute("data-anker"), x: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), scrollW: e.scrollWidth, clientW: e.clientWidth, hyph: cs.hyphens, wb: cs.wordBreak, ow: cs.overflowWrap, fs: cs.fontSize, ls: cs.letterSpacing }); } const kopf = document.querySelector('[data-anker*="kopf"], header, .mx-thread-h, .mx-th'); return { vw: innerWidth, treffer: out.slice(0, 8), docScroll: document.documentElement.scrollWidth }; } })] },
  lm40b: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: "lm-nachweis", drole: "lohn", view: "lohnauto", schritte: ['text=Lohn (automatisch)', '.lohn-bar .seg2 button:nth-of-type(3)'], wurzel: "main.main .content", mess: () => ({ bar: !!document.querySelector(".lohn-bar"), btn: [...document.querySelectorAll(".seg2 button")].map((b) => b.innerText.trim()).slice(0, 14), anker: [...document.querySelectorAll("[data-anker^='lohn']")].map((e) => e.getAttribute("data-anker")).slice(0, 12), vorhanden: document.body.innerText.includes("Nachweis") }) },
      { nr: "lm-buero-kalender", drole: "lohn", view: "lohnauto", schritte: ['text=Lohn (automatisch)', '.lohn-bar .seg2 button:nth-of-type(4)'], wurzel: "main.main .content" }] },
  coque390: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [MA("coque-heute", "heute", { mess: () => { const nav = document.querySelector('nav.mx-tabbar'); if (!nav) return { nav: false }; const tabs = [...nav.querySelectorAll('button, a')].map((b) => { const r = b.getBoundingClientRect(); return { text: (b.innerText || '').trim(), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, scrollW: b.scrollWidth, clientW: b.clientWidth }; }); const r = nav.getBoundingClientRect(); const cs = getComputedStyle(nav); return { nav: true, vw: innerWidth, vh: innerHeight, bar: { y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), unten: Math.round(r.bottom), pos: cs.position }, anzahl: tabs.length, tabs, breiten: [...new Set(tabs.map((t) => t.w))], minH: Math.min(...tabs.map((t) => t.h)), profilGanz: tabs.filter((t) => /profil/i.test(t.text)).map((t) => t.scrollW <= t.clientW) }; } }), MA("coque-plan", "plan", { mess: () => { const nav = document.querySelector('nav.mx-tabbar'); if (!nav) return { nav: false }; const tabs = [...nav.querySelectorAll('button, a')].map((b) => { const r = b.getBoundingClientRect(); return { text: (b.innerText || '').trim(), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, scrollW: b.scrollWidth, clientW: b.clientWidth }; }); const r = nav.getBoundingClientRect(); const cs = getComputedStyle(nav); return { nav: true, vw: innerWidth, vh: innerHeight, bar: { y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), unten: Math.round(r.bottom), pos: cs.position }, anzahl: tabs.length, tabs, breiten: [...new Set(tabs.map((t) => t.w))], minH: Math.min(...tabs.map((t) => t.h)), profilGanz: tabs.filter((t) => /profil/i.test(t.text)).map((t) => t.scrollW <= t.clientW) }; } }), MA("coque-chat", "chat", { mess: () => { const nav = document.querySelector('nav.mx-tabbar'); if (!nav) return { nav: false }; const tabs = [...nav.querySelectorAll('button, a')].map((b) => { const r = b.getBoundingClientRect(); return { text: (b.innerText || '').trim(), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, scrollW: b.scrollWidth, clientW: b.clientWidth }; }); const r = nav.getBoundingClientRect(); const cs = getComputedStyle(nav); return { nav: true, vw: innerWidth, vh: innerHeight, bar: { y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), unten: Math.round(r.bottom), pos: cs.position }, anzahl: tabs.length, tabs, breiten: [...new Set(tabs.map((t) => t.w))], minH: Math.min(...tabs.map((t) => t.h)), profilGanz: tabs.filter((t) => /profil/i.test(t.text)).map((t) => t.scrollW <= t.clientW) }; } }), MA("coque-tank", "tank", { mess: () => { const nav = document.querySelector('nav.mx-tabbar'); if (!nav) return { nav: false }; const tabs = [...nav.querySelectorAll('button, a')].map((b) => { const r = b.getBoundingClientRect(); return { text: (b.innerText || '').trim(), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, scrollW: b.scrollWidth, clientW: b.clientWidth }; }); const r = nav.getBoundingClientRect(); const cs = getComputedStyle(nav); return { nav: true, vw: innerWidth, vh: innerHeight, bar: { y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), unten: Math.round(r.bottom), pos: cs.position }, anzahl: tabs.length, tabs, breiten: [...new Set(tabs.map((t) => t.w))], minH: Math.min(...tabs.map((t) => t.h)), profilGanz: tabs.filter((t) => /profil/i.test(t.text)).map((t) => t.scrollW <= t.clientW) }; } })] },
  coque41: { cle: "perf:ma_heute_wartet", wert: "an", mode: /^$/,
    schirme: [MA("coque41-heute", "heute", { nachLaden: true })] },
  gfk: { cle: "gf:kachel_nicht_gemessen", wert: "an", mode: /^$/,
    schirme: [{ nr: "gf-cockpit-chefin", drole: "chefin", view: "gfcockpit", schritte: ['button[data-anker*="gfcockpit"]'], wurzel: "main.main .content" }] },
  wiederkehr: { cle: "koordination:befund_wiederkehr", wert: "an", mode: /^$/,
    schirme: [{ nr: "gf21-todo-teamleiter", drole: "teamleiter", view: "todos", wurzel: "main.main .content" }, { nr: "gf21-todo-chefin", drole: "chefin", view: "todos", wurzel: "main.main .content" }] },
  ks04: { cle: "kraftstoff:rueckzahlung_ausnahme", wert: "an", mode: /^$/,
    schirme: [{ nr: "ks04-leitstand-rueck", drole: "kraftstoff", view: "fuel", schritte: ['[data-anker="kraftstoff.reiter-rueck"]'], wurzel: "main.main .content" }] },
  stag: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [
      { nr: "s01-durchfuehrung", drole: "master", view: "durchfuehrung", wurzel: "main.main .content" },
      { nr: "s02-fzzuord", drole: "fuhrpark", view: "fzzuord", wurzel: "main.main .content" },
      { nr: "s03-fzliste", drole: "fuhrpark", view: "fzliste", wurzel: "main.main .content" },
      { nr: "s04-todosall", drole: "chefin", view: "todosall", wurzel: "main.main .content" },
      { nr: "s05-kraftstoff-rueck", drole: "kraftstoff", view: "fuel", schritte: ['[data-anker="kraftstoff.reiter-rueck"]'], wurzel: "main.main .content" },
      { nr: "s06-assistent", drole: "master", view: "assistent", wurzel: "main.main .content" },
      { nr: "s07-gfcockpit", drole: "chefin", view: "gfcockpit", schritte: ['button[data-anker*="gfcockpit"]'], wurzel: "main.main .content" },
      { nr: "s08-dokumentation", drole: "master", view: "dokumentation", wurzel: "main.main .content" },
      { nr: "s09-abwesenheiten", drole: "master", view: "abwesenheiten", wurzel: "main.main .content" },
      { nr: "s10-dispo-plan", drole: "einsatzleiter", view: "plan", wurzel: "main.main .content" },
      MA("s11-ma-heute", "heute"), MA("s12-ma-plan", "plan"), MA("s13-ma-team", "chat"), MA("s14-ma-tank", "tank"),
      MA("s15-ma-profil", "heute", { schritte: ['[data-anker="ma-kopf-menu"]', '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'], wurzel: '.macontent[data-ma-tab="profil"]' })] },
  lm40: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: "lm-lohn", drole: "master", view: "lohn", wurzel: "main.main .content" },
      { nr: "lm-lohn-nachweis", drole: "master", view: "lohn", schritte: ["text=Nachweis"], wurzel: "main.main .content" },
      { nr: "lm-datencenter", drole: "master", view: "datencenter", wurzel: "main.main .content" },
      MA("lm-ma-stunden", "stunden")] },
  a11ytoast: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: "a11y-toast-zentrale", drole: "master", view: "abwesenheiten", wurzel: "main.main .content", neueNotiz: true },
      { nr: "a11y-toast-zentrale-start", drole: "master", view: "dispo", wurzel: "main.main", neueNotiz: true }] },
  a11y: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [
      { nr: "a11y-glocke-ma", drole: "mitarbeiter", tab: "heute", wurzel: ".maapp", mess: () => { const b = document.querySelector('.nbell'); if (b) b.click(); return new Promise((ok) => setTimeout(() => { const p = document.querySelector('[class*="nbell-panel"], [class*="notif-panel"], [role="dialog"], .nbell-pop, [data-anker*="glocke"]'); const alle = [...document.querySelectorAll('[class*="nbell"], [class*="notif"], [data-anker*="glocke"], [data-anker*="notif"]')].map((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { cls: (e.className && e.className.baseVal === undefined ? String(e.className) : "").slice(0, 70), anker: e.getAttribute("data-anker"), pos: cs.position, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), unten: Math.round(r.bottom) }; }).filter((x) => x.h > 0).slice(0, 25); ok({ vw: innerWidth, vh: innerHeight, alle }); }, 1500)); } },
      { nr: "a11y-glocke-zentrale", drole: "master", view: "abwesenheiten", wurzel: "main.main .content", mess: () => { const b = document.querySelector('.nbell'); if (b) b.click(); return new Promise((ok) => setTimeout(() => { const p = document.querySelector('[class*="nbell-panel"], [class*="notif-panel"], [role="dialog"], .nbell-pop, [data-anker*="glocke"]'); const alle = [...document.querySelectorAll('[class*="nbell"], [class*="notif"], [data-anker*="glocke"], [data-anker*="notif"]')].map((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { cls: (e.className && e.className.baseVal === undefined ? String(e.className) : "").slice(0, 70), anker: e.getAttribute("data-anker"), pos: cs.position, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), unten: Math.round(r.bottom) }; }).filter((x) => x.h > 0).slice(0, 25); ok({ vw: innerWidth, vh: innerHeight, alle }); }, 1500)); } },
      { nr: "a11y-balken-ma", drole: "mitarbeiter", tab: "heute", wurzel: ".maapp", mess: () => { const sel = 'nav, [class*="tabbar"], [class*="bottom"], [data-anker*="tabbar"], [data-anker*="nav"]'; const out = []; for (const el of document.querySelectorAll(sel)) { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); const ch = []; let e = el; for (let i = 0; e && i < 3; i++, e = e.parentElement) ch.push(e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "")); out.push({ sel: ch.join(" < "), anker: el.getAttribute("data-anker"), display: cs.display, vis: cs.visibility, pos: cs.position, y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), vh: innerHeight, vw: innerWidth }); } return out.filter((x) => x.h > 0 || x.display === "none").slice(0, 25); } },
      { nr: "a11y-balken-zentrale", drole: "master", view: "abwesenheiten", wurzel: "main.main .content", mess: () => { const sel = 'nav, [class*="tabbar"], [class*="bottom"], [data-anker*="tabbar"], [data-anker*="nav"]'; const out = []; for (const el of document.querySelectorAll(sel)) { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); const ch = []; let e = el; for (let i = 0; e && i < 3; i++, e = e.parentElement) ch.push(e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "")); out.push({ sel: ch.join(" < "), anker: el.getAttribute("data-anker"), display: cs.display, vis: cs.visibility, pos: cs.position, y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), vh: innerHeight, vw: innerWidth }); } return out.filter((x) => x.h > 0 || x.display === "none").slice(0, 25); } },
      { nr: "a11y-balken-teamleiter", drole: "teamleiter", view: "abwesenheiten", wurzel: "body", mess: () => { const sel = 'nav, [class*="tabbar"], [class*="bottom"], [data-anker*="tabbar"], [data-anker*="nav"]'; const out = []; for (const el of document.querySelectorAll(sel)) { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); const ch = []; let e = el; for (let i = 0; e && i < 3; i++, e = e.parentElement) ch.push(e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "")); out.push({ sel: ch.join(" < "), anker: el.getAttribute("data-anker"), display: cs.display, vis: cs.visibility, pos: cs.position, y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), vh: innerHeight, vw: innerWidth }); } return out.filter((x) => x.h > 0 || x.display === "none").slice(0, 25); } }] },
  wochen: { cle: "ma_wochen_index", wert: "an", mode: /^planung$/,
    schirme: [MA("wochen-ma-plan", "plan"), MA("wochen-ma-heute", "heute")] },
  maregel: { cle: "app_state.ma_schreiben_nur_regel", wert: "ein", mode: /^(eigen_zeile\.|antraege|kvs:antraege|abwesenheit:)/,
    schirme: [MA("maregel-heute", "heute"), MA("maregel-plan", "plan"), MA("maregel-team", "chat"), MA("maregel-tank", "tank"),
      MA("maregel-profil", "heute", { schritte: ['[data-anker="ma-kopf-menu"]', '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'], wurzel: '.macontent[data-ma-tab="profil"]' })] },
  waise: { cle: "app_state.datei_waise_eng", wert: "ein", mode: /^$/, schirme: [] },
  fileindex: { cle: "app_state.fileindex_dispo_eng", wert: "ein", mode: /^$/, schirme: [] },
  schaden: { cle: "fuhrpark:schaden_jedes_fahrzeug", wert: "an", mode: /^$/, vorbereiten: fuhrparkSaat,
    schirme: [MA("schaden-ma-profil", "heute", { schritte: ['[data-anker="ma-kopf-menu"]', '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'], wurzel: '.macontent[data-ma-tab="profil"]', text: "RB-RS 101" }),
      MA("schaden-ma-formular", "heute", { schritte: ['[data-anker="ma-kopf-menu"]', '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]', '[data-anker="fuhrpark-schaden-melden-ma"]'], wurzel: '.macontent[data-ma-tab="profil"]', text: "RB-RS 101" }),
      { nr: "schaden-fuhrpark-ereignisse", drole: "fuhrpark", view: "fzereignis", wurzel: "main.main .content", text: "Rendu 38" }] },
  eigenes: { cle: "fuhrpark:schaden_nur_eigenes_fahrzeug", wert: "an", mode: /^$/, vorbereiten: fuhrparkSaat,
    schirme: [MA("eigenes-ma-profil", "heute", { schritte: ['[data-anker="ma-kopf-menu"]', '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'], wurzel: '.macontent[data-ma-tab="profil"]', text: "RB-RS 101" }),
      { nr: "eigenes-fuhrpark-ereignisse", drole: "fuhrpark", view: "fzereignis", wurzel: "main.main .content", text: "Rendu 38" }] },
  fs: { cle: "fuhrpark:fuehrerschein_tl_el", wert: "an", mode: /^$/, vorbereiten: fuhrparkSaat2,
    nachSetzen: async () => { await db.query("select public.fuhrpark_fs_anwenden()"); },
    schirme: [...["teamleiter", "einsatzleiter", "fuhrpark"].flatMap((d) => [
      { nr: "fs-" + d + "-fuehrerschein", drole: d, view: "fzfuehrerschein", wurzel: '[data-anker="fzfuehrerschein"]' },
      { nr: "fs-" + d + "-kosten", drole: d, view: "fzkosten", wurzel: "main.main .content" }])] },
  notiz: { cle: "fuhrpark:fahrzeug_notiz_eng", wert: "an", mode: /^(kraftstoff|kvs:fuhrpark(:seit)?)$/, vorbereiten: fahrzeugeTabelle,
    schirme: [MA("notiz-ma-tank", "tank"),
      MA("notiz-ma-anfrage", "tank", { schritte: ["text=Neue Anfrage"], wurzel: "body", sonde: "notiz" }),
      { nr: "notiz-fuhrpark", drole: "fuhrpark", view: "lage", wurzel: '[data-anker="lage.tor"]', sonde: "notiz" },
      { nr: "notiz-kraftstoff", drole: "kraftstoff", view: "lage", wurzel: '[data-anker="lage.tor"]' }] },
  c7: { cle: "x:c7", wert: "an", mode: /^$/, nurEin: true,
    schirme: [
      { nr: "c7-dispo-weak", drole: "master", pw: "weak", wurzel: ".modal", schritte: ['button[title="Passwort ändern"]'], tippen: [[".modal input[autocomplete=new-password] >> nth=0", "abcdefgh1"], [".modal input[autocomplete=new-password] >> nth=1", "abcdefgh1"]], nach: ["text=Passwort speichern"] },
      { nr: "c7-dispo-same", drole: "master", pw: "same", wurzel: ".modal", schritte: ['button[title="Passwort ändern"]'], tippen: [[".modal input[autocomplete=new-password] >> nth=0", "abcdefgh1"], [".modal input[autocomplete=new-password] >> nth=1", "abcdefgh1"]], nach: ["text=Passwort speichern"] },
      MA("c7-ma-weak", "heute", { pw: "weak", schritte: ['[data-anker="ma-kopf-menu"]', '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'], wurzel: '.macontent[data-ma-tab="profil"]',
        tippen: [['.macontent[data-ma-tab="profil"] input[type=password] >> nth=0', "abcdefghij1"], ['.macontent[data-ma-tab="profil"] input[type=password] >> nth=1', "abcdefghij1"]], nach: ["text=Passwort speichern"] }),
      MA("c7-ma-same", "heute", { pw: "same", schritte: ['[data-anker="ma-kopf-menu"]', '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'], wurzel: '.macontent[data-ma-tab="profil"]',
        tippen: [['.macontent[data-ma-tab="profil"] input[type=password] >> nth=0', "abcdefghij1"], ['.macontent[data-ma-tab="profil"] input[type=password] >> nth=1', "abcdefghij1"]], nach: ["text=Passwort speichern"] })] },
  rueckgabe: { cle: "uebernahme:rueckgabe_gesperrt", wert: "an", mode: /^$/, schirme: [] },
};
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const out = { saetze: [] };
for (const name of SAETZE_ARG) {
  const S = SAETZE[name]; if (!S) { out.saetze.push({ name, fehler: "inconnu" }); continue; }
  if (S.vorbereiten) await S.vorbereiten();
  const basis = Object.fromEntries(Object.entries(PROD).filter(([k]) => S.mode.test(k)));
  const res = { name, cle: S.cle, basis, laeufe: [] };
  const nur = (process.env.R38_NUR || "").split(",").filter(Boolean);
  for (const ein of (S.nurEin ? [true] : process.env.R38_ORDRE === "ein-aus" ? [true, false] : [false, true])) {
    await db.query(`update public.app_config set value = (coalesce(value, '{}'::jsonb) - $2) || $1::jsonb where key = 'read_from'`, [JSON.stringify({ ...basis, ...(ein ? { [S.cle]: S.wert } : {}) }), S.cle]);
    if (S.nachSetzen) await S.nachSetzen(ein);
    const rf = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
    for (const s of S.schirme.filter((x) => !nur.length || nur.includes(x.nr))) for (const bw of BREITEN) for (const sch of SCHEMEN) {
      const tag = `${ein ? "ein" : "aus"}-${s.nr}-${bw}-${sch === "dark" ? "dunkel" : "hell"}`;
      try {
        const sitz = await anmelden(s.drole, bw, sch);
        const r = await schirm(sitz, s, tag);
        r.cleWert = (typeof rf === "string" ? JSON.parse(rf) : rf)[S.cle] ?? null;
        res.laeufe.push(r); await sitz.ctx.close();
      } catch (e) { res.laeufe.push({ tag, fehler: String(e).slice(0, 300) }); }
      console.error("fait " + tag);
    }
  }
  await db.query(`update public.app_config set value = value - $1 where key = 'read_from'`, [S.cle]);
  if (S.nachSetzen) await S.nachSetzen(false);
  out.saetze.push(res);
}
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify(out));
process.exit(0);
