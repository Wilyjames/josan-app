// ============================================================
//  WORTLAUT 454 · 08.10.2026 — LE SYSTÈME DES DOSSIERS, MESURÉ AU NAVIGATEUR.
//
//    JOSAN_URL=http://localhost:5235 node scripts/handbuch/dossier-454-messen.mjs
//
//  Une seule session de Chrome sans tête, démo locale (?dev=dispo), tuile
//  Administrator. Le chemin de le propriétaire : la Lage, « Dossier öffnen », le
//  dossier, ses gestes (chacun avec son oui), puis la liste des dossiers et
//  ses trois piles. À 375 x 812 et 1280 x 900, clair et sombre.
//
//  CE QUI SE MESURE, DANS LE DOM : l'adresse (le dossier et la liste ont la
//  leur), les ancres présentes, le défilement horizontal de la page, les
//  cibles sous 44 px au téléphone dans le tiroir, et qu'aucun écran ne soit
//  vide. CE QUI SE PHOTOGRAPHIE : sous le masque de la maison, et SANS AUCUN
//  NOM DE PERSONNE (clause 427 : huit clichés retirés pour des noms de la
//  démo à l'arrière-plan) : le voile devient opaque, les noms sont couverts.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { demo, thema, klick, da, NAMEN_MASKE } from "./revue-premium-30-09.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = resolve(ICI, "../../docs/AUTOPILOT/DOSSIER-454");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const OHNE_NAMEN = `
body.shot .jd-tiroir-schleier{background:var(--grund)!important;opacity:1!important}
body.shot .ds-name,body.shot .dl-namen,body.shot .lage-gruss,body.shot .ds-wortlaut,body.shot .ds-paare dd,
body.shot .ds-grund,body.shot .ds-marken .ds-name{color:transparent!important;text-shadow:none!important;
 background:var(--flaeche-tief)!important;border-radius:4px}
body.shot .ds-name *,body.shot .dl-namen *{visibility:hidden!important}
`;

const BREITEN = [{ w: 375, h: 812, name: "telefon" }, { w: 1280, h: 900, name: "buero" }];
const THEMEN = [{ name: "hell", attr: "light" }, { name: "dunkel", attr: "dark" }];

async function knipsen(page, datei) {
  await sleep(400);
  await page.evaluate(() => document.body.classList.add("shot"));
  await page.evaluate(NAMEN_MASKE).catch(() => 0);
  await page.screenshot({ path: resolve(OUT, datei), type: "png" });
  await page.evaluate(() => document.body.classList.remove("shot"));
}

/** Ce que le DOM dit, au moment où l'on regarde. */
async function messen(page, wurzelAnker) {
  return page.evaluate((wurzelAnker) => {
    const w = document.querySelector(`[data-anker="${wurzelAnker}"]`);
    const out = { pfad: location.pathname, hscroll: document.documentElement.scrollWidth > innerWidth };
    if (!w) return { ...out, fehlt: true };
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
    const anker = [...new Set([...w.querySelectorAll("[data-anker]")].map((e) => e.dataset.anker))];
    const ziele = [...w.querySelectorAll("button, select, input, textarea, a[href]")].filter(vis);
    const kiste = (e) => { const l = e.closest("label"); return (l && l.contains(e) ? l : e).getBoundingClientRect(); };
    const klein = ziele.filter((e) => kiste(e).height < 43.5)
      .map((e) => `${(e.dataset.anker || e.className || e.tagName).toString().slice(0, 40)} ${Math.round(kiste(e).height)}px`);
    const ueber = [...w.querySelectorAll("*")].filter((e) => vis(e) && e.scrollWidth > e.clientWidth + 1
      && !["auto", "scroll"].includes(getComputedStyle(e).overflowX) && !e.matches("input,textarea,select")).length;
    return { ...out, anker, texte: (w.innerText || "").trim().length, klein, ueberlauf: ueber,
      hoehe: Math.round(w.getBoundingClientRect().height) };
  }, wurzelAnker);
}

async function geste(page, art, felder = {}, ohneErledigen = false) {
  if (!(await klick(page, { sel: `[data-anker="dossier.geste"][data-geste="${art}"]` }))) return `geste ${art} introuvable`;
  await sleep(300);
  if (!(await da(page, '[data-anker="dossier.bestaetigung"]', 3000))) return "la question ne s'ouvre pas";
  // AVANT le oui, rien n'est écrit : la question est ouverte, le dossier n'a pas bougé.
  for (const [sel, wert] of Object.entries(felder)) {
    await page.evaluate(({ sel, wert }) => {
      const e = document.querySelector(`[data-anker="dossier.bestaetigung"] ${sel}`);
      if (!e) return;
      const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(e, wert);
      e.dispatchEvent(new Event("input", { bubbles: true }));
    }, { sel, wert });
  }
  if (ohneErledigen) {
    await page.evaluate(() => { const c = document.querySelector('[data-anker="dossier.bestaetigung"] input[type=checkbox]'); if (c && c.checked) c.click(); });
  }
  await sleep(200);
  await klick(page, { anker: "dossier.ja" });
  for (let i = 0; i < 30; i++) {
    await sleep(300);
    const q = await page.evaluate(() => { const e = document.querySelector('[data-anker="dossier.quittung"]'); return e ? e.className + "|" + e.innerText : null; });
    if (q) return q.includes("ds-quittung-ok") ? true : `refus : ${q.split("|")[1]}`;
  }
  return "aucune quittance";
}

const bericht = { start: new Date().toISOString(), messungen: [], gesten: [] };
const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new",
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"] });
try {
  for (const b of BREITEN) {
    const page = await browser.newPage();
    await page.setViewport({ width: b.w, height: b.h, deviceScaleFactor: 1, isMobile: b.w < 500, hasTouch: b.w < 500 });
    await demo(page, "?dev=dispo");
    await page.addStyleTag({ content: OHNE_NAMEN });
    // La Lage.
    await klick(page, { sel: '[data-view="lage"]' });
    await sleep(1500);
    if (!(await da(page, '[data-anker="lage.schirm"]', 15000))) { bericht.messungen.push({ breite: b.w, fehler: "Lage introuvable" }); continue; }
    bericht.messungen.push({ breite: b.w, schirm: "lage", ...(await messen(page, "lage.dossiers")) });
    // « Dossier öffnen » : déplier le premier « Warum ? » de la Lage, puis le bouton.
    let offen = false;
    for (let h = 0; h < 4 && !offen; h++) {
      await page.evaluate((h) => { const t = document.querySelectorAll('[data-anker="lage.horizont"]')[h]; if (t) t.click(); }, h);
      await sleep(500);
      if (await klick(page, { anker: "josan-warum", in: '[data-anker="lage.horizonte"]' })) {
        await sleep(400);
        offen = await klick(page, { anker: "josan-dossier", in: '[data-anker="lage.horizonte"]' });
      }
    }
    if (!offen) { bericht.messungen.push({ breite: b.w, fehler: "« Dossier öffnen » introuvable" }); continue; }
    await da(page, '[data-anker="dossier.zustand"]', 15000);
    await sleep(800);
    const m1 = await messen(page, "dossier.tor");
    bericht.messungen.push({ breite: b.w, schirm: "dossier-offen", ...m1 });
    for (const t of THEMEN) { await thema(page, t.attr); await knipsen(page, `dossier-offen_${b.w}_${t.name}.png`); }
    await thema(page, "light");
    // Les gestes, une fois, au bureau : décider d'abord une note (le dossier reste
    // ouvert), puis reporter, puis rouvrir, puis décider et fermer.
    if (b.w === 1280) {
      bericht.gesten.push({ art: "entscheiden (ohne erledigen)",
        r: await geste(page, "entscheiden", { textarea: "Lieferant angerufen, Rückruf heute (Messung 454)" }, true) });
      bericht.messungen.push({ breite: b.w, schirm: "dossier-nach-notiz", stand: await page.evaluate(() =>
        (document.querySelector(".ds-stand-chip") || {}).className || null) });
      await sleep(800);
      bericht.gesten.push({ art: "aufschieben", r: await geste(page, "aufschieben", { textarea: "Rückruf abwarten (Messung 454)" }) });
      await sleep(1200);
      bericht.messungen.push({ breite: b.w, schirm: "dossier-aufgeschoben", ...(await messen(page, "dossier.tor")) });
      for (const t of THEMEN) { await thema(page, t.attr); await knipsen(page, `dossier-aufgeschoben_${b.w}_${t.name}.png`); }
      await thema(page, "light");
      bericht.gesten.push({ art: "wieder öffnen", r: await geste(page, "wieder", { textarea: "Rückruf kam früher (Messung 454)" }) });
      await sleep(1200);
      bericht.gesten.push({ art: "entscheiden (erledigen)", r: await geste(page, "entscheiden", { textarea: "Material kommt direkt zur Baustelle (Messung 454)" }) });
      await sleep(1500);
      bericht.messungen.push({ breite: b.w, schirm: "dossier-erledigt", ...(await messen(page, "dossier.tor")) });
      for (const t of THEMEN) { await thema(page, t.attr); await knipsen(page, `dossier-erledigt_${b.w}_${t.name}.png`); }
      await thema(page, "light");
    }
    // La liste des dossiers, par le bouton du tiroir.
    await klick(page, { anker: "dossier.zur-liste", in: ".jd-tiroir-kopf" });
    await da(page, '[data-anker="dossiers.schirm"]', 8000);
    await sleep(800);
    for (const stapel of ["offen", "erledigt"]) {
      await klick(page, { sel: `[data-anker="dossiers.reiter"][data-stapel="${stapel}"]` });
      await sleep(600);
      bericht.messungen.push({ breite: b.w, schirm: `liste-${stapel}`, ...(await messen(page, "dossiers.tor")) });
      for (const t of THEMEN) { await thema(page, t.attr); await knipsen(page, `liste-${stapel}_${b.w}_${t.name}.png`); }
      await thema(page, "light");
    }
    // Retour : la liste se referme, l'adresse revient à la Lage.
    await page.goBack().catch(() => {});
    await sleep(1200);
    bericht.messungen.push({ breite: b.w, schirm: "retour", pfad: await page.evaluate(() => location.pathname) });
    await page.close();
  }
} finally {
  await browser.close();
}
bericht.ende = new Date().toISOString();
writeFileSync(resolve(OUT, "messung.json"), JSON.stringify(bericht, null, 1));
console.log(JSON.stringify(bericht, null, 1));
