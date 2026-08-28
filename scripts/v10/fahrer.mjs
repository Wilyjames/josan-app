// ============================================================
//  V10 · LE PILOTE D'ECRAN OFFICIEL (28.08) — deux economies mesurees,
//  et aucune fiabilite echangee contre elles.
//
//  AVANT, chaque tick reecrivait son pilote dans scripts/v10/tmp/ (qui
//  n'est meme pas versionne) et RELANCAIT Chrome a chaque script : sur
//  un tick qui touche trois ou quatre ecrans, c'etaient plusieurs
//  minutes de rechargement pur — l'app repart de zero, la session se
//  relit, les menus se refont.
//
//  ① UN SEUL NAVIGATEUR, garde ouvert pour tout le tick. `ecran()` rend
//     la meme page a chaque appel ; seul le premier paie le demarrage.
//  ② L'ATTENTE QUI ECOUTE, jamais un delai fixe. Un `attendre(2500)`
//     est faux DEUX FOIS : trop court pour `chefin` (menu de 400 lignes,
//     ~10 s a se rendre — mesure du 28.08, ma sonde a crie une
//     regression qui n'existait pas), et trop long pour tous les autres.
//     `stabil()` lit jusqu'a ce que l'ecran se TAISE : deux mesures
//     consecutives de meme longueur. Plus rapide ET plus sur.
//
//  Le profil vient de l'environnement (JOSAN_V10_PROFIL) : en pool,
//  chaque mesureur a son couloir et ne vole la session de personne.
// ============================================================
import puppeteer from "puppeteer-core";
import { chromePfad, profilPfad } from "./gemeinsam.mjs";

const BASE = "https://josan-cockpit.de";
let nav = null, page = null;

/** Le navigateur du tick : ouvert une fois, rendu ensuite. */
export async function ecran({ neu = false, viewport = { width: 1600, height: 1100 } } = {}) {
  if (page && !neu) return page;
  if (!nav) {
    nav = await puppeteer.launch({
      executablePath: chromePfad(), headless: "new",
      userDataDir: profilPfad(),
      args: ["--no-first-run", "--no-sandbox"], defaultViewport: viewport,
    });
    [page] = await nav.pages();
    page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
    page.on("pageerror", (e) => fehler.push("PAGEERROR " + String(e).slice(0, 300)));
  }
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await stabil(page);
  return page;
}

/** Les erreurs de console du tick — un ecran n'est jamais juge sans elles. */
export const fehler = [];

/** ATTENDRE QUE L'ECRAN SE TAISE : deux lectures consecutives de meme
 *  longueur, non nulle. Rend ce qu'il a attendu et ce qu'il a lu, pour
 *  que le tick puisse le DIRE au lieu de le supposer. Le `minMs` couvre
 *  l'ecran qui n'a pas encore commence a se rendre — sans lui, un corps
 *  vide serait « stable » a zero et on mesurerait le neant. */
export async function stabil(p = page, { maxS = 30, minMs = 800 } = {}) {
  const t0 = Date.now();
  await new Promise((r) => setTimeout(r, minMs));
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    const n = await p.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await new Promise((r) => setTimeout(r, 1000));
  }
  return { wartete_ms: Date.now() - t0, laenge: avant, ruhig: calme >= 2 };
}

/** Clique le premier element CLIQUABLE portant ce texte, puis attend que
 *  l'ecran se taise — jamais un delai fixe apres un clic. */
export async function klick(txt, { genau = false, p = page } = {}) {
  const ok = await p.evaluate((txt, genau) => {
    const els = [...document.querySelectorAll("button, a, [role=button], [role=tab], li, div[onclick], summary, label")]
      .filter((e) => {
        const t = (e.innerText || e.textContent || "").trim();
        return t && (genau ? t === txt : t.includes(txt));
      })
      .sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" });
    els[0].click();
    return true;
  }, txt, genau);
  if (ok) await stabil(p);
  return ok;
}

/** Le texte reellement rendu, en entier — JAMAIS tronque (28.08 : une
 *  lecture des 4000 premiers signes faisait passer le menu de `master`
 *  pour vide, et la sonde criait une regression inexistante). */
export const text = (p = page) => p.evaluate(() => document.body.innerText);

export const bild = (datei, p = page) => p.screenshot({ path: datei, type: "jpeg", quality: 70 });

/** Le sol rendu du navigateur : a appeler a la fin du tick. */
export async function schliessen() {
  if (nav) { try { await nav.close(); } catch { /* deja fermee */ } }
  nav = null; page = null;
}
