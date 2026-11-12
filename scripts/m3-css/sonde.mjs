// =============================================================================
//  M3.chef-css · 11.11.2026 — SONDE CSS « écran × largeur × thème × profil ».
//  Local seulement : vite (DEV) + Chromium, harnais ?dev=…, réseau bloqué hors 127.0.0.1.
//
//  node scripts/m3-css/sonde.mjs [--profils admin,gf,dispo,buero,ma] [--themes hell,dunkel]
//        [--breiten 320,360,…] [--views a,b,c] [--sauf-views x,y] [--parallel 3]
//        [--out m3-css-balayage/roh/<nom>.jsonl] [--onglets]
//  12.11 : tactile simulé ≤ 1180 (hasTouch), souris au-delà ; --onglets mesure aussi chaque onglet interne (case « écran›onglet »).
//  Une ligne JSON par mesure : {profil, theme, view, breite, cls, …messen()}.
//  Les écrans d'un profil sont lus dans SON menu latéral (.side [data-view]) ;
//  le Mitarbeiter (?dev=ma&mid=$M3_MID&welt=ma) dans sa barre d'onglets ([data-anker^="ma-tab-"]).
// =============================================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { messen } from "./messen.js";
import { pruefe, abriter, weltPruefen, maMid } from "./abri.mjs";
// 12.11 · DÉCISION A …1mqz (via M3 …d9qz) : un navigateur ne se lance QUE par vitest (setupFiles de la garde
// @6dfaaf9adb), jamais par `node`. Lancement : scripts/m3-css/instrument.test.js (voir son en-tête).
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;

const arg = (k, d) => { const i = ARGV.indexOf("--" + k); return i > 0 ? ARGV[i + 1] : d; };
const liste = (k, d) => (arg(k, d) || "").split(",").map((s) => s.trim()).filter(Boolean);
const PROFILE = {
  admin: { url: "/?dev=dispo&welt=komm", wahl: "Administrator" },
  gf: { url: "/?dev=dispo&welt=komm", wahl: "Geschäftsführung" },
  dispo: { url: "/?dev=dispo&welt=komm", wahl: "Einsatzleitung" },
  buero: { url: "/?dev=dispo&welt=komm", wahl: "Verwaltung" },
  ma: { get url() { return "/?dev=ma&mid=" + maMid() + "&welt=ma"; }, warte: '[data-anker^="ma-tab-"]' },
};
const profile = liste("profils", "admin,gf,dispo,buero,ma");
const themes = liste("themes", "hell,dunkel");
const breiten = liste("breiten", "320,360,390,412,768,820,1180,1280,1440,1920").map(Number);
const nurViews = liste("views", "");
const ohneViews = new Set(liste("sauf-views", ""));
const PAR = +arg("parallel", "3");
const ONGLETS = ARGV.includes("--onglets");
const OUT = arg("out", "m3-css-balayage/roh/sonde.jsonl");
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
const schreib = fs.createWriteStream(OUT, { flags: "a" });
const fremd = [];
let weltOk = false;

// 12.11 (DEMANDE M3 …1k45) : clés bidon, contrôle et coupure réseau dans l'abri commun (scripts/m3-css/abri.mjs).
const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();

async function oeffnen(profil, theme, touch) {
  const p = PROFILE[profil];
  // 12.11 (audit complet) : tactile simulé ≤ 1180 px (hasTouch → pointer:coarse, hover:none), souris au-delà
  const ctx = await browser.newContext({ hasTouch: !!touch, viewport: { width: touch ? 1180 : 1440, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((dunkel) => {
    // Le thème : le réglage de CET appareil (lib/ui-schrift.js, clef josan:anzeige), comme le choix « dunkel » de la personne.
    try { if (dunkel) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ }
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
  }, theme === "dunkel");
  await abriter(ctx, fremd);   // HTTP + WebSocket coupés hors 127.0.0.1 (abri commun)
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(basis + p.url);
  await weltPruefen(page);   // à CHAQUE ouverture (la trace « monde vérifié » est écrite une fois par abri.mjs)
  if (p.wahl) {
    await page.getByText(p.wahl, { exact: true }).first().click({ timeout: 120000 });
    await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  } else {
    await page.waitForSelector(p.warte, { state: "attached", timeout: 120000 });
  }
  await page.waitForTimeout(1500);
  const ist = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dunkel") !== (ist === "dark")) throw new Error(`thème ${theme} non posé (data-theme=${ist})`);
  return { ctx, page };
}

async function viewsVon(page, profil) {
  if (profil !== "ma") return page.evaluate(() => [...new Set([...document.querySelectorAll(".side [data-view]")].map((e) => e.getAttribute("data-view")))]);
  // Mitarbeiter : les onglets de la barre du bas (data-tab) ou, à défaut, l'écran d'entrée seul
  return page.evaluate(() => [...new Set([...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((e) => e.getAttribute("data-anker").slice(7)))]);
}

// Rend false (introuvable), true (écran ouvert) ou "menu-tete" : 12.11 (constat M3.audit-ma) — sur la barre MA, l'onglet
// « profil » (MaNav.jsx, .mx-me) ouvre la feuille de tête au lieu de changer d'écran ; .macontent[data-ma-tab] ne bouge pas.
// La case est alors nommée « <écran>⧉menu-tete » (une modale), pas un écran.
async function gehe(page, profil, view) {
  const ok = await page.evaluate(([profil, view]) => {
    const el = profil === "ma" ? document.querySelector(`[data-anker="ma-tab-${view}"]`) : document.querySelector(`.side [data-view="${view}"]`);
    if (!el) return false;
    el.click(); return true;
  }, [profil, view]);
  await page.waitForTimeout(900);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  if (ok && profil === "ma") {
    const tab = await page.evaluate(() => { const m = document.querySelector(".macontent"); return m ? m.getAttribute("data-ma-tab") : null; });
    if (tab != null && tab !== view) return "menu-tete";
  }
  return ok;
}

// --- onglets : fonctions passées au navigateur (voir le commentaire de lauf) ---
const OG_LISTE = (sel) => {
  const ATTR = ["data-anker", "data-testid", "data-a", "data-horizont", "data-stapel", "data-v", "data-gruppe", "data-periode", "data-woche", "data-code"];
  const label = (e) => { const c = e.cloneNode(true); const puces = c.querySelectorAll('[class*="zahl"],[class*="zaehler"],[class*="chip"],[class*="badge"],[class*="count"],[class*="pill"],sup'); puces.forEach((x) => x.remove()); const roh = (e.textContent || "").replace(/\s+/g, " ").trim(); let t = (c.textContent || "").replace(/\s+/g, " ").trim() || roh; /* chiffres COLLÉS au mot (« Heute5 ») = compteur ; « KW 45 » garde son nombre */ t = t.replace(/([^\d\s])\d+$/, "$1").trim(); return t.slice(0, 30) || roh.slice(0, 30); };
  const clef = (e) => ATTR.filter((a) => e.hasAttribute(a)).map((a) => a + "=" + e.getAttribute(a)).join("&");
  const vus = new Set(); const r = [];
  /* 12.11 (M3.audit-gf) : barres à DEUX niveaux (kraftstoff modulPremium.js:117, ln lnModul.js:24) — au pointeur fin les onglets
     des autres groupes sont display:none ; ils restent atteignables (clic du groupe) : on les prend aussi, le clic les fait peindre. */
  [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length || e.hasAttribute("data-gruppe")).forEach((e, i) => { const l = label(e); const k = clef(e) || "t:" + l; if (!l || vus.has(k)) return; vus.add(k); r.push({ k, label: l, rang: i }); });
  // deux onglets distincts au même libellé ne doivent pas écrire la même case (M3.audit-dispo) : « Alle », « Alle #2 »
  const zahl = {}; for (const o of r) { zahl[o.label] = (zahl[o.label] || 0) + 1; if (zahl[o.label] > 1) o.name = o.label + " #" + zahl[o.label]; else o.name = o.label; }
  return r;
};
const OG_KLICK = ([sel, o]) => {
  const ATTR = ["data-anker", "data-testid", "data-a", "data-horizont", "data-stapel", "data-v", "data-gruppe", "data-periode", "data-woche", "data-code"];
  const label = (e) => { const c = e.cloneNode(true); const puces = c.querySelectorAll('[class*="zahl"],[class*="zaehler"],[class*="chip"],[class*="badge"],[class*="count"],[class*="pill"],sup'); puces.forEach((x) => x.remove()); const roh = (e.textContent || "").replace(/\s+/g, " ").trim(); let t = (c.textContent || "").replace(/\s+/g, " ").trim() || roh; /* chiffres COLLÉS au mot (« Heute5 ») = compteur ; « KW 45 » garde son nombre */ t = t.replace(/([^\d\s])\d+$/, "$1").trim(); return t.slice(0, 30) || roh.slice(0, 30); };
  const clef = (e) => ATTR.filter((a) => e.hasAttribute(a)).map((a) => a + "=" + e.getAttribute(a)).join("&");
  const tous = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length || e.hasAttribute("data-gruppe"));
  const el = tous.find((e) => (clef(e) || "t:" + label(e)) === o.k) || tous.find((e) => label(e) === o.label) || tous[o.rang];
  if (!el) return false; el.click(); return true;
};

async function lauf(profil, theme, touch, breiten) {
  let { ctx, page } = await oeffnen(profil, theme, touch);
  let views = await viewsVon(page, profil);
  if (nurViews.length) views = views.filter((v) => nurViews.includes(v));
  views = views.filter((v) => !ohneViews.has(v));
  console.log(`[${profil}/${theme}/${touch ? "tactile" : "souris"}] ${views.length} écrans`);
  const basisB = touch ? 1180 : 1440;
  // mesure toutes les largeurs de la case courante ; une case en erreur reste écrite (couverture prouvée)
  const messeAlle = async (view, fait) => {
    for (const breite of breiten) {
      await page.setViewportSize({ width: breite, height: HOEHE(breite) });
      await page.evaluate(() => { window.__cls = 0; window.scrollTo(0, 0); });
      await page.waitForTimeout(450);
      const m = await page.evaluate(messen, { max: 12, vars: breite === breiten[0], dunkel: theme === "dunkel" });
      const cls = await page.evaluate(() => Math.round(window.__cls * 1000) / 1000);
      const pfad = await page.evaluate(() => location.pathname);
      schreib.write(JSON.stringify({ profil, theme, view, pfad, breite, touch, cls, ...m }) + "\n"); fait.add(breite);
    }
  };
  const fehlt = (view, fait, e) => { for (const breite of breiten) if (!fait.has(breite)) schreib.write(JSON.stringify({ profil, theme, view, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n"); };
  const neu = async () => { try { await ctx.close(); } catch { /* déjà fermé */ } ({ ctx, page } = await oeffnen(profil, theme, touch)); };
  // --onglets : les onglets internes de l'écran ([role=tab] hors menu latéral et barre MA), un par un → case « écran›onglet »
  // 12.11 : + les bandes de « Reiter » sans role=tab (ln : .ln-reiter>button) — sinon les sous-écrans LN ne sont jamais mesurés.
  const ONGLETS_SEL = '[role="tab"]:not(.side *):not([data-anker^="ma-tab-"]), [class*="reiter"]>button:not([role="tab"]):not(.side *)';   // tuiles ModulBereiche NON prises : une tuile ouvre le 1er onglet de son groupe, déjà mesuré par son onglet (doublon de case, M3.audit-admin)
  for (const view of views) {
    const fait = new Set();
    let onglets = [];
    try {
      await page.setViewportSize({ width: basisB, height: 900 });
      const g = await gehe(page, profil, view);
      if (!g) { for (const breite of breiten) schreib.write(JSON.stringify({ profil, theme, view, breite, touch, fehler: "introuvable" }) + "\n"); continue; }
      if (g === "menu-tete") { await messeAlle(`${view}⧉menu-tete`, fait); continue; }
      // 12.11 (M3.audit-dispo + M3.audit-admin) : un onglet porte souvent un COMPTEUR vivant (« Heute5 » → « Heute6 »,
      // « Ohne Datum14 ») : son texte n'est pas une identité. Clef = attributs stables (data-anker, data-testid, data-a,
      // data-horizont|stapel|v|gruppe|periode|woche|code), sinon libellé SANS puces de compteur ; repli final = rang.
      // Le NOM de la case = le libellé sans compteur (« lage›Heute »), stable d'un passage à l'autre.
      if (ONGLETS) onglets = await page.evaluate(OG_LISTE, ONGLETS_SEL);
      await messeAlle(view, fait);
    } catch (e) { fehlt(view, fait, e); await neu(); }
    for (const o of onglets) {
      const name = `${view}›${o.name}`;
      const f2 = new Set();
      try {
        await page.setViewportSize({ width: basisB, height: 900 });
        if (!(await gehe(page, profil, view))) throw new Error("écran introuvable");
        const ok = await page.evaluate(OG_KLICK, [ONGLETS_SEL, o]);
        if (!ok) throw new Error("onglet introuvable");
        await page.waitForTimeout(700);
        await messeAlle(name, f2);
      } catch (e) { fehlt(name, f2, e); await neu(); }
    }
  }
  await ctx.close();
}

const jobs = [];
const TOUCH_MAX = 1180;
const bT = breiten.filter((b) => b <= TOUCH_MAX), bM = breiten.filter((b) => b > TOUCH_MAX);
for (const p of profile) for (const t of themes) { if (bT.length) jobs.push([p, t, true, bT]); if (bM.length) jobs.push([p, t, false, bM]); }
const t0 = Date.now();
await Promise.all(Array.from({ length: Math.min(PAR, jobs.length) }, async () => { while (jobs.length) { const [p, t, tc, br] = jobs.shift(); await lauf(p, t, tc, br); } }));
schreib.end();
await browser.close(); await server.close();
console.log(`fini en ${Math.round((Date.now() - t0) / 1000)} s ; requêtes hors 127.0.0.1 : ${fremd.length} (dont WebSocket : ${fremd.filter((u) => u.startsWith("ws:")).length})`);
globalThis.__M3_ERGEBNIS = { fremd: fremd.slice() };
