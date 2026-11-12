// ============================================================
//  WORTLAUT 495 · LE MITARBEITER AU TELEPHONE, MESURE ET CAPTURE.
//
//    node scripts/handbuch/ma-495-messen.mjs <vorher|nachher> [--base http://localhost:5262]
//         [--breite 375x812] [--dsf 3] [--mid dorian-hellmann]
//
//  « sur ton tel l app a l air trop serrer et touffu » (le propriétaire, 08.10.2026).
//  Une seule session de Chrome (l ecluse CHROME de la maison), l app locale
//  par son harnais `?dev=ma&mid=<id>`, sept onglets, clair et sombre, une
//  capture par onglet et par theme a 375 x 812 (facteur 3), posees dans
//  docs/AUTOPILOT/MA-495/<phase>/. A cote, messung.json : la tete, la barre
//  du bas et chacun de ses onglets (boite, police, libelle coupe), les tailles
//  de police et interlignes en usage, les rembourrages des cartes, le nombre
//  d elements visibles dans le premier ecran, les cibles sous 44 px, les
//  contrastes texte sur fond. Les chiffres, pas une impression.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import process from "node:process";
import { nimmWennFrei, gib } from "../v10/moteur/schleuse.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const PHASE = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "vorher";
const BASE = arg("--base", "http://localhost:5262");
const [BW, BH] = arg("--breite", "375x812").split("x").map(Number);
const DSF = Number(arg("--dsf", "3"));
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = resolve(ICI, "../../docs/AUTOPILOT/MA-495", PHASE);
mkdirSync(OUT, { recursive: true });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const LADEN = /Wird geladen|Chargement|Loading/;
const demoMid = arg("--mid", (() => {
  try { const m = readFileSync(resolve(ICI, "../../src/lib/demoData.js"), "utf8").match(/mitarbeiter:\[[\s\S]*?id:"([^"]+)"/); return m ? m[1] : ""; } catch { return ""; }
})());

const MOI = `ma-495-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 20 * 60000 });
if (!j.genommen) { console.error("Ecluse CHROME non obtenue : " + (j.grund || "occupee")); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));

/** La mesure, dans la page. */
function messen(tab) {
  const W = innerWidth, H = innerHeight;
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
  const px = (v) => Math.round(parseFloat(v) * 10) / 10;
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: px(r.left), y: px(r.top), w: px(r.width), h: px(r.height) }; };
  const alle = [...document.querySelectorAll(".maapp *")].filter(vis);
  // 1. la tete
  const kopf = document.querySelector(".mahead");
  const tete = kopf ? { ...box(kopf), zeilen: [...kopf.querySelectorAll(".ma-gruss,.ma-name,.ma-sub")].filter(vis).map((e) => ({ k: name(e), fs: px(getComputedStyle(e).fontSize), lh: getComputedStyle(e).lineHeight, text: e.textContent.trim().slice(0, 40) })),
    gestes: [...kopf.querySelectorAll("button,.lang-sel,.av")].filter(vis).map((e) => ({ k: name(e), ...box(e) })) } : null;
  // 2. la barre du bas
  const bar = document.querySelector('[data-anker="ma-tabbar"]');
  const barre = bar ? { ...box(bar), pad: getComputedStyle(bar).padding, gap: getComputedStyle(bar).gap,
    onglets: [...bar.querySelectorAll("button")].map((b) => { const sp = b.querySelector("span"); const s = sp ? getComputedStyle(sp) : null; const svg = b.querySelector("svg");
      return { anker: b.getAttribute("data-anker"), ...box(b), fs: s ? px(s.fontSize) : null, fw: s ? s.fontWeight : null, ls: s ? s.letterSpacing : null,
        label: sp ? sp.textContent : "", labelW: sp ? px(sp.getBoundingClientRect().width) : null, coupe: sp ? sp.scrollWidth > sp.clientWidth + 1 : false,
        labelDehors: sp ? (sp.getBoundingClientRect().left < bar.getBoundingClientRect().left - 0.5 || sp.getBoundingClientRect().right > bar.getBoundingClientRect().right + 0.5) : false,
        svg: svg ? { w: px(svg.getBoundingClientRect().width), h: px(svg.getBoundingClientRect().height) } : null, pad: getComputedStyle(b).padding, on: b.classList.contains("on") }; }) } : null;
  // 3. la typographie en usage dans le contenu
  const inhalt = document.querySelector(".macontent") || document.body;
  const textes = [...inhalt.querySelectorAll("*")].filter((e) => vis(e) && [...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim().length > 1));
  const tailles = {}; const interlignes = {};
  for (const e of textes) { const s = getComputedStyle(e); const fs = px(s.fontSize); tailles[fs] = (tailles[fs] || 0) + 1;
    const lh = s.lineHeight === "normal" ? "normal" : (Math.round(parseFloat(s.lineHeight) / parseFloat(s.fontSize) * 100) / 100); interlignes[lh] = (interlignes[lh] || 0) + 1; }
  const sous12 = textes.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 12).map((e) => `${name(e)} ${px(getComputedStyle(e).fontSize)}`);
  // 4. les cartes et leurs rembourrages, leurs ombres, leurs bords
  const KARTEN = ".jd-band,.sec,.card,.mcard,.sm-mappe,.sm-s,.lma,.ze-zeile,.kf-item,.ma-mat-card,.antr-item,.ma-an-item,.prof-row,.uk-karte,.sm-zu,.bubble,.msg,.ma-mat-history-row";
  const karten = [...inhalt.querySelectorAll(KARTEN)].filter(vis).slice(0, 40).map((e) => { const s = getComputedStyle(e);
    return { k: name(e), ...box(e), pad: s.padding, border: s.borderTopWidth + " " + s.borderTopColor, radius: s.borderRadius, shadow: s.boxShadow === "none" ? "none" : s.boxShadow.slice(0, 60), bg: s.backgroundColor }; });
  const verschachtelt = [...inhalt.querySelectorAll(KARTEN)].filter(vis).filter((e) => { const s = getComputedStyle(e); const hatRand = s.borderTopWidth !== "0px" || s.boxShadow !== "none";
    if (!hatRand) return false; const p = e.parentElement && e.parentElement.closest(KARTEN); if (!p) return false; const ps = getComputedStyle(p); return ps.borderTopWidth !== "0px" || ps.boxShadow !== "none"; }).map(name);
  // 5. le premier ecran : ce qui est visible entre la tete et la barre
  const top = kopf ? kopf.getBoundingClientRect().bottom : 0, bottom = bar ? bar.getBoundingClientRect().top : H;
  const imSchirm = alle.filter((e) => { const r = e.getBoundingClientRect(); return r.top < bottom && r.bottom > top && inhalt.contains(e); });
  const texteImSchirm = textes.filter((e) => { const r = e.getBoundingClientRect(); return r.top < bottom && r.bottom > top; });
  const gestesImSchirm = imSchirm.filter((e) => e.matches("button,a[href],select,input:not([type=hidden]),textarea,[role=button],summary"));
  // 6. les cibles sous 44 px (gestes visibles de l app entiere)
  const ziele = alle.filter((e) => e.matches("button, a[href], select, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, [role=button], [role=tab], summary"));
  const kiste = (e) => { const l = e.closest("label"); return (l && l.contains(e) ? l : e).getBoundingClientRect(); };
  const klein = ziele.filter((e) => kiste(e).height < 43.5).map((e) => `${name(e)} ${Math.round(kiste(e).height)}`);
  // 7. les contrastes : encre du texte sur le premier fond opaque au-dessus
  const rgba = (t) => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(t || ""); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] } : null; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const fond = (e) => { for (let p = e; p; p = p.parentElement) { const c = rgba(getComputedStyle(p).backgroundColor); if (c && c.a >= 0.9) return c; } return null; };
  const kontraste = texteImSchirm.map((e) => { const c = rgba(getComputedStyle(e).color), b = fond(e); if (!c || !b) return null;
    const [h, l] = [lum(c), lum(b)].sort((x, y) => y - x); return { k: name(e), fs: px(getComputedStyle(e).fontSize), ratio: Math.round((h + 0.05) / (l + 0.05) * 100) / 100 }; }).filter(Boolean);
  const schwach = kontraste.filter((k) => k.ratio < 4.5);
  // 8. la coupe des textes
  const coupes = textes.filter((e) => { if (e.matches("input, textarea, select, option")) return false; if (e.scrollWidth <= e.clientWidth + 1 || e.clientWidth <= 2) return false;
    const s = getComputedStyle(e); return s.overflowX === "hidden" || s.overflowX === "clip" || s.textOverflow === "ellipsis"; }).map(name);
  return { tab, breite: W, hoehe: H, seite: document.documentElement.scrollHeight, hscroll: document.documentElement.scrollWidth > W + 1,
    tete, barre, tailles, interlignes, sous12: sous12.slice(0, 30), sous12N: sous12.length,
    karten, verschachtelt: verschachtelt.slice(0, 20), verschachteltN: verschachtelt.length,
    schirm: { von: px(top), bis: px(bottom), nutzhoehe: px(bottom - top), elemente: imSchirm.length, texte: texteImSchirm.length, gesten: gestesImSchirm.length },
    ziele: ziele.length, zieleUnter44: klein.length, zieleBsp: klein.slice(0, 20),
    kontrasteN: kontraste.length, schwach: schwach.slice(0, 20), schwachN: schwach.length, coupes: coupes.slice(0, 20), coupesN: coupes.length };
}

async function thema(page, th) {
  await page.evaluate((th) => { document.documentElement.dataset.theme = th; try { localStorage.setItem("josan-theme", th); } catch { /* confort */ } }, th);
  await warte(300);
}
async function bereit(page, sekunden = 15) {
  const t0 = Date.now();
  while (Date.now() - t0 < sekunden * 1000) {
    const ok = await page.evaluate((src) => { const c = document.querySelector(".macontent"); if (!c) return false; const t = c.textContent.replace(/\s+/g, " ").trim(); return t.length > 0 && !new RegExp(src).test(t.slice(0, 400)); }, LADEN.source).catch(() => false);
    if (ok) return true;
    await warte(400);
  }
  return false;
}

const ergebnis = { erzeugtAm: new Date().toISOString(), phase: PHASE, base: BASE, fenster: `${BW}x${BH}@${DSF}`, mid: demoMid, quelle: "scripts/handbuch/ma-495-messen.mjs", klausel: 495, zeilen: [] };
const profil = resolve(tmpdir(), "ma-495-chrome-" + process.pid);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: profil,
  args: ["--no-sandbox", "--disable-gpu", "--disable-extensions", "--hide-scrollbars", "--js-flags=--max-old-space-size=512"] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: BW, height: BH, isMobile: true, hasTouch: true, deviceScaleFactor: DSF });
  await page.goto(BASE + "/?dev=ma" + (demoMid ? "&mid=" + encodeURIComponent(demoMid) : ""), { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker^="ma-tab-"]', { timeout: 120000 });
  await warte(2500);
  const tabs = await page.$$eval('[data-anker^="ma-tab-"]', (a) => a.map((b) => b.getAttribute("data-anker")));
  for (const t of [...new Set(tabs)]) {
    await page.evaluate((t) => { const b = document.querySelector(`[data-anker="${t}"]`); if (b) b.click(); }, t);
    await warte(300);
    await bereit(page, 15);
    await warte(900);
    for (const th of ["light", "dark"]) {
      await thema(page, th);
      await page.evaluate(() => { scrollTo(0, 0); const c = document.querySelector(".macontent"); if (c) c.scrollTop = 0; });
      await warte(250);
      const m = await page.evaluate(messen, t).catch((e) => ({ tab: t, fehler: String(e.message || e).slice(0, 300) }));
      const z = { thema: th, ...m };
      ergebnis.zeilen.push(z);
      const kurz = t.replace("ma-tab-", "");
      await page.screenshot({ path: resolve(OUT, `${kurz}-${th}.png`) });
      console.log(`${th.padEnd(5)} ${kurz.padEnd(9)} tete ${z.tete ? z.tete.h : "-"} barre ${z.barre ? z.barre.h : "-"} coupes-onglets ${z.barre ? z.barre.onglets.filter((o) => o.coupe || o.labelDehors).length : "-"} <44 ${z.zieleUnter44}/${z.ziele} sous12 ${z.sous12N} schwach ${z.schwachN} elem ${z.schirm && z.schirm.elemente}`);
    }
  }
  await page.close();
} finally {
  await browser.close();
}
writeFileSync(resolve(OUT, "messung.json"), JSON.stringify(ergebnis, null, 1) + "\n");
console.log("ecrit", resolve(OUT, "messung.json"));
