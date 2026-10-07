// ============================================================
//  WORTLAUT 442 et 443 · LA MESURE DES CORPS DEFILANTS.
//
//    JOSAN_URL=http://localhost:5225 node scripts/handbuch/scroll-442-messen.mjs
//
//  Un seul Chrome, une seule passe (la RAM est comptee). Pour chaque
//  largeur (1280 x 900, 375 x 812) et chaque theme (clair, sombre) : la
//  demo, l Administrateur, puis Lage, Entscheidungen, Josan-Assistent (trois
//  exemples poses pour faire naitre des blocs de faits), Wochenplan et
//  Verlauf. Chaque corps de l inventaire est releve APRES (la feuille telle
//  quelle) puis AVANT (le bloc WORTLAUT 442 et 443 retire de la feuille dans
//  la page, sans recharger) : hauteur rendue, scrollHeight, max-height
//  calcule. Le debordement horizontal de la page est releve aussi.
//  Les cliches passent par le masque des noms de la maison.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { demo, thema, ansicht, klick, NAMEN_MASKE } from "./revue-premium-30-09.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/AUTOPILOT/SCROLL-442");
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const KOERPER = [".jd-band .jd-liste", ".lage-liste", ".kp>.kp-liste", ".ef-liste", ".nc-body", ".vlf-koerper",
  ".jaa-liste", ".ja-karten", ".ja-namen", ".ja-liste", ".kat-liste", ".wb-liste", ".pa2-koerper", ".tbl-wrap",
  ".mat-engpass-grid", ".dg-err-liste", ".dka-liste", ".dka-versionen"];
const SCHIRME = ["lage", "entscheidungen", "assistent", "plan", "verlauf", "material", "diagnose"];
const MASSE = [{ n: "bureau", w: 1280, h: 900, mobile: false }, { n: "telephone", w: 375, h: 812, mobile: true }];

function lesen(sels) {
  const out = { hscroll: document.documentElement.scrollWidth > innerWidth + 1, koerper: {} };
  for (const s of sels) {
    const el = [...document.querySelectorAll(s)].filter((e) => e.offsetParent !== null);
    if (!el.length) continue;
    out.koerper[s] = el.map((e) => ({ h: Math.round(e.getBoundingClientRect().height), sh: e.scrollHeight,
      max: getComputedStyle(e).maxHeight, oy: getComputedStyle(e).overflowY,
      hx: e.scrollWidth > e.clientWidth + 1 }));
  }
  return out;
}

function blocRetirer() {
  let n = 0;
  for (const st of document.querySelectorAll("style")) {
    const t = st.textContent;
    const i = t.indexOf("WORTLAUT 442 et 443 . 07.10.2026");
    const f = t.indexOf("/* ---- fin WORTLAUT 442 et 443 ---- */");
    if (i < 0 || f < 0) continue;
    const debut = t.lastIndexOf("/*", i);
    st.textContent = t.slice(0, debut) + t.slice(f);
    n++;
  }
  return n;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new",
    args: ["--no-sandbox", "--disable-gpu", "--disable-extensions", "--js-flags=--max-old-space-size=512"] });
  const ergebnis = {};
  try {
    const page = await browser.newPage();
    for (const m of MASSE) {
      for (const th of ["light", "dark"]) {
        await page.setViewport({ width: m.w, height: m.h, isMobile: m.mobile, hasTouch: m.mobile, deviceScaleFactor: 1 });
        await demo(page);
        await thema(page, th);
        for (const s of SCHIRME) {
          const key = `${m.n}-${th}-${s}`;
          const ok = await ansicht(page, s);
          if (!ok) { ergebnis[key] = { fehlt: "porte introuvable" }; continue; }
          if (s === "assistent") {
            for (let i = 0; i < 3; i++) {
              await page.evaluate((k) => { const b = document.querySelectorAll('[data-anker="assistent.beispiel"]')[k]; if (b) b.click(); }, i);
              await sleep(900);
            }
          }
          await sleep(600);
          const nachher = await page.evaluate(lesen, KOERPER);
          if (th === "light" || s === "lage") {
            await page.evaluate(NAMEN_MASKE).catch(() => {});
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.screenshot({ path: resolve(OUT, `${key}.png`) });
          }
          await page.evaluate(blocRetirer);
          await sleep(300);
          const vorher = await page.evaluate(lesen, KOERPER);
          ergebnis[key] = { vorher, nachher };
          // le bloc revient au prochain chargement : on recharge l ecran
          await demo(page);
          await thema(page, th);
        }
      }
    }
  } finally {
    await browser.close();
  }
  writeFileSync(resolve(OUT, "mesures.json"), JSON.stringify(ergebnis, null, 1));
  console.log("ecrit", resolve(OUT, "mesures.json"));
}

main().catch((e) => { console.error(e); process.exit(1); });
