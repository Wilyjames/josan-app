// =============================================================================
//  M3.audit-dispo — VÉRIFICATION À L'ŒIL des défauts les plus répandus.
//  Pour chaque famille (critère + sélecteur), ouvre l'écran à la largeur et au thème où elle a été
//  relevée, entoure l'élément en rouge, et photographie. On regarde ENSUITE la photo : un défaut
//  n'est « confirmé » que vu, et un faux positif se nomme avec sa raison.
//
//  node verif-oeil.mjs <dispo.json> <dossier des photos> [combien]
//
//  Même abri que la sonde (clés bidon, monde vérifié, HTTP et WebSocket coupés hors 127.0.0.1).
// =============================================================================
import { pruefe, abriter, weltPruefen } from "./abri.mjs";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
// 12.11 · DÉCISION A …1mqz (via M3 …d9qz) : un navigateur ne se lance QUE par vitest (setupFiles de la garde
// @6dfaaf9adb), jamais par `node`. Lancement : scripts/m3-css/instrument.test.js (voir son en-tête).
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;


const [src, dossier = "photos", combienS = "10"] = ARGV.slice(2);
const COMBIEN = +combienS;
const d = JSON.parse(fs.readFileSync(src, "utf8"));
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);

// les familles les plus répandues, avec un exemplaire où aller voir
const fam = new Map();
for (const c of d.cases) for (const x of c.defauts || []) {
  const k = x.critere + "|" + x.selecteur;
  let f = fam.get(k);
  if (!f) fam.set(k, (f = { critere: x.critere, selecteur: x.selecteur, cases: 0, ou: null }));
  f.cases++;
  // on préfère un écran simple (pas un onglet, pas une modale) et la plus petite largeur : le défaut y est le plus franc
  if (!f.ou || (!/[›⧉]/.test(c.ecran) && /[›⧉]/.test(f.ou.ecran)) || (c.largeur < f.ou.largeur && !/[›⧉]/.test(c.ecran) === !/[›⧉]/.test(f.ou.ecran))) f.ou = { ecran: c.ecran, largeur: c.largeur, theme: c.theme, mesure: x.mesure };
}
const top = [...fam.values()].sort((a, b) => b.cases - a.cases).slice(0, COMBIEN);
fs.mkdirSync(dossier, { recursive: true });

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
let dit = false;

const fiche = [];
for (const [i, f] of top.entries()) {
  const { ecran, largeur, theme } = f.ou;
  const vue = ecran.split("›")[0].split("⧉")[0];
  const onglet = ecran.includes("›") ? ecran.split("›")[1] : null;
  const touch = largeur <= 1180;
  let ctx = null;
  try {
    ctx = await browser.newContext({ hasTouch: touch, viewport: { width: largeur, height: HOEHE(largeur) }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce", deviceScaleFactor: 2 });
    await ctx.addInitScript((dunkel) => { try { if (dunkel) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } }, theme === "dunkel");
    await abriter(ctx, fremd);
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    await page.goto(basis + "/?dev=dispo&welt=komm");
    const w = await weltPruefen(page);
    if (!dit) { dit = true; console.log(`monde vérifié : ${w.umgebung}, projet 127.0.0.1:9, sans bandeau`); }
    await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 120000 });
    await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
    await page.waitForTimeout(1500);
    await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`)?.click(), vue);
    await page.waitForTimeout(1200);
    if (onglet) {
      await page.evaluate((o) => {
        const CHIP = "[class*='chip'],[class*='badge'],[class*='zaehler'],[class*='zahl'],[class*='pill'],[class*='count'],sup";
        const et = (e) => { const c = e.cloneNode(true); let ote = false; for (const x of c.querySelectorAll(CHIP)) { x.remove(); ote = true; } const roh = (e.textContent || "").replace(/\s+/g, " ").trim(); const t = ote ? (c.textContent || "").replace(/\s+/g, " ").trim() : roh; return (t || roh).replace(/([^\d\s])\d+$/, "$1").trim().slice(0, 30); };
        const el = [...document.querySelectorAll('[role="tab"]:not(.side *)')].find((e) => e.getClientRects().length && et(e) === o);
        if (el) el.click();
      }, onglet);
      await page.waitForTimeout(900);
    }
    // entourer l'élément et l'amener à l'écran
    const vu = await page.evaluate((sel) => {
      let el = null;
      try { el = document.querySelector(sel); } catch { el = null; }
      if (!el) { const m = String(sel).match(/\[data-anker="([^"]+)"\]/); if (m) el = document.querySelector(`[data-anker="${m[1]}"]`); }
      if (!el) return null;
      el.scrollIntoView({ block: "center", inline: "center" });
      const o = document.createElement("div");
      const r = el.getBoundingClientRect();
      o.setAttribute("style", `position:fixed;left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px;border:3px solid #e11;border-radius:4px;z-index:2147483647;pointer-events:none;box-shadow:0 0 0 3px rgba(255,255,255,.75)`);
      o.setAttribute("data-m3-repere", "1");
      document.body.appendChild(o);
      return { wh: Math.round(r.width) + "x" + Math.round(r.height), texte: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) };
    }, f.selecteur);
    // 12.11 : un re-rendu de React efface le repère entre le dessin et la photo (3 passes de suite sans
    // repère sur la même famille). On attend, on vérifie qu'il est encore là, et on le redessine sinon.
    await page.waitForTimeout(400);
    const redessine = await page.evaluate((sel) => {
      if (document.querySelector('[data-m3-repere="1"]')) return "présent";
      let el = null;
      try { el = document.querySelector(sel); } catch { el = null; }
      if (!el) { const m = String(sel).match(/\[data-anker="([^"]+)"\]/); if (m) el = document.querySelector(`[data-anker="${m[1]}"]`); }
      if (!el) return "élément disparu";
      el.scrollIntoView({ block: "center", inline: "center" });
      const r = el.getBoundingClientRect();
      const o = document.createElement("div");
      o.setAttribute("style", `position:fixed;left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px;border:3px solid #e11;border-radius:4px;z-index:2147483647;pointer-events:none;box-shadow:0 0 0 3px rgba(255,255,255,.75)`);
      o.setAttribute("data-m3-repere", "1");
      document.body.appendChild(o);
      return "redessiné";
    }, f.selecteur);
    const png = path.join(dossier, `${String(i + 1).padStart(2, "0")}-${f.critere.replace(/[^\w]/g, "")}-${vue}-${largeur}-${theme}.png`);
    await page.screenshot({ path: png });
    if (redessine !== "présent") console.log(`   repère : ${redessine}`);
    fiche.push({ rang: i + 1, critere: f.critere, selecteur: f.selecteur, cases: f.cases, ecran, largeur, theme, mesure: f.ou.mesure, trouve: !!vu, mesureVue: vu && vu.wh, png });
    console.log(`${i + 1}. ${f.critere} · ${ecran} ${largeur} ${theme} · ${vu ? "élément trouvé " + vu.wh : "ÉLÉMENT INTROUVABLE"} → ${png}`);
  } catch (e) {
    fiche.push({ rang: i + 1, critere: f.critere, selecteur: f.selecteur, cases: f.cases, ecran, largeur, theme, erreur: String(e.message || e).slice(0, 120) });
    console.log(`${i + 1}. ${f.critere} · ${ecran} — ERREUR ${String(e.message || e).slice(0, 80)}`);
  } finally { if (ctx) await ctx.close().catch(() => {}); }
}
fs.writeFileSync(path.join(dossier, "fiche.json"), JSON.stringify(fiche, null, 1) + "\n");
await browser.close(); await server.close();
globalThis.__M3_ERGEBNIS = { fremd };
