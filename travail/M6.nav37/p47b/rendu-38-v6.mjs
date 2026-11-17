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
import crypto from "node:crypto";
import http from "node:http";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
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
const CARTE = process.env.R38_CARTE || "./read-from-cible-43-apres-V4.json";   // 5p0v (M4, 16.11 07:20Z) : la carte EXACTE de la prod, 540 cles
const PROD_ROH = JSON.parse(fs.readFileSync(new URL(CARTE, import.meta.url), "utf8"));
const PROD = PROD_ROH.read_from || PROD_ROH;   // les cartes cibles de CTRL sont plates
// GARDE DE LA CARTE PROD (reserve 8k88 de CTRL) : on epingle le CONTENU, pas la mise en forme du
// fichier. md5 canonique attendu = celui du fichier de reference de CTRL (read-from-prod-20261116T0720Z.json,
// md5 de fichier 5aa5ab24732f). Un run sur une autre carte prod doit MOURIR ici.
{
  // V5.a : la carte AUS est un FICHIER de CTRL (0789caa5b5). On epingle le md5 DU FICHIER, celui
  // que CTRL publie dans la chaine et que M4 cite dans 4v8w — pas une re-serialisation a moi, qui
  // ne serait verifiable par personne. Le md5 de contenu compact est imprime en plus, pour trace.
  const md5f = crypto.createHash("md5").update(fs.readFileSync(new URL(CARTE, import.meta.url))).digest("hex").slice(0, 12);
  const md5c = crypto.createHash("md5").update(JSON.stringify(Object.fromEntries(Object.entries(PROD).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))))).digest("hex").slice(0, 12);
  const attendu = process.env.R38_PROD_MD5 || "6ec8b969c1db";
  console.error(`[carte-aus] fichier=${CARTE} cles=${Object.keys(PROD).length} md5fichier=${md5f} md5compact=${md5c}`);
  if (md5f !== attendu) throw new Error(`carte AUS : md5 de fichier ${md5f} au lieu de ${attendu} — je ne mesure pas`);
}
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
    if (t.left - innenL < 4 || innenR - t.right < 0) { gesehen.add(el);
      const sansTexte = (e) => name(e).replace(/ «[^]*$/, "");   // E78 : la description SANS le texte de l element (b.bst-nm porte un nom de personne)
      const d1 = Math.round((t.left - innenL) * 10) / 10, d2 = Math.round((innenR - t.right) * 10) / 10;
      kleber.push((a === el ? "[SOI-MEME] " : "") + sansTexte(el) + " ⊂ " + sansTexte(a)
        + ` | marge gauche ${d1} px, marge droite ${d2} px, texte ${Math.round(t.width * 10) / 10}×${Math.round(t.height * 10) / 10} px, carte ${Math.round(k.width * 10) / 10}×${Math.round(k.height * 10) / 10} px`); }   // [SOI-MEME] : la carte trouvee EST l element lui-meme — faux positif du detecteur, pas un defaut d ecran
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
// R38_DEVSERVER=1 : on sert l app par `vite dev` au lieu d un dist statique.
// Pourquoi : le monde komm (src/lib/demo/kommWelt.js:26) exige import.meta.env.DEV.
// Un build ne peut pas l ouvrir — `vite build` force NODE_ENV=production (vite 8.1.4,
// node.js:35551 : DEV = !isProduction), et poser NODE_ENV=development au build fait
// passer assets/ de ~140 a 303 fichiers : le garde k4-asset-grenze du projet refuse,
// a raison. On ne touche a aucun garde : on prend la porte prevue pour un monde DEV.
const DEVSERVER = process.env.R38_DEVSERVER === "1";
const BAU_ENV = { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
  VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon",
  VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" };
if (!DEVSERVER && (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html")))) {
  console.error("vite build → " + DIST);
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir",
    ...(process.env.R38_MODUS ? ["--mode", process.env.R38_MODUS] : [])], { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, ...(process.env.R38_NODE_ENV ? { NODE_ENV: process.env.R38_NODE_ENV } : {}), ...BAU_ENV, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      // jamais les vraies clés PROD de la machine dans ce build.
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
let server; let PORT;
if (DEVSERVER) {
  const prov = http.createServer(); await new Promise((r) => prov.listen(0, "127.0.0.1", r));
  PORT = prov.address().port; await new Promise((r) => prov.close(r));
  console.error("vite dev → 127.0.0.1:" + PORT);
  const kind = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "dev", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"],
    { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NODE_ENV: "development", ...BAU_ENV } });
  let journal = ""; kind.stdout.on("data", (d) => { journal += d; }); kind.stderr.on("data", (d) => { journal += d; });
  const frappe = () => new Promise((r) => { const q = http.request({ host: "127.0.0.1", port: PORT, path: "/", headers: { host: HOST } },
    (res) => { res.resume(); r(res.statusCode); }); q.on("error", () => r(0)); q.end(); });
  let code = 0; for (let i = 0; i < 120 && code !== 200; i++) { await new Promise((r) => setTimeout(r, 1000)); code = await frappe(); }
  if (code !== 200) { try { kind.kill("SIGKILL"); } catch { /* deja mort */ } throw new Error("vite dev ne repond pas (code " + code + ") — je ne mesure pas.\n" + journal.slice(-1500)); }
  server = { close: () => { try { kind.kill("SIGTERM"); } catch { /* deja mort */ } }, address: () => ({ port: PORT }) };
} else {
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  PORT = server.address().port;
}
const APP = `http://${HOST}:${PORT}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));

//({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

async function anmelden(drole, bwRoh = 390, sch = "light") {
  const [bw, bh] = String(bwRoh).split("x").map(Number);
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: bw, height: bh || (bw < 760 ? 844 : 900) }, isMobile: bw < 760 && (bh || 844) > 320, hasTouch: bw < 760 || !!process.env.R38_TOUCH, colorScheme: sch, serviceWorkers: "block" });
  if (process.env.R38_H9) await ctx.addInitScript(() => {
    if (window.__h9) return;
    window.__h9 = { tabbar: null, debut: performance.now() };
    const voir = () => { if (window.__h9.tabbar == null && document.querySelector('[data-anker="ma-tabbar"]')) window.__h9.tabbar = performance.now(); };
    const demarre = () => { try { new MutationObserver(voir).observe(document.documentElement, { childList: true, subtree: true }); } catch { /* rien */ } voir(); };
    if (document.documentElement) demarre(); else document.addEventListener("readystatechange", demarre, { once: true });
  });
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
  const fremd = []; const konsole = []; const rest_log = []; const warnungen = [];
  page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
  page.on("console", (m) => { if (m.type() === "warning") warnungen.push(m.text().slice(0, 200)); });   // LV : le gardien ne rend rien, il parle en avertissement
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
      rest_log.push({ m: r.method(), q: String(u.search || "").slice(0, 300), oktett: (antwort.body || "").length, pfad: u.pathname.replace(/^\/rest\/v1\//, ""), status: antwort.status, n, lohn, nummer: /X0000TEST[12]/.test(antwort.body || ""), maske: /"nummer"\s*:\s*"•••"/.test(antwort.body || ""), kosten: /"kosten"\s*:\s*222|"betrag"\s*:\s*111/.test(antwort.body || "") });
    } catch { /* journal seul */ }
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  // R38_SUCHE : les parametres d adresse, p.ex. "dev=dispo&welt=komm" (monde local de DIAG).
  // Vide par defaut, donc aucune course d avant ne change.
  await page.goto(APP + (process.env.R38_SUCHE ? (APP.includes("?") ? "&" : "?") + process.env.R38_SUCHE : ""), { waitUntil: "domcontentloaded" });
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
  return { ctx, page, fremd, konsole, rest_log, warnungen, thema };
}

const klick = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
// passe 92 : l'écran Team (KommTeam) se charge à la demande ; on attend l'élément avant de le cliquer.
const klickWarten = async (page, sel, ms = 20000) => { await page.waitForSelector(sel, { timeout: ms, state: "attached" }).catch(() => {}); return klick(page, sel); };


async function schirm(sitz, s, tag) {
  const { page } = sitz; const k0 = sitz.konsole.length; const f0 = sitz.fremd.length; const w0 = sitz.warnungen.length;
  const r = { tag, nr: s.nr, drole: s.drole, schritte: [], thema: sitz.thema };
  r.navigiert = s.view ? ((await klick(page, `[data-anker="menue-eintrag-${s.view}"]`)) || (await klick(page, `[data-view="${s.view}"]`))) : await klick(page, `[data-anker="ma-tab-${s.tab}"]`);
  await warten(3000);
  for (const sel of s.schritte || []) { if (sel.startsWith("taste:")) { await page.keyboard.press(sel.slice(6)); r.schritte.push(sel + " ✓"); await warten(1200); continue; }
    if (sel.startsWith("maske:")) {   // E78 : pour l'IMAGE seule — le texte des noeuds vises est remplace par •••
      const n = await page.evaluate((x) => { let k = 0; for (const e of document.querySelectorAll(x)) { e.textContent = "•••"; k++; } return k; }, sel.slice(6));
      r.schritte.push(sel + " n=" + n); continue; }
    if (sel === "maskevon") {   // E78 : « 🔒 archiviert · 16.11.2026 · <qui> » -> on garde l'etat et la date, on coupe le qui
      const n = await page.evaluate(() => { let k = 0;
        for (const e of document.querySelectorAll('[data-anker="kraftstoff.dossier-stand"]')) {
          const t = String(e.textContent || ""); const m = t.split(" · ");
          if (m.length > 2) { e.textContent = m.slice(0, 2).join(" · ") + " · •••"; k++; } }
        return k; });
      r.schritte.push(sel + " n=" + n); continue; }
    if (sel === "neuladen") { await page.reload({ waitUntil: "domcontentloaded" });
      await warten(Number(process.env.R38_ANKUNFT || 3000)); r.schritte.push(sel + " ✓"); continue; }
    if (sel.startsWith("warte:")) { await warten(Number(sel.slice(6)) || 1000); r.schritte.push(sel + " ✓"); continue; }
    if (sel.startsWith("seg:")) { const ok = await page.evaluate((t) => {   // la barre .seg2 de la coque MA : le bouton dont le texte CONTIENT t
      const b = [...document.querySelectorAll(".seg2 button, .seg button")].find((x) => (x.textContent || "").includes(t));
      if (b) b.click(); return b ? { da: true } : { da: false, combien: document.querySelectorAll(".seg2 button, .seg button").length }; }, sel.slice(4));
      r.schritte.push(sel + " " + JSON.stringify(ok)); await warten(2500); continue; }
    if (sel.startsWith("sicht:")) { const ok = await page.evaluate(async (z) => {   // FL : amener l'ancre au centre — un bloc paresseux ne se charge qu'une fois vu
      const el = document.querySelector(z); if (!el) return { da: false };
      el.scrollIntoView({ block: "center", behavior: "instant" });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return { da: true, oben: Math.round(el.getBoundingClientRect().top), hoehe: Math.round(el.getBoundingClientRect().height) };
    }, sel.slice(6)); r.schritte.push(sel + " " + JSON.stringify(ok)); await warten(3000); continue; }
    if (sel.startsWith("falte:")) { const ok = await page.evaluate(async (k) => {
      const nach = async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };
      window.scrollTo(0, document.documentElement.scrollHeight); await nach();
      const d = document.querySelector(`details.dispo-falte[data-falte="${k}"]`);
      if (d && !d.open) { const sm = d.querySelector("summary"); if (sm) sm.click(); else d.open = true; }
      await nach(); await new Promise((r) => setTimeout(r, 600));
      const b = document.querySelector('[data-anker="josan-band"]');
      if (b) b.scrollIntoView({ block: "center", behavior: "instant" });
      await nach();
      return { falteDa: !!d, offen: d ? !!d.open : null, bandeDa: !!b, enden: document.querySelectorAll('[data-anker="josan-band-ende"]').length };
    }, sel.slice(6)); r.schritte.push(sel + " " + JSON.stringify(ok)); await warten(900); continue; }
    if (sel.startsWith("scroll:")) { const ok = await page.evaluate(async (arg) => {   // ST-21 : un en-tête collant ne montre son `top` qu'une fois défilé
      const [px, ziel] = arg; const el = ziel ? document.querySelector(ziel) : null;
      const defilant = (() => { let a = el && el.parentElement; while (a && a !== document.body) { const o = getComputedStyle(a).overflowY; if ((o === "auto" || o === "scroll") && a.scrollHeight > a.clientHeight + 4) return a; a = a.parentElement; } return null; })();
      if (defilant) defilant.scrollTop = px; window.scrollTo(0, px);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return { fenster: window.scrollY, behaelter: defilant ? defilant.scrollTop : null, wer: defilant ? (defilant.tagName.toLowerCase() + "." + String(defilant.className).trim().split(/\s+/).slice(0, 2).join(".")) : null };
    }, [Number(sel.split(":")[1]) || 400, sel.split(":")[2] || null]); r.schritte.push(sel + " " + JSON.stringify(ok)); await warten(900); continue; }
    if (sel.startsWith("tab:")) { const ok = await page.evaluate((t) => { const el = [...document.querySelectorAll("*")].filter((x) => (x.textContent || "").trim() === t && x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().top < 200).pop(); if (el) el.click(); return !!el; }, sel.slice(4)); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(2500); continue; } if (sel.startsWith("jwahl:")) { const [a, b] = sel.slice(6).split("|"); const ouvert = await page.evaluate((se) => { const el = document.querySelector(se); if (!el) return false; el.click(); return true; }, a).catch(() => false); await warten(900); const res = await page.evaluate((idx) => { const op = [...document.querySelectorAll('[role="listbox"] [role="option"]')]; if (!op.length) return { n: 0 }; const o = op[Number(idx)]; if (!o) return { n: op.length }; const txtLong = String(o.textContent || "").length; o.click(); return { n: op.length, clique: true, txtLong }; }, b).catch(() => ({ n: -1 })); r.schritte.push(sel + (res.clique ? " ✓" : " absent") + " nOptions=" + res.n); await warten(2000); continue; } if (sel.startsWith("wahl:")) { const [a, b] = sel.slice(5).split("|"); const ok = await page.selectOption(a, { index: Number(b) }, { timeout: 15000 }).then(() => true).catch(() => false); const vu = await page.evaluate((se) => { const el = document.querySelector(se); return el ? String(el.value || "").length : -1; }, a).catch(() => -2); r.schritte.push(sel + (ok ? " ✓" : " absent") + " valeurLong=" + vu); await warten(2000); continue; } if (sel.startsWith("fuelle:")) { const [a, b] = sel.slice(7).split("|"); const ok = await page.fill(a, b, { timeout: 15000 }).then(() => true).catch(() => false); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1200); continue; } if (sel.startsWith("feld:")) { const [a, b] = sel.slice(5).split("|"); const ok = await page.evaluate(([lab, val]) => { const l2 = [...document.querySelectorAll("label.lbl")].find((x) => (x.textContent || "").trim().startsWith(lab)); if (!l2) return false; const inp = l2.querySelector("input, select, textarea"); if (!inp) return false; const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(inp), "value"); if (d && d.set) d.set.call(inp, val); else inp.value = val; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); return true; }, [a, b]).catch(() => false); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1200); continue; } if (sel.startsWith("tippe:")) { const ok = await page.locator("textarea:visible").last().fill(sel.slice(6), { timeout: 15000 }).then(() => true).catch(() => false); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(800); continue; } if (sel.startsWith("select:") || sel.startsWith("btn:")) { const kind = sel.split(":")[0]; const [a, b] = sel.slice(kind.length + 1).split("|"); const ok = kind === "select" ? await page.selectOption(a, b, { timeout: 15000 }).then(() => true).catch(() => false) : await page.evaluate((t) => { const el = [...document.querySelectorAll("button.btn-prim")].find((x) => (x.textContent || "").includes(t)); if (el) el.click(); return !!el; }, a); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1500); continue; } const ok = sel.startsWith("text=") ? await page.getByText(sel.slice(5)).first().click({ timeout: 15000 }).then(() => true).catch(() => false) : await klickWarten(page, sel); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1500); }
  PW_MODE = s.pw || null;
  for (const [sel, txt] of s.tippen || []) { await page.waitForSelector(sel, { timeout: 15000 }).catch(() => {}); await page.fill(sel, txt).catch(() => r.schritte.push("tippen absent " + sel)); }
  for (const sel of s.nach || []) { const ok = sel.startsWith("text=") ? await page.getByText(sel.slice(5), { exact: true }).first().click({ timeout: 15000 }).then(() => true).catch(() => false) : await klickWarten(page, sel); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1200); }
  r.wurzel = await page.waitForSelector(s.wurzel, { timeout: 20000 }).then(() => true).catch(() => false);
  await warten(1500);
  if (s.text) { const loc = page.getByText(s.text).first(); r.textDa = await loc.count().then((n) => n > 0); if (r.textDa) await loc.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {}); await warten(800); }
  r.zeilen = await page.evaluate(() => (document.body.innerText || "").split("\n").map((x) => x.trim()).filter((x) => /passwort|password|sitzung|speichern fehlgeschlagen/i.test(x)).slice(0, 12));
  r.mass = r.wurzel ? await page.evaluate(messen, s.wurzel) : null;
  // E78 (regle jy8p) : plus de recopie du texte d'ecran. Longueur + empreinte = on voit qu'un
  // texte a change, sans qu'aucun nom entre dans la mesure. Lecture entiere seulement sur
  // demande explicite de l'ecran (texteLesen), jamais sur un ecran qui porte des noms.
  r.texte = null; r.texteLang = null; r.texteMd5 = null;
  if (r.wurzel) {
    const brut = await page.evaluate((w) => ((document.querySelector(w) || {}).innerText || "").replace(/\s+/g, " ").trim(), s.wurzel);
    r.texteLang = brut.length;
    r.texteMd5 = crypto.createHash("md5").update(brut).digest("hex").slice(0, 12);
    if (s.texteLesen === true) r.texte = brut.slice(0, 1500);
  }
  fs.mkdirSync(BILDER, { recursive: true });
  // MASQUE E78 (HF6) : avant la capture, on FLOUTE les zones qui peuvent porter un nom de
  // personne (apercus de la liste, colonne des messages). La mise en page n est pas touchee
  // — c est elle qu on juge — et aucun nom n est lisible ni ecrit nulle part : on ne nomme
  // que des SELECTEURS, jamais une personne.
  if (s.maske) {
    r.maske = await page.evaluate((sel) => {
      const n = document.querySelectorAll(sel).length;
      const st = document.createElement("style"); st.id = "masque-e78";
      st.textContent = sel + " { filter: blur(5px) !important; }";
      document.head.appendChild(st); return n;
    }, s.maske).catch((e) => String(e).slice(0, 80));
    await warten(400);
  }
  // 16.11 : ce .catch(() => {}) avalait l echec en silence — le harnais imprimait « fait »
  // sans qu aucune image existe.  Desormais l echec est ECRIT dans la mesure, et la taille
  // du fichier obtenu aussi : une image absente ne peut plus passer pour une image faite.
  { const ziel = path.join(BILDER, tag + ".png");
    try { fs.rmSync(ziel, { force: true }); } catch { /* pas la */ }
    r.bild = await page.screenshot({ path: ziel }).then(() => true).catch((e) => String(e).slice(0, 160));
    r.bildOktett = fs.existsSync(ziel) ? fs.statSync(ziel).size : 0;
    if (r.bild !== true || !r.bildOktett) console.error("IMAGE MANQUANTE " + tag + " : " + r.bild); }
  if (s.clipAnker) {   // SM-15 : une vignette recadree sur la bande, pour le depot (l ecran entier montre des prenoms du jeu de demo)
    const loc = page.locator(s.clipAnker).first();
    r.vignette = (await loc.count()) ? await loc.screenshot({ path: path.join(BILDER, tag + "-bande.png") }).then(() => true).catch((e) => String(e).slice(0, 80)) : "ancre absente";
  }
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
  { const w = sitz.warnungen.slice(w0); r.nWarnungen = w.length;
    r.warnungen = w.filter((x) => /LV-Alarm|is not defined|ReferenceError/.test(x)); }   /* nWarnungen = tous ; warnungen = ceux qu'on sait nommer */
  { const RE = /LV-Alarm|is not defined|ReferenceError/;   /* l'effet du gardien part A LA CONNEXION, avant la fenetre du banc : on lit AUSSI toute la session */
    r.nWarnSitzung = sitz.warnungen.length; r.warnSitzung = sitz.warnungen.filter((x) => RE.test(x)).slice(0, 6);
    r.nKonsoleSitzung = sitz.konsole.length; r.konsoleSitzung = sitz.konsole.filter((x) => RE.test(x)).slice(0, 6); }
  r.serverSah = { nummerKlar: sitz.rest_log.some((x) => x.nummer), nummerMaske: sitz.rest_log.some((x) => x.maske), kostenKlar: sitz.rest_log.some((x) => x.kosten), fuhrparkLesungen: sitz.rest_log.filter((x) => /app_state|fuhrpark|fuehrerschein/.test(x.pfad)).length };
  { // COMPTEUR DE LECTURES (ordre M6 00:48Z) : un appel « in.(a,b,c) » = 1 aller pour 3 clefs ; en série = 3 allers.
    const g = sitz.rest_log.filter((x) => x.m === "GET" && /app_state/.test(x.pfad));
    const dec = (t) => { try { return decodeURIComponent(t || ""); } catch { return String(t || ""); } };   // une query avec un % nu (like.%…) fait jeter decodeURIComponent
    const cles = (x) => { const m = /key=(?:eq\.|in\.\()([^&)]*)/.exec(dec(x.q)); return m ? m[1].split(",").filter(Boolean) : []; };
    const fam = (re) => { const a = g.filter((x) => cles(x).some((k) => re.test(k))); return { aller: a.length, clefs: new Set(a.flatMap(cles).filter((k) => re.test(k))).size, oktett: a.reduce((t, x) => t + (x.oktett || 0), 0) }; };
    const ko = (a) => a.reduce((t, x) => t + (x.oktett || 0), 0);
    r.lesungen = { appStateAller: g.length, appStateClefs: new Set(g.flatMap(cles)).size, appStateOktett: ko(g),
      chatKonv: fam(/^chat:konv/), planWeek: fam(/^plan:week/), planIndex: fam(/^plan:index/),
      groesserAller: Math.max(0, ...g.map((x) => cles(x).length)),
      schwersterAller: Math.max(0, ...g.map((x) => x.oktett || 0)) }; }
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
let saatFragmenteFait = false;
async function saatFragmente() {   // SEMIS LOCAL (ordre M6 00:48Z) : le MÊME chantier sur 3 Kästen de la semaine
  if (saatFragmenteFait) return; saatFragmenteFait = true;                 // -> baustelleFadenGruppen groupe les 3 blocs
  const { packWeek, unpackWeek } = await import("../../lib/woche.js");     // -> fadenIds rend 3 ids -> la lecture groupée tire
  const idx = (await kvLesen("plan:index")) || [];
  for (const tag of idx) {
    const roh = await kvLesen("plan:week:" + tag);
    if (!roh) continue;
    const w = unpackWeek(roh);
    if (!w || !Array.isArray(w.blocks) || !w.blocks.length) continue;
    const base = w.blocks[0];
    w.blocks = [...w.blocks, JSON.parse(JSON.stringify(base)), JSON.parse(JSON.stringify(base))];
    await kvSchreiben("plan:week:" + tag, packWeek(w));
    if (process.env.R38_SAAT_NACHRICHTEN === "1") {   // les magasins des fils, NON VIDES : 6 messages par Kasten, contenu INVENTÉ, aucun nom de personne
      const { slug } = await import("../../lib/format.js");
      for (let b = 0; b < w.blocks.length; b++) {
        const id = `b_${slug(tag)}_b${b}`;
        await kvSchreiben("chat:konv:" + id, { messages: Array.from({ length: 6 }, (_, i) => ({
          id: `probe-${id}-${i}`, text: `Probe ${i} / Kasten ${b}`, vonId: "m01", vonName: "M01",
          ts: new Date(Date.UTC(2026, 10, 9, 6, i)).toISOString(), gelesenVon: i % 2 ? ["m09"] : [] })) });
      }
    }
  }
}
async function fuhrparkSaat() {   // 2 véhicules et 1 panne INVENTÉS ; le MA du banc conduit RB-RS 101
  if (fuhrparkGesaet) return; fuhrparkGesaet = true;
  const fp = (await kvLesen("state:fuhrpark")) || {};
  fp.fahrzeuge = [...(fp.fahrzeuge || []), { id: "r38-fz1", kennzeichen: "RB-RS 101", typ: "auto", mitarbeiterId: MA0 }, { id: "r38-fz2", kennzeichen: "RB-RS 202", typ: "bus" }];
  fp.ereignisse = [...(fp.ereignisse || []), { id: "r38-ev1", typ: "panne", schadenArt: "schaden", fahrzeugId: "r38-fz1", kennzeichen: "RB-RS 101", text: "Rendu 38 : Kratzer hinten", datum: "2026-11-12", meldungMaId: MA0, status: "offen" }];
  await kvSchreiben("state:fuhrpark", fp);
}
let gruppenGesaet = false;
async function gruppenSaat() {   // SEMIS LOCAL : un groupe « unterweisung » INVENTÉ, le MA du banc dedans, un message à confirmer.
  if (gruppenGesaet) return; gruppenGesaet = true;      // Aucun nom de personne : le groupe et le texte sont techniques (E78).
  const ma = (await db.query("select id from public.profiles where drole is null and role = 'mitarbeiter' limit 1")).rows[0];
  const chef = (await db.query("select id from public.profiles where drole = 'master' limit 1")).rows[0];
  if (!ma || !chef) throw new Error("semis gruppen : profil introuvable");
  const g = (await db.query("insert into public.team_gruppen (name, typ, erstellt_von) values ($1, 'unterweisung', $2) returning id",
    ["Unterweisung Rendu 38", chef.id])).rows[0].id;
  await db.query("insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) values ($1, $2, true), ($1, $3, false)", [g, chef.id, ma.id]);
  await db.query("insert into public.team_gruppen_nachrichten (id, gruppe, von, text, bestaetigung) values ($1, $2, $3, $4, true)",
    ["rendu38-unterweisung-1", g, chef.id, "Bitte lesen und bestätigen."]);   // envoyé par le chef : le MA a donc une Lesebestätigung OUVERTE à voir dans son Profil
  // `team_gruppen_meine_nachweise` lit team_gruppen_bestaetigungen : le Profil montre ce que le MA A DÉJÀ confirmé.
  await db.query("insert into public.team_gruppen_bestaetigungen (nachricht, profil) values ($1, $2)", ["rendu38-unterweisung-1", ma.id]);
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

// ============ FL (r29a) : l'ecran FunktionsListe s'est-il construit ? comptes, classes, chunks — jamais de texte libre (E78)
const FL_TPL = () => {
  const sec = document.querySelector('[data-anker="stammdaten.funktionen"]');
  const res = performance.getEntriesByType("resource").map((x) => ({ n: (x.name.split("/").pop() || "").split("?")[0].slice(0, 60), t: Math.round(x.startTime), typ: x.initiatorType, st: x.responseStatus == null ? null : x.responseStatus, oct: x.encodedBodySize == null ? null : x.encodedBodySize }));
  const corps = document.body.innerText || "";
  const base = {
    chunks: res.filter((x) => /\.js$/.test(x.n)).length,
    chunksFunktion: res.filter((x) => /funktion/i.test(x.n)),
    chunksFehler: res.filter((x) => /\.js$/.test(x.n) && x.st && x.st >= 400),
    chunksLeer: res.filter((x) => /\.js$/.test(x.n) && x.oct === 0).length,
    res400: res.filter((x) => x.st && x.st >= 400).map((x) => x.n + " " + x.st),
    resNull: res.filter((x) => x.st === 0).map((x) => x.n),
    nRes: res.length,
    lazyFehler: /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload/i.test(corps),
    grenzeFehler: /Something went wrong|Etwas ist schiefgelaufen|Unerwarteter Fehler|Die Seite konnte nicht/i.test(corps),
  };
  if (!sec) return { ...base, sektion: false };
  const r = sec.getBoundingClientRect();
  const alle = [...sec.querySelectorAll("*")];
  const knoepfe = [...sec.querySelectorAll("button")];
  const txt = sec.innerText || "";
  const classes = {};
  for (const e of alle) { const c = typeof e.className === "string" ? e.className.trim() : ""; for (const k of c.split(/\s+/).filter(Boolean)) classes[k] = (classes[k] || 0) + 1; }
  const q = (x) => sec.querySelectorAll(x).length;
  return { ...base, sektion: true,
    rect: [Math.round(r.top), Math.round(r.height), Math.round(r.width)],
    inhaltHoehe: sec.scrollHeight, inhaltBreite: sec.scrollWidth,
    kopf: (txt.match(/\d+\s+Mitarbeiter(?:[^\d]{0,12}\d+\s+nicht eingeordnet)?/) || [null])[0],
    nElemente: alle.length, nZeilen: q("tr"), nTabellen: q("table"), nListe: q("li"),
    nPastillen: q("[class*=pill], [class*=pastille], [class*=badge], [class*=chip]"),
    nKnoepfe: knoepfe.length, nKnoepfeAus: knoepfe.filter((b) => b.disabled).length,
    nUebernehmen: knoepfe.filter((b) => /bernehmen/.test(b.textContent || "")).length,
    nAusOhneGrund: knoepfe.filter((b) => b.disabled && !String(b.getAttribute("title") || "").trim()).length,
    nNichtEingeordnet: (txt.match(/nicht eingeordnet/g) || []).length,
    nFehlerWort: (txt.match(/Fehler|fehlgeschlagen/gi) || []).length,
    platzhalter: q('[class*=skelet], [class*=laedt], [class*=lade], [aria-busy="true"]'),
    fastLeer: txt.replace(/\s+/g, "").length < 40, zeichen: txt.replace(/\s+/g, "").length,
    classesTop: Object.entries(classes).sort((a, b) => b[1] - a[1]).slice(0, 25) };
};

const SAETZE = {
  fl: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: 1, drole: "master", view: "stamm",
      schritte: ['sicht:[data-anker="stammdaten.funktionen"]', 'sicht:[data-anker="stammdaten.funktionen"]'],
      wurzel: '[data-anker="stammdaten.funktionen"]', mess: FL_TPL }] },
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
  hleckomm: { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [{ nr: "komm-team", drole: "master", view: "durchfuehrung", schritte: ["tab:Team"], wurzel: "main.main .content", mess: () => {
      const r1 = (n) => Math.round(n * 10) / 10;
      const num = (s) => { const m = /(\d+)/.exec(s || ""); return m ? Number(m[1]) : null; };
      const fils = [];
      for (const e of document.querySelectorAll("[data-anker], li, .mx-row, button")) {
        const t = (e.textContent || "").trim();
        if (!t || t.length > 200) continue;
        if (!/Karlsruhe|Wiesloch|Baustelle|Gbf|\bBÜ\b/.test(t)) continue;
        if (e.querySelector("[data-anker], li, .mx-row")) continue;
        const b = e.getBoundingClientRect();
        if (b.height === 0) continue;
        fils.push({ anker: e.getAttribute && e.getAttribute("data-anker"), cls: String(e.className || "").slice(0, 40),
          h: r1(b.height), w: r1(b.width), y: r1(b.top), longueur: t.length,
          chiffres: (t.match(/\d+/g) || []).slice(0, 6) });
      }
      const pastilles = [...document.querySelectorAll("*")].filter((e) => !e.children.length && /^\d{1,3}$/.test((e.textContent || "").trim()))
        .map((e) => { const b = e.getBoundingClientRect(); return { v: (e.textContent || "").trim(), cls: String(e.className || "").slice(0, 30), h: r1(b.height), y: r1(b.top) }; })
        .filter((x) => x.h > 0);
      return { fils: fils.length, detail: fils.slice(0, 20), pastilles: pastilles.slice(0, 25), nbPastilles: pastilles.length };
    } }] },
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
    schirme: [{ nr: "p26-qm", drole: "qm", view: "qmcockpit", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, unter44: els.filter((e) => e.getBoundingClientRect().height < 43.5).length, hauteurs: [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().height * 10) / 10))].sort((a, b) => a - b).slice(0, 10), hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-unbest", drole: "master", view: "unbest", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, unter44: els.filter((e) => e.getBoundingClientRect().height < 43.5).length, hauteurs: [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().height * 10) / 10))].sort((a, b) => a - b).slice(0, 10), hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-datencenter", drole: "master", view: "datencenter", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, unter44: els.filter((e) => e.getBoundingClientRect().height < 43.5).length, hauteurs: [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().height * 10) / 10))].sort((a, b) => a - b).slice(0, 10), hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-postfach", drole: "master", view: "postfach", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, unter44: els.filter((e) => e.getBoundingClientRect().height < 43.5).length, hauteurs: [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().height * 10) / 10))].sort((a, b) => a - b).slice(0, 10), hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-material-miete", drole: "master", view: "material", schritte: ["text=Miete"], wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, unter44: els.filter((e) => e.getBoundingClientRect().height < 43.5).length, hauteurs: [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().height * 10) / 10))].sort((a, b) => a - b).slice(0, 10), hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() },
      { nr: "p26-stamm", drole: "master", view: "stamm", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, unter44: els.filter((e) => e.getBoundingClientRect().height < 43.5).length, hauteurs: [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().height * 10) / 10))].sort((a, b) => a - b).slice(0, 10), hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() }, { nr: "p26-wa-unbest", drole: "master", view: "unbest", wurzel: "main.main .content", mess: () => (() => { const SEL = [".ca-btn.ca-sm", ".qmu-btn", ".btn-dark.sm", ".btn-addp", ".dc-blick-tab", ".btn-wa.sm", ".drow.klickbar"]; const vw = document.documentElement.clientWidth; const out = { coarse: matchMedia("(pointer:coarse)").matches, seitenbreiteUeber: document.documentElement.scrollWidth - vw, ziele: {} }; for (const sel of SEL) { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); out.ziele[sel] = { n: els.length, unter44: els.filter((e) => e.getBoundingClientRect().height < 43.5).length, hauteurs: [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().height * 10) / 10))].sort((a, b) => a - b).slice(0, 10), hMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().height))) : null, wMin: els.length ? Math.round(Math.min(...els.map((e) => e.getBoundingClientRect().width))) : null, ausserhalb: els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length, textUeber: els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length }; } return out; })() }] },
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
// SM-15 (train 41) : 3 lignes de styles.js — le lisere d or de .jd-band passe du bord GAUCHE au bord HAUT
//  (::before de 2 px), et .jd-band-stumm eteint le filet au lieu d eteindre le lisere. On mesure les bordures,
//  le ::before, les variables de couleur, et on garde une vignette recadree sur la bande pour le depot.
{ const OUVRE = "falte:josan-kopf";   // la bande vit dans un <details> ferme, en BAS de page : on descend et on l ouvre
  const MESS = () => {
      const el = document.querySelector('[data-anker="josan-band"]');
      if (!el) return { fehler: "bande Josan absente" };
      const cs = getComputedStyle(el); const av = getComputedStyle(el, "::before");
      const r1 = (n) => (n == null ? null : Math.round(parseFloat(n) * 10) / 10);
      const b = el.getBoundingClientRect(); const wurzel = getComputedStyle(document.documentElement);
      const varVon = (n) => (wurzel.getPropertyValue(n) || getComputedStyle(document.body).getPropertyValue(n) || "").trim();
      return { vw: innerWidth,
        klassen: String(el.className).trim(), stumm: /\bjd-band-stumm\b/.test(String(el.className)),
        bande: { pos: cs.position, borderLeft: cs.borderLeftWidth + " " + cs.borderLeftStyle + " " + cs.borderLeftColor,
          borderTop: cs.borderTopWidth + " " + cs.borderTopStyle + " " + cs.borderTopColor,
          rayon: cs.borderRadius, ombre: cs.boxShadow.slice(0, 60), padding: cs.padding, gap: cs.gap,
          rect: { t: r1(b.top), l: r1(b.left), w: r1(b.width), h: r1(b.height) } },
        avant: { inhalt: av.content, anzeige: av.display, pos: av.position, hoehe: av.height, links: av.left, rechts: av.right, oben: av.top,
          fond: av.backgroundColor, rayon: av.borderRadius, breite: av.width,
          da: av.content !== "none" && av.content !== "normal" && av.display !== "none",
          gemalt: av.display !== "none" && av.content !== "none" && av.content !== "normal" && parseFloat(av.height) > 0 },
        akzent: varVon("--akzent"), linie: varVon("--linie"),
        nBandes: document.querySelectorAll('[data-anker="josan-band"]').length,
        text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) };
  };
  const B = (nr, extra) => ({ nr, wurzel: "main.main .content", mess: MESS, clipAnker: '[data-anker="josan-band"]', ...extra });
  SAETZE.sm15 = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
    schirme: [
      B("jd-cockpit", { drole: "master", view: "cockpit", schritte: [OUVRE] }),
      B("jd-wochenplan", { drole: "einsatzleiter", view: "plan", schritte: ["tab:Wochenplan", OUVRE] }),
      B("jd-lage", { drole: "master", view: "lage", schritte: [OUVRE] }),
      { ...MA("jd-ma", "heute"), mess: MESS, clipAnker: '[data-anker="josan-band"]', schritte: [OUVRE] }] };
}
// EXPLORATION (VERLAUF u19q) : pour chacune des 4 vues, lister les onglets et boutons visibles
//  avec leur texte et leur position, afin de construire les chemins de clic sans deviner.
SAETZE.erkunden = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
  schirme: ["ln", "lohn", "verwaltung", "projekte"].map((v) => ({
    nr: "ex-" + v, drole: "master", view: v, wurzel: "main.main .content",
    mess: () => {
      const vis = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== "hidden" && c.display !== "none"; };
      const txt = (e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
      const r1 = (n) => Math.round(n * 10) / 10;
      const liste = [...document.querySelectorAll("button, [role=tab], a.onglet, .tab, .reiter, summary")].filter(vis)
        .map((e) => ({ t: e.tagName.toLowerCase(), cls: String(e.className).trim().split(/\s+/).slice(0, 2).join("."), anker: e.getAttribute("data-anker"), txt: txt(e), y: r1(e.getBoundingClientRect().top) }))
        .filter((x) => x.txt).slice(0, 70);
      return { vue: location.hash, n: liste.length, liste,
        champsDate: document.querySelectorAll('input[type=date]').length,
        champsNombre: document.querySelectorAll('input[type=number]').length,
        datumFeld: document.querySelectorAll('.datum-anzeige').length };
    } })) };
// ST-21 (train 42, demande de M4 relayee par M5, rang donne par M6) : l en-tete .wis-kopf de Wirtschaft
//  sous la .mainbar. Mesure : recouvrement de .wis-kopf par .mainbar, elementFromPoint au milieu de son
//  bord haut, et la valeur resolue de --rf-kopf-unten. Defile AVANT la capture : un en-tete collant ne
//  montre son `top` qu une fois defile.
SAETZE.st21 = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
  schirme: [{ nr: "wis-kopf", drole: "master", view: "defizit", wurzel: "main.main .content",
    schritte: ["scroll:600:.wis-kopf"],
    mess: () => {
      const r1 = (n) => (n == null ? null : Math.round(n * 10) / 10);
      const q = (x) => document.querySelector(x);
      const wis = q(".wis-kopf"); const bar = q(".mainbar"); const main = q(".shell .main") || q("main.main");
      if (!wis) return { fehler: ".wis-kopf absent" };
      const cs = getComputedStyle(wis); const w = wis.getBoundingClientRect(); const b = bar ? bar.getBoundingClientRect() : null;
      const varUnten = main ? getComputedStyle(main).getPropertyValue("--rf-kopf-unten").trim() : null;
      const xm = Math.round(w.left + w.width / 2);
      const pt = (y) => { const e = document.elementFromPoint(xm, y); return e ? (e.tagName.toLowerCase() + (e.getAttribute("data-anker") ? "[" + e.getAttribute("data-anker") + "]" : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "")) : null; };
      const chaine = []; { let a = wis; while (a && a !== document.body && chaine.length < 8) { const s2 = getComputedStyle(a); chaine.push(a.tagName.toLowerCase() + "." + String(a.className).trim().split(/\s+/).slice(0, 2).join(".") + " " + s2.position + " of=" + s2.overflowY); a = a.parentElement; } }
      return { vw: innerWidth, scrollY: scrollY,
        wis: { pos: cs.position, top: cs.top, z: cs.zIndex, rectTop: r1(w.top), h: r1(w.height), left: r1(w.left), w: r1(w.width) },
        mainbar: b ? { rectTop: r1(b.top), unten: r1(b.bottom), h: r1(b.height), pos: getComputedStyle(bar).position, z: getComputedStyle(bar).zIndex } : null,
        rfKopfUnten: varUnten || "(vide)",
        recouvert: b ? r1(Math.max(0, b.bottom - w.top)) : null,
        klebt: cs.position === "sticky" || cs.position === "fixed",
        punktBordHaut: pt(Math.round(w.top) + 1), punktAuMilieu: pt(Math.round(w.top + w.height / 2)),
        niveauxFaden: document.querySelectorAll(".nav-faden .nav-faden-liste > li").length,
        chaine };
    } }] };
// SEMIS (ordre M6 00:48Z) : les MÊMES deux écrans que dispofein / hleckomm, mais sur une semaine semée (fils à fragments).
SAETZE.hlecsaat = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true, vorbereiten: saatFragmente,
  schirme: [{ ...SAETZE.dispofein.schirme[0], nr: "saat-wochenplan" }, { ...SAETZE.hleckomm.schirme[0], nr: "saat-komm-team" }] };

// ---- VERLAUF u19q : reperage des 4 ecrans C11/C12/B10 (chaque ecran est derriere SA cle AUS) ----
const EXPL = () => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const nom = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  const racine = document.querySelector("main.main") || document.body;
  const boutons = [...racine.querySelectorAll('button, a[href], [role="button"]')].filter(vis)
    .map((e) => ({ t: nom(e), a: e.getAttribute("data-anker") || e.getAttribute("data-testid") || null, txt: (e.innerText || "").trim().slice(0, 44) })).slice(0, 90);
  const cpt = (sel) => racine.querySelectorAll(sel).length;
  return { vw: innerWidth, boutons, nb: { datum: cpt('input[type="date"]'), anzeige: cpt(".datum-anzeige"), nombre: cpt('input[type="number"]'), betrag: cpt(".w-betrag"),
    lnzVon: cpt('[data-anker="lnw.ln-zeitraum-von"]'), lnzBis: cpt('[data-anker="lnw.ln-zeitraum-bis"]'), urlaubHinweis: cpt('[data-testid="verwaltung-urlaub-hinweis"]') },
    titres: [...racine.querySelectorAll("h1,h2,h3,.sec-titel,.kf-titel")].filter(vis).map((e) => (e.innerText || "").trim().slice(0, 40)).slice(0, 20) }; };
SAETZE.x1ln = { cle: "ln:zeitraum_baustelle", wert: "an", mode: /^$/, nurEin: true,
  schirme: [{ nr: "x1-ln", drole: "master", view: "ln", schritte: ['[data-anker="ln.bereich-vorbereitung"]'], wurzel: "main.main", mess: EXPL }] };
SAETZE.x2lohn = { cle: "lohn:einstellungen", wert: "ein", mode: /^$/, nurEin: true,
  schirme: [{ nr: "x2-lohn", drole: "lohn", view: "lohnauto", schritte: [], wurzel: "main.main", mess: EXPL }] };
SAETZE.x3verw = { cle: "urlaub:jahreswechsel_18h", wert: "an", mode: /^$/, nurEin: true,
  schirme: [{ nr: "x3-verw", drole: "master", view: "stamm", schritte: [], wurzel: "main.main", mess: EXPL }] };
SAETZE.x4proj = { cle: "projekte:nachtrag_zahlung", wert: "an", mode: /^$/, nurEin: true,
  schirme: [{ nr: "x4-proj", drole: "master", view: "projekte", schritte: ['[data-anker="projekte.bereich-projekte"]'], wurzel: "main.main", mess: EXPL }] };

// ---- VERLAUF u19q, tour 2 : chemins corriges ----
const EXPL2 = function () { const SANS = false; const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const nom = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  const racine = document.querySelector("main.main") || document.body;
  const boutons = [...racine.querySelectorAll('button, a[href], [role="button"], [role="option"]')].filter(vis)
    .map((e) => ({ t: nom(e), a: e.getAttribute("data-anker") || e.getAttribute("data-testid") || e.id || null, txt: SANS ? "" : (e.innerText || "").trim().slice(0, 44) })).slice(0, 120);
  const cpt = (sel) => racine.querySelectorAll(sel).length;
  return { vw: innerWidth, boutons, nb: { datum: cpt('input[type="date"]'), anzeige: cpt(".datum-anzeige"), nombre: cpt('input[type="number"]'), betrag: cpt(".w-betrag"),
    lnzVon: cpt('[data-anker="lnw.ln-zeitraum-von"]'), lnzBis: cpt('[data-anker="lnw.ln-zeitraum-bis"]'), urlaubHinweis: cpt('[data-testid="verwaltung-urlaub-hinweis"]'), options: cpt('[role="option"]') },
    champs: [...racine.querySelectorAll("input")].filter(vis).map((e) => ({ t: nom(e), typ: e.type, im: e.inputMode || null, id: e.id || null, a: e.getAttribute("data-anker") || e.getAttribute("data-testid") || null })).slice(0, 40),
    titres: SANS ? [] : [...racine.querySelectorAll("h1,h2,h3,.sec-titel,.kf-titel")].filter(vis).map((e) => (e.innerText || "").trim().slice(0, 40)).slice(0, 20) }; };
const EXPL2N = new Function("return (" + String(EXPL2).replace("const SANS = false", "const SANS = true") + ")")();
SAETZE.y1ln = { cle: "ln:zeitraum_baustelle", wert: "an", mode: /^$/, nurEin: true, schirme: [
  { nr: "y1-liste", drole: "master", view: "ln", schritte: ['[data-anker="ln.bereich-vorbereitung"]', '[data-anker="lnw.baustelle-waehlen"] .jw-knopf'], wurzel: "main.main", mess: EXPL2 },
  { nr: "y1-choisi", drole: "master", view: "ln", schritte: ['[data-anker="ln.bereich-vorbereitung"]', '[data-anker="lnw.baustelle-waehlen"] .jw-knopf', '[role="option"]:nth-of-type(2)'], wurzel: "main.main", mess: EXPL2 }] };
SAETZE.y2lohn = { cle: "lohn:einstellungen", wert: "ein", mode: /^$/, nurEin: true, schirme: [
  { nr: "y2-lohn", drole: "lohn", view: "lohnauto", schritte: ['[data-anker="zentrale.lohn.lohnauto"]', '[data-anker="lohn.reiter-einstellungen"]'], wurzel: "main.main", mess: EXPL2 }] };
SAETZE.y3verw = { cle: "urlaub:jahreswechsel_18h", wert: "an", mode: /^$/, nurEin: true, schirme: [
  { nr: "y3-verw", drole: "master", view: "urlaubverw", schritte: [], wurzel: "main.main", mess: EXPL2N }] };
SAETZE.y4proj = { cle: "projekte:nachtrag_zahlung", wert: "an", mode: /^$/, nurEin: true, schirme: [
  { nr: "y4-neu", drole: "master", view: "projekte", schritte: ['[data-anker="projekte.bereich-projekte"]', 'text=➕ Neues Projekt'], wurzel: "main.main", mess: EXPL2 }] };

// ---- VERLAUF u19q : MESURE des champs C11/C12 + infobulles B10 ----
const MESS_TPL = function () { const SELS = []; const INJ = false;
  const r1 = (n) => Math.round(n * 10) / 10;
  const racine = document.querySelector("main.main") || document.body;
  const rect = (e) => { const b = e.getBoundingClientRect(); return { x: r1(b.left), y: r1(b.top), w: r1(b.width), h: r1(b.height) }; };
  const sty = (e) => { const s = getComputedStyle(e); return { fs: s.fontSize, ff: s.fontFamily.replace(/"/g, "").slice(0, 28), fw: s.fontWeight, lh: s.lineHeight, col: s.color, bg: s.backgroundColor,
    bw: s.borderTopWidth + "/" + s.borderRightWidth + "/" + s.borderBottomWidth + "/" + s.borderLeftWidth, bc: s.borderTopColor, br: s.borderRadius, pad: s.padding, disp: s.display, box: s.boxSizing, op: s.opacity, ta: s.textAlign, mw: s.minWidth, wd: s.width } };
  const num = (c) => { const m = /rgba?\(([^)]+)\)/.exec(String(c)); if (!m) return null; const q = m[1].split(",").map((x) => parseFloat(x)); return { r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const fond = (e) => { let n = e; while (n) { const c = num(getComputedStyle(n).backgroundColor); if (c && c.a > 0.05) return c; n = n.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const contr = (e) => { const t = num(getComputedStyle(e).color); if (!t) return null; if (t.a < 0.05) return { transparent: true }; const f = fond(e); const L1 = lum(t), L2 = lum(f);
    return { v: Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100, texte: getComputedStyle(e).color, fond: "rgb(" + [f.r, f.g, f.b].join(",") + ")" }; };
  const cible = (sel) => { const e = racine.querySelector(sel) || document.querySelector(sel); if (!e) return { sel, absent: true };
    const par = e.parentElement; const env = par && par.classList && par.classList.contains("datum-feld") ? par : null;
    const anz = env ? env.querySelector(".datum-anzeige") : null; const ico = env ? env.querySelector(".datum-icon") : null;
    const o = { sel, balise: e.tagName.toLowerCase(), typ: e.getAttribute("type") || e.type || null, im: e.getAttribute("inputmode") || null, step: e.getAttribute("step") || null, mn: e.getAttribute("min") || null,
      cls: String(e.className || ""), rect: rect(e), style: sty(e), contraste: contr(e), rogne: e.scrollWidth > e.clientWidth + 1, dehors: rect(e).x + rect(e).w > innerWidth + 1 || rect(e).x < -1, val: String(e.value || "").length };
    if (env) { o.enveloppe = { cls: String(env.className), rect: rect(env), style: sty(env), aTitle: !!env.getAttribute("title"), nTitle: (env.getAttribute("title") || "").length };
      o.anzeige = anz ? { rect: rect(anz), style: sty(anz), contraste: contr(anz), rogne: anz.scrollWidth > anz.clientWidth + 1, nTexte: (anz.textContent || "").length } : null;
      o.icone = ico ? rect(ico) : null; }
    return o; };
  const CPT = { nDatumFeld: racine.querySelectorAll(".datum-feld").length, nDate: racine.querySelectorAll('input[type="date"]').length,
    nNombre: racine.querySelectorAll('input[type="number"]').length, nDecimal: racine.querySelectorAll('input[inputmode="decimal"]').length,
    nBetrag: racine.querySelectorAll(".w-betrag").length,
    horsEcran: [...racine.querySelectorAll("input, .datum-feld, .w-betrag")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1); }).length };
  const CIBLES = SELS.map(cible);
  if (INJ) { const hote = racine.querySelector(".content") || racine; const box = document.createElement("div"); box.id = "inj-zf"; box.style.cssText = "display:flex;gap:8px;padding:8px";
    box.innerHTML = '<input id="inj-alt" class="inp w-betrag" type="number" step="0.01" min="0" value="1234.56"><input id="inj-neu" class="inp w-betrag" type="text" inputmode="decimal" lang="de" autocomplete="off" value="1.234,56">';
    hote.appendChild(box); }
  const btns = [...racine.querySelectorAll("button")].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (b.disabled || b.getAttribute("aria-disabled") === "true"); })
    .map((b) => ({ txt: (b.innerText || "").trim().slice(0, 44), title: b.getAttribute("title"), nTitle: (b.getAttribute("title") || "").length, cls: String(b.className).slice(0, 28) })).slice(0, 24);
  const tousBtn = [...racine.querySelectorAll("button")].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && /speichern|Speichern/.test(b.innerText || ""); })
    .map((b) => ({ txt: (b.innerText || "").trim().slice(0, 44), aus: !!b.disabled, title: b.getAttribute("title"), cls: String(b.className).slice(0, 28) })).slice(0, 10);
  const out = { vw: innerWidth, docW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth,
    deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ...CPT, cibles: CIBLES, btnAus: btns, btnSpeichern: tousBtn };
  if (INJ) { out.inj = { alt: cible("#inj-alt"), neu: cible("#inj-neu") }; const b = document.getElementById("inj-zf"); if (b) b.remove(); }
  return out; };
const MESS = (sels, inj) => new Function("return (" + String(MESS_TPL)
  .replace("const SELS = [];", "const SELS = " + JSON.stringify(sels) + ";")
  .replace("const INJ = false;", "const INJ = " + (inj ? "true" : "false") + ";") + ")")();
const LNZ_PAS = ['[data-anker="ln.bereich-vorbereitung"]', '[data-anker="lnw.baustelle-waehlen"]', '[role="option"] + [role="option"]',
  '[data-anker="lnw.ln-zeitraum-art"]', '[role="option"]:last-of-type'];
const LNZ_CIB = ['[data-anker="lnw.ln-zeitraum-von"]', '[data-anker="lnw.ln-zeitraum-bis"]'];
SAETZE.c11a = { cle: "ln:zeitraum_baustelle", wert: "an", mode: /^$/, nurEin: true, schirme: [
  { nr: "f1-lnzvide", drole: "master", view: "ln", wurzel: "main.main", schritte: LNZ_PAS,
    clipAnker: '[data-anker="lnw.ln-zeitraum"]', mess: MESS(LNZ_CIB, false) },
  { nr: "f1-lnzfaux", drole: "master", view: "ln", wurzel: "main.main", schritte: LNZ_PAS,
    tippen: [['[data-anker="lnw.ln-zeitraum-von"]', "2026-11-20"], ['[data-anker="lnw.ln-zeitraum-bis"]', "2026-11-10"]],
    clipAnker: '[data-anker="lnw.ln-zeitraum"]', mess: MESS(LNZ_CIB, false) }] };
SAETZE.c11b = { cle: "lohn:einstellungen", wert: "ein", mode: /^$/, nurEin: true, schirme: [
  { nr: "f2-lohneinst", drole: "lohn", view: "lohnauto", wurzel: "main.main",
    schritte: ['[data-anker="zentrale.lohn.lohnauto"]', '[data-anker="lohn.reiter-einstellungen"]', 'tr[data-einstellung="A5-basis-ab"] button.btn.sm'],
    clipAnker: ".datum-feld", mess: MESS(['[aria-label="Neuer Wert"]'], false) }] };
SAETZE.c11c = { cle: "urlaub:jahreswechsel_18h", wert: "an", mode: /^$/, nurEin: true,
  nachSetzen: async (ein) => { if (ein) await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"urlaub:kontojahr_anzeige":"an"}'::jsonb where key = 'read_from'`);
    else await db.query(`update public.app_config set value = value - 'urlaub:kontojahr_anzeige' where key = 'read_from'`); },
  schirme: [{ nr: "f3-kontojahr", drole: "master", view: "urlaubverw", wurzel: "main.main",
    schritte: ['[data-anker="verwaltung-urlaubskonto-bearbeiten"]'],
    clipAnker: ".datum-feld", mess: MESS(['[data-testid="verwaltung-urlaub-hinweis"]', 'input.inp.cell.w-menge[aria-label]'], false) }] };
SAETZE.c12 = { cle: "projekte:nachtrag_zahlung", wert: "an", mode: /^$/, nurEin: true, schirme: [
  { nr: "f4-zahlfeld", drole: "master", view: "projekte", wurzel: "main.main",
    schritte: ['[data-anker="projekte.bereich-projekte"]', 'text=➕ Neues Projekt'],
    clipAnker: 'input.inp[inputmode="decimal"]', mess: MESS(['input.inp[inputmode="decimal"]', "input.w-betrag"], true) }] };

// ---- VERLAUF u19q / M4 y7xc : COMPORTEMENT — le selecteur s ouvre, la virgule passe ----
const COMP_TPL = function () { const SELS = [];
  const r1 = (n) => Math.round(n * 10) / 10;
  const racine = document.querySelector("main.main") || document.body;
  const nom = (e) => !e ? null : e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  const un = (sel) => { const e = racine.querySelector(sel) || document.querySelector(sel); if (!e) return { sel, absent: true };
    const par = e.parentElement; const env = par && par.classList && par.classList.contains("datum-feld") ? par : null;
    const anz = env ? env.querySelector(".datum-anzeige") : null; const ico = env ? env.querySelector(".datum-icon") : null;
    const b = (env || e).getBoundingClientRect();
    const pt = (x, y) => { const t = document.elementFromPoint(x, y); return { el: nom(t), estCible: t === e, dansEnv: !!(env && t && env.contains(t)) }; };
    const o = { sel, aPicker: typeof e.showPicker === "function", val: String(e.value || ""), ariaInvalide: e.getAttribute("aria-invalid"), title: e.getAttribute("title"),
      centre: pt(b.left + b.width / 2, b.top + b.height / 2), gauche: pt(b.left + 8, b.top + b.height / 2), droite: pt(b.right - 8, b.top + b.height / 2),
      peCalque: anz ? getComputedStyle(anz).pointerEvents : null, peIcone: ico ? getComputedStyle(ico).pointerEvents : null,
      opCalqueRepos: anz ? getComputedStyle(anz).opacity : null, colInputRepos: getComputedStyle(e).color };
    try { e.focus(); o.focusObtenu = document.activeElement === e;
      o.opCalqueFocus = anz ? getComputedStyle(anz).opacity : null; o.colInputFocus = getComputedStyle(e).color;
      e.blur(); } catch (x) { o.focusFehler = String(x).slice(0, 80); }
    o.erreurVisible = !!(env ? env.parentElement : e.parentElement) && !!(env ? env.parentElement : e.parentElement).querySelector(".zahl-feld-fehler");
    return o; };
  return { vw: innerWidth, cibles: SELS.map(un),
    erreursZahl: [...racine.querySelectorAll(".zahl-feld-fehler")].map((e) => (e.textContent || "").trim().slice(0, 80)),
    btnTitres: [...racine.querySelectorAll("button[title]")].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && (b.disabled || b.getAttribute("aria-disabled") === "true"); })
      .map((b) => ({ txt: (b.innerText || "").trim().slice(0, 40), title: b.getAttribute("title"), anker: b.getAttribute("data-anker") })).slice(0, 12) }; };
const COMP = (sels) => new Function("return (" + String(COMP_TPL).replace("const SELS = [];", "const SELS = " + JSON.stringify(sels) + ";") + ")")();
SAETZE.g1 = { cle: "ln:zeitraum_baustelle", wert: "an", mode: /^$/, nurEin: true, schirme: [
  { nr: "g1-vide", drole: "master", view: "ln", wurzel: "main.main", schritte: LNZ_PAS, mess: COMP(LNZ_CIB) },
  { nr: "g1-plein", drole: "master", view: "ln", wurzel: "main.main", schritte: LNZ_PAS,
    tippen: [['[data-anker="lnw.ln-zeitraum-von"]', "2026-11-10"], ['[data-anker="lnw.ln-zeitraum-bis"]', "2026-11-20"]], mess: COMP(LNZ_CIB) }] };
// --- ALIGNEMENT : la hauteur du champ de date contre celle de ses VOISINS sur la meme ligne ---
const ALIGN_TPL = function () { const SEL = "";
  const r1 = (n) => Math.round(n * 10) / 10;
  const racine = document.querySelector("main.main") || document.body;
  const cib = racine.querySelector(SEL); if (!cib) return { absent: true, sel: SEL };
  const env = cib.parentElement && cib.parentElement.classList.contains("datum-feld") ? cib.parentElement : cib;
  const hote = env.parentElement;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const nom = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  const dit = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return { t: nom(e), typ: e.getAttribute("type") || null, h: r1(r.height), w: r1(r.width), haut: r1(r.top), bas: r1(r.bottom), mid: r1(r.top + r.height / 2), minh: s.minHeight, pad: s.padding, fs: s.fontSize, cible: e === env || e === cib }; };
  const freres = hote ? [...hote.children].filter(vis).map(dit) : [];
  const champs = hote ? [...hote.querySelectorAll("input, select, .datum-feld, .jw-knopf, button")].filter(vis).map(dit).slice(0, 14) : [];
  const hs = champs.filter((c) => /input|select|datum-feld|jw-knopf/.test(c.t)).map((c) => c.h);
  return { sel: SEL, hote: hote ? nom(hote) : null, hoteStyle: hote ? { disp: getComputedStyle(hote).display, ai: getComputedStyle(hote).alignItems, gap: getComputedStyle(hote).gap } : null,
    freres, champs, hauteurs: [...new Set(hs)].sort((a, b) => a - b), ecartMax: hs.length ? r1(Math.max(...hs) - Math.min(...hs)) : null,
    milieux: [...new Set(champs.filter((c) => /input|select|datum-feld|jw-knopf/.test(c.t)).map((c) => c.mid))].sort((a, b) => a - b) }; };
const ALIGN = (sel) => new Function("return (" + String(ALIGN_TPL).replace('const SEL = "";', "const SEL = " + JSON.stringify(sel) + ";") + ")")();
SAETZE.h1 = { cle: "ln:zeitraum_baustelle", wert: "an", mode: /^$/, nurEin: true, schirme: [
  { nr: "h1-ln", drole: "master", view: "ln", wurzel: "main.main", schritte: LNZ_PAS, mess: ALIGN('[data-anker="lnw.ln-zeitraum-von"]') }] };
SAETZE.h2 = { cle: "lohn:einstellungen", wert: "ein", mode: /^$/, nurEin: true, schirme: [
  { nr: "h2-lohn", drole: "lohn", view: "lohnauto", wurzel: "main.main",
    schritte: ['[data-anker="zentrale.lohn.lohnauto"]', '[data-anker="lohn.reiter-einstellungen"]', 'tr[data-einstellung="A5-basis-ab"] button.btn.sm'],
    mess: ALIGN('[aria-label="Neuer Wert"]') }] };
SAETZE.h3 = { cle: "urlaub:jahreswechsel_18h", wert: "an", mode: /^$/, nurEin: true,
  nachSetzen: async (ein) => { if (ein) await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"urlaub:kontojahr_anzeige":"an"}'::jsonb where key = 'read_from'`);
    else await db.query(`update public.app_config set value = value - 'urlaub:kontojahr_anzeige' where key = 'read_from'`); },
  schirme: [{ nr: "h3-verw", drole: "master", view: "urlaubverw", wurzel: "main.main",
    schritte: ['[data-anker="verwaltung-urlaubskonto-bearbeiten"]'], mess: ALIGN('[data-testid="verwaltung-urlaub-hinweis"]') }] };
SAETZE.g2 = { cle: "projekte:nachtrag_zahlung", wert: "an", mode: /^$/, nurEin: true, schirme: [
  { nr: "g2-virgule", drole: "master", view: "projekte", wurzel: "main.main",
    schritte: ['[data-anker="projekte.bereich-projekte"]', 'text=➕ Neues Projekt'],
    tippen: [['input.inp[inputmode="decimal"]', "1.234,56"]], mess: COMP(['input.inp[inputmode="decimal"]']) },
  { nr: "g2-virgule-flou", drole: "master", view: "projekte", wurzel: "main.main",
    schritte: ['[data-anker="projekte.bereich-projekte"]', 'text=➕ Neues Projekt'],
    tippen: [['input.inp[inputmode="decimal"]', "7,5"]], nach: ['input.inp:not([inputmode])'], mess: COMP(['input.inp[inputmode="decimal"]']) },
  { nr: "g2-illisible", drole: "master", view: "projekte", wurzel: "main.main",
    schritte: ['[data-anker="projekte.bereich-projekte"]', 'text=➕ Neues Projekt'],
    tippen: [['input.inp[inputmode="decimal"]', "abc"]], mess: COMP(['input.inp[inputmode="decimal"]']) }] };

// ---- u19q : le champ AU FOCUS dans une cellule de tableau (le natif fait 44 px dans une boite de 36) ----
const FOC_TPL = function () { const SEL = "";
  const r1 = (n) => Math.round(n * 10) / 10;
  const e = document.querySelector(SEL); if (!e) return { absent: true, sel: SEL };
  const env = e.parentElement && e.parentElement.classList.contains("datum-feld") ? e.parentElement : null;
  const anz = env ? env.querySelector(".datum-anzeige") : null;
  const b = (env || e).getBoundingClientRect(); const i = e.getBoundingClientRect();
  const s = getComputedStyle(e);
  return { sel: SEL, aFocus: document.activeElement === e,
    boite: { h: r1(b.height), haut: r1(b.top), bas: r1(b.bottom) }, natif: { h: r1(i.height), haut: r1(i.top), bas: r1(i.bottom) },
    depasseBas: r1(i.bottom - b.bottom), depasseHaut: r1(b.top - i.top),
    fondNatif: s.backgroundColor, couleurNatif: s.color, opCalque: anz ? getComputedStyle(anz).opacity : null,
    rayonBoite: env ? getComputedStyle(env).borderRadius : null }; };
const FOC = (sel) => new Function("return (" + String(FOC_TPL).replace('const SEL = "";', "const SEL = " + JSON.stringify(sel) + ";") + ")")();
SAETZE.k1 = { cle: "urlaub:jahreswechsel_18h", wert: "an", mode: /^$/, nurEin: true,
  nachSetzen: async (ein) => { if (ein) await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"urlaub:kontojahr_anzeige":"an"}'::jsonb where key = 'read_from'`);
    else await db.query(`update public.app_config set value = value - 'urlaub:kontojahr_anzeige' where key = 'read_from'`); },
  schirme: [{ nr: "k1-verw-focus", drole: "master", view: "urlaubverw", wurzel: "main.main",
    schritte: ['[data-anker="verwaltung-urlaubskonto-bearbeiten"]'],
    tippen: [['[data-testid="verwaltung-urlaub-hinweis"]', "2026-12-31"]],
    clipAnker: 'td:has([data-testid="verwaltung-urlaub-hinweis"])', mess: FOC('[data-testid="verwaltung-urlaub-hinweis"]') }] };
SAETZE.k2 = { cle: "lohn:einstellungen", wert: "ein", mode: /^$/, nurEin: true, schirme: [
  { nr: "k2-lohn-focus", drole: "lohn", view: "lohnauto", wurzel: "main.main",
    schritte: ['[data-anker="zentrale.lohn.lohnauto"]', '[data-anker="lohn.reiter-einstellungen"]', 'tr[data-einstellung="A5-basis-ab"] button.btn.sm'],
    tippen: [['[aria-label="Neuer Wert"]', "2026-12-31"]],
    clipAnker: 'tr:has([aria-label="Neuer Wert"]) > td:last-child', mess: FOC('[aria-label="Neuer Wert"]') }] };

// ---- H9 (PERF 8end) : sous EIN, maKatalog-*.js part APRES la barre d onglets ----
const H9_TPL = function () {
  const r1 = (n) => (n == null ? null : Math.round(n * 10) / 10);
  const res = performance.getEntriesByType("resource");
  const kat = res.filter((e) => /maKatalog[^/]*\.js(\?|$)/.test(e.name))
    .map((e) => ({ fichier: e.name.split("/").pop().slice(0, 60), debut: r1(e.startTime), fin: r1(e.responseEnd), duree: r1(e.duration), taille: e.transferSize || null }));
  const h9 = window.__h9 || {};
  const tab = h9.tabbar == null ? null : r1(h9.tabbar);
  const premier = kat.length ? Math.min(...kat.map((k) => k.debut)) : null;
  const actif = document.querySelector(".macontent[data-ma-tab]");
  return { tabbarVue: tab, katalog: kat, katalogPremierDepart: r1(premier),
    delta: tab == null || premier == null ? null : r1(premier - tab),
    tabbarPresente: !!document.querySelector('[data-anker="ma-tabbar"]'),
    ongletActif: actif ? actif.getAttribute("data-ma-tab") : null,
    chemin: location.pathname + location.hash,
    nScripts: res.filter((e) => /\.js(\?|$)/.test(e.name)).length,
    domInteractif: r1((performance.getEntriesByType("navigation")[0] || {}).domInteractive),
    chargeFin: r1((performance.getEntriesByType("navigation")[0] || {}).loadEventEnd) };
};
SAETZE.h9 = { cle: "perf:ma_heute_wartet", wert: "an", mode: /^$/,
  schirme: [{ nr: "h9-ma-start", drole: "mitarbeiter", view: "plan", wurzel: '[data-anker="ma-tabbar"]', mess: H9_TPL }] };

// ---- NOMS-1 B/C/D : comparaison par GEOMETRIE seule. Aucune chaine de l ecran n est rendue (E78). ----
const GEO_TPL = function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const racine = document.querySelector("main.main") || document.body;
  const vw = document.documentElement.clientWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  // texte VISIBLEMENT tronque : il deborde sa boite ET la boite le coupe
  const coupe = tous.filter((e) => { if (e.scrollWidth <= e.clientWidth + 1) return false;
    const cs = getComputedStyle(e); return cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis"; });
  const dehors = tous.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; });
  // les classes repetees : combien, et quelles hauteurs — sans un mot de texte
  const parClasse = {};
  for (const e of tous) {
    const c = typeof e.className === "string" ? e.className.trim().split(/\s+/).filter(Boolean)[0] : null;
    if (!c) continue;
    const r = e.getBoundingClientRect();
    (parClasse[c] = parClasse[c] || { n: 0, h: new Set(), wMax: 0 });
    parClasse[c].n++; parClasse[c].h.add(r1(r.height)); parClasse[c].wMax = Math.max(parClasse[c].wMax, r1(r.width));
  }
  const freq = Object.entries(parClasse).filter(([, v]) => v.n >= 3)
    .sort((x, y) => y[1].n - x[1].n).slice(0, 25)
    .map(([c, v]) => ({ cls: c, n: v.n, hauteurs: [...v.h].sort((a, b) => a - b).slice(0, 8), largeurMax: v.wMax }));
  // QUI est coupe : la classe et de combien de pixels — jamais le texte (E78)
  const coupesParClasse = {};
  for (const e of coupe) {
    const c = typeof e.className === "string" ? e.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join(".") : "(sans classe)";
    const manque = r1(e.scrollWidth - e.clientWidth);
    (coupesParClasse[c] = coupesParClasse[c] || { n: 0, manque: [] });
    coupesParClasse[c].n++; coupesParClasse[c].manque.push(manque);
  }
  const coupesListe = Object.entries(coupesParClasse).sort((x, y) => y[1].n - x[1].n)
    .map(([c, v]) => ({ cls: c, n: v.n, manquePx: v.manque.sort((a, b) => a - b).slice(0, 10) }));
  const cont = document.querySelector("main.main .content") || racine;
  return { coupesListe, vw: innerWidth, docW: document.documentElement.scrollWidth, deborde: document.documentElement.scrollWidth - vw,
    nVisibles: tous.length, nCoupes: coupe.length, nDehors: dehors.length,
    contenuHauteur: r1(cont.scrollHeight), contenuLargeur: r1(cont.scrollWidth),
    classesFrequentes: freq };
};
SAETZE.noms = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true, schirme: [
  { nr: "n1-wochenplan", drole: "einsatzleiter", view: "plan", schritte: ["tab:Wochenplan"], wurzel: "main.main .content", mess: GEO_TPL },
  { nr: "n2-team", drole: "master", view: "durchfuehrung", schritte: ["tab:Team"], wurzel: "main.main .content", mess: GEO_TPL },
  { nr: "n3-stamm", drole: "master", view: "stamm", wurzel: "main.main .content", mess: GEO_TPL },
  { nr: "n4-ma-plan", drole: "mitarbeiter", view: "plan", wurzel: '[data-anker="ma-tabbar"]', mess: GEO_TPL },
  { nr: "n5-abwesenheiten", drole: "master", view: "abwesenheiten", wurzel: "main.main .content", mess: GEO_TPL }] };

// ============ GR (gruppen.js) : Nachweise du Profil + confirmation d'une Unterweisung. Comptes, boites, styles — aucun texte (E78)
const GR_TPL = function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const racine = document.querySelector(".macontent") || document.querySelector("main.main") || document.body;
  const vw = document.documentElement.clientWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  const coupe = tous.filter((e) => { if (e.scrollWidth <= e.clientWidth + 1) return false;
    const cs = getComputedStyle(e); return cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis"; });
  const dehors = tous.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; });
  const boite = (sel) => { const e = document.querySelector(sel); if (!e) return null;
    const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { oben: Math.round(r.top), h: r1(r.height), w: r1(r.width), fs: cs.fontSize, fw: cs.fontWeight,
      col: cs.color, bg: cs.backgroundColor, bw: cs.borderWidth, bc: cs.borderColor, br: cs.borderRadius,
      disp: cs.display, pad: cs.padding, dansEcran: r.right <= vw + 1 && r.left >= -1 }; };
  const knopf = (sel) => [...document.querySelectorAll(sel)].map((b) => { const r = b.getBoundingClientRect();
    return { h: r1(r.height), w: r1(r.width), aus: !!b.disabled, titreLong: String(b.getAttribute("title") || "").length, cible44: r1(r.height) >= 44 }; });
  const n = (sel) => document.querySelectorAll(sel).length;
  const parClasse = {};
  for (const e of tous) { const c = typeof e.className === "string" ? e.className.trim().split(/\s+/).filter(Boolean)[0] : null; if (!c) continue;
    const r = e.getBoundingClientRect(); (parClasse[c] = parClasse[c] || { n: 0, h: new Set(), wMax: 0 });
    parClasse[c].n++; parClasse[c].h.add(r1(r.height)); parClasse[c].wMax = Math.max(parClasse[c].wMax, r1(r.width)); }
  const freq = Object.entries(parClasse).filter(([, v]) => v.n >= 3).sort((a, b) => b[1].n - a[1].n).slice(0, 25)
    .map(([c, v]) => ({ cls: c, n: v.n, hauteurs: [...v.h].sort((a, b) => a - b).slice(0, 8), largeurMax: v.wMax }));
  return { deborde: document.documentElement.scrollWidth - vw, docW: document.documentElement.scrollWidth,
    nVisibles: tous.length, nCoupes: coupe.length, nDehors: dehors.length,
    contenuHauteur: r1(racine.scrollHeight), contenuLargeur: r1(racine.scrollWidth),
    nachweiseBloc: boite('[data-anker="profil.gruppen-nachweise"]'),
    tnStand: (() => { const e = document.querySelector('[data-tn-stand]'); return e ? e.getAttribute("data-tn-stand") : null; })(),
    tnZeilen: (() => { const b = document.querySelector('[data-anker="profil.gruppen-nachweise"]'); return b ? b.querySelectorAll('[class*="mx-prof-tn-z"], [class*="mx-mat"], li').length : null; })(),
    tnLaedt: (() => { const b = document.querySelector('[data-anker="profil.gruppen-nachweise"]'); return b ? /wird geladen/i.test(b.innerText || "") : null; })(),
    tnKeine: (() => { const b = document.querySelector('[data-anker="profil.gruppen-nachweise"]'); return b ? /Noch keine|keine Lesebest/i.test(b.innerText || "") : null; })(),
    tnUnlesbar: (() => { const b = document.querySelector('[data-anker="profil.gruppen-nachweise"]'); return b ? /nicht abrufbar/i.test(b.innerText || "") : null; })(),
    gruppenBloc: boite('[data-anker="team.gruppen"]'),
    nGruppen: n('[data-anker="team.gruppe"]'), nFaden: n('[data-anker="team.gruppe.faden"]'),
    nBestaetigen: n('[data-anker="team.gruppe.bestaetigen"]'), nBestaetigt: n('[data-anker="team.gruppe.bestaetigt"]'),
    boutonsBestaetigen: knopf('[data-anker="team.gruppe.bestaetigen"]'),
    nAusSansMotif: [...document.querySelectorAll("button[disabled]")].filter((b) => !String(b.getAttribute("title") || "").trim()).length,
    nAlerte: n('[role="alert"]'), nToast: n(".nbell-ruf, .toast, .toastbox"),
    classesFrequentes: freq };
};
// ============ ESC (HeuteKarten:109) : la feuille « Alles zur Schicht » est-elle la ? Comptes seuls (E78)
const ESC_TPL = function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const p = document.querySelector('[data-anker="heute.panel"]');
  const d = p ? p.querySelector('[role="dialog"]') : null;
  const r = d ? d.getBoundingClientRect() : null;
  const vw = document.documentElement.clientWidth;
  return { feuilleDa: !!p, dialogDa: !!d,
    boite: r ? { oben: Math.round(r.top), h: r1(r.height), w: r1(r.width), dansEcran: r.right <= vw + 1 && r.left >= -1 } : null,
    nZeilen: document.querySelectorAll('[data-anker="heute.alles-zur-schicht.zeile"]').length,
    nSchliessen: document.querySelectorAll('[data-anker="heute.panel.schliessen"]').length,
    aktivesElement: String((document.activeElement && document.activeElement.getAttribute("data-anker")) || (document.activeElement && document.activeElement.tagName) || "").slice(0, 40),
    deborde: document.documentElement.scrollWidth - vw,
    nDialoge: document.querySelectorAll('[role="dialog"]').length };
};
const ESC_ETAPES = ['[data-anker="heute.alles-zur-schicht.zeile"]', "warte:2000"];
SAETZE.esc = { cle: "ui:barrierefrei", wert: "aus", mode: /^$/, nurEin: true, schirme: [
  { nr: "e1-feuille-ouverte", drole: "mitarbeiter", tab: "heute", schritte: [...ESC_ETAPES],
    wurzel: '[data-anker="heute.panel"]', mess: ESC_TPL, clipAnker: '[data-anker="heute.panel"]' },
  { nr: "e2-echap-ferme", drole: "mitarbeiter", tab: "heute", schritte: [...ESC_ETAPES, "taste:Escape", "warte:2000"],
    wurzel: '[data-anker="heute.alles-zur-schicht"]', mess: ESC_TPL },
  { nr: "e3-schliessen-ferme", drole: "mitarbeiter", tab: "heute", schritte: [...ESC_ETAPES, '[data-anker="heute.panel.schliessen"]', "warte:2000"],
    wurzel: '[data-anker="heute.alles-zur-schicht"]', mess: ESC_TPL }] };
SAETZE.escein = { cle: "ui:barrierefrei", wert: "an", mode: /^ui:barrierefrei$/, schirme: [
  { nr: "f1-feuille-ouverte", drole: "mitarbeiter", tab: "heute", schritte: [...ESC_ETAPES],
    wurzel: '[data-anker="heute.panel"]', mess: ESC_TPL },
  { nr: "f2-echap-ferme", drole: "mitarbeiter", tab: "heute", schritte: [...ESC_ETAPES, "taste:Escape", "warte:2000"],
    wurzel: '[data-anker="heute.alles-zur-schicht"]', mess: ESC_TPL }] };
// ============ LV (T51 W6) : les 2 ecrans LV. Donnees inventees, aucun nom de personne (E78).
//  Le correctif remet en vie deux imports avales par un commentaire :
//   - LvLosePanel : laufenderLosNachtragFrisch, appele au DEBUT du geste « Nachtrag beantragen »
//   - LvWaechter  : gesendetBereinigen, appele apres raeumeAuf dans l'effet de la coque
//  LvWaechter rend null : son seul observable est l'avertissement de console.
let lvGesaet = false;
async function lvSaat() {
  if (lvGesaet) return; lvGesaet = true;
  // un Los EN ALARME : sans alarme, le bouton « Nachtrag beantragen » ne s'affiche pas (LvLosePanel l.159)
  const los = { id: "los_R38-1", projektNr: "R38-1", titel: "Los 1", zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
    positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }],
    abrufe: [{ ln: "LN 1", rechnungNr: "R-R38-1", mengen: { "01.01.0010": 80 } }, { ln: "LN 2", rechnungNr: "", mengen: { "01.01.0010": 5 } }],
    rechnungsSchluessel: [] };
  const pj = (await kvLesen("state:projekte")) || [];
  const liste = Array.isArray(pj) ? pj : [];
  await kvSchreiben("state:projekte", [...liste, { id: "pj_r38lv", pnr: "R38-LV", titel: "Projekt LV (Rendu 38)", kunde: "Kunde R38", lose: [los], vertrag: { vergabeNr: "V-R38" } }]);
  const reg = (await kvLesen("state:rechnreg")) || { rows: [] };
  await kvSchreiben("state:rechnreg", { ...reg, rows: [...((reg && reg.rows) || []), { nr: "R-R38-1", anr: "R38-1", netto: 800, von: "2026-12-01" }] });
  const zu = (await kvLesen("state:rechnungzuordnung")) || {};
  await kvSchreiben("state:rechnungzuordnung", { ...zu, "r38-lv-1": { nr: "R-R38-1", bestaetigt: true } });
}
const LV_TPL = function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const vw = document.documentElement.clientWidth;
  const racine = document.querySelector("main.main") || document.body;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  const boite = (sel) => { const e = document.querySelector(sel); if (!e) return null;
    const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { h: r1(r.height), w: r1(r.width), fs: cs.fontSize, disp: cs.display, dansEcran: r.right <= vw + 1 && r.left >= -1 }; };
  const n = (sel) => document.querySelectorAll(sel).length;
  const panneau = document.querySelector('[data-testid="lv-lose"]');
  const txt = panneau ? String(panneau.innerText || "") : "";
  return {
    panneau: boite('[data-testid="lv-lose"]'),
    nLos: n('[data-testid^="lv-los-"]'),
    nKnopfNachtrag: n('[data-testid="lv-nachtrag-beantragen"]'),
    nGesperrt: n('[data-testid="lv-nachtrag-gesperrt"]'),
    nStufe: n('[data-testid="lv-projekt-stufe"]'),
    nSumme: n('[data-testid="lv-projekt-summe"]'),
    // LA PREUVE DU GESTE : un Nachtrag de plus dans la liste du projet
    nNachtraege: n('[data-anker="chefin-nachtrag"]'),
    nKandidaten: n('[data-anker="projekte.nachtrag-kandidaten"]'),
    // chiffres et € seulement, aucun mot (E78)
    montants: (txt.match(/-?\d[\d .,  ]*\s*€/g) || []).map((x) => x.replace(/\s+/g, " ").trim()).slice(0, 12),
    nToast: n(".toast, [role=\"status\"], [data-anker=\"toast\"]"),
    deborde: document.documentElement.scrollWidth - vw,
    nVisibles: tous.length,
    nCoupes: tous.filter((e) => { if (e.scrollWidth <= e.clientWidth + 1) return false;
      const cs = getComputedStyle(e); return cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis"; }).length,
    nDehors: tous.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length,
    nAusSansMotif: [...document.querySelectorAll("button[disabled]")].filter((b) => !String(b.getAttribute("title") || "").trim()).length };
};
const LV_ETAPES = ['[data-anker="projekte.projekt"]', "warte:3000", 'sicht:[data-testid="lv-lose"]', "warte:1500"];
SAETZE.lv = { cle: "projekte:nachtrag_tracker", wert: "aus", mode: /^$/, nurEin: true, vorbereiten: lvSaat, schirme: [
  { nr: "l1-lv-lose", drole: "projektmanager", view: "projekte", schritte: [...LV_ETAPES],
    wurzel: '[data-testid="lv-lose"]', mess: LV_TPL, clipAnker: '[data-testid="lv-lose"]' },
  { nr: "l2-lv-lose-nachtrag", drole: "projektmanager", view: "projekte",
    schritte: [...LV_ETAPES, '[data-testid="lv-nachtrag-beantragen"]', "warte:5000"],
    wurzel: '[data-testid="lv-lose"]', mess: LV_TPL },
  { nr: "l3-lv-waechter", drole: "projektmanager", view: "projekte", schritte: ["warte:6000"],
    wurzel: "main.main .content", mess: LV_TPL }] };
// ============ A47 (allumage n°47, P4 MT-10) : material:stueck_familien AUS/EIN.
//  Ecran 1 — les CINQ PORTES : stueckGanzFehler -> stueckGanzFehlerEinheit, qui lit la
//    cle du n°47 SEULE (materialName.js l.319-322). 1,5 Paar : AUS accepte, EIN refuse.
//  Ecran 2 — la CORRECTION DE STOCK : mengeGanzFehler n'a qu'UN appelant hors bancs,
//    bestandStreng.js l.39, et il est derriere material:bestand_streng, ETEINTE. Donc
//    AUS = EIN attendu. Capture gardee quand meme : on ne saute pas un banc.
//  Donnees inventees, aucun nom de personne (E78).
const A47_REFUS = "Stückzahl muss eine ganze Zahl sein";
let a47Gesaet = false;
async function a47Saat() {
  if (a47Gesaet) return; a47Gesaet = true;
  const S0 = (await kvLesen("state:material")) || {};
  const inv = Array.isArray(S0.inventar) ? S0.inventar : [];
  const neu = [
    { id: "r47-paar", name: "R47 Handschuhe", kategorie: "psa", gruppe: "Sonstiges", einheit: "Paar", bestand: 20, mindest: 1, preis: 3, qrAnzahl: 0 },
    { id: "r47-stck", name: "R47 Klemmen", kategorie: "werkzeug", gruppe: "Sonstiges", einheit: "Stck", bestand: 20, mindest: 1, preis: 2, qrAnzahl: 0 },
  ].filter((a) => !inv.some((x) => x && x.id === a.id));
  await kvSchreiben("state:material", { ...S0, inventar: [...inv, ...neu],
    bewegungen: S0.bewegungen || [], rueckgaben: S0.rueckgaben || [], audit: S0.audit || [],
    vorschlagEntscheidungen: S0.vorschlagEntscheidungen || {} });
}
const A47_TPL = function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const REFUS = "Stückzahl muss eine ganze Zahl sein";
  const vw = document.documentElement.clientWidth;
  const racine = document.querySelector("main.main") || document.body;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  // le message de refus : les elements-feuille qui le portent
  const porteurs = tous.filter((e) => e.children.length === 0 && String(e.textContent || "").includes(REFUS));
  const msg = porteurs[0] ? (() => { const e = porteurs[0]; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { h: r1(r.height), w: r1(r.width), fs: cs.fontSize, col: cs.color, dansEcran: r.right <= vw + 1 && r.left >= -1 }; })() : null;
  // la LIGNE D'AVERTISSEMENT de la feuille : c'est elle qui nomme le blocage (l.385)
  const warn = [...document.querySelectorAll(".warnrow")].filter(vis).map((e) => { const t = String(e.innerText || "").replace(/\s+/g, " ").trim();
    return { estLeRefus: t.includes(REFUS), estUnManque: /^.?.?\s*Fehlt:/.test(t), longueur: t.length,
      h: r1(e.getBoundingClientRect().height) }; });
  const toasts = [...document.querySelectorAll(".toast, [role=\"status\"], [data-anker=\"toast\"]")].filter(vis)
    .map((e) => ({ estLeRefus: String(e.innerText || "").includes(REFUS), longueur: String(e.innerText || "").length }));
  const mengeFeld = document.querySelector('[data-anker="material.ausgabe.menge"]');
  const buchen = [...document.querySelectorAll("button.btn-prim")].filter(vis)
    .map((b) => ({ aus: !!b.disabled, titreLong: String(b.getAttribute("title") || "").length, h: r1(b.getBoundingClientRect().height) }));
  return {
    // CE QUE L'ALLUMAGE DOIT CHANGER
    refusVu: porteurs.length > 0, nRefus: porteurs.length, refusBoite: msg,
    nWarnrow: warn.length, warnrow: warn, nToast: toasts.length, toasts: toasts,
    mengeValeur: mengeFeld ? String(mengeFeld.value || "") : null,
    nKnopfPrimAus: buchen.filter((b) => b.aus).length, nKnopfPrim: buchen.length,
    // CE QUI NE DOIT PAS BOUGER
    feuilleDa: !!document.querySelector('[data-anker="material.ausgabe.menge"], .sheet, [role="dialog"]'),
    deborde: document.documentElement.scrollWidth - vw,
    nVisibles: tous.length,
    nCoupes: tous.filter((e) => { if (e.scrollWidth <= e.clientWidth + 1) return false;
      const cs = getComputedStyle(e); return cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis"; }).length,
    nDehors: tous.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length,
    nAusSansMotif: [...document.querySelectorAll("button[disabled]")].filter((b) => !String(b.getAttribute("title") || "").trim()).length };
};
const A47_VUE = function () { const racine = document.querySelector("main.main") || document.body;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const anc = [...document.querySelectorAll("[data-anker]")].filter(vis).map((e) => e.getAttribute("data-anker"));
  return { nAnc: anc.length, ancresMat: anc.filter((a) => /^(mat|material)/.test(a)).slice(0, 60),
    txt: String(racine.innerText || "").replace(/\s+/g, " ").slice(0, 400),
    nArticles: document.querySelectorAll('[data-anker="material-ausgeben-direkt"]').length,
    nFormulaire: document.querySelectorAll('[data-anker="material-artikel-anlegen"]').length,
    nLbl: document.querySelectorAll("label.lbl").length,
    labels: [...document.querySelectorAll("label.lbl")].filter(vis).map((x) => String(x.textContent || "").trim().slice(0, 22)).slice(0, 14) }; };
const A47_OPT = function () {
  const sel = document.querySelector('[data-anker="material.ausgabe.baustelle"]');
  const emp = document.querySelector('[data-anker="material.ausgabe.empfaenger"]');
  const warn = [...document.querySelectorAll(".warnrow")].map((e) => String(e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 60));
  return { feuilleDa: !!sel, sonBalise: sel ? sel.tagName.toLowerCase() + "/" + (sel.getAttribute("role") || "-") : null,
    empDa: !!emp, nOptionsOuvertes: document.querySelectorAll('[role="listbox"] [role="option"]').length, warn };
};
SAETZE.a47opt = { cle: "material:stueck_familien", wert: "an", mode: /^$/, nurEin: true, vorbereiten: a47Saat, schirme: [
  { nr: "o-master", drole: "master", view: "material",
    schritte: ["warte:2500", '[data-anker="material.bereich-verfolgung"]', "warte:3000",
               '[data-anker="material.verfolgung-tab-artikel"]', "warte:3000",
               'sicht:[data-anker="material-ausgeben-direkt"][data-artikel="r47-paar"]', "warte:800",
               '[data-anker="material-ausgeben-direkt"][data-artikel="r47-paar"]', "warte:2500",
               '[data-anker="material.ausgabe-starten"]', "warte:2500",
               'jwahl:[data-anker="material.ausgabe.baustelle"]|1', "warte:1500"], wurzel: "body", mess: A47_OPT },
  { nr: "o-einsatzleiter", drole: "einsatzleiter", view: "material",
    schritte: ["warte:2500", '[data-anker="material.bereich-verfolgung"]', "warte:3000",
               '[data-anker="material.verfolgung-tab-artikel"]', "warte:3000",
               'sicht:[data-anker="material-ausgeben-direkt"][data-artikel="r47-paar"]', "warte:800",
               '[data-anker="material-ausgeben-direkt"][data-artikel="r47-paar"]', "warte:2500",
               '[data-anker="material.ausgabe-starten"]', "warte:2500",
               'jwahl:[data-anker="material.ausgabe.baustelle"]|1', "warte:1500"], wurzel: "body", mess: A47_OPT }] };
SAETZE.a47vue = { cle: "material:stueck_familien", wert: "an", mode: /^$/, nurEin: true, vorbereiten: a47Saat, schirme: [
  { nr: "v-verfolgung", drole: "master", view: "material", schritte: ["warte:3000", '[data-anker="material.bereich-verfolgung"]', "warte:3000", '[data-anker="material.verfolgung-tab-artikel"]', "warte:3500"], wurzel: "body", mess: A47_VUE },
  { nr: "v-lager", drole: "master", view: "material", schritte: ["warte:3000", '[data-anker="material.bereich-lager"]', "warte:3000", "button.btn-addp", "warte:3000"], wurzel: "body", mess: A47_VUE },
  { nr: "v-material", drole: "master", view: "material", schritte: ["warte:4000"], wurzel: "body",
    mess: function () { const racine = document.querySelector("main.main") || document.body;
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const anc = [...document.querySelectorAll("[data-anker]")].filter(vis).map((e) => e.getAttribute("data-anker"));
      return { nAnc: anc.length, ancres: anc.slice(0, 70),
        txt: String(racine.innerText || "").replace(/\s+/g, " ").slice(0, 500),
        titreVue: String((document.querySelector(".mainbar, .modul-kopf, h1, h2") || {}).innerText || "").slice(0, 80),
        nArticles: document.querySelectorAll('[data-anker="material-ausgeben-direkt"]').length }; } }] };
SAETZE.a47 = { cle: "material:stueck_familien", wert: "an", mode: /^material:stueck_familien$/, vorbereiten: a47Saat, schirme: [
  { nr: "e1-ausgabe-1komma5-paar", drole: "master", view: "material",
    schritte: ["warte:2500", '[data-anker="material.bereich-verfolgung"]', "warte:3000",
               '[data-anker="material.verfolgung-tab-artikel"]', "warte:3000",
               'sicht:[data-anker="material-ausgeben-direkt"][data-artikel="r47-paar"]', "warte:1000",
               '[data-anker="material-ausgeben-direkt"][data-artikel="r47-paar"]', "warte:2500",
               '[data-anker="material.ausgabe-starten"]', "warte:2000",
               'jwahl:[data-anker="material.ausgabe.baustelle"]|1', "warte:1500",
               'fuelle:[data-anker="material.ausgabe.menge"]|1,5', "warte:2500"],
    wurzel: '[data-anker="material.ausgabe.menge"]', mess: A47_TPL },
  { nr: "e2-bestand-1komma5-stck", drole: "master", view: "material",
    schritte: ["warte:2500", '[data-anker="material.bereich-lager"]', "warte:3000",
               "button.btn-addp", "warte:2500",
               'feld:Bezeichnung|R47 Probe', 'feld:Einheit|Stck', 'feld:Gesamtbestand|1,5', "warte:2500"],
    /* on NE clique PAS « Speichern » : avec material:bestand_streng ETEINTE l'ecriture PASSE,
       et chacun de mes passages ajoutait un article — +22 elements visibles, +88 sur quatre bancs,
       qui polluaient les bancs suivants et pouvaient se lire comme un effet de l'allumage. */
    wurzel: "main.main .content", mess: A47_TPL }] };
SAETZE.gruppen = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true, vorbereiten: gruppenSaat, schirme: [
  // LE RETOUR SUR LE PROFIL (Nachweise) — coque MA. Le Profil s'ouvre par le MENU de l'avatar :
  // `ma-tab-profil` ouvre ce menu au lieu de changer d'onglet (MaNav.jsx l.38, kopfMenuOeffnen() d'abord).
  // C'est ProfilTeamNachweise qui appelle server.nachweise() → geteiltLesen, la liaison de la ligne d'import corrigée.
  { nr: "g1-profil-nachweise", drole: "mitarbeiter", tab: "plan",
    schritte: ['[data-anker="ma-kopf-menu"]', "warte:2500", '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]', "warte:5000",
               'sicht:[data-anker="profil.gruppen-nachweise"]', "warte:2500"],
    wurzel: '[data-anker="profil.gruppen-nachweise"]', mess: GR_TPL,
    clipAnker: '[data-anker="profil.gruppen-nachweise"]' }] };
// ============ LOC : OU sont les elements, par section ancree — comptes seuls, aucun texte (E78)
const LOC_TPL = function () {
  const racine = document.querySelector("main.main") || document.body;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  const section = (e) => { let a = e; while (a && a !== racine) { const k = a.getAttribute && a.getAttribute("data-anker"); if (k) return k; a = a.parentElement; } return "(hors section ancree)"; };
  const parSec = {};
  for (const e of tous) {
    const k = section(e);
    const o = (parSec[k] = parSec[k] || { tous: 0, muted: 0 });
    o.tous++;
    const c = typeof e.className === "string" ? e.className : "";
    if (/(^|\s)muted(\s|$)/.test(c)) o.muted++;
  }
  return { nVisibles: tous.length,
    sections: Object.entries(parSec).sort((a, b) => b[1].tous - a[1].tous).slice(0, 60).map(([k, v]) => ({ anker: k.slice(0, 60), tous: v.tous, muted: v.muted })) };
};
// ============ LVLOC : OU sont les +2 elements de l'ecran du gardien. Comptes par section ancree, aucun texte.
SAETZE.lvloc = { cle: "projekte:nachtrag_tracker", wert: "aus", mode: /^$/, nurEin: true, vorbereiten: lvSaat, schirme: [
  { nr: "m1-waechter-loc", drole: "projektmanager", view: "projekte", schritte: ["warte:6000"],
    wurzel: "main.main .content", mess: LOC_TPL },
  { nr: "m2-waechter-loc-coque", drole: "projektmanager", view: "projekte", schritte: ["warte:6000"],
    wurzel: "body", mess: LOC_TPL }] };
// ============ G4LOC : OU sont les elements en plus de la garde 4. Les 5 memes ecrans que le jeu « noms ».
SAETZE.g4loc = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true, schirme: [
  { nr: "n1-wochenplan", drole: "einsatzleiter", view: "plan", schritte: ["tab:Wochenplan"], wurzel: "main.main .content", mess: LOC_TPL },
  { nr: "n2-team", drole: "master", view: "durchfuehrung", schritte: ["tab:Team"], wurzel: "main.main .content", mess: LOC_TPL },
  { nr: "n3-stamm", drole: "master", view: "stamm", wurzel: "main.main .content", mess: LOC_TPL },
  { nr: "n4-ma-plan", drole: "mitarbeiter", view: "plan", wurzel: '[data-anker="ma-tabbar"]', mess: LOC_TPL },
  { nr: "n5-abwesenheiten", drole: "master", view: "abwesenheiten", wurzel: "main.main .content", mess: LOC_TPL }] };
SAETZE.stammloc = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true, schirme: [
  { nr: "l1-stamm", drole: "master", view: "stamm", wurzel: "main.main .content", mess: LOC_TPL }] };

// ---- Reserve 5.3 : parcours.baustelle doit porter un motif quand il n y a pas encore de Mappe ----
const R53_TPL = function () {
  const racine = document.querySelector("main.main") || document.body;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const lire = (sel) => [...racine.querySelectorAll(sel)].filter(vis).map((b) => ({
    anker: b.getAttribute("data-anker"), aus: !!b.disabled, ariaAus: b.getAttribute("aria-disabled"),
    title: b.getAttribute("title"), nTitle: (b.getAttribute("title") || "").length })).slice(0, 12);
  const baustelle = lire('[data-anker="parcours.baustelle"]');
  const anforderung = lire('[data-anker="parcours.anforderung"]');
  const sansMotif = [...baustelle, ...anforderung].filter((b) => (b.aus || b.ariaAus === "true") && !b.nTitle);
  return { nBaustelle: baustelle.length, nAnforderung: anforderung.length,
    baustelle: baustelle.slice(0, 6), anforderung: anforderung.slice(0, 4),
    nDesactivesSansMotif: sansMotif.length,
    parcoursLa: !!racine.querySelector('[data-anker="parcours.neu"], .amp-bs-kopf'),
    neuLa: !!racine.querySelector('[data-anker="parcours.neu"]') };
};
SAETZE.r53 = { cle: "audit:parcours_gefuehrt", wert: "ein", mode: /^$/, nurEin: true, schirme: [
  { nr: "r53-audit-neu", drole: "master", view: "auditmappe", wurzel: "main.main",
    schritte: ['[data-anker="parcours.neu"]'], mess: R53_TPL },
  { nr: "r53-audit-repos", drole: "master", view: "auditmappe", wurzel: "main.main", mess: R53_TPL }] };
// ============================================================
//  n°48 kraftstoff:wochen_archiv (Wortlaut 523 ①) — LE DOSSIER PAR MITARBEITER.
//  ATTEIGNABILITE PROUVEE EN SOURCE AVANT TOUTE CAPTURE (regle v8ul/irpl) :
//   . KraftstoffDossier.jsx l.113 `if (!an) return null` ; monte en
//     KraftstoffLeitstand.jsx l.172, segment « verbrauch » (reiter-verbrauch),
//     lui-meme sous App.jsx l.15058 (view fuel, seg leitstand) ;
//   . MeineKraftstoffWochen (karte) : TankMa.jsx l.203, rendu l.339/347 dans
//     la vue par defaut (ansicht « bild ») de l'onglet MA « tank » ;
//   . VerbrauchMeineWoche.jsx l.111 (meme piece, sans karte) : SOUS
//     KraftstoffBereich, atteint par l'onglet MA « antr » — qui N'EST PAS dans
//     la barre d'onglets (MA_NAV_TABS : heute, plan, stunden, chat, tank,
//     material) : il ne s'ouvre que par une cloche (ziel {tab:"antr"}).
//  AUCUN NOM (E78) : la sonde ne lit que des comptes, des etats (data-stand)
//  et les phrases FIXES de l'ecran ; jamais le choix du Mitarbeiter, jamais
//  la colonne « eingefroren von ».
// ============================================================
const K48_TPL = function () {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const q = (s) => document.querySelector(s);
  const boite = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { h: Math.round(r.height * 10) / 10, w: Math.round(r.width * 10) / 10, disp: cs.display }; };
  const dossier = q('[data-anker="kraftstoff.dossier"]');
  const meine = q('[data-anker="kraftstoff.meine-wochen"]');
  const offen = q('[data-anker="kraftstoff.dossier-offen"]');
  const knopf = q('[data-anker="kraftstoff.dossier-archivieren"]');
  const tabelle = q('[data-anker="kraftstoff.dossier-tabelle"]');
  const stand = [...document.querySelectorAll('[data-anker="kraftstoff.dossier-stand"]')].map((e) => e.getAttribute("data-stand") || "?");
  const zaehlung = {}; for (const s of stand) zaehlung[s] = (zaehlung[s] || 0) + 1;
  const bande = offen ? String(offen.innerText || "").replace(/\s+/g, " ").trim() : null;
  const phrases = [...document.querySelectorAll('[data-anker="kraftstoff.dossier"] .kfv-leer, [data-anker="kraftstoff.dossier"] .hint, [data-anker="kraftstoff.meine-wochen"] .kfv-leer, [data-anker="kraftstoff.meine-wochen"] .mx-lead')]
    .filter(vis).map((e) => String(e.textContent || "").trim().slice(0, 80));
  const toasts = [...document.querySelectorAll(".toast, .toasts > *, [class*='toast']")].filter(vis)
    .map((e) => String(e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80)).filter(Boolean);
  const racine = document.querySelector("main.main") || document.querySelector(".macontent") || document.body;
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  const vw = document.documentElement.clientWidth;
  return {
    dossierDa: !!dossier, dossierBoite: boite(dossier),
    meineDa: !!meine, meineBoite: boite(meine),
    bandeDa: !!offen, bande, knopfDa: !!knopf, knopfBoite: boite(knopf),
    tabelleDa: !!tabelle, nZeilen: zeilen_n(), stand, standZaehlung: zaehlung,
    nWahl: document.querySelectorAll('[data-anker="kraftstoff.dossier-wahl"]').length,
    nSchloss: [...tous].filter((e) => e.children.length === 0 && /\u{1F512}/u.test(e.textContent || "")).length,
    phrases, toasts,
    nVisibles: tous.length,
    deborde: tous.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length,
    coupes: tous.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").length,
    seitenbreiteUeber: document.documentElement.scrollWidth - vw,
  };
  function zeilen_n() { return document.querySelectorAll('[data-anker="kraftstoff.dossier-zeile"]').length; }
};
const K48_LEIT = ["warte:2500", '[data-anker="kraftstoff.leitstand"]', "warte:3000",
  '[data-anker="kraftstoff.reiter-verbrauch"]', "warte:5000",
  'sicht:[data-anker="kraftstoff.dossier"]', "warte:2500"];
const K48_MA = ["warte:4500", 'sicht:[data-anker="kraftstoff.meine-wochen"]', "warte:2500"];
// AU REPOS : aucun geste, aucune ecriture — les quatre combinaisons se repetent a l'identique.
SAETZE.k48 = { cle: "kraftstoff:wochen_archiv", wert: "an", mode: /./, schirme: [
  { nr: "k1-leitung-dossier", drole: "master", view: "fuel", schritte: K48_LEIT,
    wurzel: "main.main .content", mess: K48_TPL },
  { nr: "k2-ma-tank-karte", drole: "mitarbeiter", tab: "tank", schritte: K48_MA,
    wurzel: '.macontent[data-ma-tab="tank"]', mess: K48_TPL }] };
// LE GESTE : « Abgelaufene Wochen archivieren » ECRIT (state:fuelreq.wochenArchiv).
// Un seul passage (--breiten 390 --schemen light), sinon le premier passage
// archive et les suivants ne voient plus la bande — ma mesure se mesurerait
// elle-meme (lecon du banc e2 du n°47).
SAETZE.k48g = { cle: "kraftstoff:wochen_archiv", wert: "an", mode: /./, nurEin: true, schirme: [
  { nr: "g1-leitung-archiviert", drole: "master", view: "fuel",
    schritte: [...K48_LEIT, '[data-anker="kraftstoff.dossier-archivieren"]', "warte:25000", "warte:15000",
               'sicht:[data-anker="kraftstoff.dossier"]', "warte:2000"],
    wurzel: "main.main .content", mess: K48_TPL },
  { nr: "g2-ma-nach-archiv", drole: "mitarbeiter", tab: "tank", schritte: K48_MA,
    wurzel: '.macontent[data-ma-tab="tank"]', mess: K48_TPL }] };


// ---- JEUX D'IMAGE (E78) : identiques aux jeux de mesure, plus le masquage du nom AVANT la photo.
//      Les CHIFFRES du rendu viennent des jeux de mesure (k48, k48g) ; ceux-ci ne servent qu'aux images deposees.
const K48_MASKE = ['maske:[data-anker="kraftstoff.dossier-wahl"]', "maskevon", "warte:600"];
SAETZE.k48b = { cle: "kraftstoff:wochen_archiv", wert: "an", mode: /./, schirme: [
  { nr: "k1-leitung-dossier", drole: "master", view: "fuel", schritte: [...K48_LEIT, ...K48_MASKE],
    wurzel: "main.main .content", mess: K48_TPL },
  { nr: "k2-ma-tank-karte", drole: "mitarbeiter", tab: "tank", schritte: [...K48_MA, ...K48_MASKE],
    wurzel: '.macontent[data-ma-tab="tank"]', mess: K48_TPL }] };
SAETZE.k48gb = { cle: "kraftstoff:wochen_archiv", wert: "an", mode: /./, nurEin: true, schirme: [
  { nr: "g1-leitung-archiviert", drole: "master", view: "fuel",
    schritte: [...K48_LEIT, '[data-anker="kraftstoff.dossier-archivieren"]', "warte:25000", "warte:15000",
               'sicht:[data-anker="kraftstoff.dossier"]', "warte:2000", ...K48_MASKE],
    wurzel: "main.main .content", mess: K48_TPL },
  { nr: "g2-ma-nach-archiv", drole: "mitarbeiter", tab: "tank", schritte: [...K48_MA, ...K48_MASKE],
    wurzel: '.macontent[data-ma-tab="tank"]', mess: K48_TPL }] };


const JW_TPL = function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const vw = document.documentElement.clientWidth;
  const racine = document.querySelector("main.main") || document.body;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  const lgn = (id) => { const tr = document.querySelector('tr[data-einstellung="' + id + '"]'); if (!tr) return { da: false };
    const r = tr.getBoundingClientRect();
    return { da: true, h: r1(r.height), nKnopf: tr.querySelectorAll("button").length,
      nKnopfBtnSm: tr.querySelectorAll("button.btn.sm").length,
      anbindungFolgt: /Anbindung folgt/.test(String(tr.innerText || "")) }; };
  // le contrôle de la maison : JosanWahl rend un role="button" (JosanWahl.jsx l.240), pas un <select>
  const jw = [...document.querySelectorAll('.jw-knopf, [aria-haspopup="listbox"], button[aria-expanded]')].filter(vis);
  const formOuvert = !!document.querySelector('input[type="month"]');
  const natifs = [...document.querySelectorAll("select")].filter(vis);
  const boite = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { h: r1(r.height), w: r1(r.width), fs: cs.fontSize, cible44: r1(r.height) >= 44,
      dansEcran: r.right <= vw + 1 && r.left >= -1 }; };
  return {
    formOuvert, nJosanWahl: jw.length, josanWahl: jw.map(boite).slice(0, 4),
    nSelectNatif: natifs.length, nListbox: document.querySelectorAll('[role="listbox"]').length,
    nOption: document.querySelectorAll('[role="option"]').length,
    ligneSchalter: lgn("A9-fz-schicht"), ligneListe: lgn("A12-land"),
    nLignesTabelle: document.querySelectorAll("tr[data-einstellung]").length,
    // ce qui ne doit pas bouger
    deborde: document.documentElement.scrollWidth - vw, nVisibles: tous.length,
    nCoupes: tous.filter((e) => { if (e.scrollWidth <= e.clientWidth + 1) return false;
      const cs = getComputedStyle(e); return cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis"; }).length,
    nDehors: tous.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length,
    nAusSansMotif: [...document.querySelectorAll("button[disabled]")].filter((b) => !String(b.getAttribute("title") || "").trim()).length };
};
const JW_ETAPES = ['[data-anker="zentrale.lohn.lohnauto"]', "warte:2500", '[data-anker="lohn.reiter-einstellungen"]', "warte:3000"];
SAETZE.jw = { cle: "lohn:einstellungen", wert: "ein", mode: /^lohn:einstellungen$/, schirme: [
  { nr: "j1-einstellungen-nue", drole: "master", view: "lohnauto", schritte: [...JW_ETAPES],
    wurzel: "tr[data-einstellung]", mess: JW_TPL },
  { nr: "j2-schalter-aendern", drole: "master", view: "lohnauto",
    schritte: [...JW_ETAPES, 'sicht:tr[data-einstellung="A9-fz-schicht"]', "warte:1000",
               'tr[data-einstellung="A9-fz-schicht"] button.btn.sm', "warte:2500"],
    wurzel: "main.main .content", mess: JW_TPL, clipAnker: 'tr[data-einstellung="A9-fz-schicht"]' },
  { nr: "j3-liste-dormante", drole: "master", view: "lohnauto",
    schritte: [...JW_ETAPES, 'sicht:tr[data-einstellung="A12-land"]', "warte:1500"],
    wurzel: "main.main .content", mess: JW_TPL, clipAnker: 'tr[data-einstellung="A12-land"]' }] };
// ============================================================
//  GARDE CSS / NAV de la tete du 43 — prod 852d1a0f0e contre tete 4672bbf22b.
//  Carte read_from de la PROD du 16.11 07:20Z (540 cles) dans les deux arbres ;
//  la cle du lot n'est PAS posee (jeu `navg`) : c'est l'etat ETEINT, celui que
//  l'utilisateur voit tant que rien n'est allume. E78 : aucun texte de personne.
// ============================================================
// ============================================================
//  SONDE ABSCHLUSS (V6.1) — E78 : ne rend AUCUN texte d ecran.
//  Elle rend l etat de la puce (offen/bereit/geschlossen), la LONGUEUR de son
//  texte, le NOMBRE de points ouverts qu elle affiche, et un booleen pour le
//  libelle statique « Durchfuehrung festgestellt » (une chaine d interface,
//  jamais un nom de personne).
// ============================================================
const ABSCHLUSS_TPL = function () {
  const q = (s) => document.querySelector(s);
  const chip = q('[data-anker^="lohn-abschluss-zustand-"]');
  const etat = chip ? (chip.getAttribute("data-anker") || "").slice("lohn-abschluss-zustand-".length) : null;
  const txt = chip ? (chip.innerText || "").trim() : "";
  const corps = document.body.innerText || "";
  const m = txt.match(/\d+/);
  return { etat, chipLang: txt.length, chipOffenZahl: m ? Number(m[0]) : null,
    pointKonstat: corps.includes("Durchf\u00fchrung festgestellt"),
    nBoutons: document.querySelectorAll("button").length,
    nElems: document.querySelectorAll("*").length,
    schliessenDa: !!q('[data-anker="lohn-abschluss-schliessen"]'),
    erzwungenDa: !!q('[data-anker="lohn-abschluss-erzwungen"]'),
    nElemsPanneau: (() => { const s = chip && chip.closest("section.sec"); return s ? s.querySelectorAll("*").length : null; })(),
    nLignesPanneau: (() => { const s = chip && chip.closest("section.sec"); return s ? s.querySelectorAll("li, tr").length : null; })(),
    panneauDa: !!chip,
    moisVideHinweis: corps.includes("Noch keine Eins\u00e4tze in diesem Monat"),
    ankerLohnmonat: !!q('[data-anker="lohnmonat"]') };
};

// ============================================================
//  SONDE AUSSENDIENST (V6.4) — E78 : aucun nom, aucun texte d ecran rendu.
//  Sous AUS le toast ecrit `ma.name` (AussendienstKnopf.jsx l.53) : on n en
//  rend donc QUE la longueur et un booleen de presence. Sous EIN la phrase du
//  refus est une constante d interface, sans nom : on rend en plus un booleen
//  « c est bien la phrase du mois clos », par deux mots statiques.
// ============================================================
const AUSSEN_TPL = function () {
  const q = (s) => document.querySelector(s);
  const btn = q('button[aria-label^="Au\u00dfendienst"]');
  const txtBtn = btn ? (btn.innerText || "").trim() : "";
  const toast = q(".wtoast") || q(".toasts .wtoast") || null;
  const tt = toast ? (toast.innerText || "").trim() : "";
  return {
    boutonDa: !!btn,
    boutonCoche: /\u2713/.test(txtBtn),            // le jour a-t-il bascule ?
    boutonLang: txtBtn.length,
    toastDa: !!toast,
    toastLang: tt.length,
    toastMonatZu: /geschlossen/.test(tt),           // mot statique de monatSperrSatz
    toastUnlesbar: /\u00e4ndert sich nichts/.test(tt),
    nToasts: document.querySelectorAll(".wtoast").length,
    nBoutons: document.querySelectorAll("button").length };
};

// ============================================================
//  SONDE TEAM DISPO (HF6) — E78 : aucun texte d ecran n est rendu.
//  Elle decrit le rail par ses CLES statiques (team.rail.<k>), dit quel
//  panneau est courant, compte les lignes et les elements. Rien d autre.
// ============================================================
const DISPO_TPL = function () {
  const q = (s) => document.querySelector(s);
  const rail = [...document.querySelectorAll('[data-anker^="team.rail."]')]
    .map((e) => ({ k: (e.getAttribute("data-anker") || "").slice("team.rail.".length),
                   courant: e.getAttribute("aria-current") === "true" }));
  const app = q("#app");
  const gauche = q("#left");
  return {
    teamDa: !!q('[data-anker="team.chat"]'),
    // HF6 : les attributs poses par teamPremiumAttribute() sur la racine.
    // Sans eux, aucune regle de teamPremium.css ne peut s appliquer.
    tp: (() => { const r = document.getElementById("komm-maquette") || q('[data-anker="team.chat"]');
      return r ? [...r.attributes].map((a) => a.name).filter((n) => n.startsWith("data-tp")) : null; })(),
    feuilleTp: [...document.styleSheets].some((f) => { try { return [...f.cssRules].some((x) => String(x.cssText || "").includes("data-tp-")); } catch { return false; } }),
    rail: rail.map((r) => r.k), nRail: rail.length,
    courant: (rail.find((r) => r.courant) || {}).k || null,
    vue: app ? app.getAttribute("data-view") : null,
    sansFaden: app ? app.hasAttribute("data-ohne-faden") : null,
    nGauche: gauche ? gauche.querySelectorAll("button, [role=button], li").length : null,
    nElemsGauche: gauche ? gauche.querySelectorAll("*").length : null,
    nElems: document.querySelectorAll("*").length,
    nBoutons: document.querySelectorAll("button").length };
};

const NAV_TPL = function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const vw = document.documentElement.clientWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const boite = (sel) => { const e = document.querySelector(sel); if (!e) return null;
    const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { oben: r1(r.top), links: r1(r.left), h: r1(r.height), w: r1(r.width), disp: cs.display, pos: cs.position,
      bg: cs.backgroundColor, bw: cs.borderWidth, bc: cs.borderColor, pad: cs.padding, fs: cs.fontSize, zi: cs.zIndex,
      dansEcran: r.right <= vw + 1 && r.left >= -1 }; };
  const liste = (sel) => [...document.querySelectorAll(sel)].filter(vis).map((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { h: r1(r.height), w: r1(r.width), oben: r1(r.top), fs: cs.fontSize, fw: cs.fontWeight, col: cs.color,
      pad: cs.padding, marge: cs.margin, cible44: r1(r.height) >= 44, anker: e.getAttribute("data-anker") || null }; });
  const racine = document.querySelector("main.main") || document.querySelector(".macontent") || document.body;
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  const coupe = tous.filter((e) => { if (e.scrollWidth <= e.clientWidth + 1) return false;
    const cs = getComputedStyle(e); return cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis"; });
  const parClasse = {};
  for (const e of tous) { const c = typeof e.className === "string" ? e.className.trim().split(/\s+/).filter(Boolean)[0] : null; if (!c) continue;
    const r = e.getBoundingClientRect(); (parClasse[c] = parClasse[c] || { n: 0, hMax: 0 });
    parClasse[c].n++; parClasse[c].hMax = Math.max(parClasse[c].hMax, r1(r.height)); }
  return {
    seiteUeber: document.documentElement.scrollWidth - vw,
    nVisibles: tous.length, nCoupes: coupe.length,
    nDehors: tous.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length,
    navSeite: boite("nav.side-nav"), navMx: boite(".mx-side"), tabbar: boite('[data-anker="ma-tabbar"]'), tabbarMx: boite("nav.mx-tabbar"),
    navEintraege: liste("nav.side-nav a, nav.side-nav button, .mx-side button"),
    tabEintraege: liste('[data-anker="ma-tabbar"] button, nav.mx-tabbar button'),
    kopf: boite(".mainbar") || boite("header"),
    nLohnZeilen: document.querySelectorAll("tr[data-einstellung]").length,
    klassen: Object.entries(parClasse).filter(([, v]) => v.n >= 3).sort((a, b) => b[1].n - a[1].n).slice(0, 20)
      .map(([c, v]) => ({ cls: c, n: v.n, hMax: v.hMax })),
  };
};
// V6.1 — abschluss.durchfuehrung_pflicht. Ecran : Lohn-Monat (`lohnmonat`), le
// panneau MonatsAbschluss. Sous EIN, un point de plus (« Durchfuehrung
// festgestellt ») : la puce passe de `bereit` a `offen`, ou son nombre monte.
// `clipAnker` : la vignette deposee ne montre QUE la puce — pas l ecran, qui
// porte des prenoms du jeu de demo.
SAETZE.v61 = { cle: "abschluss.durchfuehrung_pflicht", wert: "an", mode: /./, nurEin: false, schirme:
  ["master", "lohn"].map((d) => ({ nr: `v61-abschluss-${d}`, drole: d, view: "lohnauto",
    schritte: ["text=Lohn (automatisch)", "warte:2500", ".lohn-bar .seg2 button:nth-of-type(1)", "warte:4500"],
    wurzel: "main.main .content", mess: ABSCHLUSS_TPL,
    clipAnker: 'section.sec:has([data-anker^="lohn-abschluss-zustand-"])' })) };

// V6.4 — lohn.aussendienst_monatssperre. L effet n est PAS un etat d ecran : il
// faut CLIQUER « Au\u00dfendienst » dans Lohn > Nachweis. Sous AUS le jour bascule
// (le bouton prend un \u2713) ; sous EIN, si le mois du JOUR est clos — ou son
// abschluss illisible — un toast le dit et rien n est ecrit.
// `clipAnker` sur le toast : la vignette deposee ne montre que la bande, pas
// l ecran Nachweis, qui liste des personnes.
SAETZE.v64 = { cle: "lohn.aussendienst_monatssperre", wert: "ein", mode: /./, nurEin: false, schirme: [
  { nr: "v64-nachweis-clic", drole: "master", view: "lohnauto",
    schritte: ["text=Lohn (automatisch)", "warte:2500", ".lohn-bar .seg2 button:nth-of-type(3)", "warte:3500", 'button[aria-label^="Au\u00dfendienst"]', "warte:2000"],
    wurzel: "main.main .content", mess: AUSSEN_TPL, clipAnker: ".toasts" },
  { nr: "v64-nachweis-repos", drole: "master", view: "lohnauto",
    schritte: ["text=Lohn (automatisch)", "warte:2500", ".lohn-bar .seg2 button:nth-of-type(3)", "warte:3500"],
    wurzel: "main.main .content", mess: AUSSEN_TPL, clipAnker: ".toasts" }] };

// HF6 — Team Dispo (vue `showroom` -> TeamChat -> KommTeam, App.jsx:6136).
// Les sept rubriques du rail, par leur ancre statique `team.rail.<k>` :
//   chats · bell (Meldungen) · post (Postfach) · aufg · antr · outbox
//   (Anforderung) · anfr (Anfragen)    — KommTeam.jsx l.1211-1218.
// Course de DIAGNOSTIC : 1440 clair seulement, pour voir OU les noms
// apparaissent avant de masquer quoi que ce soit. Aucune image deposee
// tant que ce point n est pas regle.
SAETZE.dispo7 = { cle: process.env.R38_DISPO_CLE || "x:hf6-nie-gesetzt", wert: "an", mode: /./, nurEin: process.env.R38_DISPO_EIN !== "0", schirme:
  [["chats", "Chats"], ["bell", "Meldungen"], ["post", "Postfach"], ["aufg", "Aufgaben"],
   ["antr", "Antraege"], ["outbox", "Anforderung"], ["anfr", "Anfragen"]].map(([k, nom]) => ({
    nr: `hf6-${k}`, drole: "master", view: "showroom",
    schritte: ["warte:3000", '[data-anker$=".showroom"]', "warte:4500", `[data-anker="team.rail.${k}"]`, "warte:2500"],
    wurzel: '[data-anker="team.chat"]', mess: DISPO_TPL,
    maske: '[data-anker="team.chat"] .sub, [data-anker="team.chat"] .subl, [data-anker="team.chat"] .km-vorschau, [data-anker="team.chat"] .km-namezeile, [data-anker="team.chat"] .msgs, [data-anker="team.chat"] .km-ni-blase' })) };

// HF6 — Postfach AVEC DU CONTENU, dans le monde local de DIAG (?dev=dispo&welt=komm).
// Profil `chefin` = Geschaeftsfuehrung (kommWelt.js : ICH_ROLLE = "chefin").
// Le monde komm nomme ses personnes MA-1 … MA-25 : ce sont deja des substituts,
// pas des prenoms. Le masque E78 reste pose par-dessus, par prudence.
SAETZE.hf6post = { cle: process.env.R38_DISPO_CLE || "ui:teamdispo_premium_postfach",
  wert: "an", mode: /./, nurEin: false, schirme: [{
    nr: "hf6w-postfach", drole: "chefin", view: "showroom",
    schritte: ["warte:3000", '[data-anker$=".showroom"]', "warte:5000",
               '[data-anker="team.rail.post"]', "warte:3000"],
    wurzel: '[data-anker="team.chat"]',
    clipAnker: '[data-anker="team.chat"]',
    // E78 — floute ce qui porte une personne : le nom (.pf-h b), la fonction et les non-lus
    // (.pf-h small), les initiales de l avatar (.pf-h .av) et l apercu du message (.pf-t .pv).
    // Reste net : le titre d Abteilung (.nm), l heure (.tm), la pastille, toute la mise en page.
    maske: '[data-anker="team.chat"] .pf-h b, [data-anker="team.chat"] .pf-h small, [data-anker="team.chat"] .pf-h .av, [data-anker="team.chat"] .pf-t .pv',
    mess: function () {
      const r = document.getElementById("komm-maquette") || document.querySelector('[data-anker="team.chat"]');
      const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
      const n = (sel) => (r ? [...r.querySelectorAll(sel)].filter(vis).length : null);
      return {
        teamDa: !!r,
        tp: r ? [...r.attributes].map((x) => x.name).filter((x) => x.startsWith("data-tp")) : null,
        courant: (() => { const e = [...document.querySelectorAll('[data-anker^="team.rail."]')].find((x) => x.getAttribute("aria-current") === "true");
          return e ? (e.getAttribute("data-anker") || "").slice("team.rail.".length) : null; })(),
        // « au moins 3 personnes et 5 lignes » — compte seul, aucun texte lu
        nPersonen: n(".pf-h"),
        nLignes: n("button.pf-t"),
        nNonLues: n("button.pf-t.unread"),
        videDa: n(".empty-l") > 0,
        roleDa: n(".pf-role") > 0,
        titreH1: n(".lh h1") > 0,
        nElems: r ? r.querySelectorAll("*").length : null };
    } }] };

// V6.4 — lohn.aussendienst_monatssperre.  La cle ne change PAS un rendu statique :
// a EIN, le clic sur un jour d un mois CLOS est refuse par une phrase (toast warn) et
// rien n est ecrit ; a AUS le geste passe.  On capture donc un GESTE, pas un ecran.
// Atteignabilite prouvee dans la source avant d y aller :
//   · le bouton n existe que sur une ligne einsatz/buero ou code Aussendienst, a partir de
//     vmaAussendienstAb = 2026-10-01 (lnAbgleich.js LN_OPT_FELD_STANDARD) ;
//   · le refus n apparait que si istGeschlossen(mois) est vrai — et la carte 815 porte
//     lohn:sperre_failclosed = an, donc « unbekannt » ne compte PAS comme ouvert
//     (abschluss/repository.js:396-397).
SAETZE.v64 = { cle: "lohn.aussendienst_monatssperre", wert: "ein", mode: /./,
  nurEin: process.env.R38_V64_EIN === "1", schirme: [{
    nr: "v64-aussendienst", drole: "lohn", view: "lohnauto",
    // Le Nachweis ne rend rien sans Mitarbeiter choisi (NachweisTab.jsx:295).  On le
    // choisit PAR INDEX (option 0 = « — Mitarbeiter wählen — », donc 1 = le premier) :
    // aucun nom ne passe par la ligne de commande ni par un fichier (E78).
    schritte: ["text=Lohn (automatisch)", "warte:3000", "seg:Nachweis", "warte:4000",
               "jwahl:.kf-lt-akt .jw.w-text .jw-knopf|" + (process.env.R38_V64_MA || "1"), "warte:6000",
               // Le bouton ne vit que sur une ligne Buero (ou un code Aussendienst).  La bascule
               // Baustelle/Buero n existe que si le Mitarbeiter fait LES DEUX (hatBeides,
               // NachweisTab.jsx:318) ; absente, le pas se note « absent » et la course continue.
               '[data-anker="lohn-nachweis-buero-baustelle"] button:nth-of-type(2)', "warte:4000",
               '[data-testid^="lohn-nw-aussendienst-"]:not([disabled])', "warte:3000"],
    wurzel: "main.main .content",
    mess: function () {
      const b = [...document.querySelectorAll('[data-testid^="lohn-nw-aussendienst-"]')];
      const t = [...document.querySelectorAll('[data-testid="toast"]')];
      const seg = [...document.querySelectorAll(".lohn-bar .seg2 button")];
      return {
        nBoutons: b.length,
        nActifs: b.filter((x) => !x.disabled).length,
        premierPresse: b.length ? b[0].getAttribute("aria-pressed") : null,
        nPresses: b.filter((x) => x.getAttribute("aria-pressed") === "true").length,
        // le toast : on classe, on ne lit pas.  « geschlossen » / « unlesbar » sont des
        // mots fixes de monatSperrSatz, jamais un nom.
        nToasts: t.length,
        toastTypes: t.map((x) => x.getAttribute("data-typ")),
        toastLang: t.map((x) => (x.textContent || "").length),
        refusVu: t.some((x) => /geschlossen|nicht lesbar|unlesbar/i.test(x.textContent || "")),
        segCourant: (seg.find((x) => x.className.includes("on")) || {}).textContent || null,
        nSeg: seg.length,
        nLignes: document.querySelectorAll("main.main .content table tbody tr").length,
        bueroWahlDa: !!document.querySelector('[data-anker="lohn-nachweis-buero-baustelle"]'),
        bueroActif: (() => { const e = document.querySelector('[data-testid="nachweis-abrechnung-art"]');
          return e ? /Büro/.test(e.textContent || "") : null; })(),
        maChoisi: (() => { const e = document.querySelector(".kf-lt-akt .jw.w-text .jw-wert");
          return e ? !e.className.includes("jw-leer") : null; })(),
        nElems: document.querySelectorAll("main.main .content *").length };
    } }] };

// P47b — schale:qcm_p1_schirm (QCM P1, part ecran : PK.1, W1K.3, F15, PK.2).
// Ce que la cle allume, lu dans la source avant d y aller :
//   · F15  : la coche « Direkt auf den Wochenplan starten » dans Mein Konto
//            (App.jsx:17999, data-testid=konto-start-plan), SEULEMENT si le menu
//            VIVANT du profil porte « plan » (startWahl.js#startPlanMoeglich) ;
//   · PK.1 : <ErsatzListe> au Plan ;
//   · PK.2 : la phrase de conservation dans « Private Nachrichten »
//            (data-testid=dispopost-aufbewahrung).
// ATTENTION : l ecran d ARRIVEE ne bouge que si quelqu un COCHE la case
// (startWahl.js#startWahlAnsicht : sans `startPlan === true` dans le profil,
// startAnsichtMitWahl rend exactement startAnsicht(drole)).  Sous AN et case
// non cochee, l arrivee est donc IDENTIQUE a AUS — c est attendu, pas un defaut.
const P47B_TPL = function () {
  const q = (s) => document.querySelector(s);
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const actif = q('[data-anker^="menue-eintrag-"].on');
  const coche = q('[data-testid="konto-start-plan"]');
  return {
    vueCourante: actif ? actif.getAttribute("data-view") : null,
    menu: [...document.querySelectorAll('[data-anker^="menue-eintrag-"]')]
      .filter(vis).map((e) => e.getAttribute("data-view")),
    cocheDa: !!coche,
    cocheCochee: coche ? !!coche.querySelector("input:checked") : null,
    ersatzListeDa: !!q('[data-testid="ersatz-liste"], .ersatz-liste'),
    aufbewahrungDa: !!q('[data-testid="dispopost-aufbewahrung"]'),
    nChampsProfil: document.querySelectorAll(".rf-verwaltung-konto-feld input").length,
    nElems: document.querySelectorAll("main.main .content *").length };
};
SAETZE.p47b = { cle: "schale:qcm_p1_schirm", wert: "an", mode: /./,
  nurEin: process.env.R38_P47B_EIN === "1", schirme: [
  // 1) L ECRAN D ARRIVEE : aucun clic de menu.  Sans `view` ni `tab`, le harnais
  //    ne navigue pas (le clic sur « ma-tab-undefined » echoue sans effet).
  { nr: "p47b-arrivee", drole: process.env.R38_P47B_ROLLE || "einsatzleiter",
    schritte: ["warte:4000"], wurzel: "main.main", mess: P47B_TPL,
    maske: '[data-anker="start.gruss"]' },   // E78 : le prenom du titre ; l horloge start.stand reste NETTE
  // 2) MEIN KONTO : la ou la coche apparait.
  { nr: "p47b-konto", drole: process.env.R38_P47B_ROLLE || "einsatzleiter", view: "konto",
    schritte: ["warte:4000"], wurzel: "main.main .content", mess: P47B_TPL,
    // E78 : les trois champs du profil (nom, telephone, anniversaire).  La coche
    // `k2-marke` est HORS de cette classe : elle reste nette, c est elle qu on juge.
    maske: ".rf-verwaltung-konto-feld input, .rf-verwaltung-konto-rolle + span, .rf-verwaltung-konto-foto > :first-child" },
  // 3) CE QUE LE PROPRIETAIRE VEUT VOIR : l arrivee UNE FOIS LA CASE COCHEE.
  //    Ce n est pas la cle qui deplace l arrivee, c est ce geste-la ; la cle ne
  //    fait qu offrir la case.  On coche, on enregistre, on recharge.
  { nr: "p47b-arrivee-cochee", drole: process.env.R38_P47B_ROLLE || "einsatzleiter", view: "konto",
    // Le nom doit etre rempli : avec un nom VIDE l enregistrement ne prend pas
    // (mesure du 17.11 — c est ce qui m avait fait croire a un defaut).  Le jeton
    // pose n est pas un prenom (E78) et le titre « Guten Morgen, … » reste floute.
    schritte: ["warte:3500", "feld:Name|ZZ-01", "warte:600",
               '[data-testid="konto-start-plan"] input', "warte:800",
               "btn:Speichern", "warte:3500", "neuladen", "warte:6000"],
    wurzel: "main.main", mess: P47B_TPL,
    maske: '[data-anker="start.gruss"]' },
  // 4) DIAGNOSTIC : le choix est-il seulement ECRIT ?  Meme geste, puis retour a
  //    Mein Konto apres le rechargement : si la case revient cochee, l ecriture a
  //    pris et c est l arrivee qui ne suit pas ; sinon c est l ecriture.
  { nr: "p47b-coche-persiste", drole: process.env.R38_P47B_ROLLE || "einsatzleiter", view: "konto",
    schritte: ["warte:3500", '[data-testid="konto-start-plan"] input', "warte:800",
               "btn:Speichern", "warte:3500", "neuladen", "warte:5000",
               '[data-anker="menue-eintrag-konto"]', "warte:3500"],
    wurzel: "main.main .content", mess: P47B_TPL,
    maske: ".rf-verwaltung-konto-feld input, .rf-verwaltung-konto-rolle + span, .rf-verwaltung-konto-foto > :first-child" },
  // 5) DIAGNOSTIC DE MON PROPRE GESTE : le clic coche-t-il seulement la case ?
  //    Ni Speichern ni rechargement.  Si cochee=false ici, c est MOI, pas le code.
  { nr: "p47b-coche-clic", drole: process.env.R38_P47B_ROLLE || "einsatzleiter", view: "konto",
    schritte: ["warte:3500", '[data-testid="konto-start-plan"] input', "warte:1500"],
    wurzel: "main.main .content",
    mess: function () {
      const l = document.querySelector('[data-testid="konto-start-plan"]');
      const i = l ? l.querySelector("input") : null;
      const t = [...document.querySelectorAll('[data-testid="toast"]')];
      return { cocheDa: !!l, cocheCochee: i ? i.checked : null,
        nToasts: t.length, toastTypes: t.map((x) => x.getAttribute("data-typ")),
        nBoutonsPrim: document.querySelectorAll("button.btn-prim").length,
        speichernPrim: [...document.querySelectorAll("button.btn-prim")]
          .some((x) => /Speichern/.test(x.textContent || "")) }; },
    maske: ".rf-verwaltung-konto-feld input, .rf-verwaltung-konto-rolle + span, .rf-verwaltung-konto-foto > :first-child" },
  // 6) TEMOIN : un AUTRE champ du MEME formulaire survit-il au rechargement ?
  //    Si oui, l enregistrement marche et c est `startPlan` qui ne tient pas.
  //    Si non, c est ce monde de banc qui ne sert pas cette ecriture : alors on
  //    ecrit « non observable », pas « la fonction est cassee ».
  //    La valeur posee n est PAS un prenom (E78) : un jeton neutre.
  { nr: "p47b-temoin-champ", drole: process.env.R38_P47B_ROLLE || "einsatzleiter", view: "konto",
    schritte: ["warte:3500", "feld:Name|ZZ-01", "warte:800", "btn:Speichern", "warte:3500",
               "neuladen", "warte:5000", '[data-anker="menue-eintrag-konto"]', "warte:3500"],
    wurzel: "main.main .content",
    mess: function () {
      const champs = [...document.querySelectorAll(".rf-verwaltung-konto-feld input")];
      const l = document.querySelector('[data-testid="konto-start-plan"]');
      const i = l ? l.querySelector("input") : null;
      // on rend des LONGUEURS, jamais le contenu d un champ de personne
      return { nChamps: champs.length, longueurs: champs.map((x) => String(x.value || "").length),
        temoinTenu: champs.length ? String(champs[0].value || "").length === 5 : null,
        cocheDa: !!l, cocheCochee: i ? i.checked : null }; },
    maske: ".rf-verwaltung-konto-feld input, .rf-verwaltung-konto-rolle + span, .rf-verwaltung-konto-foto > :first-child" },
  // 7) LE TEST DECISIF : le nom ET la coche dans LE MEME enregistrement.
  //    Le temoin (6) a montre que le nom tient ; l essai (4) avait un nom VIDE.
  //    Si apres ceci le nom tient et la coche non, c est `startPlan` seul.
  { nr: "p47b-nom-et-coche", drole: process.env.R38_P47B_ROLLE || "einsatzleiter", view: "konto",
    schritte: ["warte:3500", "feld:Name|ZZ-01", "warte:600",
               '[data-testid="konto-start-plan"] input', "warte:800",
               "btn:Speichern", "warte:3500", "neuladen", "warte:5000",
               '[data-anker="menue-eintrag-konto"]', "warte:3500"],
    wurzel: "main.main .content",
    mess: function () {
      const champs = [...document.querySelectorAll(".rf-verwaltung-konto-feld input")];
      const l = document.querySelector('[data-testid="konto-start-plan"]');
      const i = l ? l.querySelector("input") : null;
      return { longueurs: champs.map((x) => String(x.value || "").length),
        nomTenu: champs.length ? String(champs[0].value || "").length === 5 : null,
        cocheDa: !!l, cocheTenue: i ? i.checked : null }; },
    maske: ".rf-verwaltung-konto-feld input, .rf-verwaltung-konto-rolle + span, .rf-verwaltung-konto-foto > :first-child" }] };

SAETZE.navg = { cle: "x:navg-nie-gesetzt", wert: "an", mode: /./, nurEin: false, schirme: [
  { nr: "v1-nav-zentrale", drole: "master", view: "plan", schritte: ["warte:3000"], wurzel: "body", mess: NAV_TPL },
  { nr: "v2-nav-ma", drole: "mitarbeiter", tab: "plan", schritte: ["warte:3000"], wurzel: "body", mess: NAV_TPL },
  { nr: "v3-lohn-einstellungen", drole: "master", view: "lohnauto",
    schritte: ["warte:2500", '[data-anker="lohn.reiter-einstellungen"]', "warte:3000"], wurzel: "body", mess: NAV_TPL }] };
// l.133 sous la cle ALLUMEE, sur la tete du 43 (le geste « Ändern » de la ligne interrupteur)
SAETZE.jw43 = { cle: "lohn:einstellungen", wert: "ein", mode: /./, nurEin: true, schirme: SAETZE.jw ? SAETZE.jw.schirme : [] };


// ============================================================
//  VISUEL D'ENSEMBLE DE LA VAGUE V1 — carte de la PROD contre carte CIBLE.
//  Cible : read-from-cible-43-apres-V1.json (CTRL, md5 fichier db2b7dcd073d) =
//  la carte prod 07:20Z PLUS 23 cles, 0 valeur remplacee, 0 cle retiree.
//  Les 23 cles sont posees ENSEMBLE (c'est une vague, pas un allumage par cle).
//  Chaque releve porte `v1Gesetzt` : combien des 23 cles sont REELLEMENT en
//  place dans la carte du banc au moment de la photo. 23 = la vague est posee.
// ============================================================
const ZUSATZ = (() => { try { return JSON.parse(process.env.R38_ZUSATZ || "{}"); } catch { throw new Error("R38_ZUSATZ n est pas du JSON — je ne mesure pas"); } })();
const CIBLE_DATEI = process.env.R38_CIBLE_DATEI || "./read-from-cible-43-apres-V5.json";
const V1_CIBLE_ROH = JSON.parse(fs.readFileSync(new URL(CIBLE_DATEI, import.meta.url), "utf8"));
const V1_CIBLE = V1_CIBLE_ROH.read_from || V1_CIBLE_ROH;
const V1_NEU = Object.fromEntries(Object.entries(V1_CIBLE).filter(([k]) => !(k in PROD)));
// GARDE DE CARTE (16.11, jhm7/kg2i) : la carte cible a change deux fois dans la journee
// (db2b7dcd073d a 23 cles, puis 801220a38c1e a 26 avec les 3 Projekte). Un run qui porte sur
// la mauvaise carte ne se corrige pas apres coup : il doit MOURIR ici, pas rendre des chiffres.
{
  const md5 = crypto.createHash("md5").update(fs.readFileSync(new URL(CIBLE_DATEI, import.meta.url))).digest("hex").slice(0, 12);
  const attenduMd5 = process.env.R38_CIBLE_MD5 || "eed6182cfd61";
  const attenduNeuf = Number(process.env.R38_CIBLE_NEUF || 165);
  const nNeuf = Object.keys(V1_NEU).length;
  const nChange = Object.entries(V1_CIBLE).filter(([k, v]) => k in PROD && PROD[k] !== v).length;
  const nPerdu = Object.keys(PROD).filter((k) => !(k in V1_CIBLE)).length;
  console.error(`[carte] md5=${md5} cible=${Object.keys(V1_CIBLE).length} prod=${Object.keys(PROD).length} neuves=${nNeuf} valeursChangees=${nChange} clesPerdues=${nPerdu}`);
  if (md5 !== attenduMd5) throw new Error(`carte cible md5 ${md5} au lieu de ${attenduMd5} — je ne mesure pas`);
  if (nNeuf !== attenduNeuf) throw new Error(`carte cible : ${nNeuf} cles neuves au lieu de ${attenduNeuf} — je ne mesure pas`);
  if (nChange || nPerdu) throw new Error(`carte cible : ${nChange} valeurs changees et ${nPerdu} cles de la prod perdues — je ne mesure pas`);
}
const V1_CLE = "kraftstoff:wochen_archiv";   // la cle « porteuse » du jeu ; les 22 autres par nachSetzen
const V1_TPL = function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const vw = document.documentElement.clientWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const boite = (sel) => { const e = document.querySelector(sel); if (!e) return null;
    const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { oben: r1(r.top), links: r1(r.left), h: r1(r.height), w: r1(r.width), disp: cs.display, pos: cs.position,
      bg: cs.backgroundColor, bw: cs.borderWidth, pad: cs.padding, fs: cs.fontSize, dansEcran: r.right <= vw + 1 && r.left >= -1 }; };
  const racine = document.querySelector("main.main") || document.querySelector(".macontent") || document.body;
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  const coupe = tous.filter((e) => { if (e.scrollWidth <= e.clientWidth + 1) return false;
    const cs = getComputedStyle(e); return cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis"; });
  const parClasse = {};
  for (const e of tous) { const c = typeof e.className === "string" ? e.className.trim().split(/\s+/).filter(Boolean)[0] : null; if (!c) continue;
    const r = e.getBoundingClientRect(); (parClasse[c] = parClasse[c] || { n: 0, hMax: 0 });
    parClasse[c].n++; parClasse[c].hMax = Math.max(parClasse[c].hMax, r1(r.height)); }
  const kopfSel = '[data-anker$="-zentrale.kopf"], header.mod-kopf';
  return {
    seiteUeber: document.documentElement.scrollWidth - vw,
    nVisibles: tous.length, nCoupes: coupe.length,
    nDehors: tous.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length,
    zentraleKopf: boite(kopfSel), nZentraleKopf: document.querySelectorAll(kopfSel).length,
    nModulKopf: document.querySelectorAll("header.mod-kopf, .mod-kopf").length,
    nKopfAncienSelecteur: document.querySelectorAll('[data-anker$="-zentrale"]').length,
    navSeite: boite("nav.side-nav"), tabbar: boite('[data-anker="ma-tabbar"]') || boite("nav.mx-tabbar"),
    kopf: boite(".mainbar") || boite("header"),
    nKnopf: document.querySelectorAll("button").length,
    nDialogA11y: document.querySelectorAll('[role="dialog"], [aria-modal="true"]').length,
    klassen: Object.entries(parClasse).filter(([, v]) => v.n >= 3).sort((a, b) => b[1].n - a[1].n).slice(0, 20)
      .map(([c, v]) => ({ cls: c, n: v.n, hMax: v.hMax })),
  };
};
const V1_AUTRES = Object.fromEntries(Object.entries(V1_NEU).filter(([k]) => k !== V1_CLE));
SAETZE.v1 = { cle: V1_CLE, wert: V1_NEU[V1_CLE] || "an", mode: /./,
  nachSetzen: async (ein) => {
    if (ein) await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || $1::jsonb where key = 'read_from'`, [JSON.stringify(V1_AUTRES)]);
    else await db.query(`update public.app_config set value = value - $1::text[] where key = 'read_from'`, [Object.keys(V1_AUTRES)]);
  },
  schirme: [
    { nr: "z1-fuhrpark", drole: "master", view: "fzliste", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL },
    { nr: "z2-personal", drole: "master", view: "stamm", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL },
    { nr: "z3-controlling", drole: "master", view: "rentab", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL },
    { nr: "z4-dokumentation", drole: "master", view: "dokumentation", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL },
    { nr: "z5-lohn", drole: "master", view: "lohnauto", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL },
    { nr: "z6-ln", drole: "master", view: "ln", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL },
    { nr: "p1-projekte", drole: "master", view: "projekte", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL },
    { nr: "c1-kommunikation", drole: "master", view: "showroom", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL },
    { nr: "k1-kraftstoff", drole: "master", view: "fuel", schritte: ["warte:2500", '[data-anker="kraftstoff.leitstand"]', "warte:3000"], wurzel: "body", mess: V1_TPL },
    { nr: "b1-ma-heute", drole: "mitarbeiter", tab: "heute", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL },
    { nr: "m1-ma-tank", drole: "mitarbeiter", tab: "tank", schritte: ["warte:3500"], wurzel: "body", mess: V1_TPL }] };

// ATTRIBUTION D'UN ECART A UNE CLE : `v1solo` pose seulement les cles nommees dans R38_SOLO.
// Le reste est identique au jeu `v1` (memes bancs, meme carte prod dessous), pour que la seule
// chose qui change entre deux runs soit la LISTE DES CLES POSEES.
{
  const solo = (process.env.R38_SOLO || "").split(",").map((x) => x.trim()).filter(Boolean);
  const inconnues = solo.filter((k) => !(k in V1_NEU));
  if (solo.length && inconnues.length) throw new Error("R38_SOLO : cles hors V1 : " + inconnues.join(","));
  const posees = Object.fromEntries(solo.map((k) => [k, V1_NEU[k]]));
  const porteuse = solo[0] || V1_CLE;
  SAETZE.v1solo = {
    cle: porteuse, wert: V1_NEU[porteuse], mode: /./,
    schirme: SAETZE.v1.schirme,
    nachSetzen: async (ein) => {
      const autres = Object.fromEntries(Object.entries(posees).filter(([k]) => k !== porteuse));
      if (ein) { for (const [k, v] of Object.entries(autres)) await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify({ [k]: v })]); }
      else { for (const k of Object.keys(autres)) await db.query(`update public.app_config set value = value - $1 where key = 'read_from'`, [k]); }
    },
  };
  if (solo.length) console.error("[solo] cles posees sous EIN : " + solo.join(","));
}

// ============================================================
//  GABARIT GF (dr0c) — geometrie de V1_TPL + les champs du profil GF. Autonome.
//  AUCUN TEXTE D'ECRAN N'ENTRE DANS LA MESURE (E78 / jy8p) : « nicht gemessen » est
//  compte, jamais recopie ; le menu est lu par data-gruppe et data-view (des
//  identifiants, pas des libelles), les onglets par leur data-anker.
// ============================================================
const GF_TPL = function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const vw = document.documentElement.clientWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const boite = (sel) => { const e = document.querySelector(sel); if (!e) return null;
    const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { oben: r1(r.top), links: r1(r.left), h: r1(r.height), w: r1(r.width), disp: cs.display, pos: cs.position,
      bg: cs.backgroundColor, bw: cs.borderWidth, pad: cs.padding, fs: cs.fontSize, dansEcran: r.right <= vw + 1 && r.left >= -1 }; };
  const racine = document.querySelector("main.main") || document.querySelector(".macontent") || document.body;
  const tous = [...racine.querySelectorAll("*")].filter(vis);
  const coupe = tous.filter((e) => { if (e.scrollWidth <= e.clientWidth + 1) return false;
    const cs = getComputedStyle(e); return cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis"; });
  const parClasse = {};
  for (const e of tous) { const c = typeof e.className === "string" ? e.className.trim().split(/\s+/).filter(Boolean)[0] : null; if (!c) continue;
    const r = e.getBoundingClientRect(); (parClasse[c] = parClasse[c] || { n: 0, hMax: 0 });
    parClasse[c].n++; parClasse[c].hMax = Math.max(parClasse[c].hMax, r1(r.height)); }
  const kopfSel = '[data-anker$="-zentrale.kopf"], header.mod-kopf';
  const reiter = [...document.querySelectorAll('[role="tab"][data-anker^="gf38.reiter."]')];
  return {
    seiteUeber: document.documentElement.scrollWidth - vw,
    nVisibles: tous.length, nCoupes: coupe.length,
    nDehors: tous.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).length,
    zentraleKopf: boite(kopfSel), nZentraleKopf: document.querySelectorAll(kopfSel).length,
    nModulKopf: document.querySelectorAll("header.mod-kopf, .mod-kopf").length,
    navSeite: boite("nav.side-nav"), tabbar: boite('[data-anker="ma-tabbar"]') || boite("nav.mx-tabbar"),
    kopf: boite(".mainbar") || boite("header"),
    nKnopf: document.querySelectorAll("button").length,
    nDialogA11y: document.querySelectorAll('[role="dialog"], [aria-modal="true"]').length,
    klassen: Object.entries(parClasse).filter(([, v]) => v.n >= 3).sort((a, b) => b[1].n - a[1].n).slice(0, 20)
      .map(([c, v]) => ({ cls: c, n: v.n, hMax: v.hMax })),
    // ---- profil GF ----
    reiterHuelle: document.querySelectorAll('[data-anker="gf38.reiter"]').length,
    nReiter: reiter.length,
    reiterIds: reiter.map((b) => (b.getAttribute("data-anker") || "").replace("gf38.reiter.", "") + (b.getAttribute("aria-selected") === "true" ? "*" : "")),
    reiterBoite: boite('[data-anker="gf38.reiter.gfaufgaben"]'),
    periode: boite('[data-anker="koordination.gf.periode"]'),
    nPeriodeKnopf: document.querySelectorAll('[data-anker="koordination.gf.periode"] button').length,
    chipGeldNichtGemessen: boite('[data-anker="koordination.gf.geld-nicht-gemessen"]'),
    nNichtGemessen: [...document.querySelectorAll("*")].filter((e) => !e.children.length && (e.textContent || "").trim() === "nicht gemessen").length,
    nKachelBloc: document.querySelectorAll(".gf-kacheln").length,
    nKachelHaupt: document.querySelectorAll(".gf-kachel-haupt").length,
    nKachelHauptLeer: [...document.querySelectorAll(".gf-kachel-haupt")].filter((e) => !(e.textContent || "").trim()).length,
    menueGruppen: [...document.querySelectorAll("[data-gruppe]")].map((g) => ({ g: g.getAttribute("data-gruppe"), n: g.querySelectorAll("button[data-view]").length })),
    menueIds: [...document.querySelectorAll("button[data-view]")].map((b) => b.getAttribute("data-view")).sort(),
    ankerHaupt: [...new Set([...racine.querySelectorAll("[data-anker]")].map((e) => (e.getAttribute("data-anker") || "").split(".")[0]))].sort().slice(0, 25),
  };
};
// Les 4 ecrans de la GF sont des ONGLETS de la vue gfcockpit (gfKontrolle.js:187 GF_NAV_ANSICHTEN,
// GF_REITER, decision M4 44fl) : on clique le data-anker de l'onglet, on ne change pas de vue.
// Sous AUS l'onglet n'existe pas (GfReiter n'est pas monte) : l'etape s'ecrit « absent » et
// l'ecran reste le cockpit d'aujourd'hui. C'est la mesure, pas un rate.
SAETZE.gf = { cle: V1_CLE, wert: V1_NEU[V1_CLE] || "an", mode: /./, nachSetzen: SAETZE.v1.nachSetzen,
  schirme: [
    { nr: "g1-atterrissage-chefin", drole: "chefin", schritte: ["warte:4000"], wurzel: "body", mess: GF_TPL },
    { nr: "g2-cockpit", drole: "chefin", view: "gfcockpit", schritte: ["warte:4000"], wurzel: "body", mess: GF_TPL },
    { nr: "g3-lagebild", drole: "chefin", view: "gfcockpit", schritte: ["warte:3000", '[data-anker="gf38.reiter.gfcockpit"]', "warte:2500"], wurzel: "body", mess: GF_TPL },
    { nr: "g4-abteilungen", drole: "chefin", view: "gfcockpit", schritte: ["warte:3000", '[data-anker="gf38.reiter.gfkontrolle"]', "warte:2500"], wurzel: "body", mess: GF_TPL },
    { nr: "g5-steuerung", drole: "chefin", view: "gfcockpit", schritte: ["warte:3000", '[data-anker="gf38.reiter.gfsteuerung"]', "warte:2500"], wurzel: "body", mess: GF_TPL },
    { nr: "g6-master-temoin", drole: "master", view: "gfcockpit", schritte: ["warte:4000"], wurzel: "body", mess: GF_TPL },

    { nr: "g9-kachelspur", drole: "chefin", view: "gfcockpit", schritte: ["warte:3000", '[data-anker="gf38.reiter.gfkontrolle"]', "warte:2500"], wurzel: "body", mess: function () {
      const md5court = (t) => { let h1 = 0x811c9dc5, h2 = 0x01000193;   // empreinte simple : on veut « a change / n a pas change », pas de la cryptographie
        for (let i = 0; i < t.length; i++) { h1 = Math.imul(h1 ^ t.charCodeAt(i), 16777619) >>> 0; h2 = Math.imul(h2 + t.charCodeAt(i), 2654435761) >>> 0; }
        return (h1.toString(16) + h2.toString(16)).slice(0, 12); };
      const r1 = (n) => Math.round(n * 10) / 10;
      const tuiles = [...document.querySelectorAll(".gf-kachel-haupt")].map((h, i) => {
        const t = (h.textContent || "").trim();
        // le libelle de la tuile = le premier titre de la carte qui la porte (terme metier)
        let carte = h.parentElement; for (let k = 0; k < 4 && carte && !carte.querySelector("b, strong, h3, h4, .kf-t"); k++) carte = carte.parentElement;
        const tit = carte && carte.querySelector("b, strong, h3, h4, .kf-t");
        const r = h.getBoundingClientRect();
        return { i, abteilung: tit ? (tit.textContent || "").trim().slice(0, 28) : null,
          lang: t.length, spur: md5court(t),
          h: r1(r.height), w: r1(r.width), lignes: Math.round(r.height / parseFloat(getComputedStyle(h).lineHeight || "1")) };
      });
      return { nTuiles: tuiles.length, tuiles: tuiles.slice(0, 20),
        nNichtGemessen: [...document.querySelectorAll("*")].filter((e) => !e.children.length && (e.textContent || "").trim() === "nicht gemessen").length };
    } },

    { nr: "g8-coupes", drole: "chefin", view: "gfcockpit", schritte: ["warte:3000", '[data-anker="gf38.reiter.gfcockpit"]', "warte:2500"], wurzel: "body", mess: function () {
      const r1 = (n) => Math.round(n * 10) / 10;
      const vw = document.documentElement.clientWidth;
      const racine = document.querySelector("main.main") || document.body;
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const coupes = [...racine.querySelectorAll("*")].filter(vis).filter((e) => {
        if (e.scrollWidth <= e.clientWidth + 1) return false;
        const cs = getComputedStyle(e);
        return cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis"; });
      const dehors = [...racine.querySelectorAll("*")].filter(vis).filter((e) => {
        const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; });
      const fiche = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
        return { bal: e.tagName.toLowerCase(),
          cls: (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).filter(Boolean).slice(0, 3).join("."),
          anker: e.getAttribute("data-anker") || null,
          x: r1(r.left), y: r1(r.top), w: r1(r.width), h: r1(r.height),
          scrollW: e.scrollWidth, clientW: e.clientWidth, deborde: e.scrollWidth - e.clientWidth,
          ow: cs.overflowX, to: cs.textOverflow, ws: cs.whiteSpace, nEnfants: e.children.length,
          longTexte: (e.textContent || "").trim().length };   // la LONGUEUR du texte, jamais le texte
      };
      return { vw, nCoupes: coupes.length, nDehors: dehors.length,
        coupes: coupes.slice(0, 20).map(fiche), dehors: dehors.slice(0, 20).map(fiche) };
    } },

    { nr: "g7-schwellen", drole: "chefin", view: "gfcockpit", schritte: ["warte:3000", '[data-anker="gf38.reiter.gfsteuerung"]', "warte:2500"], wurzel: "body", mess: function () {
      const r1 = (n) => Math.round(n * 10) / 10;
      const b = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r1(r.left), y: r1(r.top), w: r1(r.width), h: r1(r.height) }; };
      // On part des cases a cocher, et on remonte a la carte qui les porte.
      const boites = [...document.querySelectorAll('input[type="checkbox"]')];
      const lignes = {};
      const detail = boites.slice(0, 16).map((cb) => {
        let carte = cb.parentElement; for (let i = 0; i < 4 && carte && carte.querySelectorAll("input").length < 2; i++) carte = carte.parentElement;
        const rb = cb.getBoundingClientRect();
        // le libelle = le premier noeud de texte visible de la carte, en tant que BOITE
        const cand = carte ? [...carte.querySelectorAll("*")].filter((e) => !e.children.length && (e.textContent || "").trim() && e.getBoundingClientRect().height > 0) : [];
        const lab = cand[0] || null; const rl = lab && lab.getBoundingClientRect();
        const cle = String(Math.round(rb.top / 8));
        lignes[cle] = (lignes[cle] || 0) + 1;
        return { case: b(cb), libelle: b(lab),
          memeLigne: rl ? (Math.min(rb.bottom, rl.bottom) - Math.max(rb.top, rl.top)) > 0 : null,
          ecartY: rl ? r1(rl.top - rb.top) : null,
          carte: b(carte), carteDisp: carte ? getComputedStyle(carte).display : null };
      });
      const bloc = (() => { const c = boites[0]; let e = c && c.parentElement;
        for (let i = 0; i < 8 && e && e.querySelectorAll('input[type="checkbox"]').length < 2; i++) e = e.parentElement;
        if (!e) return null; const cs = getComputedStyle(e);
        return { ...b(e), disp: cs.display, spalten: cs.gridTemplateColumns, wrap: cs.flexWrap, gap: cs.gap }; })();
      const champs = [...document.querySelectorAll("input, select, textarea")];
      const sansNom = champs.filter((e) => {
        if (e.getAttribute("aria-label") || e.getAttribute("title") || e.getAttribute("placeholder")) return false;
        if (e.getAttribute("aria-labelledby")) return false;
        if (e.id && document.querySelector('label[for="' + CSS.escape(e.id) + '"]')) return false;
        return !e.closest("label"); });
      return { vw: document.documentElement.clientWidth, nCase: boites.length, bloc,
        cartesParLigne: Object.values(lignes).sort((a, z) => z - a),
        nMemeLigne: detail.filter((d) => d.memeLigne === true).length,
        nLigneSeparee: detail.filter((d) => d.memeLigne === false).length,
        detail: detail.slice(0, 6),
        nChamp: champs.length, nChampSansNom: sansNom.length,
        typesSansNom: [...new Set(sansNom.map((e) => e.tagName.toLowerCase() + ":" + (e.getAttribute("type") || "")))].sort() };
    } },
  ] };

// Bissection GF : R38_GFSOLO = la liste EXACTE des cles posees sous EIN, prise dans la carte
// cible. La porteuse est la premiere de la liste ; les autres par nachSetzen. Rien d autre
// n est pose : la seule chose qui change entre deux runs est CETTE LISTE.
{
  const solo = (process.env.R38_GFSOLO || "").split(",").map((x) => x.trim()).filter(Boolean);
  const inconnues = solo.filter((k) => !(k in V1_NEU));
  if (solo.length && inconnues.length) throw new Error("R38_GFSOLO : cles hors carte cible : " + inconnues.join(","));
  const porteuse = solo[0] || V1_CLE;
  const autres = Object.fromEntries(solo.filter((k) => k !== porteuse).map((k) => [k, V1_NEU[k]]));
  SAETZE.gfsolo = {
    cle: porteuse, wert: V1_NEU[porteuse], mode: /./, schirme: SAETZE.gf.schirme,
    nachSetzen: async (ein) => {
      if (ein) { for (const [k, v] of Object.entries(autres)) await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify({ [k]: v })]); }
      else { for (const k of Object.keys(autres)) await db.query(`update public.app_config set value = value - $1 where key = 'read_from'`, [k]); }
    },
  };
  if (solo.length) console.error("[gfsolo] cles posees sous EIN : " + solo.join(","));
}

// V5.a, complement : les ecrans que la grille n'atteint pas autrement.
// `todosall` en MASTER, parce que la chefin ne peut plus y aller : sous la carte AUS le profil GF
// est deja allume, et gfMenuGruppe (gfKontrolle.js:205-209) vide tous ses groupes de menu sauf
// GESCHAEFTSFUEHRUNG (reduit a gfcockpit) et les trois de GF_NAV_BLEIBEN. Le banc stag_s04-todosall,
// ecrit avant, mesure donc le cockpit GF sans le dire (navigiert=false, meme texteMd5 que s07).
// Je ne retire pas s04 : je le garde et j'ajoute l'ecran qu'il ne couvre plus.
// V5.a (2), demande M6 17:18Z : les ECRANS de la Verwaltung. « verwaltung » n'est PAS une vue —
// c'est un ROLE ; mon banc verwaltung-master visait une vue inexistante, d'ou son navigiert=false.
// VerwaltungBereich (App.jsx:6062) est monte pour SEPT vues, les voici. Role master, qui les a toutes.
// Des 9 cles verwaltung:* de la vague, une seule a un lecteur de composant (verwaltung:kosten_archiviert,
// dans VerwaltungBereich.jsx) ; urlaub_saisie_fest est importee par 4 autres ecrans ; les sept autres
// ne vivent que dans des modules de logique, sans importeur .jsx : non observables par une capture.
SAETZE.verwaltung7 = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
  schirme: ["dokumente", "schulungen", "urlaubverw", "bestaetigungen", "kosten", "psakleidung", "medizinisch"]
    .map((v) => ({ nr: "verw-" + v, drole: "master", view: v, wurzel: "main.main .content" })) };

SAETZE.todomaster = { cle: "perf:ma_heute_wartet", wert: "aus", mode: /^$/, nurEin: true,
  schirme: [{ nr: "todosall-master", drole: "master", view: "todosall", wurzel: "main.main .content" },
    { nr: "notation-master", drole: "master", view: "notation", wurzel: "main.main .content" },
    { nr: "verwaltung-master", drole: "master", view: "verwaltung", wurzel: "main.main .content" }] };

// ============================================================
//  V5.a — « est-ce qu'un ECRAN CASSE ? » sous les 165 cles de la V5.
//  AUS = carte apres V4 (6ec8b969c1db, 644 cles) ; EIN = carte V5 (eed6182cfd61, 809).
//  Chaine d'ORIGINE, remise par CTRL en 0789caa5b5 ; 1c2af1307ccc / 2b8e74f7f7bd sont CADUQUES.
//  Sonde : V1_TPL — la MEME qu'au visuel V1.a, sans un champ de moins (seiteUeber, nCoupes,
//  nDehors, nVisibles, nKnopf, klassen, les boites de coque). Les bancs sont ceux des quatre
//  jeux d'ecrans deja ecrits, pris par programme : si un jeu bouge, ce run bouge avec lui.
//  Chaque banc garde SES etapes de navigation ; j'ajoute une attente et je regarde toute la page.
// ============================================================
{
  const JEUX_V5 = (process.env.R38_V5JEUX || "stag,p26,x1ln").split(",").map((x) => x.trim()).filter(Boolean);
  const bancs = [];
  for (const j of JEUX_V5) {
    const J = SAETZE[j];
    if (!J || !Array.isArray(J.schirme) || !J.schirme.length) throw new Error(`jeu V5 : « ${j} » introuvable ou sans banc — je ne mesure pas`);
    for (const b of J.schirme) bancs.push({ ...b, nr: `${j}_${b.nr}`, wurzel: "body", mess: V1_TPL,
      schritte: [...(b.schritte || []), `warte:${process.env.R38_V5WARTE || 3500}`] });
  }
  const noms = bancs.map((b) => b.nr);
  if (new Set(noms).size !== noms.length) throw new Error("jeu V5 : deux bancs portent le meme nom — je ne mesure pas");
  const porteuse = Object.keys(V1_NEU).sort()[0];
  const autres = Object.fromEntries(Object.entries(V1_NEU).filter(([k]) => k !== porteuse));
  SAETZE.v5 = {
    cle: porteuse, wert: V1_NEU[porteuse], mode: /./, schirme: bancs,
    nachSetzen: async (ein) => {
      if (ein) await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || $1::jsonb where key = 'read_from'`, [JSON.stringify(autres)]);
      else await db.query(`update public.app_config set value = value - $1::text[] where key = 'read_from'`, [Object.keys(autres)]);
    },
  };
  console.error(`[v5] ${bancs.length} bancs (${JEUX_V5.join("+")}) ; porteuse=${porteuse} ; ${Object.keys(V1_NEU).length} cles sous EIN`);
}

// ------------------------------------------------------------
//  V5.a, sonde « etat d'erreur » : la famille (-2 elements, +1 bouton, -17 caracteres) touche
//  cinq ecrans sans rapport, donc une cause partagee. Hypothese lue dans la source, PAS mesuree :
//  ui:fehlerzustand (App.jsx:922, composant Empty) fait prendre `schalterQuelle` comme `quelle`,
//  et LeseFehlerHinweis (components/LeseFehler.jsx:28) remplace alors le vide par
//  « Konnte nicht geladen werden … » + un bouton « Erneut laden » — mais SEULEMENT si la lecture
//  est tombee. Si c'est ca, ce n'est pas une casse : c'est l'ecran qui DIT qu'il n'a pas lu.
//  Ces trois compteurs le tranchent. Longueurs seulement, jamais le texte (E78).
{
  // GARDE (16.11 17:00Z) : cette injection par remplacement de chaine a ECHOUE EN SILENCE a
  // 16:59Z — le run a mesure avec V1_TPL et les quatre compteurs sont revenus `undefined`.
  // J'ai failli en conclure que l'etat d'erreur n'etait pas en cause alors que je n'en avais
  // rien mesure. Une injection qui ne mord pas doit TUER le run, pas rendre une autre sonde.
  const V5F_SRC = String(V1_TPL);
  const V5F_ANCRE = "  return {";
  if (!V5F_SRC.includes(V5F_ANCRE)) throw new Error("sonde erreur : l'ancre d'injection est absente de V1_TPL — je ne mesure pas");
  const V5F_TPL = new Function("return (" + V5F_SRC.replace(
    V5F_ANCRE,
    `  const lf = [...document.querySelectorAll(".lese-fehler")];
  const sup = {
    nLeseFehler: lf.length,
    nAlert: document.querySelectorAll('[role="alert"]').length,
    nEmpty: document.querySelectorAll(".empty").length,
    nErneutKnopf: [...document.querySelectorAll(".lese-fehler button")].length,
    langLeseFehler: lf.map((e) => (e.textContent || "").trim().length),
  };
  return { ...sup,`) + ")")();
  if (!String(V5F_TPL).includes("nLeseFehler")) throw new Error("sonde erreur : l'injection n'a pas mordu (nLeseFehler absent) — je ne mesure pas");
  const CIBLES = ["p26_p26-datencenter", "p26_p26-material-miete", "stag_s01-durchfuehrung",
    "stag_s08-dokumentation", "stag_s09-abwesenheiten", "p26_p26-postfach", "p26_p26-qm",
    "p26_p26-stamm", "stag_s02-fzzuord"];
  const bancs = SAETZE.v5.schirme.filter((b) => CIBLES.includes(b.nr)).map((b) => ({ ...b, mess: V5F_TPL }));
  // La garde ne doit tuer QUE le run qui demande cette sonde : si le jeu courant ne porte pas les
  // neuf bancs, on ne definit pas v5fehler, et un `--saetze v5fehler` repondra « inconnu ».
  // (16.11 15:53Z : la garde, posee au niveau du module, avait tue un run du jeu `todomaster`.)
  if (bancs.length === CIBLES.length) {
    SAETZE.v5fehler = { ...SAETZE.v5, schirme: bancs };
    SAETZE.v5fehlersolo = { ...SAETZE.v5, schirme: bancs };   // la liste de cles vient de R38_V5SOLO, cablee plus bas
  } else {
    console.error(`[v5fehler] non defini : ${bancs.length} des ${CIBLES.length} bancs dans ce jeu`);
  }
}

// ------------------------------------------------------------
//  V5.a, sonde « QUI disparait » (demande M6 16:51Z, Postfach et QM-Cockpit).
//  Postfach est une boite de reception : elle PORTE DES NOMS. Cette sonde decrit donc par
//  STRUCTURE — balise, premiere classe, data-anker, dimensions arrondies, role, et la LONGUEUR
//  du texte — et ne lit JAMAIS le texte d'un element (E78 / jy8p). Elle rend la liste triee des
//  signatures visibles : la difference AUS/EIN se lit alors element par element.
{
  const SIG_TPL = function () {
    const r1 = (n) => Math.round(n * 10) / 10;
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const racine = document.querySelector("main.main") || document.querySelector(".macontent") || document.body;
    const sig = (e) => {
      const r = e.getBoundingClientRect();
      const cls = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).filter(Boolean);
      return [e.tagName.toLowerCase(),
        cls.slice(0, 2).join("."),
        e.getAttribute("data-anker") || "",
        e.getAttribute("role") || "",
        e.getAttribute("data-view") || "",
        r1(r.width) + "x" + r1(r.height),
        "n" + e.children.length,
        "L" + (e.textContent || "").trim().length].join("|");
    };
    const tous = [...racine.querySelectorAll("*")].filter(vis);
    const cpt = {};
    for (const e of tous) { const s = sig(e); cpt[s] = (cpt[s] || 0) + 1; }
    const knopf = {};
    for (const e of tous.filter((x) => x.tagName === "BUTTON")) { const s = sig(e); knopf[s] = (knopf[s] || 0) + 1; }
    const parClasse = {};
    for (const e of tous) { const c = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).filter(Boolean)[0]; if (!c) continue; parClasse[c] = (parClasse[c] || 0) + 1; }
    return { nVisibles: tous.length, nKnopf: tous.filter((x) => x.tagName === "BUTTON").length,
      signatures: Object.entries(cpt).sort().map(([s, n]) => s + "  x" + n),
      boutons: Object.entries(knopf).sort().map(([s, n]) => s + "  x" + n),
      parClasse: Object.entries(parClasse).sort(([, a], [, b]) => b - a) };
  };
  const CIBLES_SIG = ["p26_p26-postfach", "p26_p26-qm"];
  const bancs = SAETZE.v5.schirme.filter((b) => CIBLES_SIG.includes(b.nr)).map((b) => ({ ...b, mess: SIG_TPL }));
  if (bancs.length === CIBLES_SIG.length) {
    SAETZE.v5sig = { ...SAETZE.v5, schirme: bancs };
    SAETZE.v5sigsolo = { ...SAETZE.v5, schirme: bancs };   // cablee sur R38_V5SOLO plus bas
  } else {
    console.error(`[v5sig] non defini : ${bancs.length} des ${CIBLES_SIG.length} bancs dans ce jeu`);
  }
}

// ------------------------------------------------------------
//  V5.a (3), demande M6 17:31Z : la cause de la signature (-2 elements, +1 bouton, -17 caracteres),
//  qui touche ONZE ecrans. Trois bancs porteurs, les plus rapides, sonde V1_TPL inchangee.
//  Bissection par paliers sur R38_V5SOLO : la seule chose qui change d'un run a l'autre est la liste.
{
  const FAM = ["p26_p26-datencenter", "stag_s01-durchfuehrung", "stag_s09-abwesenheiten"];
  const bancs = SAETZE.v5.schirme.filter((b) => FAM.includes(b.nr));
  if (bancs.length === FAM.length) {
    SAETZE.fam11 = { ...SAETZE.v5, schirme: bancs };
    SAETZE.fam11solo = { ...SAETZE.v5, schirme: bancs };   // cablee sur R38_V5SOLO plus bas
  } else {
    console.error(`[fam11] non defini : ${bancs.length} des ${FAM.length} bancs dans ce jeu`);
  }
}

// Bissection V5 : R38_V5SOLO = la liste EXACTE des cles posees sous EIN, prises dans la carte V5.
// Memes bancs que la grille : la SEULE chose qui change entre la grille et ce run est la liste.
{
  const solo = (process.env.R38_V5SOLO || "").split(",").map((x) => x.trim()).filter(Boolean);
  const inconnues = solo.filter((k) => !(k in V1_NEU));
  if (solo.length && inconnues.length) throw new Error("R38_V5SOLO : cles hors carte V5 : " + inconnues.join(","));
  if (solo.length) {
    const porteuse = solo[0];
    const autres = Object.fromEntries(solo.filter((k) => k !== porteuse).map((k) => [k, V1_NEU[k]]));
    SAETZE.v5solo = {
      cle: porteuse, wert: V1_NEU[porteuse], mode: /./, schirme: SAETZE.v5.schirme,
      nachSetzen: async (ein) => {
        if (ein) { for (const [k, v] of Object.entries(autres)) await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify({ [k]: v })]); }
        else { for (const k of Object.keys(autres)) await db.query(`update public.app_config set value = value - $1 where key = 'read_from'`, [k]); }
      },
    };
    if (SAETZE.v5fehlersolo) SAETZE.v5fehlersolo = { ...SAETZE.v5solo, schirme: SAETZE.v5fehlersolo.schirme };
    if (SAETZE.v5sigsolo) SAETZE.v5sigsolo = { ...SAETZE.v5solo, schirme: SAETZE.v5sigsolo.schirme };
    if (SAETZE.fam11solo) SAETZE.fam11solo = { ...SAETZE.v5solo, schirme: SAETZE.fam11solo.schirme };
    console.error("[v5solo] cles posees sous EIN : " + solo.join(","));
  }
}

const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
// IDENTITE DU PAQUET MESURE : sans elle, un rendu ne dit pas sur QUEL build il porte.
const BAU = (() => { try { return fs.readdirSync(path.join(DIST, "assets")).filter((x) => /^index-.*\.js$/.test(x)); } catch (e) { return ["?"]; } })();
console.error("[bau] " + DIST + " -> " + BAU.join(","));
const out = { bau: { dist: DIST, index: BAU }, saetze: [] };
for (const name of SAETZE_ARG) {
  const S = SAETZE[name]; if (!S) { out.saetze.push({ name, fehler: "inconnu" }); continue; }
  if (S.vorbereiten) await S.vorbereiten();
  const basis = Object.fromEntries(Object.entries(PROD).filter(([k]) => S.mode.test(k)));
  const res = { name, cle: S.cle, basis, laeufe: [] };
  const nur = (process.env.R38_NUR || "").split(",").filter(Boolean);
  for (const ein of (S.nurEin ? [true] : process.env.R38_ORDRE === "ein-aus" ? [true, false] : [false, true])) {
    // 5p0v : la carte de la prod (540 cles) est posee SOUS les cles du monde de banc — sinon le banc
    // lirait des tables qu'il n'a pas (planung, kvs:*) ; la cle du lot est posee PAR-DESSUS, seule.
    const basisOhne = Object.fromEntries(Object.entries(basis).filter(([k]) => k !== S.cle));
    await db.query(`update public.app_config set value = ($1::jsonb || (coalesce(value, '{}'::jsonb) - $2)) || $3::jsonb where key = 'read_from'`,
      [JSON.stringify(basisOhne), S.cle, JSON.stringify(ein ? { ...ZUSATZ, [S.cle]: S.wert } : {})]);
    // R38_ZUSATZ : des cles POSEES EN PLUS sous EIN, en JSON. HF6 en a besoin : un menu
    // ne s habille que si `ui:teamdispo_premium_basis` est allumee AUSSI. Vide par defaut,
    // donc aucune course d avant ne change.
    if (S.nachSetzen) await S.nachSetzen(ein);
    const rf = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
    for (const s of S.schirme.filter((x) => !nur.length || nur.includes(x.nr))) for (const bw of BREITEN) for (const sch of SCHEMEN) {
      const tag = `${ein ? "ein" : "aus"}-${s.nr}-${bw}-${sch === "dark" ? "dunkel" : "hell"}`;
      let sitz = null;
      try {
        sitz = await anmelden(s.drole, bw, sch);
        const r = await schirm(sitz, s, tag);
        { const rfO = (typeof rf === "string" ? JSON.parse(rf) : rf);
          r.cleWert = rfO[S.cle] ?? null;
          if (name === "v1") r.v1Gesetzt = Object.entries(V1_NEU).filter(([k, v]) => rfO[k] === v).length; }
        res.laeufe.push(r); await sitz.ctx.close();
      } catch (e) {
        // UNE CAPTURE QUI ECHOUE DOIT DIRE POURQUOI : console et journal REST gardes.
        res.laeufe.push({ tag, fehler: String(e).slice(0, 300),
          konsole: (sitz && sitz.konsole || []).slice(-20),
          rest: (sitz && sitz.rest_log || []).slice(-20).map((x) => x.pfad + " " + x.status) });
        if (sitz && sitz.ctx) await sitz.ctx.close().catch(() => {});
      }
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

