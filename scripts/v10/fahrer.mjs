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
import { nimmWennFrei, gib } from "./moteur/schleuse.mjs";

const BASE = "https://josan-cockpit.de";
let nav = null, page = null;

// LE NOM QUI TIENT L'ECLUSE. Unique par processus : deux mesureurs qui
// s'appelleraient tous deux « fahrer » se rendraient le verrou l'un de
// l'autre — c'est le vol de verrou deja paye une fois par la Porte, ou
// la sortie du second liberait la fenetre du premier.
const MOI = `fahrer-${process.pid}`;
let jetonChrome = false;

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
    // L'ECLUSE DU NAVIGATEUR (29.08, decision de Wilfrid). Six mesureurs
    // tournent toujours -- sa regle ne bouge pas -- mais un seul Chrome vit
    // a la fois. La machine a 7,2 Go ; six navigateurs n'y tiennent pas, et
    // le worker qui manque de memoire renonce a l'ecran pour lire du code :
    // NEUF rubriques ont ete rendues « vertes » ainsi, sans jamais avoir ete
    // jouees. On serialise donc le seul objet qui ne supporte pas d'etre six
    // fois la, et rien d'autre.
    //
    // SI L'ATTENTE EST TROP LONGUE, ON NE BLOQUE PAS (Wortlaut 186) : on
    // leve, avec un message que le worker doit deposer en konstat. Une
    // rubrique non jouee est un fait ouvert qui revient dans la file, jamais
    // un test vert -- c'est exactement ce que le registre exige desormais.
    const j = await nimmWennFrei("CHROME", MOI, { pollMs: 10000, maxWartenMs: 20 * 60000 });
    if (!j.genommen) {
      throw new Error("PAS PU MESURER A L'ECRAN : l'ecluse du navigateur est tenue depuis "
        + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}, et 20 min d'attente n'ont pas suffi. `
        + "Depose cette rubrique en art:'konstat' (elle reviendra dans la file), jamais en art:'bericht' : "
        + "elle n'a pas ete jouee.");
    }
    jetonChrome = true;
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

/** Le sol rendu du navigateur : a appeler a la fin du tick.
 *
 *  ET L'ECLUSE AVEC LUI (29.08). Un jeton garde apres la fermeture affame
 *  les cinq autres mesureurs pendant tout le plafond de 25 minutes. Il se
 *  rend donc ICI, et aussi a la mort du processus (voir plus bas) : un
 *  worker qui meurt au timeout ne doit pas emporter le navigateur de tout
 *  le monde. Le verrou orphelin finirait par se reprendre seul, mais 25
 *  minutes perdues sont 25 minutes perdues. */
export async function schliessen() {
  if (nav) { try { await nav.close(); } catch { /* deja fermee */ } }
  nav = null; page = null;
  if (jetonChrome) { gib("CHROME", MOI); jetonChrome = false; }
}

// LE JETON RENDU MEME QUAND LE TICK MEURT MAL. `exit` couvre la fin
// normale et la plupart des sorties ; les deux signaux couvrent le
// taskkill du superviseur. On ne ferme pas le navigateur ici (rien
// d'asynchrone ne survit a `exit`) : on rend le seul bien partage.
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { if (jetonChrome) { try { gib("CHROME", MOI); } catch { /* la maison a disparu */ } jetonChrome = false; } });
}
