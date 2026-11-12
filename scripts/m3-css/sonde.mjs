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
//  le Mitarbeiter (?dev=ma&mid=timon-neuber&welt=ma) dans sa barre d'onglets ([data-anker^="ma-tab-"]).
// =============================================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { messen } from "./messen.js";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const liste = (k, d) => (arg(k, d) || "").split(",").map((s) => s.trim()).filter(Boolean);
const PROFILE = {
  admin: { url: "/?dev=dispo&welt=komm", wahl: "Administrator" },
  gf: { url: "/?dev=dispo&welt=komm", wahl: "Geschäftsführung" },
  dispo: { url: "/?dev=dispo&welt=komm", wahl: "Einsatzleitung" },
  buero: { url: "/?dev=dispo&welt=komm", wahl: "Verwaltung" },
  ma: { url: "/?dev=ma&mid=timon-neuber&welt=ma", warte: '[data-anker^="ma-tab-"]' },
};
const profile = liste("profils", "admin,gf,dispo,buero,ma");
const themes = liste("themes", "hell,dunkel");
const breiten = liste("breiten", "320,360,390,412,768,820,1180,1280,1440,1920").map(Number);
const nurViews = liste("views", "");
const ohneViews = new Set(liste("sauf-views", ""));
const PAR = +arg("parallel", "3");
const ONGLETS = process.argv.includes("--onglets");
const OUT = arg("out", "m3-css-balayage/roh/sonde.jsonl");
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
const schreib = fs.createWriteStream(OUT, { flags: "a" });
const fremd = [];

// 12.11 (DEMANDE M3 …1k45, alerte A : HeadlessChrome sur le realtime de PROD) : la machine porte les VRAIES clés dans son
// environnement, et src/supabase.js lit VITE_SUPABASE_URL_PRODUKTION, puis VITE_SUPABASE_URL, puis une adresse de prod cuite.
// On force donc TOUTES les adresses à 127.0.0.1:9 (port fermé) et des clés bidon AVANT que vite ne lise l'environnement,
// on retire le jeton d'accès, et on vérifie ce que vite a lu. Jamais de dist/ servi : la sonde ne sert que les sources.
const BIDON = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = BIDON;
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_KEY", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
delete process.env.SUPABASE_ACCESS_TOKEN;
const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
{
  const e = server.config.env || {};
  const faux = Object.entries(e).filter(([k, v]) => /SUPABASE_URL/.test(k) && v !== BIDON);
  if (faux.length) { console.error("ARRÊT : vite a lu une vraie adresse Supabase (" + faux.map(([k]) => k).join(", ") + ")"); process.exit(3); }
  console.log("clés bidon vérifiées (" + Object.keys(e).filter((k) => /SUPABASE/.test(k)).length + " variables Supabase à 127.0.0.1:9 / bidon)");
}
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
  // 12.11 (alerte A 06:04Z, websocket realtime PROD ouvert par un HeadlessChrome) : page.route ne voit PAS les WebSocket.
  // On les coupe ici, hors 127.0.0.1, avant toute page ; chaque tentative est comptée avec les requêtes étrangères.
  await ctx.routeWebSocket(/.*/, (ws) => { let h = ""; try { h = new URL(ws.url()).hostname; } catch { /* url illisible */ } if (h === "127.0.0.1" || h === "localhost") ws.connectToServer(); else { fremd.push("ws:" + ws.url()); ws.close(); } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + p.url);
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

async function gehe(page, profil, view) {
  const ok = await page.evaluate(([profil, view]) => {
    const el = profil === "ma" ? document.querySelector(`[data-anker="ma-tab-${view}"]`) : document.querySelector(`.side [data-view="${view}"]`);
    if (!el) return false;
    el.click(); return true;
  }, [profil, view]);
  await page.waitForTimeout(900);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  return ok;
}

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
  const ONGLETS_SEL = '[role="tab"]:not(.side *):not([data-anker^="ma-tab-"])';
  for (const view of views) {
    const fait = new Set();
    let onglets = [];
    try {
      await page.setViewportSize({ width: basisB, height: 900 });
      if (!(await gehe(page, profil, view))) { for (const breite of breiten) schreib.write(JSON.stringify({ profil, theme, view, breite, touch, fehler: "introuvable" }) + "\n"); continue; }
      if (ONGLETS) onglets = await page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30)).filter(Boolean))], ONGLETS_SEL);
      await messeAlle(view, fait);
    } catch (e) { fehlt(view, fait, e); await neu(); }
    for (const o of onglets) {
      const name = `${view}›${o}`;
      const f2 = new Set();
      try {
        await page.setViewportSize({ width: basisB, height: 900 });
        if (!(await gehe(page, profil, view))) throw new Error("écran introuvable");
        const ok = await page.evaluate(([sel, o]) => { const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === o); if (!el) return false; el.click(); return true; }, [ONGLETS_SEL, o]);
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
process.exit(0);
