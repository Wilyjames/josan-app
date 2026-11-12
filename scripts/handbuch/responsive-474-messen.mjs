// ============================================================
//  WORTLAUT 474 · LE RELEVÉ DU TÉLÉPHONE EN PORTRAIT, ÉCRAN PAR ÉCRAN.
//
//    node scripts/handbuch/responsive-474-messen.mjs <phase> [--base http://localhost:5253]
//         [--nur plan,lage] [--breiten 360x740,375x812,412x915]
//
//  « L application n est pas responsive lorsque le  telephone est en mode
//  vertical.. » (le propriétaire, 08.10.2026, 4 h 12). Une seule session de Chrome
//  (l'écluse CHROME de la maison), l'app locale par son harnais `?dev=dispo` :
//  chaque tuile de « Profil wählen » (son écran d'arrivée), chaque entrée du
//  menu (une fois par vue : la première tuile qui la porte la mesure), puis
//  `?dev=ma&mid=<id>` et chaque onglet du Mitarbeiter. Trois largeurs de
//  téléphone en portrait, clair et sombre.
//
//  Ce qu'on relève, dans le DOM et rien d'autre :
//   · hscroll : la page défile en largeur (scrollWidth > innerWidth), et les
//     éléments qui dépassent le bord droit hors d'un défileur ;
//   · cibles : les gestes visibles de moins de 44 px de haut ;
//   · coupes : les textes tronqués (scrollWidth > clientWidth, sans title) ;
//   · panneaux : les panneaux de bureau dépliés (.geld-banner.reihe, .pa2)
//     hors de la rangée des dépliants, et au Wochenplan ceux qui passent
//     AVANT la grille, avec la hauteur à laquelle la grille commence ;
//   · aplats : les gestes à fond doré plein (aplat ou dégradé d'or).
//  Aucune capture n'entre dans un document : les chiffres suffisent. Les
//  captures du Wochenplan (pour l'œil de l'agent) vont au dossier temporaire.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import process from "node:process";
import { nimmWennFrei, gib } from "../v10/moteur/schleuse.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const PHASE = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "apres";
const BASE = arg("--base", "http://localhost:5253");
const NUR = (arg("--nur", "") || "").split(",").filter(Boolean);
const BREITEN = (arg("--breiten", "360x740,375x812,412x915")).split(",").map((s) => s.split("x").map(Number));
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = resolve(ICI, "../../docs/AUTOPILOT/RESPONSIVE-474", PHASE);
const SHOTS = join(tmpdir(), "responsive-474-" + PHASE);
mkdirSync(OUT, { recursive: true });
mkdirSync(SHOTS, { recursive: true });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const LADEN = /Wird geladen|Chargement|Loading/;

const MOI = `responsive-474-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 20 * 60000 });
if (!j.genommen) { console.error("Écluse CHROME non obtenue : " + (j.grund || "occupée")); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));

/** La mesure, dans la page. */
function messen(vue) {
  const W = innerWidth;
  const vis = (e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(e);
    if (s.visibility === "hidden" || s.display === "none" || +s.opacity === 0) return false;
    if (e.closest("details:not([open]) > :not(summary)")) return false;
    return true;
  };
  const name = (e) => e.tagName.toLowerCase()
    + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "")
    + (e.getAttribute("data-anker") ? `[${e.getAttribute("data-anker")}]` : "");
  const zaehle = (liste, n = 8) => { const m = {}; for (const k of liste) m[k] = (m[k] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n); };
  const HORS = ".side:not(.open) *, .pa2-koerper:not(.pa2-auf) *, [aria-hidden=true] *";
  const alle = [...document.querySelectorAll("body *")].filter((e) => !e.matches(HORS) && vis(e));
  // 1. la largeur
  const inScroller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const ox = getComputedStyle(p).overflowX; if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") return true; } return false; };
  const fixe = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { if (getComputedStyle(p).position === "fixed") return true; } return false; };
  const dehors = alle.filter((e) => { const r = e.getBoundingClientRect(); return r.right > W + 1 && !inScroller(e) && !fixe(e); });
  // 2. les cibles
  const ziele = alle.filter((e) => e.matches("button, a[href], select, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, [role=button], [role=tab], summary"));
  const kiste = (e) => { const l = e.closest("label"); return (l && l.contains(e) ? l : e).getBoundingClientRect(); };
  const klein = ziele.filter((e) => kiste(e).height < 43.5);
  // 3. les coupes : un texte qui dépasse sa boîte et que rien ne dit en entier
  const mitText = alle.filter((e) => [...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim().length > 1));
  const coupes = mitText.filter((e) => {
    if (e.matches("input, textarea, select, option")) return false;
    if (e.scrollWidth <= e.clientWidth + 1 || e.clientWidth <= 2) return false;
    const s = getComputedStyle(e);
    if (!(s.overflowX === "hidden" || s.overflowX === "clip" || s.textOverflow === "ellipsis")) return false;
    if (e.closest("[title]")) return false;
    return true;
  });
  // 4. les panneaux de bureau dépliés
  const panneaux = alle.filter((e) => e.matches(".geld-banner.reihe, .pa2:not(.pa2-zeile)") && !e.closest(".dispo-falte"));
  const raster = document.querySelector(".wm");
  const rasterTop = raster && vis(raster) ? Math.round(raster.getBoundingClientRect().top + scrollY) : null;
  // 502 (08.10.2026) : la rangée des dépliants, repliée, vit AU-DESSUS de la
  // grille par ordre de le propriétaire (338, 344) ; seul un panneau DÉPLIÉ hors de
  // la rangée compte encore comme « avant la grille ».
  const avant = rasterTop == null ? [] : [...document.querySelectorAll(".geld-banner, .pa2, .jd-band, .card.ja")]
    .filter((e) => vis(e) && !e.closest(".dispo-falten") && e.getBoundingClientRect().top + scrollY < rasterTop);
  // 5. les aplats d'or : un geste dont le fond est doré plein
  const gold = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 40) return false; let h; const d = mx - mn;
    if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360;
    return h >= 28 && h <= 55 && mx > 120; };
  const rgbs = (t) => [...String(t).matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)].map((m) => ({ r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] }));
  const aplats = ziele.filter((e) => {
    const s = getComputedStyle(e);
    const bg = rgbs(s.backgroundColor)[0];
    if (bg && bg.a > 0.85 && gold(bg.r, bg.g, bg.b)) return true;
    const im = rgbs(s.backgroundImage);
    return im.length > 0 && im.every((c) => c.a > 0.85 && gold(c.r, c.g, c.b));
  });
  return {
    vue, breite: W, hoehe: innerHeight, seite: document.documentElement.scrollHeight,
    hscroll: document.documentElement.scrollWidth > W + 1, scrollWidth: document.documentElement.scrollWidth,
    dehors: dehors.length, dehorsBsp: zaehle(dehors.map(name), 6),
    ziele: ziele.length, zieleUnter44: klein.length, zieleBsp: zaehle(klein.map((e) => `${name(e)} ${Math.round(kiste(e).height)}`), 8),
    coupes: coupes.length, coupesBsp: zaehle(coupes.map(name), 6),
    panneaux: panneaux.length, panneauxBsp: zaehle(panneaux.map(name), 6),
    rasterTop, avantRaster: avant.length, avantRasterBsp: zaehle(avant.map(name), 8),
    falten: document.querySelectorAll(".dispo-falte, .pa2-zeile").length,
    aplats: aplats.length, aplatsBsp: zaehle(aplats.map(name), 6),
  };
}

async function thema(page, th) {
  await page.evaluate((th) => {
    document.documentElement.dataset.theme = th;
    try { localStorage.setItem("josan-theme", th); } catch { /* le stockage est un confort */ }
  }, th);
  await warte(250);
}

async function bereit(page, sekunden = 15, sel = ".content, .macontent") {
  const t0 = Date.now();
  while (Date.now() - t0 < sekunden * 1000) {
    const ok = await page.evaluate((sel, src) => {
      const c = document.querySelector(sel); if (!c) return false;
      const t = c.textContent.replace(/\s+/g, " ").trim();
      return t.length > 0 && !new RegExp(src).test(t.slice(0, 400));
    }, sel, LADEN.source).catch(() => false);
    if (ok) return true;
    await warte(400);
  }
  return false;
}

const ergebnis = { erzeugtAm: new Date().toISOString(), phase: PHASE, base: BASE, quelle: "scripts/handbuch/responsive-474-messen.mjs", klausel: 474, zeilen: [] };
const demoMid = (() => { try { const m = readFileSync(resolve(ICI, "../../src/lib/demoData.js"), "utf8").match(/mitarbeiter:\[[\s\S]*?id:"([^"]+)"/); return m ? m[1] : ""; } catch { return ""; } })();

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-extensions", "--js-flags=--max-old-space-size=512"] });
try {
  for (const [bw, bh] of BREITEN) {
    const page = await browser.newPage();
    await page.setViewport({ width: bw, height: bh, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const notiere = async (wer, vue, label) => {
      for (const th of ["light", "dark"]) {
        await thema(page, th);
        await page.evaluate(() => scrollTo(0, 0));
        await warte(200);
        const m = await page.evaluate(messen, vue).catch((e) => ({ vue, fehler: String(e.message || e).slice(0, 200) }));
        const z = { profil: wer, vue, label, fenster: `${bw}x${bh}`, thema: th, ...m };
        ergebnis.zeilen.push(z);
        console.log(`${z.fenster} ${th.padEnd(5)} ${String(wer).slice(0, 14).padEnd(14)} ${String(vue).padEnd(16)} h${z.hscroll ? "!" : "."} dehors ${z.dehors} <44 ${z.zieleUnter44}/${z.ziele} coupes ${z.coupes} pann ${z.panneaux} avant ${z.avantRaster} raster ${z.rasterTop} aplats ${z.aplats}`);
        if (vue === "plan") {
          try { await page.screenshot({ path: join(SHOTS, `plan-${bw}-${th}.png`) }); } catch { /* l'œil, pas la preuve */ }
        }
      }
    };
    // 1. les tuiles du choix de profil, puis les entrées du menu
    await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
    await page.waitForSelector(".pw-tile, [data-view]", { timeout: 120000 }).catch(() => {});
    await warte(2000);
    const kacheln = await page.$$eval(".pw-tile .pw-role", (a) => a.map((e) => e.textContent.trim()));
    const gesehen = new Set();
    for (let ki = 0; ki < Math.max(1, kacheln.length); ki++) {
      await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForSelector(".pw-tile, .side-wechsel, [data-view]", { timeout: 60000 }).catch(() => {});
      await warte(800);
      if (!(await page.$(".pw-tile"))) {
        const k = await page.$(".side-wechsel");
        if (k) { await k.evaluate((e) => e.click()); await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {}); }
      }
      const tiles = await page.$$(".pw-tile");
      const wer = kacheln[ki] || "(sans tuile)";
      if (tiles[ki]) await tiles[ki].evaluate((e) => e.click());
      await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
      await bereit(page, 20);
      await warte(800);
      const ankunft = await page.evaluate(() => { const a = document.querySelector(".side-grp-items [data-view].on, .side-grp-items [data-view][aria-current]"); return a ? a.getAttribute("data-view") : "(arrivee)"; });
      if (!NUR.length || NUR.includes("arrivee")) await notiere(wer, "arrivee:" + ankunft, "arrivée");
      const eintraege = await page.$$eval(".side-grp-items [data-view]", (a) => a.map((e) => ({ id: e.getAttribute("data-view"), label: (e.getAttribute("aria-label") || e.textContent).replace(/\s+/g, " ").trim().slice(0, 40) })));
      for (const e of eintraege) {
        if (gesehen.has(e.id)) continue;
        if (NUR.length && !NUR.includes(e.id)) continue;
        gesehen.add(e.id);
        const ok = await page.evaluate((id) => { const b = document.querySelector(`.side-grp-items [data-view="${id}"]`); if (!b) return false; b.click(); return true; }, e.id);
        if (!ok) continue;
        await warte(300);
        await bereit(page, 15);
        await warte(e.id === "plan" ? 1800 : 700);
        await notiere(wer, e.id, e.label);
      }
    }
    // 2. le Mitarbeiter et ses onglets
    if (!NUR.length || NUR.includes("ma")) {
      await page.goto(BASE + "/?dev=ma" + (demoMid ? "&mid=" + encodeURIComponent(demoMid) : ""), { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForSelector('[data-anker^="ma-tab-"], .macontent', { timeout: 60000 }).catch(() => {});
      await warte(2500);
      const tabs = await page.$$eval('[data-anker^="ma-tab-"]', (a) => a.map((b) => b.getAttribute("data-anker")));
      for (const t of [...new Set(tabs)]) {
        await page.evaluate((t) => { const b = document.querySelector(`[data-anker="${t}"]`); if (b) b.click(); }, t);
        await warte(300);
        await bereit(page, 15, ".macontent, .content");
        await warte(700);
        await notiere("mitarbeiter", t, t);
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}

// La somme, par largeur et thème, puis par écran.
const summe = {};
for (const z of ergebnis.zeilen) {
  const k = `${z.fenster} ${z.thema}`;
  const s = summe[k] || (summe[k] = { ecrans: 0, hscroll: 0, dehors: 0, zieleUnter44: 0, coupes: 0, panneaux: 0, avantRaster: 0, aplats: 0 });
  s.ecrans++; if (z.hscroll) s.hscroll++;
  for (const f of ["dehors", "zieleUnter44", "coupes", "panneaux", "avantRaster", "aplats"]) s[f] += z[f] || 0;
}
ergebnis.summe = summe;
writeFileSync(resolve(OUT, "messung.json"), JSON.stringify(ergebnis, null, 1) + "\n");
console.log("\nSUMME", JSON.stringify(summe, null, 1));
console.log("écrit", resolve(OUT, "messung.json"));
