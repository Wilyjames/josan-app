// =============================================================================
//  M3.audit-dispo · 12.11.2026 — PILOTE DES MODALES ET TIROIRS (profil dispo).
//  Même mesure que la sonde (scripts/m3-css/messen.js), mêmes 10 largeurs × 2 thèmes,
//  tactile simulé ≤ 1180. Une ligne par mesure, view = « <écran>⧉<modale> ».
//
//  node pilote-modales.mjs --mode decouvrir [--views a,b] [--out plan.json]
//  node pilote-modales.mjs --mode mesurer --plan plan.json --out dispo.jsonl [--parallel 4]
//
//  SÉCURITÉ (règle M3 …1k45, alerte A du 12.11 : vraies clés Supabase dans l'environnement) : tout passe par
//  L'ABRI COMMUN scripts/m3-css/abri.mjs (@71a27ead9a) — importé AVANT vite, il force les 7 variables Supabase
//  à 127.0.0.1:9 / bidon et retire SUPABASE_ACCESS_TOKEN dès l'import ; pruefe(server) arrête (code 3) si vite
//  a lu une vraie adresse ; abriter(ctx, fremd) coupe HTTP ET WebSocket hors 127.0.0.1/localhost sur TOUT le
//  contexte, avant newPage. Jamais de dist/ servi (vite preview interdit), jamais un domaine prod ou staging.
// =============================================================================
import { pruefe, abriter, weltPruefen } from "./abri.mjs";   // AVANT vite : il pose les clés bidon et VITE_UMGEBUNG=staging à l'import
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { messen } from "./messen.js";
// 12.11 · DÉCISION A …1mqz (via M3 …d9qz) : un navigateur ne se lance QUE par vitest (setupFiles de la garde
// @6dfaaf9adb), jamais par `node`. Lancement : scripts/m3-css/instrument.test.js (voir son en-tête).
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;


const arg = (k, d) => { const i = ARGV.indexOf("--" + k); return i > 0 ? ARGV[i + 1] : d; };
const liste = (k, d) => (arg(k, d) || "").split(",").map((s) => s.trim()).filter(Boolean);
const MODE = arg("mode", "decouvrir");
const OUT = arg("out", MODE === "decouvrir" ? "plan-modales.json" : "modales.jsonl");
const PLAN = arg("plan", "plan-modales.json");
const PAR = +arg("parallel", "4");
const MAX_OUV = +arg("max", "8");
const SAUF = new Set(liste("sauf-ancres", ""));
const breiten = liste("breiten", "320,360,390,412,768,820,1180,1280,1440,1920").map(Number);
const themes = liste("themes", "hell,dunkel");
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);
const TOUCH_MAX = 1180;
const URL_DISPO = "/?dev=dispo&welt=komm";
const WAHL = "Einsatzleitung";

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
let mondeDit = false;

async function oeffnen(theme, touch) {
  const ctx = await browser.newContext({ hasTouch: !!touch, viewport: { width: touch ? TOUCH_MAX : 1440, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((dunkel) => {
    try { if (dunkel) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ }
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
  }, theme === "dunkel");
  await abriter(ctx, fremd);                     // HTTP + WebSocket coupés hors 127.0.0.1, AVANT newPage
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(basis + URL_DISPO);
  // à CHAQUE ouverture, comme la sonde : la page doit parler au monde staging bidon, jamais à la prod
  { const w = await weltPruefen(page); if (!mondeDit) { mondeDit = true; console.log(`monde vérifié : ${w.umgebung} @ 127.0.0.1:9`); } }
  await page.getByText(WAHL, { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  const ist = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dunkel") !== (ist === "dark")) throw new Error(`thème ${theme} non posé (data-theme=${ist})`);
  return { ctx, page };
}

async function gehe(page, view) {
  const ok = await page.evaluate((v) => { const el = document.querySelector(`.side [data-view="${v}"]`); if (!el) return false; el.click(); return true; }, view);
  await page.waitForTimeout(900);
  // le socket temps réel est mort par construction (127.0.0.1:9) : « networkidle » ne vient jamais vite,
  // et l'attendre 8 s par écran coûte plus que ce qu'elle apporte. 2,5 s suffisent à laisser peindre.
  await page.waitForLoadState("networkidle", { timeout: 2500 }).catch(() => {});
  return ok;
}

// RÈGLE DE CALQUE COMMUNE AUX 5 PILOTES (M3.chef-css, 12.11, d'après M3.audit-ma et M3.audit-admin) :
// un calque est ouvert seulement s'il répond à CE sélecteur, qu'il est PEINT, et qu'il fait plus de 80 px de haut.
// Ce n'est PAS `.on` seul : dans styles.js `.on` marque un choix (puce, onglet actif…), d'où `.mx-sheet.on`.
// Les voiles maison sans aria-modal (phc-voile, kmo-voile, pa2-schleier, tut-schleier, k2-modal,
// datei-vorschau-bg) ont été relevés par M3.audit-admin.
// (le sélecteur est recopié DANS la fonction : elle part s'exécuter dans la page, elle ne ferme sur rien d'ici)
const COUCHE = () => {
  const SEL = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), [aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, .k2-modal, .pa2-schleier, .tut-schleier';
  const peint = (e) => { const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.1 && e.getClientRects().length > 0; };
  const cand = [...document.querySelectorAll(SEL)].filter((e) => peint(e) && e.getBoundingClientRect().height > 80);
  if (!cand.length) return null;
  // la plus INTÉRIEURE qui porte du texte : .modal-bg est le voile, .modal la fenêtre qu'on veut mesurer
  const avecTexte = cand.filter((e) => (e.textContent || "").trim());
  const liste = avecTexte.length ? avecTexte : cand;
  const e = liste.reduce((a, b) => (a && a.contains(b) ? b : a), liste[0]);
  const r = e.getBoundingClientRect();
  return { kind: "calque", s: (e.getAttribute("data-anker") || (typeof e.className === "string" ? e.className : "") || e.tagName).toString().slice(0, 60), wh: Math.round(r.width) + "x" + Math.round(r.height) };
};

const OUVREURS = () => {
  const mots = /^(\+|neu|neue|neuer|neues|anlegen|erstellen|hinzuf|filter|details|detail|bearbeiten|öffnen|oeffnen|melden|buchen|zuweisen|planen|einladen|hochladen|export|drucken|senden|schreiben|eintragen|erfassen)/i;
  const ank = /(neu|anlegen|erstell|hinzu|filter|detail|bearbeit|oeffn|dialog|modal|sheet|tiroir|drawer|blatt|melden|buchen|zuweis|plan-|export|upload)/i;
  const out = [];
  const sel = 'button,[role="button"],a[href],summary,[tabindex]:not([tabindex="-1"])';
  for (const e of document.querySelectorAll(sel)) {
    if (e.closest(".side") || e.closest('[role="dialog"]')) continue;
    const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
    const st = getComputedStyle(e); if (st.visibility === "hidden" || st.display === "none" || +st.opacity === 0) continue;
    if (e.disabled || e.getAttribute("aria-disabled") === "true") continue;
    const a = e.getAttribute("data-anker") || "";
    const t = (e.textContent || "").replace(/\s+/g, " ").trim();
    const lab = e.getAttribute("aria-label") || e.getAttribute("title") || "";
    const nom = (t || lab).slice(0, 40);
    if (!(mots.test(t) || mots.test(lab) || ank.test(a))) continue;
    if (!nom && !a) continue;
    out.push({ a, nom, i: out.length });
  }
  // un ouvreur par (ancre|nom)
  const vu = new Set(), r2 = [];
  for (const o of out) { const k = o.a || o.nom; if (vu.has(k)) continue; vu.add(k); r2.push(o); }
  return r2.slice(0, +(document.documentElement.dataset.m3Max || 8));
};
// Le NOM d'une couche ne doit porter AUCUNE donnée : les libellés de ligne charrient des plaques, des dates
// et des montants (« 🔧 Wartung · GG-JS 214📅 03.09.26120,00 € »), qui finiraient en nom de case dans le .json.
// On garde l'ancre quand il y en a une — c'est l'identité stable — sinon le libellé sans chiffres ni symboles.
const NOMMER = (o, couche) => {
  if (o.a) return o.a.slice(0, 30);
  const t = String(o.nom || "").replace(/[\d.,:€%]+/g, "").replace(/[^\p{L}\s·/-]/gu, "").replace(/\s+/g, " ").trim();
  return (t || String(couche && couche.s || "couche").split(" ").pop()).slice(0, 30);
};

const KLICK = ([a, nom]) => {
  const sel = 'button,[role="button"],a[href],summary,[tabindex]:not([tabindex="-1"])';
  const cands = [...document.querySelectorAll(sel)].filter((e) => !e.closest(".side") && e.getClientRects().length);
  // le nom d un ouvreur sans ancre est un libelle TRONQUE (30 car. a la decouverte) : on compare par prefixe,
  // sinon la comparaison sur 40 car. ne retrouve jamais l element et la couche passe pour introuvable.
  const lib = (e) => ((e.textContent || "").replace(/\s+/g, " ").trim() || e.getAttribute("aria-label") || e.getAttribute("title") || "");
  const el = cands.find((e) => (a ? e.getAttribute("data-anker") === a : nom && lib(e).startsWith(nom)));
  if (!el) return false;
  el.click(); return true;
};

const ZU = async (page) => { await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(300); };

// ------------------------------------------------------------------ découverte
if (MODE === "decouvrir") {
  const { ctx, page } = await oeffnen("hell", true);
  let views = await page.evaluate(() => [...new Set([...document.querySelectorAll(".side [data-view]")].map((e) => e.getAttribute("data-view")))]);
  const nur = liste("views", ""); if (nur.length) views = views.filter((v) => nur.includes(v));
  const trouve = [];
  // Beaucoup d'ouvreurs vivent dans l'EN-TÊTE, donc sur les 35 écrans : la recherche globale s'y ouvre
  // 35 fois. On retient un ouvreur UNE fois (par son ancre ou son nom) et on ne le réessaie plus ailleurs :
  // c'est la même modale, mesurée une fois de trop coûterait 34 écrans de découverte pour rien.
  const dejaVus = new Set();
  for (const view of views) {
    try {
      if (!(await gehe(page, view))) { console.log(`- ${view} : introuvable`); continue; }
      await page.evaluate((m) => { document.documentElement.dataset.m3Max = m; }, String(MAX_OUV));
      const ouvreurs = (await page.evaluate(OUVREURS)).filter((o) => !dejaVus.has(o.a || o.nom) && !SAUF.has(o.a));
      let surEcran = true;                                     // on est déjà sur l'écran : pas de navigation inutile
      for (const o of ouvreurs) {
        try {
          if (!surEcran) { if (!(await gehe(page, view))) break; surEcran = true; }
          const avant = await page.evaluate(COUCHE);
          if (avant) { await ZU(page); if (await page.evaluate(COUCHE)) { surEcran = false; continue; } }
          const ok = await page.evaluate(KLICK, [o.a, o.nom]);
          if (!ok) continue;
          await page.waitForTimeout(700);
          const apres = await page.evaluate(COUCHE);
          dejaVus.add(o.a || o.nom);
          if (apres) {
            trouve.push({ view, ouvreur: o, nom: NOMMER(o, apres), couche: apres });
            console.log(`+ ${view} ⧉ ${o.nom || o.a} → ${apres.kind} ${apres.s} ${apres.wh}`);
            await ZU(page);
            if (await page.evaluate(COUCHE)) surEcran = false;  // elle ne se ferme pas par Échap : on repart propre
          }
        } catch { surEcran = false; /* un ouvreur qui casse : on repart de l'écran */ }
      }
    } catch (e) { console.log(`! ${view} : ${String(e.message || e).slice(0, 80)}`); }
  }
  fs.writeFileSync(OUT, JSON.stringify(trouve, null, 1) + "\n");
  console.log(`découverte : ${trouve.length} couches sur ${views.length} écrans → ${OUT}`);
  await ctx.close();
}

// -------------------------------------------------------------------- mesure
if (MODE === "mesurer") {
  const plan = JSON.parse(fs.readFileSync(PLAN, "utf8"));
  fs.mkdirSync(path.dirname(OUT) || ".", { recursive: true });
  const schreib = fs.createWriteStream(OUT, { flags: "a" });
  const bT = breiten.filter((b) => b <= TOUCH_MAX), bM = breiten.filter((b) => b > TOUCH_MAX);
  const jobs = [];
  for (const t of themes) { if (bT.length) jobs.push([t, true, bT]); if (bM.length) jobs.push([t, false, bM]); }

  const lauf = async (theme, touch, br) => {
    let { ctx, page } = await oeffnen(theme, touch);
    const neu = async () => { try { await ctx.close(); } catch { /* déjà fermé */ } ({ ctx, page } = await oeffnen(theme, touch)); };
    for (const p of plan) {
      const name = `${p.view}⧉${p.nom}`;
      const fait = new Set();
      try {
        await page.setViewportSize({ width: touch ? TOUCH_MAX : 1440, height: 900 });
        if (!(await gehe(page, p.view))) throw new Error("écran introuvable");
        await ZU(page);
        if (!(await page.evaluate(KLICK, [p.ouvreur.a, p.ouvreur.nom]))) throw new Error("ouvreur introuvable");
        await page.waitForTimeout(900);
        if (!(await page.evaluate(COUCHE))) throw new Error("couche non ouverte");
        for (const breite of br) {
          await page.setViewportSize({ width: breite, height: HOEHE(breite) });
          await page.waitForTimeout(450);
          // la couche peut se refermer au redimensionnement : on la rouvre
          if (!(await page.evaluate(COUCHE))) {
            if (!(await gehe(page, p.view))) throw new Error("écran introuvable (reprise)");
            await ZU(page);
            if (!(await page.evaluate(KLICK, [p.ouvreur.a, p.ouvreur.nom]))) throw new Error("ouvreur introuvable (reprise)");
            await page.waitForTimeout(900);
            if (!(await page.evaluate(COUCHE))) throw new Error("couche refermée au redimensionnement");
          }
          await page.evaluate(() => { window.__cls = 0; });
          await page.waitForTimeout(250);
          const m = await page.evaluate(messen, { max: 12, vars: breite === br[0], dunkel: theme === "dunkel" });
          const cls = await page.evaluate(() => Math.round(window.__cls * 1000) / 1000);
          const pfad = await page.evaluate(() => location.pathname);
          schreib.write(JSON.stringify({ profil: "dispo", theme, view: name, pfad, breite, touch, cls, ...m }) + "\n");
          fait.add(breite);
        }
      } catch (e) {
        for (const breite of br) if (!fait.has(breite)) schreib.write(JSON.stringify({ profil: "dispo", theme, view: name, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n");
        await neu();
      }
    }
    await ctx.close();
  };
  const t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(PAR, jobs.length) }, async () => { while (jobs.length) { const [t, tc, br] = jobs.shift(); await lauf(t, tc, br); } }));
  schreib.end();
  console.log(`modales : ${plan.length} couches, fini en ${Math.round((Date.now() - t0) / 1000)} s`);
}

await browser.close(); await server.close();
globalThis.__M3_ERGEBNIS = { fremd };
