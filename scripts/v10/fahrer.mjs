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
import { chromePfad, profilPfad, menueBereit } from "./gemeinsam.mjs";

const BASE = "https://josan-cockpit.de";
let nav = null, page = null;

/** Le navigateur du tick : ouvert une fois, rendu ensuite.
 *
 *  28.08, geste 2 : le premier chargement passe par « WIRD GELADEN » (texte
 *  fixe pendant plusieurs secondes — `stabil()` seul le prend a tort pour
 *  calme) PUIS, sur un compte a plusieurs roles, par la porte « Profil
 *  wahlen » (des <button class="pw-tile">, jamais un div[onclick] — hors
 *  du vocabulaire de `klick()`). Sans ce geste, `ecran()` rendait cette
 *  porte fermee a TOUT tick lance sur le profil administrator/master de
 *  la campagne. `menueBereit` (gemeinsam.mjs, deja eprouve par les sondes
 *  SCHIRM) attend le menu et traverse la porte elle-meme si necessaire. */
export async function ecran({ neu = false, viewport = { width: 1600, height: 1100 }, profil = "Administrator" } = {}) {
  if (page && !neu) return page;
  if (!nav) {
    nav = await puppeteer.launch({
      executablePath: chromePfad(), headless: "new",
      userDataDir: profilPfad(),
      args: ["--no-first-run", "--no-sandbox",
      // 29.08 — un couloir est JETABLE : il ne doit rien telecharger ni
      // rien garder. Sans ces drapeaux il gonflait a 100 Mo par mesure.
      "--disable-gpu", "--disable-component-update", "--disk-cache-size=1", "--media-cache-size=1", "--disable-features=OptimizationHints,MediaRouter"], defaultViewport: viewport,
    });
    [page] = await nav.pages();
    page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
    page.on("pageerror", (e) => fehler.push("PAGEERROR " + String(e).slice(0, 300)));
  }
  // `menueBereit` decide sur « pas de side-nav = ecran de choix » — vrai
  // pendant DEUX ecrans distincts et successifs : le splash « WIRD
  // GELADEN » (texte fixe, hors de la portee de `stabil()`), PUIS une
  // interruption « Profil wird geladen » ou les tuiles <button.pw-tile>
  // n'existent pas ENCORE. Un clic tente pendant ce deuxieme creux ne
  // trouve rien, `klickText` rend false sans bruit, et `menueBereit`
  // attend ensuite 45 s un menu qui ne viendra jamais. On attend donc le
  // FAIT (le menu est deja la, OU au moins une tuile de profil existe)
  // avant de lui confier le clic.
  //
  // 29.08 (tick de jugement R07/K-0090) — LE SPLASH QUI NE FINIT JAMAIS.
  // Mesure : la sonde A10 est morte sur « session absente » alors que le
  // jeton du profil etait VIVANT (sitzung-diagnose : « lebt:true, jeton
  // encore valide ») ; trois lectures successives a quatre secondes
  // d'intervalle rendaient toutes « JOSAN | COCKPIT | WIRD GELADEN », et
  // un SECOND `goto` rendait le menu entier dans la seconde. Attendre
  // plus longtemps n'y change rien : ce n'est pas de la lenteur, c'est un
  // chargement MORT — le meme piege que le port ouvert qui ne prouve pas
  // un navigateur vivant. On RECHARGE, jusqu'a trois fois.
  let bereit = false;
  for (let versuch = 0; versuch < 3 && !bereit; versuch++) {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
    for (let i = 0; i < 40; i++) {
      const pret = await page.evaluate(() => {
        const t = document.body.innerText || "";
        if (t.includes("WIRD GELADEN")) return false;
        return !!document.querySelector(".side-nav") || !!document.querySelector("button.pw-tile");
      }).catch(() => false);
      if (pret) { bereit = true; break; }
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  await menueBereit(page, 45, profil);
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
