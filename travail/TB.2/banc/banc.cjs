#!/usr/bin/env node
// ============================================================
//  T10 · BANC VISUEL CSS DU TAGESBERICHT (hors dépôt).
//  Usage : node banc.cjs <worktree> <lot> [--port 5192] [--out <dossier>]
//    · lance `npx vite --port <port> --strictPort` dans <worktree> (config du worktree, cache Vite hors dépôt) ;
//    · monte les écrans du module en démo (?demo=dispo, ?tb_fehler=…) dans une page servie par interception
//      (le module n'est pas câblé dans App.jsx sur toutes les têtes : on le monte directement, avec la feuille
//      de l'app `styles.js` → AppStil, comme App.jsx) ;
//    · matrice 390 / 1500 × clair / sombre, deviceScaleFactor 2 ; mesures DANS la page ;
//    · écrit <out>/<capture>.png et <out>/VERDICT.md ; arrête Vite.
//  Aucune requête hors de localhost (toute autre est coupée) : aucune base n'est jointe.
// ============================================================
const { spawn, execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const WT = path.resolve(pos[0] || "/home/user/tb-wt");
const LOT = pos[1] || "lot";
const PORT = Number(opt("--port", "5192"));
const HIER = __dirname;
const OUT = path.resolve(opt("--out", path.join(HIER, "..", "css", LOT)));
const APP = args.includes("--app");          // le module câblé dans App.jsx (tête avec A10 posé) : navigation par le menu
const BAND = !args.includes("--ohne-band");   // --app : la clé ui:entete_modell_1123 posée comme en prod (bande du Ressort)
const NODE_MODULES = process.env.TB_BANC_NODE_MODULES || "/home/user/josan-app/node_modules";
fs.mkdirSync(OUT, { recursive: true });

// --nur id1,id2 : seulement ces écrans (noms de capture sans largeur/thème) ; --themen hell,dunkel
const NUR = (opt("--nur", "") || "").split(",").map((x) => x.trim()).filter(Boolean);
const BREITEN = [390, 1500].concat(args.includes("--a9-360") ? [360] : []);
// bruit du banc lui-même (client Vite sans websocket dans le navigateur de banc) : jamais compté
const HARNAIS_BRUIT = /\[vite\]|WebSocket connection to 'ws:|Failed to send error to Vite server/;
const THEMEN = ["hell", "dunkel"];
const SZENEN = [
  { id: "mein-tag-leer", titel: "Mein · Tag (jour vide)" },
  { id: "mein-tag-erfasst", titel: "Mein · Tag (jour saisi)" },
  { id: "mein-kw", titel: "Mein · KW" },
  { id: "mein-monat", titel: "Mein · Monat" },
  { id: "mein-jahr", titel: "Mein · Jahr" },
  { id: "mein-nurlesen", titel: "Mein · Tag nurLesen (GF lit Ben)" },
  { id: "mein-zukunft", titel: "Mein · Tag futur" },
  { id: "mein-tag-heute", fehler: "40001", aktion: "konflikt", titel: "Mein · Tag 40001 (après Speichern)", name: "mein-40001" },
  { id: "mein-tag-heute", fehler: "offline", titel: "Mein · hors ligne", name: "mein-offline" },
  { id: "mein-tag-heute", fehler: "42501", titel: "Mein · 42501", name: "mein-42501" },
  { id: "mein-schreibfeld", titel: "Mein · SchreibFeld (barre de mise en forme)", nur: [390] },
  { id: "mein-gross", titel: "Mein · « Groß schreiben » (<dialog>)", nur: [390] },
  { id: "team-cockpit", titel: "Team · Cockpit" },
  { id: "team-kalender", titel: "Team · Kalender" },
  { id: "team-lesen", aktion: "person", titel: "Team · Lesen (personne ouverte)" },
  { id: "team-stamm", titel: "Team · Stamm" },
  { id: "team-stand", titel: "Team · Stand (ErfassungsStand, A12)" },
  { id: "team-stamm", aktion: "vorschau", titel: "Team · Stamm « Was sich ändert »", name: "team-stamm-vorschau" },
];

// ---- la carte classe tb-* → fichiers ----
const KOMP = path.join(WT, "src/modules/tagesbericht/components");
const klassenDatei = {};
for (const f of fs.existsSync(KOMP) ? fs.readdirSync(KOMP) : []) {
  const txt = fs.readFileSync(path.join(KOMP, f), "utf8");
  for (const k of new Set(txt.match(/tb-[a-z0-9-]+/g) || [])) (klassenDatei[k] ||= []).push("components/" + f);
}
const kurz = (l) => (l.length > 2 ? l.slice(0, 2).join(", ") + ` +${l.length - 2}` : l.join(", "));
const dateiVon = (k) => {
  if (!k) return "?";
  if (klassenDatei[k]) return kurz(klassenDatei[k]);
  const pre = Object.keys(klassenDatei).filter((x) => x.endsWith("-") && k.startsWith(x)).sort((a, b) => b.length - a.length)[0];
  return pre ? kurz(klassenDatei[pre]) : "?";
};
const STIL_DATEI = path.join(WT, "src/styles/tagesbericht.js");

// ---- Vite ----
let linkGesetzt = false;
function nodeModules() {
  const nm = path.join(WT, "node_modules");
  if (!fs.existsSync(nm)) { fs.symlinkSync(NODE_MODULES, nm); linkGesetzt = true; }
}
function warte(url, ms) {
  const ende = Date.now() + ms;
  return new Promise((ok, nein) => {
    const versuch = () => http.get(url, (r) => { r.resume(); ok(); }).on("error", () => (Date.now() > ende ? nein(new Error("vite ne répond pas")) : setTimeout(versuch, 400)));
    versuch();
  });
}
function holen(url) {
  return new Promise((ok) => http.get(url, (r) => { let b = ""; r.on("data", (c) => (b += c)); r.on("end", () => ok(b)); }).on("error", () => ok("")));
}

const ENTRY = fs.readFileSync(path.join(HIER, "entry.js"), "utf8");
const HTML = `<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>TB banc</title>
<script type="module">
import RefreshRuntime from "/@react-refresh";
RefreshRuntime.injectIntoGlobalHook(window);
window.$RefreshReg$ = () => {}; window.$RefreshSig$ = () => (t) => t;
window.__vite_plugin_react_preamble_installed__ = true;
</script>
<script type="module">
${ENTRY}
</script></head><body><div id="root"></div></body></html>`;

// ---- les mesures, DANS la page ----
function messen() {
  const iw = window.innerWidth;
  const tbKlasse = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const k = [...(e.classList || [])].find((c) => c.startsWith("tb-")); if (k) return k; } return null; };
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0; };
  const text = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
  // périmètre : l'écran du module (.tb-modul) et la bande du Ressort qui porte ses onglets (pas le reste de la coque)
  const modulEl = document.querySelector(".tb-modul");
  const bandKnopf = [...document.querySelectorAll("button,[role=tab]")].find((b) => !b.closest(".tb-modul") && /^(Jahr|Monat|KW|Tag|Cockpit|Kalender|Lesen|Stamm)$/.test((b.innerText || "").trim().split("\n")[0].trim()) && b.offsetParent);
  const bandEl = bandKnopf ? (bandKnopf.parentElement && bandKnopf.parentElement.parentElement) : null;
  const winzig = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width <= 2 || r.height <= 2 || (s.clip && s.clip !== "auto") || s.clipPath === "inset(50%)"; };
  const alle = [...document.querySelectorAll("#root *")].filter((el) => ((modulEl && modulEl.contains(el)) || (bandEl && bandEl.contains(el))) && !winzig(el));
  // 1. débord
  const sw = document.documentElement.scrollWidth;
  const ueber = [];
  for (const el of document.querySelectorAll("#root *")) { const r = el.getBoundingClientRect(); if (r.right > iw + 1 && r.width > 0) ueber.push({ k: tbKlasse(el), tag: el.tagName.toLowerCase(), right: Math.round(r.right) }); }
  const ueberK = {}; for (const u of ueber) { const k = u.k || u.tag; ueberK[k] = Math.max(ueberK[k] || 0, u.right); }
  // 2. contraste
  // toute couleur CSS (oklch, oklab, color(srgb …), color-mix, nommée, rgba) → [r,g,b,a] par un canvas 1×1
  const cnv = document.createElement("canvas"); cnv.width = cnv.height = 1; const cx = cnv.getContext("2d", { willReadFrequently: true });
  const memo = new Map();
  const rgba = (s) => { if (!s || s === "transparent") return [0, 0, 0, 0]; if (memo.has(s)) return memo.get(s);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = "rgba(0,0,0,0)"; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data; const r = [d[0], d[1], d[2], d[3] / 255]; memo.set(s, r); return r; };
  const ueberlagern = (o, u) => { const a = o[3] + u[3] * (1 - o[3]); if (a === 0) return [0, 0, 0, 0]; return [0, 1, 2].map((i) => (o[i] * o[3] + u[i] * u[3] * (1 - o[3])) / a).concat(a); };
  const grund = (el) => { const kette = []; for (let e = el; e; e = e.parentElement) kette.push(e); let c = [255, 255, 255, 1]; const root = getComputedStyle(document.documentElement).backgroundColor; if (rgba(root)[3] > 0) c = ueberlagern(rgba(root), c); for (const e of kette.reverse()) { const b = rgba(getComputedStyle(e).backgroundColor); if (b[3] > 0) c = ueberlagern(b, c); } return c; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const kontr = [];
  for (const el of alle) {
    const t = text(el); if (!t || !sichtbar(el) || el.closest("[aria-hidden=true]") || el.tagName === "OPTION") continue;
    const s = getComputedStyle(el); const bg = grund(el); const fg = ueberlagern(rgba(s.color), bg);
    const L1 = lum(fg), L2 = lum(bg); const r = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    kontr.push({ r: Math.round(r * 100) / 100, k: tbKlasse(el), tag: el.tagName.toLowerCase(), t: t.slice(0, 30), dis: !!el.closest(":disabled") });
  }
  kontr.sort((a, b) => a.r - b.r);
  // 3. cibles
  const ziel = alle.filter((el) => el.matches("a[href],button,input:not([type=hidden]),select,textarea,summary,[role=tab],[role=button],[role=gridcell][tabindex],[tabindex]:not([tabindex='-1'])") && sichtbar(el));
  const klein = ziel.map((el) => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), k: tbKlasse(el), tag: el.tagName.toLowerCase(), t: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 20) }; })
    .filter((x) => Math.min(x.w, x.h) < 44).sort((a, b) => Math.min(a.w, a.h) - Math.min(b.w, b.h));
  // 4. en-tête
  const modul = document.querySelector(".tb-modul");
  const panel = modul && modul.querySelector("[role=tabpanel],[role=region][id]");
  const kopf = modul && modul.querySelector(":scope > .tb-kopf");
  const kopfInfo = {
    band: modul ? modul.getAttribute("data-band") === "ja" : false,
    repliKopf: !!kopf, kopfH: kopf ? Math.round(kopf.getBoundingClientRect().height) : 0,
    eigeneReiter: !!(modul && modul.querySelector(":scope > .tb-werkzeug[role=tablist]")),
    vorInhalt: modul && panel ? Math.round(panel.getBoundingClientRect().top - modul.getBoundingClientRect().top) : null,
    h2: modul ? modul.querySelectorAll("h2").length : 0,
    titelFont: kopf ? getComputedStyle(kopf.querySelector(".tb-kopf-titel") || kopf).fontSize : null,
    team: !!(modul && modul.getAttribute("data-anker") === "tagesbericht.team"),
    teamTitel: !!(modul && modul.querySelector(':scope > [data-anker="tagesbericht.team.titel"]')),
    mainbarH: document.querySelector("header.mainbar") ? Math.round(document.querySelector("header.mainbar").getBoundingClientRect().height) : null,
    bandText: document.querySelector("header.mainbar") ? document.querySelector("header.mainbar").innerText.replace(/\s+/g, " ").slice(0, 90) : null,
  };
  // KW : les cases du jour et leurs heures
  const kwT = [...document.querySelectorAll(".tb-kw-tag")].filter(sichtbar).map((e) => e.getBoundingClientRect());
  const kwS = [...document.querySelectorAll(".tb-kw-tag .tb-kw-stunden")].filter(sichtbar);
  const kw = kwT.length ? { n: kwT.length, wMin: Math.round(Math.min(...kwT.map((r) => r.width))), hMin: Math.round(Math.min(...kwT.map((r) => r.height))),
    stundenGekappt: kwS.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > e.closest(".tb-kw-tag").getBoundingClientRect().right + 1).length, stundenN: kwS.length } : null;
  // Lesen : une seule barre de période, un seul en-tête
  const lesen = modulEl ? { navis: modulEl.querySelectorAll("nav.tb-navi").length, koepfe: modulEl.querySelectorAll(".tb-kopf").length, h2: modulEl.querySelectorAll("h2").length,
    reiterReihen: modulEl.querySelectorAll(".tb-werkzeug[role=tablist]").length } : null;
  // « Groß schreiben »
  const dlg = document.querySelector("dialog.tb-schreib-blatt");
  const blatt = dlg ? { open: dlg.open, w: Math.round(dlg.getBoundingClientRect().width), h: Math.round(dlg.getBoundingClientRect().height), iw: window.innerWidth, ih: window.innerHeight } : null;
  const leiste = document.querySelector(".tb-werkzeugleiste"); const leisteInfo = leiste && sichtbar(leiste) ? { w: Math.round(leiste.getBoundingClientRect().width), sw: leiste.scrollWidth, cw: leiste.clientWidth, knoepfe: leiste.querySelectorAll("button").length } : null;
  // A9 : les cases du calendrier du mois
  const zellen = [...document.querySelectorAll("table .tb-monat-tag")].filter(sichtbar).map((e) => e.getBoundingClientRect());
  const med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? Math.round(b[Math.floor(b.length / 2)] * 10) / 10 : null; };
  const monat = zellen.length ? { n: zellen.length, wMin: Math.round(Math.min(...zellen.map((r) => r.width)) * 10) / 10, wMed: med(zellen.map((r) => r.width)), hMin: Math.round(Math.min(...zellen.map((r) => r.height)) * 10) / 10, hMed: med(zellen.map((r) => r.height)) } : null;
  // 5. libellés coupés
  const gekappt = [];
  for (const el of alle) {
    const t = text(el); if (!t || !sichtbar(el)) continue;
    const s = getComputedStyle(el);
    const zuBreit = el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && s.overflowX !== "visible";
    const ellipse = s.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1;
    if (zuBreit || ellipse) gekappt.push({ k: tbKlasse(el), tag: el.tagName.toLowerCase(), t: t.slice(0, 30), sw: el.scrollWidth, cw: el.clientWidth });
  }
  return { iw, sw, monat, kw, lesen, blatt, leisteInfo, ueberK, kontr: kontr.slice(0, 6), nKontr: kontr.length, klein: klein.slice(0, 8), nKlein: klein.length, nZiel: ziel.length, kopf: kopfInfo, gekappt: gekappt.slice(0, 6), nGekappt: gekappt.length, bodyText: document.body.innerText.slice(0, 200) };
}

(async () => {
  nodeModules();
  const cache = path.join(HIER, ".vite-cache");
  const vite = spawn("npx", ["vite", "--port", String(PORT), "--strictPort", "--config", path.join(HIER, "vite.banc.mjs")],
    { cwd: WT, env: { ...process.env, TB_BANC_CACHE: cache }, stdio: ["ignore", "pipe", "pipe"], detached: true });
  let viteLog = ""; vite.stdout.on("data", (d) => (viteLog += d)); vite.stderr.on("data", (d) => (viteLog += d));
  const stop = () => { try { process.kill(-vite.pid, "SIGTERM"); } catch { /* déjà parti */ } if (linkGesetzt) { try { fs.unlinkSync(path.join(WT, "node_modules")); } catch { /* */ } } };
  process.on("SIGINT", () => { stop(); process.exit(1); });
  const BASE = `http://localhost:${PORT}`;
  const zeilen = []; const details = [];
  let meta = null;
  try {
    await warte(BASE + "/", 60000);
    // échauffement : l'optimiseur découvre les deps avant la première page
    for (const f of ["MeinTagesbericht.jsx", "TagesberichteTeam.jsx"]) await holen(`${BASE}/src/modules/tagesbericht/components/${f}`);
    await holen(BASE + "/src/styles.js");
    await new Promise((r) => setTimeout(r, 3000));

    const browser = await chromium.launch();
    for (const breite of BREITEN) for (const thema of THEMEN) {
      const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 2, colorScheme: thema === "dunkel" ? "dark" : "light", locale: "de-DE", timezoneId: "Europe/Berlin" });
      await ctx.route("**/*", (route) => {
        const u = new URL(route.request().url());
        if (u.hostname !== "localhost" && u.hostname !== "127.0.0.1") return route.abort();
        if (u.pathname === "/__tb_banc.html") return route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: HTML });
        return route.continue();
      });
      for (const sz of SZENEN) {
        const name = `${sz.name || sz.id}_${breite}_${thema}`;
        const page = await ctx.newPage();
        const konsole = [];
        page.on("console", (m) => { if (m.type() === "error" && !HARNAIS_BRUIT.test(m.text())) konsole.push(m.text().slice(0, 160)); });
        page.on("pageerror", (e) => konsole.push("pageerror: " + String(e.message).slice(0, 160)));
        if ((breite === 360 && sz.id !== "mein-monat") || (sz.nur && !sz.nur.includes(breite)) || (NUR.length && !NUR.includes(sz.name || sz.id))) { await page.close(); continue; }
        const q = new URLSearchParams({ demo: "dispo", szene: sz.id, theme: thema }); if (sz.fehler) q.set("tb_fehler", sz.fehler);
        let fehler = null, m = null;
        try {
          if (APP) await appFahren(page, sz, thema, BASE);
          else {
          await page.goto(`${BASE}/__tb_banc.html?${q}`, { waitUntil: "load", timeout: 60000 });
          await page.waitForFunction(() => window.__tbBanc && window.__tbBanc.fertig, null, { timeout: 30000 });
          await page.waitForTimeout(900);
          }
          if (APP && sz.id === "team-lesen") { /* la personne est ouverte par appFahren */ }
          else if (sz.aktion === "konflikt") {
            const feld = page.locator("textarea").first();
            if (await feld.count()) { await feld.fill("Banc T10 : Konflikt"); }
            const knopf = page.getByRole("button", { name: "Speichern" });
            if (await knopf.count()) await knopf.first().click();
            await page.waitForTimeout(900);
          } else if (sz.aktion === "person" && !APP) {
            const karte = page.locator(".tb-person-karte").first();
            if (await karte.count()) { await karte.click(); await page.waitForTimeout(900); }
          } else if (sz.aktion === "vorschau") {
            const knopf = page.locator("button", { hasText: "↓" }).first();
            if (await knopf.count()) { await knopf.click(); await page.waitForTimeout(600); }
          }
          meta = meta || (APP ? { ...page.__tbInfo, schalterAus: null, schalterAn: true, benTag: "(carte Lesen)" } : await page.evaluate(() => window.__tbBanc || null));
          m = await page.evaluate(messen);
          await page.screenshot({ path: path.join(OUT, name + ".png"), fullPage: true });
        } catch (e) { fehler = String(e.message || e).slice(0, 200); }
        await page.close();
        zeilen.push(bewerten(name, sz.titel, breite, m, konsole, fehler));
        details.push({ name, m, konsole, fehler });
      }
      await ctx.close();
    }
    await browser.close();
  } finally {
    stop();
  }
  schreiben(zeilen, details, meta);
  fs.writeFileSync(path.join(OUT, "vite.log"), viteLog.replace(/https?:\/\/(?!localhost|127\.0\.0\.1)[^\s]+/g, "<hôte>"));
  console.log("VERDICT : " + path.join(OUT, "VERDICT.md"));
})().catch((e) => { console.error(e); process.exit(1); });

// ---- mode --app : la vraie coque (App.jsx avec le patch A10), ?demo=dispo&tagesbericht=an ----
async function appFahren(page, sz, thema, BASE) {
  const q = new URLSearchParams({ demo: "dispo", tagesbericht: "an" }); if (sz.fehler) q.set("tb_fehler", sz.fehler);
  await page.goto(`${BASE}/?${q}`, { waitUntil: "load", timeout: 90000 });
  // le harnais ?demo=dispo ouvre le choix du profil : on prend « Administrator » (master = le profil principal du compte de démo)
  await page.waitForFunction(() => !!document.querySelector('[data-view="tagesbericht"],[data-view="tagesberichte_team"]') || /Profil wählen/.test(document.body.innerText), null, { timeout: 120000 });
  if (!(await page.$('[data-view="tagesbericht"],[data-view="tagesberichte_team"]'))) {
    await page.getByText("Administrator", { exact: true }).first().click();
    await page.waitForFunction(() => !!document.querySelector('[data-view="tagesbericht"],[data-view="tagesberichte_team"]'), null, { timeout: 60000 });
  }
  const team = sz.id.startsWith("team-") || sz.id === "mein-nurlesen";
  const ansicht = { "mein-kw": "kw", "mein-monat": "monat", "mein-jahr": "jahr" }[sz.id] || "tag";
  const info = await page.evaluate(async ({ thema, ansicht, band }) => {
    document.documentElement.dataset.theme = thema === "dunkel" ? "dark" : "light";
    try { localStorage.setItem("tagesbericht:ansicht", ansicht); } catch { /* */ }
    const bf = await import("/src/data/backendFlag.js");
    const karte = { "tagesbericht:modul": "an", "tagesbericht:erinnerung": "an" }; if (band) { karte["ui:entete_modell_1123"] = "an"; karte["ui:entete_alle_1123"] = "an"; }
    bf._readFromFuerBank(karte);
    const demo = await import("/src/modules/tagesbericht/demo.js"); const dates = await import("/src/lib/dates.js");
    const heute = dates.heuteIso(); const vor = (n) => dates.berlinTagPlus(heute, -n);
    const wt = (d) => new Date(d + "T12:00:00Z").getUTCDay();
    const b = demo.demoTagesbericht().lesen({ von: vor(45), bis: heute });
    const tage = new Map(((b && b.tage) || []).map((t) => [t.datum, t]));
    const hatText = (t) => t && (t.eintraege || []).some((e) => e.erledigt || e.geplant || e.zielbezug);
    let leer = null, erfasst = null, nL = 0, nE = 0;
    for (let n = 1; n <= 45; n++) { const d = vor(n); if (wt(d) === 0 || wt(d) === 6) continue; const t = tage.get(d);
      if (!leer && (!t || (!t.status && !hatText(t)))) { leer = d; nL = n; } if (!erfasst && hatText(t)) { erfasst = d; nE = n; } }
    return { heute, leer, erfasst, nL, nE, zukunft: dates.berlinTagPlus(heute, 3) };
  }, { thema, ansicht, band: BAND });
  page.__tbInfo = info;
  await page.evaluate((v) => { const b = document.querySelector(`[data-view="${v}"]`); if (b) b.click(); }, team ? "tagesberichte_team" : "tagesbericht");
  await page.waitForTimeout(600);
  await page.evaluate(() => { const x = document.querySelector(".side-close"); if (x && x.offsetParent && getComputedStyle(x).display !== "none" && document.querySelector(".side-ov")) x.click(); });
  await page.waitForSelector(".tb-modul", { timeout: 30000 });
  await page.waitForTimeout(1200);
  const pfeil = async (n, vor) => { for (let i = 0; i < n; i++) { const l = page.locator(".tb-modul .tb-navi-pfeil"); await (vor ? l.last() : l.first()).click(); await page.waitForTimeout(250); } };
  if (sz.id === "mein-tag-leer") await pfeil(info.nL, false);
  if (sz.id === "mein-tag-erfasst") await pfeil(info.nE, false);
  if (sz.id === "mein-zukunft") await pfeil(3, true);
  const reiter = async (key, label) => {
    const ok = await page.evaluate(({ key, label }) => {
      const innen = document.querySelector(`.tb-modul [data-reiter="${key}"]`); if (innen) { innen.click(); return "écran"; }
      const k = [...document.querySelectorAll("button,[role=tab]")].filter((b) => !b.closest(".tb-modul") && b.offsetParent && (b.innerText || "").trim().split("\n")[0].trim() === label);
      if (k[0]) { k[0].click(); return "bande"; } return null; }, { key, label });
    await page.waitForTimeout(900); return ok;
  };
  if (sz.id === "team-kalender") await reiter("kalender", "Kalender");
  if (sz.id === "team-stand") await reiter("stand", "Stand");
  if (sz.id === "mein-schreibfeld" || sz.id === "mein-gross") {
    await pfeil(info.nE, false);
    const feld = page.locator(".tb-modul .tb-schreib-text, .tb-modul textarea").first();
    if (await feld.count()) { await feld.scrollIntoViewIfNeeded(); await feld.click(); await page.waitForTimeout(400); }
    if (sz.id === "mein-gross") { const g = page.locator('.tb-modul [data-knopf="gross"]').first(); if (await g.count()) { await g.click(); await page.waitForTimeout(800); } }
  }
  if (sz.id === "team-stamm") await reiter("stamm", "Stamm");
  if (sz.id === "team-lesen") await reiter("lesen", "Lesen");
  if (sz.id === "mein-nurlesen") {
    await reiter("lesen", "Lesen");
    const karte = page.locator(".tb-person-karte"); const n = await karte.count();
    if (n) await karte.nth(n > 1 ? 1 : 0).click();
    await page.waitForTimeout(1200);
  }
  await page.waitForTimeout(600);
}
const fk = (k) => `\`${k || "?"}\` (${dateiVon(k)})`;
function bewerten(name, titel, breite, m, konsole, fehler) {
  if (!m) return { name, titel, zellen: ["—", "—", "—", "—", "—", fehler ? "ÉCART : " + fehler : "ÉCART"], ecarts: 1 };
  const z = [];
  // débord (à 390 seulement)
  if (breite > 390) z.push(`n/a (${breite})`);
  else if (m.sw <= m.iw) z.push(`OK (${m.sw} ≤ ${m.iw})`);
  else { const top = Object.entries(m.ueberK).sort((a, b) => b[1] - a[1]).slice(0, 3); z.push(`ÉCART scrollWidth ${m.sw} > ${m.iw} : ` + top.map(([k, r]) => `${k.startsWith("tb-") ? fk(k) : "`" + k + "`"} →${r}px`).join(" ; ")); }
  // contraste
  const pire = m.kontr.find((x) => !x.dis) || m.kontr[0];
  if (!pire) z.push("n/a (pas de texte)");
  else if (pire.r >= 4.5) z.push(`OK (pire ${pire.r}:1)`);
  else z.push(`ÉCART pire ${pire.r}:1 « ${pire.t} » ${fk(pire.k)}`);
  // cibles
  if (!m.nKlein) z.push(`OK (${m.nZiel} cibles ≥ 44)`);
  else z.push(`ÉCART ${m.nKlein}/${m.nZiel} < 44 px ; min ${m.klein.slice(0, 3).map((x) => `${x.w}×${x.h} « ${x.t} » ${fk(x.k)}`).join(" ; ")}`);
  // en-tête
  const k = m.kopf;
  const bandOk = !k.repliKopf && !k.eigeneReiter && !k.teamTitel && (k.band || k.team);
  if (bandOk) z.push(`OK (bande du Ressort${k.mainbarH != null ? `, mainbar h=${k.mainbarH}px` : ""}${k.vorInhalt != null ? `, ${k.vorInhalt}px avant le contenu` : ""})`);
  else {
    const teile = [];
    if (!(k.band || (k.team && !k.eigeneReiter))) teile.push("bande absente (repli)");
    if (k.teamTitel) teile.push("ligne de titre `tb-kopf-unter` (repli équipe)");
    if (k.repliKopf) teile.push(`\`tb-kopf\` h=${k.kopfH}px titre ${k.titelFont}`);
    if (k.eigeneReiter) teile.push("onglets propres `tb-werkzeug`/`tb-reiter`");
    if (k.vorInhalt != null) teile.push(`${k.vorInhalt}px avant le contenu`);
    teile.push(`${k.h2}×h2`);
    z.push("ÉCART " + teile.join(", ") + " (components/MeinTagesbericht.jsx, components/TagesberichteTeam.jsx ; gemeinsam/enteteModell.js:25)");
  }
  // A9 (calendrier du mois) : rapporté dans la colonne libellés quand il y a des cases
  const ann = breite === 360 ? "annonce A9 ≈39,7 de large" : breite === 390 ? "annonce A9 44×63–79" : "annonce A9 146×56–63";
  const a9ok = m.monat && (breite === 360 ? m.monat.wMin >= 38 : breite === 390 ? m.monat.wMin >= 43 && m.monat.hMin >= 60 : m.monat.wMin >= 140 && m.monat.hMin >= 55) && m.monat.hMin >= 44;
  let a9 = m.monat ? ` · cases du mois ${m.monat.n} : l ${m.monat.wMin}–${m.monat.wMed} px, h ${m.monat.hMin}–${m.monat.hMed} px (${ann} : ${a9ok ? "OK" : "ÉCART `tb-monat-tag`"})` : "";
  if (m.kw) a9 += ` · \`tb-kw-tag\` ${m.kw.n} : l≥${m.kw.wMin} h≥${m.kw.hMin} px${m.kw.wMin < 44 || m.kw.hMin < 44 ? " (ÉCART <44)" : ""} ; \`tb-kw-stunden\` coupées ${m.kw.stundenGekappt}/${m.kw.stundenN}${m.kw.stundenGekappt ? " (ÉCART)" : ""}`;
  if (m.blatt) a9 += ` · <dialog> ${m.blatt.open ? "ouvert" : "FERMÉ (ÉCART)"} ${m.blatt.w}×${m.blatt.h} / ${m.blatt.iw}×${m.blatt.ih}${m.blatt.w < m.blatt.iw - 2 || m.blatt.h < m.blatt.ih * 0.9 ? " (ne couvre pas l'écran : ÉCART `tb-schreib-blatt`)" : ""}`;
  if (m.leisteInfo) a9 += ` · \`tb-werkzeugleiste\` ${m.leisteInfo.knoepfe} boutons, ${m.leisteInfo.sw > m.leisteInfo.cw + 1 ? `défile (${m.leisteInfo.sw}>${m.leisteInfo.cw})` : "tient"}`;
  if (/lesen|nurlesen/.test(name) && m.lesen) a9 += ` · Lesen : ${m.lesen.navis} barre(s) de période, ${m.lesen.koepfe} \`tb-kopf\`, ${m.lesen.reiterReihen} rangée(s) d'onglets, ${m.lesen.h2} h2${m.lesen.navis > 1 || m.lesen.koepfe > 1 || m.lesen.reiterReihen > 0 ? " (ÉCART)" : " (OK)"}`;
  const zusatzEcart = /ÉCART/.test(a9) ? 1 : 0;
  // libellés
  if (!m.nGekappt) z.push("OK" + a9);
  else z.push(`ÉCART ${m.nGekappt} : ` + m.gekappt.slice(0, 3).map((x) => `« ${x.t} » ${x.sw}>${x.cw} ${fk(x.k)}`).join(" ; ") + a9);
  // console
  if (fehler) z.push("ÉCART banc : " + fehler);
  else if (!konsole.length) z.push("OK");
  else z.push(`ÉCART ${konsole.length} : ` + konsole.slice(0, 2).map((c) => "« " + c.replace(/\|/g, "/") + " »").join(" ; "));
  // les mesures propres (A9, KW, Lesen, dialog) comptent comme un écart de la colonne « libellés » si l'une échoue
  if (zusatzEcart && z[4].startsWith("OK")) z[4] = "ÉCART" + z[4].slice(2);
  return { name, titel, zellen: z, ecarts: z.filter((c) => c.startsWith("ÉCART")).length };
}

function schreiben(zeilen, details, meta) {
  let sha = "?"; try { sha = execSync("git rev-parse --short=10 HEAD", { cwd: WT }).toString().trim(); } catch { /* */ }
  const L = [];
  L.push(`# VERDICT · banc visuel CSS du Tagesbericht · lot \`${LOT}\``, "");
  L.push(`- Tête : \`${sha}\` (${WT}) · rejoué le ${new Date().toISOString().slice(0, 16)}Z`);
  L.push(`- Feuille A9 \`src/styles/tagesbericht.js\` : ${fs.existsSync(STIL_DATEI) ? "PRÉSENTE" : "ABSENTE (aucune règle tb-* : résultats attendus imparfaits)"}`);
  if (meta) {
    L.push(meta.schalterAus == null ? "- Clé `tagesbericht:modul` : AN par `?tagesbericht=an` (DEV) ; le menu porte les deux entrées (le banc y navigue)" : `- Clé \`tagesbericht:modul\` : AUS → menu et nav rendus identiques (mêmes objets) : ${meta.schalterAus ? "OK" : "ÉCART"} ; AN → vues ajoutées : ${meta.schalterAn ? "OK" : "ÉCART"}`);
    L.push(`- Jours de démo : aujourd'hui ${meta.heute} · vide ${meta.leer} · saisi ${meta.erfasst} · Ben (lecture) ${meta.benTag} · futur ${meta.zukunft}`);
  }
  L.push(APP ? `- Montage : la VRAIE coque (App.jsx de la copie jetable avec le patch A10), \`/?demo=dispo&tagesbericht=an\`, navigation par le menu (\`[data-view]\`) ; clé \`ui:entete_modell_1123\` ${BAND ? "posée AN comme en prod (bande du Ressort)" : "laissée AUS"} ; onglets Tag/KW/Monat/Jahr par l'onglet gardé (localStorage), jours par ◀ ▶, onglets d'équipe par la bande.` : "");
  if (!APP) L.push("- Montage : le module n'est pas câblé dans App.jsx (A10) ; le banc monte `MeinTagesbericht` / `TagesberichteTeam` dans `.app-bg > main.main > .content` avec la feuille de l'app (`AppStil css`), `?demo=dispo`, `data-theme=dark` pour le sombre.");
  L.push("- Critères : débord = `scrollWidth ≤ innerWidth` (390) · contraste = pire texte visible (hors désactivé) ≥ 4,5:1 · cibles = min(l,h) ≥ 44 px · en-tête = bande du Ressort, pas de `tb-kopf` ni d'onglets propres · libellés = ni scrollWidth > clientWidth (overflow ≠ visible) ni ellipsis · console = aucune erreur.");
  L.push("", "| capture | débord 390 | contraste | cibles 44 px | en-tête | libellés · mesures propres (mois A9, KW, Lesen, dialog) | console |", "|---|---|---|---|---|---|---|");
  for (const z of zeilen) L.push(`| ${z.name}<br>${z.titel} | ${z.zellen.join(" | ")} |`);
  const total = zeilen.reduce((s, z) => s + z.ecarts, 0);
  L.push("", `**${zeilen.length} captures, ${total} écarts.**`, "", "## Détails (pires valeurs)", "");
  for (const d of details) {
    if (!d.m) { L.push(`- **${d.name}** : ${d.fehler || "pas de mesure"}`); continue; }
    L.push(`- **${d.name}** — contraste (5 pires) : ${d.m.kontr.slice(0, 5).map((x) => `${x.r} « ${x.t} » ${x.k || x.tag}${x.dis ? " (désactivé)" : ""}`).join(" ; ")}`);
    if (d.m.nKlein) L.push(`  - cibles < 44 : ${d.m.klein.map((x) => `${x.w}×${x.h} ${x.k || x.tag} « ${x.t} »`).join(" ; ")}`);
    if (d.m.nGekappt) L.push(`  - coupés : ${d.m.gekappt.map((x) => `${x.k || x.tag} « ${x.t} » ${x.sw}>${x.cw}`).join(" ; ")}`);
    if (d.konsole.length) L.push(`  - console : ${d.konsole.slice(0, 4).join(" ; ")}`);
  }
  fs.writeFileSync(path.join(OUT, "VERDICT.md"), L.join("\n") + "\n");
}
