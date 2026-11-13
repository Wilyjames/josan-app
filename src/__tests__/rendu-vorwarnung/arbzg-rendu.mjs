// ============================================================
//  M1.allumage (13.11.2026) — RENDU NAVIGATEUR DE L'INTERRUPTEUR josan.arbzg_tor (JA4, docs/schalter/josan-arbzg-tor.md).
//  Base prod 5e92b454df. Même recette que vorwarnung-rendu.mjs (copiée, pas importée : ce pilote-là s'exécute à l'import) :
//  build de prod local avec fausses adresses, monde PGlite (scripts/r33/boot-bank/welt.mjs, un compte par drole),
//  double PostgREST, 0 réseau hors 127.0.0.1 (compteur `fremd`), réponse au websocket, téléphone 390×844.
//
//    node src/__tests__/rendu-vorwarnung/arbzg-rendu.mjs --dist <dir> [--ein] [--neu-bauen] [--bilder <dir>]
//
//  AUS = read_from["planung:arbzg_streng"] = "an" seul (josan.arbzg_tor absent).
//  EIN = les DEUX clés : read_from["josan.arbzg_tor"] = "ein" ET read_from["planung:arbzg_streng"] = "an".
//
//  LA SEMAINE SEMÉE (données inventées ; les noms sont lus dans les Stammdaten du monde, demoData) :
//   jour J = demain dans la semaine courante (dimanche : aujourd'hui).
//    · « Banc ArbZG Lang »     J 06:00-14:00 (8 h) — chaque candidat déjà posé (gemeldet), avec sa fonction.
//    · « Banc ArbZG Kurz EL »  J 15:00-19:00 (4 h) — une ligne VIDE par candidat (fonction posée, nom vide) : geste de l'Einsatzleitung.
//    · « Banc ArbZG Kurz GF »  J 15:00-19:00 (4 h) — idem, geste de la Geschäftsführung.
//   Poser le candidat dans « Kurz » = 8 h + 4 h = 12 h le jour J (> 10 h, tag_plafond) et 1 h de repos entre deux
//   services (< 11 h) : arbzgSchreibPruefung (T37) refuse. Aucune infraction avant le geste (alt propre).
//   Candidat = un Mitarbeiter des Stammdaten, avec la fonction qu'il tient déjà dans la semaine du monde (sinon « 200 ARB »).
//   Si la porte de la cellule (tuer / zellenEntscheidung) refuse un candidat pour une AUTRE raison, le pilote passe au
//   suivant et le RELÈVE (versuche[]).
//
//  Profils, dans cet ordre (le 3e d'abord : il voit l'écran avant tout geste) :
//    unterkunft (sans plan.write) → texte de l'écran Plan (+ Kasten s'il s'ouvre), relevé ;
//    einsatzleiter (plan.write, sans sonder.arbzg_ausnahme) → geste dans « Kurz EL » ;
//    chefin (sonder.arbzg_ausnahme, standard) → geste dans « Kurz GF ».
//  Rend une ligne « ERGEBNIS {json} ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";
import { packWeek, unpackWeek } from "../../lib/woche.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const EIN = process.argv.includes("--ein");
const LAUF = EIN ? "arbzg-ein" : "arbzg-aus";
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "vorwarnung-dist")));
const BILDER = arg("bilder", "");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const T_LANG = "Banc ArbZG Lang", T_EL = "Banc ArbZG Kurz EL", T_GF = "Banc ArbZG Kurz GF";
const VERWEIGERT = "ArbZG: Speichern verweigert";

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

// ---- la semaine courante et le jour J ----
const pad = (n) => String(n).padStart(2, "0");
const heute = new Date(); const montag = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7));
const so = new Date(montag.getTime() + 6 * 86400000);
const TAG = `${pad(montag.getDate())}.${pad(montag.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
const J = Math.min(((heute.getDay() + 6) % 7) + 1, 6);
const kw = (() => { const d = new Date(Date.UTC(montag.getFullYear(), montag.getMonth(), montag.getDate())); d.setUTCDate(d.getUTCDate() + 3);
  const j1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4)); return `kw${1 + Math.round(((d - j1) / 86400000 - 3 + ((j1.getUTCDay() + 6) % 7)) / 7)}-${d.getUTCFullYear()}`; })();

// ---- les candidats : les Mitarbeiter du monde, avec la fonction qu'ils tiennent déjà ----
const kvLesen = async (key) => { const r = (await db.query("select value from public.app_state where key = $1", [key])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; };
const stamm = (await kvLesen("app:stammdaten")) || {};
const master = KONTEN.find((k) => k.drole === "master");
const alsMaster = async (sql, args) => { await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
  await db.exec("set role authenticated"); try { return (await db.query(sql, args)).rows[0]; } finally { await db.exec("reset role"); } };
const gelesen0 = (await alsMaster("select public.plan_woche_lesen($1) as r", [TAG])).r;
const basis0 = (gelesen0 && gelesen0.woche) || (await kvLesen("plan:week:" + TAG));
// La semaine stockée est PACKÉE (packWeek : t, d, p…) ; on la lit dépliée.
const auf = (w) => (w && Array.isArray(w.blocks) && w.blocks.some((b) => b && b.t && !b.titles) ? unpackWeek(w) : w);
const funktionVon = new Map();
for (const b of (auf(basis0) && auf(basis0).blocks) || []) for (const p of b.pers || []) for (const pd of p.perDay || []) {
  const n = String((pd && (pd.abgerechnet || pd.gemeldet)) || "").trim(); const f = String((pd && pd.funktion) || "").trim();
  if (n && f && !funktionVon.has(n)) funktionVon.set(n, f);
}
const KANDIDATEN = (stamm.mitarbeiter || []).filter((m) => m && String(m.name || "").trim()).slice(0, 5)
  .map((m) => ({ name: String(m.name).trim(), maId: String(m.id || ""), funktion: funktionVon.get(String(m.name).trim()) || "200 ARB" }));

// ---- trois blocs inventés au jour J ----
const leer7 = () => Array.from({ length: 7 }, () => ({}));
const block = (titel, uhrzeit, mitNamen) => {
  const titles = Array(7).fill(""); const days = leer7(); titles[J] = titel; days[J] = { uhrzeit, kunde: "Musterbahn" };
  return { titles, days, pers: KANDIDATEN.map((k) => ({ perDay: leer7().map((x, d) => (d === J ? { gemeldet: mitNamen ? k.name : "", funktion: k.funktion, abgerechnet: "", maId: mitNamen ? k.maId : "" } : x)) })) };
};
const neu = packWeek({ tag: TAG, monday: montag, blocks: [block(T_LANG, "06:00-14:00", true), block(T_EL, "15:00-19:00", false), block(T_GF, "15:00-19:00", false)] });
let tabelle = null, gelesenAus = null;
try {
  // LIRE d'abord (comme l'app), ajouter à la semaine LUE, écrire avec ses empreintes (passe 98 nav37 : sinon « erst_lesen »).
  const ziel = { ...(basis0 || neu), tag: TAG, blocks: [...((basis0 && basis0.blocks) || []), ...neu.blocks] };
  if (!gelesen0 || !gelesen0.woche) await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 900001)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, ["plan:week:" + TAG, JSON.stringify(ziel)]);
  gelesenAus = gelesen0 && gelesen0.gelesen ? "plan_woche_lesen" : null;
  tabelle = (await alsMaster("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [TAG, JSON.stringify(ziel), gelesen0 && gelesen0.gelesen ? JSON.stringify(gelesen0.gelesen) : null])).r;
} catch (e) { tabelle = { fehler: String(e.message).slice(0, 200) }; }
// Les clés APRÈS la semaine (la porte serveur de T37 ne juge pas le semis).
await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`,
  [JSON.stringify(EIN ? { "planung:arbzg_streng": "an", "josan.arbzg_tor": "ein" } : { "planung:arbzg_streng": "an" })]);
const rf = (await db.query("select value ->> 'josan.arbzg_tor' as tor, value ->> 'planung:arbzg_streng' as streng from public.app_config where key = 'read_from'")).rows[0];
// Les droits du monde (lecture) : qui porte plan.write / sonder.arbzg_ausnahme.
const rechte = {};
try { for (const z of (await db.query(`select rolle, permission from public.role_permissions where permission in ('plan.write', 'sonder.arbzg_ausnahme', 'schreiben.plan')
    and rolle in ('einsatzleiter', 'geschaeftsfuehrung', 'unterkunft')`)).rows) (rechte[z.rolle] = rechte[z.rolle] || []).push(z.permission); }
catch (e) { rechte.fehler = String(e.message).slice(0, 160); }
// La cellule au serveur, relue comme l'app (plan_woche_lesen) : le nom est-il posé ?
async function zelleAmServer(titel, pi) {
  try { const w = (await alsMaster("select public.plan_woche_lesen($1) as r", [TAG])).r; const woche = auf((w && w.woche) || (await kvLesen("plan:week:" + TAG)));
    const bi = (woche.blocks || []).findIndex((b) => (b.titles || []).includes(titel));
    if (bi < 0) return { bi, gefunden: false };
    const b = woche.blocks[bi]; const pd = (b.pers && b.pers[pi] && b.pers[pi].perDay && b.pers[pi].perDay[J]) || null;
    return { bi, gefunden: true, gemeldet: pd ? String(pd.gemeldet || "") : null, abgerechnet: pd ? String(pd.abgerechnet || "") : null };
  } catch (e) { return { fehler: String(e.message).slice(0, 160) }; }
}
const seedKontrolle = { lang: await zelleAmServer(T_LANG, 0), el: await zelleAmServer(T_EL, 0), gf: await zelleAmServer(T_GF, 0) };

// ---- mesures dans la page (copiées de vorwarnung-rendu.mjs) ----
function fokusMessen(sel) {
  const k = document.querySelector(sel); if (!k) return [];
  const out = [];
  for (const b of [...k.querySelectorAll("button:not([disabled]), summary")].slice(0, 8)) {
    if (!b.getBoundingClientRect().width) continue;
    b.focus();
    const s = getComputedStyle(b);
    const ok = document.activeElement === b && ((s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none"));
    out.push({ text: (b.textContent || "").trim().slice(0, 30), sichtbar: !!ok, outline: s.outlineStyle + " " + s.outlineWidth, schatten: s.boxShadow });
    b.blur();
  }
  return out;
}
// Le champ du nom : focus visible = contour, ombre, ou bord qui change de couleur au focus.
function feldFokusMessen(sel) {
  const f = document.querySelector(sel); if (!f) return { da: false };
  f.blur(); const s0 = getComputedStyle(f); const vor = { rand: s0.borderTopColor, schatten: s0.boxShadow, outline: s0.outlineStyle + " " + s0.outlineWidth };
  f.focus(); const s = getComputedStyle(f);
  const nach = { rand: s.borderTopColor, schatten: s.boxShadow, outline: s.outlineStyle + " " + s.outlineWidth };
  const ok = document.activeElement === f && ((s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none") || nach.rand !== vor.rand);
  f.blur();
  return { da: true, sichtbar: !!ok, vor, nach };
}
function allgemeinMessen(sel) {
  const k = document.querySelector(sel);
  if (!k) return { da: false };
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  if (!sichtbar(k)) return { da: true, sichtbar: false };
  const ks = getComputedStyle(k); const kr = k.getBoundingClientRect();
  const innenL = kr.left + parseFloat(ks.borderLeftWidth); const innenR = kr.right - parseFloat(ks.borderRightWidth);
  const karte = (el) => { const s = getComputedStyle(el); return (parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== "none") || (s.boxShadow && s.boxShadow !== "none"); };
  const name = (el) => el.tagName.toLowerCase() + (el.getAttribute("data-anker") ? `[${el.getAttribute("data-anker")}]` : "") + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  let minL = Infinity, minR = Infinity; const nah = []; const kleber = []; const saetze = new Map(); const jeElement = new Map(); const ids = new Map();
  const elementVon = (el) => { let a = el.parentElement; while (a && a !== k) { if (a.tagName === "LI" || karte(a)) break; a = a.parentElement; } return a || k; };
  const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const t0 = n.textContent.trim(); const el = n.parentElement;
    if (!t0 || !el || !sichtbar(el) || el.closest("svg")) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect(); if (!t.width) continue;
    const l = t.left - innenL, r = innenR - t.right; minL = Math.min(minL, l); minR = Math.min(minR, r);
    if (l < 16 || r < 16) nah.push(`${t0.slice(0, 30)} (${Math.round(l)}/${Math.round(r)} px)`);
    if (!el.closest("button,input,select,textarea")) {
      let a = el; while (a && a !== k.parentElement && !karte(a)) a = a.parentElement;
      if (a && a !== k.parentElement) { const ar = a.getBoundingClientRect(); const as = getComputedStyle(a);
        if (t.left - (ar.left + parseFloat(as.borderLeftWidth)) < 4 || (ar.right - parseFloat(as.borderRightWidth)) - t.right < 0) kleber.push(`${t0.slice(0, 30)} ⊂ ${name(a)}`); }
    }
    if (t0.length >= 25) { saetze.set(t0, (saetze.get(t0) || 0) + 1);
      const e = elementVon(el); if (!ids.has(e)) ids.set(e, ids.size); const key = ids.get(e) + "\u0000" + t0; jeElement.set(key, (jeElement.get(key) || 0) + 1); }
  }
  const UA_FOND = new Set(["rgb(239, 239, 239)", "rgb(240, 240, 240)", "rgb(233, 233, 237)", "rgb(221, 221, 221)", "buttonface"]);
  const knoepfe = [...k.querySelectorAll("button")].filter(sichtbar);
  const nativ = knoepfe.filter((b) => { const s = getComputedStyle(b); return s.borderTopStyle === "outset" || UA_FOND.has(s.backgroundColor); }).map((b) => name(b) + " «" + (b.textContent || "").trim().slice(0, 25) + "»");
  // 390 px : l'élément tient dans la fenêtre, rien ne déborde dedans, la page ne défile pas de côté.
  const vw = document.documentElement.clientWidth;
  const ueberlauf = kr.left < -1 || kr.right > vw + 1 || k.scrollWidth > k.clientWidth + 1;
  return { da: true, sichtbar: true, polsterL: Math.round(minL), polsterR: Math.round(minR), nah: nah.slice(0, 20), kleber: kleber.slice(0, 20), nativ,
    knoepfe: knoepfe.length,
    wiederholt: [...jeElement].filter(([, c]) => c > 1).map(([key, c]) => `${c}× ${key.split("\u0000")[1].slice(0, 50)}`),
    zuOft: [...saetze].filter(([, c]) => c > 2).map(([t, c]) => `${c}× ${t.slice(0, 50)}`),
    text: (k.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300), klassen: k.className || "",
    links: Math.round(kr.left), rechts: Math.round(kr.right), breite: Math.round(kr.width), fenster: vw, ueberlauf,
    queren: document.documentElement.scrollWidth - document.documentElement.clientWidth };
}

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const fremd = []; const konsole = [];
async function sitzung(drole) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") konsole.push(drole + ": " + m.text().slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push(drole + ": pageerror: " + String(e).slice(0, 200)));
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((r0) => {
      let m; try { m = JSON.parse(String(r0)); } catch { return; }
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
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector("[data-view]"), null, { timeout: 120000 });
  await warten(5000);
  // Les toasts sont éphémères (TOAST_MS) : un observateur les note tous, avec l'heure relative au dernier geste.
  await page.evaluate(() => { window.__bancToasts = []; window.__bancT0 = performance.now();
    new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) {
      if (!(n instanceof HTMLElement)) continue;
      const ts = n.matches('[data-testid="toast"]') ? [n] : [...n.querySelectorAll('[data-testid="toast"]')];
      for (const t of ts) window.__bancToasts.push({ ms: Math.round(performance.now() - window.__bancT0), typ: t.getAttribute("data-typ") || "", text: (t.textContent || "").trim().slice(0, 240) });
    } }).observe(document.body, { childList: true, subtree: true }); });
  return { ctx, page };
}
const klick = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
const gehZu = async (page, view) => { const ok = (await klick(page, `[data-anker="menue-eintrag-${view}"]`)) || (await klick(page, `[data-view="${view}"]`));
  await page.evaluate(() => { document.querySelector(".side")?.classList.remove("open"); document.body.classList.remove("nav-open"); }); await warten(2500); return ok; };
const da = (page, sel, ms = 15000) => page.waitForSelector(sel, { timeout: ms, state: "attached" }).then(() => true).catch(() => false);
const bild = async (page, name) => { if (!BILDER) return; fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `${LAUF}-390-${name}.png`) }).catch(() => {}); };
const textOhneZiffern = (t) => String(t || "").replace(/\d+/g, "#").replace(/\s+/g, " ").trim();

// Ouvre le Kasten d'un titre : la ligne de la Baustelle du Wochenboard (App.jsx l.6789-6791, data-anker="wochenplan.zeile",
// .wm-zl-name), sinon l'adresse /plan/<kw>/kasten-<bi> (clause 407, adresse.js) par pushState + popstate (App.jsx l.4949-4954).
async function kastenOeffnen(page, titel) {
  const out = { titel, weg: null };
  out.planNavigiert = await gehZu(page, "plan");
  out.wochenboard = await da(page, '[data-anker="wochenplan.zeile"], [data-anker="wochenplan.karte"]', 30000);
  out.zeilen = await page.evaluate(() => [...document.querySelectorAll('[data-anker="wochenplan.zeile"] .wm-zl-name')].map((x) => (x.textContent || "").trim()).slice(0, 40));
  const geklickt = await page.evaluate((t) => { const z = [...document.querySelectorAll('[data-anker="wochenplan.zeile"]')].find((x) => ((x.querySelector(".wm-zl-name") || {}).textContent || "").trim() === t);
    if (z) { z.scrollIntoView({ block: "center" }); z.click(); } return !!z; }, titel);
  if (geklickt && await da(page, "#k2-detail", 8000)) out.weg = "wochenplan.zeile";
  else {
    const s = await zelleAmServer(titel, 0);
    if (s && s.bi >= 0) {
      const pfad = `/plan/${kw}/kasten-${s.bi}`; out.pfad = pfad;
      await page.evaluate((p) => { window.history.pushState({ josanOrt: p }, "", p); window.dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, pfad);
      if (await da(page, "#k2-detail", 10000)) out.weg = "adresse";
    }
  }
  await warten(1500);
  out.kastenTitel = await page.evaluate(() => { const k = document.querySelector('#k2-detail [data-anker="kasten-titel"]'); return k ? (k.value || k.textContent || "").trim() : null; });
  out.nurLesen = await page.evaluate(() => !!document.querySelector('#k2-detail [data-testid="kasten.nur-lesen"]'));
  out.felder = await page.evaluate(() => [...document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"]')].map((s) => {
    const f = s.querySelector('[data-anker="k2-gemeldet-feld"]'); return { zeile: s.getAttribute("data-zeile"), kasten: s.getAttribute("data-kasten"), wert: f ? f.value : null, disabled: f ? f.disabled : null }; }));
  return out;
}

// LE GESTE : taper le nom dans le champ « gemeldet » vide (NamensWahl, App.jsx l.10824-10831 ; le champ = data-anker
// « k2-gemeldet-feld », le motif sous le champ = « k2-gemeldet-refus », NamensWahl.jsx l.159/227), puis Entrée.
// NamensWahl appelle `pruefe` = zellePruefen (l.9657-9664, avec arbzgZelle) AVANT onWahl = setP (l.9665-9712) :
// sous EIN le refus de la porte s'affiche d'abord SOUS LE CHAMP ; le toast de setP (l.9712) ne vient que si pruefe a laissé passer.
async function geste(page, titel, pi, name) {
  const sel = `#k2-detail [data-anker="k2-gemeldet"][data-zeile="${pi}"]`;
  const feldSel = `${sel} [data-anker="k2-gemeldet-feld"]`;
  const r = { pi, name, feld: false };
  const feld = page.locator(feldSel).first();
  if (!(await feld.count())) return r;
  r.feld = true; r.vorher = await feld.inputValue().catch(() => null); r.disabled = await feld.isDisabled().catch(() => null);
  if (r.disabled) return r;
  await feld.scrollIntoViewIfNeeded().catch(() => {});
  await feld.click().catch(() => {});
  await feld.fill(name);
  await warten(300);
  await page.evaluate(() => { window.__bancT0 = performance.now(); window.__bancToasts = []; });
  await feld.press("Enter");
  await warten(500);
  // homonymes : la liste reste ouverte → on prend la ligne au nom exact.
  r.listeOffen = await page.evaluate((s) => !!document.querySelector(`${s} [data-anker="k2-gemeldet-liste"]`), sel);
  if (r.listeOffen) {
    await page.evaluate(({ s, n }) => { const li = [...document.querySelectorAll(`${s} [data-anker="k2-gemeldet-zeile"]`)].find((x) => ((x.querySelector(".nwahl-nam") || {}).textContent || "").trim() === n); if (li) li.click(); }, { s: sel, n: name });
    await warten(500);
  }
  r.refus = await page.evaluate((s) => { const x = document.querySelector(`${s} [data-anker="k2-gemeldet-refus"]`); return x ? (x.textContent || "").trim() : ""; }, sel);
  // M1 12:56Z : le motif sous le champ doit être visible à 390 px, sans débordement, et lu (aria-live / role status|alert)
  // ou rattaché au champ par aria-describedby.
  r.refusA11y = await page.evaluate((s) => {
    const x = document.querySelector(`${s} [data-anker="k2-gemeldet-refus"]`); if (!x) return null;
    const f = document.querySelector(`${s} [data-anker="k2-gemeldet-feld"]`) || document.querySelector(`${s} input`);
    const b = x.getBoundingClientRect(); const cs = getComputedStyle(x);
    const desc = f ? (f.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean) : [];
    return { role: x.getAttribute("role"), ariaLive: x.getAttribute("aria-live") || (x.closest("[aria-live]") || { getAttribute: () => null }).getAttribute("aria-live"),
      describedby: !!(x.id && desc.includes(x.id)),
      sichtbar: b.width > 0 && b.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0,
      links: Math.round(b.left), rechts: Math.round(b.right), sicht: window.innerWidth, ueberlauf: x.scrollWidth > x.clientWidth + 1 };
  }, sel);
  r.wertNach = await feld.inputValue().catch(() => null);
  // « à la cellule » = le toast de setP, émis dans le même rendu que la touche (≤ 150 ms) ; celui de la porte de T37
  // au dépôt (planung.js l.847, import dynamique + aller serveur) vient après. Seuil relevé, à confirmer au 1er passage.
  r.toastsFrueh = (await page.evaluate(() => window.__bancToasts.slice())).filter((t) => t.ms <= 150);
  await warten(4000);
  r.toastsAlle = await page.evaluate(() => window.__bancToasts.slice());
  r.server = await zelleAmServer(titel, pi);
  const arbzgToastFrueh = r.toastsFrueh.some((t) => t.text.includes(VERWEIGERT));
  r.art = r.refus.includes(VERWEIGERT) ? "arbzg-feld"
    : r.refus ? "anders-feld"
    : arbzgToastFrueh ? "arbzg-toast"
    : r.toastsFrueh.some((t) => t.typ === "err") ? "anders-toast"
    : "gesetzt";
  return r;
}

// Un profil qui écrit : candidats l'un après l'autre jusqu'à un geste qui n'est pas refusé pour une AUTRE raison.
async function schreibProfil(drole, titel) {
  const { ctx, page } = await sitzung(drole);
  const o = { drole, kasten: await kastenOeffnen(page, titel), versuche: [] };
  for (let i = 0; i < KANDIDATEN.length; i++) {
    const v = await geste(page, titel, i, KANDIDATEN[i].name);
    o.versuche.push({ ...v, funktion: KANDIDATEN[i].funktion });
    if (!v.feld || v.disabled) break;
    if (v.art !== "anders-feld" && v.art !== "anders-toast") { o.ergebnis = v; break; }
  }
  // M1 13:16Z : preuve « Kasten préexistant » — largeur de TOUS les champs Name (k2-gemeldet-feld) et des selects de la
  // ligne « Gemeldet als », sous AUS comme sous EIN, après le geste, avec ou sans motif.
  o.nameFelder = await page.evaluate(() => {
    const r = (x) => { const b = x.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; };
    const f = [...document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet-feld"]')].map(r);
    const zeilen = [...document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"]')].map((z) => { const sl = z.parentElement ? [...z.parentElement.querySelectorAll("select")].map(r) : []; return { feld: r(z), selects: sl }; });
    return { sicht: window.innerWidth, felder: f, maxRechts: f.length ? Math.max(...f.map((x) => x[1])) : null,
      minLinksSelect: zeilen.flatMap((z) => z.selects).reduce((m, x) => Math.min(m, x[0]), Infinity), zeilen: zeilen.slice(0, 6), anzahl: f.length };
  });
  const e = o.ergebnis;
  if (e) {
    // La Meldung visible : le motif sous le champ, et/ou le toast ArbZG s'il est encore là. Marqués puis mesurés.
    const zSel = `#k2-detail [data-anker="k2-gemeldet"][data-zeile="${e.pi}"]`;
    o.feldMeldung = await page.evaluate((s) => { const x = document.querySelector(`${s} [data-anker="k2-gemeldet-refus"]`); if (x) x.setAttribute("data-banc", "feld-meldung"); return !!x; }, zSel)
      ? await page.evaluate(allgemeinMessen, '[data-banc="feld-meldung"]') : { da: false };
    // Le toast ArbZG : on refait le geste si le premier est déjà parti (TOAST_MS), pour le mesurer vivant.
    const toastMarkieren = () => page.evaluate((v) => { const t = [...document.querySelectorAll('[data-testid="toast"]')].find((x) => (x.textContent || "").includes(v)); if (t) t.setAttribute("data-banc", "toast-arbzg"); return !!t; }, VERWEIGERT);
    let toastDa = await toastMarkieren();
    if (!toastDa && e.art === "arbzg-toast") { await geste(page, titel, e.pi, e.name); toastDa = await toastMarkieren(); }
    o.toastMeldung = toastDa ? await page.evaluate(allgemeinMessen, '[data-banc="toast-arbzg"]') : { da: false };
    if (BILDER && EIN) await bild(page, drole + "-nach-geste");
    // Focus : Tab, puis le champ du nom et les boutons du Kasten.
    await page.keyboard.press("Tab");
    o.feldFokus = await page.evaluate(feldFokusMessen, `${zSel} [data-anker="k2-gemeldet-feld"]`);
    o.fokus = await page.evaluate(fokusMessen, "#k2-detail");
    o.kastenMessung = await page.evaluate(allgemeinMessen, "#k2-detail");
  }
  o.queren = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await ctx.close();
  return o;
}

const out = { ein: EIN, lauf: LAUF, tag: TAG, kw, jTag: J, tabelle, gelesenAus, seedKontrolle, readFrom: rf || null, rechte,
  kandidaten: KANDIDATEN.map((k) => ({ name: k.name, funktion: k.funktion })) };
try {
  // ---------- 3e profil sans plan.write : l'écran qu'il voit, AVANT tout geste ----------
  {
    const { ctx, page } = await sitzung("unterkunft");
    const uk = { drole: "unterkunft" };
    uk.planNavigiert = await gehZu(page, "plan");
    await warten(2500);
    uk.view = await page.evaluate(() => { const v = document.querySelector("[data-view].on, [data-view][aria-current], main [data-view]"); return v ? v.getAttribute("data-view") : null; });
    uk.wochenboard = await page.evaluate(() => document.querySelectorAll('[data-anker="wochenplan.zeile"]').length);
    const schirm = () => page.evaluate(() => { const m = document.querySelector("main") || document.body; return (m.innerText || "").replace(/\s+/g, " ").trim(); });
    uk.text = (await schirm()).slice(0, 4000);
    uk.textNorm = textOhneZiffern(uk.text);
    if (uk.wochenboard) {
      uk.kasten = await kastenOeffnen(page, T_EL);
      uk.kastenText = await page.evaluate(() => { const k = document.querySelector("#k2-detail"); return k ? (k.innerText || "").replace(/\s+/g, " ").trim().slice(0, 3000) : null; });
      uk.kastenTextNorm = textOhneZiffern(uk.kastenText);
      uk.schreibbar = (uk.kasten.felder || []).some((f) => f.disabled === false);
    } else uk.schreibbar = false;
    uk.queren = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (BILDER) await bild(page, "unterkunft-plan");
    await ctx.close();
    out.uk = uk;
  }
  // ---------- Einsatzleitung : plan.write, sans l'exception ----------
  out.el = await schreibProfil("einsatzleiter", T_EL);
  // ---------- Geschäftsführung : l'exception (sonder.arbzg_ausnahme, standard chefin) ----------
  out.gf = await schreibProfil("chefin", T_GF);
} catch (e) { out.fehler = String(e && e.stack || e).slice(0, 400); }
out.fremd = fremd; out.konsole = konsole;
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify(out));
process.exit(0);
