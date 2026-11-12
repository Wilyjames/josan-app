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
//
//  ── MISE A JOUR 03.09.2026 (nuit des agents) ─────────────────────────
//  Ce que la nuit a appris a l'INSTRUMENT, et que ce pilote applique :
//  · 32 agents de mesure ont rapporte 245 defauts (73 graves confirmes,
//    K-1452..K-1524 ; dossier des regles K-1525 clos par K-1542, toutes
//    recommandations retenues). Les tests des agents s'appellent
//    src/**/__tests__/agenten-<territoire>-*.test.js et prouvent un defaut
//    par `it.fails(...)` : la suite compte donc des « expected fail » qui
//    NE SONT PAS des rouges — qui lit un bilan vitest doit les soustraire.
//  · AUCUNE DATE EN DUR ICI, et il ne doit jamais y en avoir : ce pilote
//    ne connait ni mois ni jour. Une sonde qui parle du « mois courant »
//    le lit a l'horloge (banc v10.keine-sonde-friert-ein-datum-ein), et
//    une sonde du Lohn CHOISIT SON MOIS AVANT DE LIRE, par
//    scripts/v10/schirm/lohn-monat-suchen.mjs (monatMitZeileSuchen /
//    monatSuchenNachLabel) — la barre des mois ne porte que les mois qui
//    comptent une Schicht, plus le mois courant (K-1417). Le pilote rend
//    un ecran, jamais un mois : il n'y a rien a dupliquer ici.
//  · Trois defauts de l'instrument repares ci-dessous, tous de la meme
//    famille — l'instrument qui se tait au lieu de dire qu'il n'a pas
//    mesure : le jeton CHROME garde apres un demarrage rate, le sol
//    jamais rendu qui passait quand meme a la mesure, et le profil donne
//    en chemin relatif (K-0997).
// ============================================================
import puppeteer from "puppeteer-core";
import { isAbsolute, join, dirname } from "node:path";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, profilPfad, menueBereit } from "./gemeinsam.mjs";
import { nimmWennFrei, gib } from "./moteur/schleuse.mjs";

const BASE = "https://josan-cockpit.de";
let nav = null, page = null;
let bodenMenue = null, bodenProfil = null;

/** Les erreurs de console du tick — un ecran n'est jamais juge sans elles.
 *
 *  03.09 : la liste est BORNEE. Une page qui boucle sur une erreur (React
 *  qui re-rend en echec) en poussait des milliers ; le rapport devenait
 *  illisible et le worker gonflait. On garde les 500 premieres — les
 *  suivantes sont COMPTEES, jamais jetees en silence : un rapport qui
 *  omet sans le dire vaut un rapport faux. */
export const fehler = [];
const FEHLER_MAX = 500;
let fehlerVerworfen = 0;
const fehlerNotieren = (t) => {
  if (fehler.length < FEHLER_MAX) fehler.push(t);
  else if (++fehlerVerworfen === 1) fehler.push(`… PLAFOND ${FEHLER_MAX} LIGNES ATTEINT — la suite est comptee, voir fehlerUeberzahl()`);
};
/** Combien de lignes de console n'ont pas ete gardees (0 = rien n'a manque). */
export const fehlerUeberzahl = () => fehlerVerworfen;

/** LE COULOIR EST TOUJOURS ABSOLU (K-0997). Un JOSAN_V10_PROFIL relatif
 *  (« R08 ») faisait naitre R08/ et UserswilfrJosanV10profil/ a la RACINE
 *  du depot, selon le repertoire courant du worker — deux dossiers fantomes
 *  ramasses a la main. `profilPfad()` (gemeinsam.mjs, lecture seule pour
 *  moi) rend la variable telle quelle : on l'ancre ICI, sous
 *  ~/JosanV10/couloirs, avant de la confier a Chrome. */
function couloirAbsolu() {
  const p = profilPfad();
  if (isAbsolute(p)) return p;
  return join(homedir(), "JosanV10", "couloirs", p.replace(/^[.\\/]+/, "").replace(/^couloirs[\\/]/, ""));
}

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
    // L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire). Six mesureurs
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
    // 03.09 — LE JETON RENDU AUSSI QUAND CHROME NE S'OUVRE PAS. Mesure :
    // `jetonChrome = true` precede le lancement (il le faut : un Chrome
    // a moitie ne doit pas rester hors ecluse), mais si `launch` leve
    // — binaire introuvable, couloir deja tenu par un Chrome zombie,
    // memoire — le jeton restait pris pour toute la vie du worker (jusqu'a
    // 75 min), pendant que le tick continuait a LIRE DU CODE. Les cinq
    // autres mesureurs attendaient un navigateur qui n'existait pas.
    // On rend donc le bien partage sur le champ, et on relaie l'erreur.
    try {
      nav = await puppeteer.launch({
        executablePath: chromePfad(), headless: "new",
        // K-0997 : ABSOLU, toujours (voir couloirAbsolu ci-dessus).
        userDataDir: couloirAbsolu(),
        args: ["--no-first-run", "--no-sandbox",
        // 29.08 — un couloir est JETABLE : il ne doit rien telecharger ni
        // rien garder. Sans ces drapeaux il gonflait a 100 Mo par mesure.
        "--disable-gpu", "--disable-component-update", "--disk-cache-size=1", "--media-cache-size=1", "--disable-features=OptimizationHints,MediaRouter"], defaultViewport: viewport,
      });
    } catch (e) {
      nav = null;
      if (jetonChrome) { try { gib("CHROME", MOI); } catch { /* la maison a disparu */ } jetonChrome = false; }
      throw new Error("PAS PU OUVRIR LE NAVIGATEUR (couloir " + couloirAbsolu() + ") : " + String(e && e.message ? e.message : e)
        + " — depose cette rubrique en art:'konstat', jamais en art:'bericht' : elle n'a pas ete jouee.");
    }
    [page] = await nav.pages();
    page.on("console", (m) => { if (m.type() === "error") fehlerNotieren(m.text().slice(0, 300)); });
    page.on("pageerror", (e) => fehlerNotieren("PAGEERROR " + String(e).slice(0, 300)));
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
  //
  // 03.09 — ET SI LE SPLASH NE FINIT JAMAIS, ON LE DIT. Avant : au bout des
  // trois rechargements, `bereit` restait faux et on passait QUAND MEME a
  // `menueBereit` puis a la mesure. La sonde lisait alors « JOSAN | COCKPIT |
  // WIRD GELADEN », n'y trouvait ni son bouton ni son libelle, et deposait un
  // ROUGE au nom de l'application — la faute exacte que K-1414 a nommee de
  // l'autre bout (une cecite d'instrument prise pour un defaut). Un splash
  // mort n'est jamais un ecran mesurable : personne ne peut avoir besoin de
  // le mesurer, donc on leve, et la rubrique repart dans la file.
  //
  // Le `catch` de lecture ne se contente plus de rendre false : il RETIENT
  // sa cause (contexte detruit par une renavigation, frame detachee), pour
  // que le message final nomme ce qui s'est passe au lieu d'un « pas pret ».
  let bereit = false;
  let lesefehler = null;
  for (let versuch = 0; versuch < 3 && !bereit; versuch++) {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
    for (let i = 0; i < 40; i++) {
      const pret = await page.evaluate(() => {
        const t = document.body.innerText || "";
        if (t.includes("WIRD GELADEN")) return false;
        return !!document.querySelector(".side-nav") || !!document.querySelector("button.pw-tile");
      }).catch((e) => { lesefehler = String(e && e.message ? e.message : e).slice(0, 200); return false; });
      if (pret) { bereit = true; break; }
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  if (!bereit) {
    const vu = await page.evaluate(() => (document.body.innerText || "").slice(0, 200)).catch(() => "(illisible)");
    await schliessen();
    throw new Error("PAS PU MESURER A L'ECRAN : apres trois rechargements en 60 s, "
      + BASE + " n'a rendu ni menu (.side-nav) ni porte de profil (button.pw-tile). "
      + `Ce que l'ecran montrait : « ${vu.replace(/\s+/g, " ").trim()} »`
      + (lesefehler ? ` ; derniere erreur de lecture : ${lesefehler}` : "")
      + ". Depose cette rubrique en art:'konstat' (elle reviendra dans la file), jamais en art:'bericht' : "
      + "elle n'a pas ete jouee, et l'ecran vide est une cecite de l'instrument, pas un defaut de l'app.");
  }

  // 03.09 — LE SOL EST UN FAIT, PAS UNE ESPERANCE. `menueBereit` REND un
  // booleen, et ce retour etait jete : quand le menu ne venait pas (porte de
  // profil restee fermee, ou profil demande inconnu — Q06/Q41 : l'app ouvre
  // alors « konto » avec KEIN_PROFIL_TEXT et JAMAIS le menu master), `ecran()`
  // rendait la page de la porte comme si c'etait l'ecran demande. On garde le
  // fait pour que la sonde puisse le DIRE (`bodenGelegt()`), sans lever : une
  // sonde a le droit de mesurer exactement cette porte-la.
  bodenMenue = await menueBereit(page, 45, profil);
  bodenProfil = profil;
  await stabil(page);
  return page;
}

/** Le sol sous la derniere mesure : le menu est-il venu, et pour quel profil.
 *  `menue:false` ne veut pas dire « l'app est cassee » — un profil sans role
 *  ouvre « konto » avec KEIN_PROFIL_TEXT (Q06/Q41). Il veut dire : ce que tu
 *  vas lire n'est PAS le menu, dis-le dans ton rapport. */
export const bodenGelegt = () => ({ menue: bodenMenue, profil: bodenProfil });

/** ATTENDRE QUE L'ECRAN SE TAISE : deux lectures consecutives de meme
 *  longueur, non nulle. Rend ce qu'il a attendu et ce qu'il a lu, pour
 *  que le tick puisse le DIRE au lieu de le supposer. Le `minMs` couvre
 *  l'ecran qui n'a pas encore commence a se rendre — sans lui, un corps
 *  vide serait « stable » a zero et on mesurerait le neant. */
export async function stabil(p = page, { maxS = 30, minMs = 800 } = {}) {
  p = dieSeite(p, "stabil");
  const t0 = Date.now();
  await new Promise((r) => setTimeout(r, minMs));
  let avant = -1, calme = 0;
  // 03.09 — DEUX BORNES, ET LA CAUSE NOMMEE.
  // ① `maxS` comptait des TOURS, pas des secondes : chaque tour paie en plus
  //    la lecture de la page, et un « plafond de 30 s » en coutait souvent 40
  //    a 50 — de quoi faire mourir au timeout la sonde qui tenait l'ecluse.
  //    L'horloge borne desormais le plafond pour de bon (le compte de tours
  //    reste, il ne peut plus mentir a lui seul).
  // ② `.catch(() => -1)` avalait la cause : l'ecran qui renavigue detruit le
  //    contexte, et la sonde lisait « ruhig:false » sans savoir pourquoi.
  const bis = t0 + maxS * 1000;
  let grund = null;
  for (let i = 0; i < maxS && calme < 2 && Date.now() < bis; i++) {
    const n = await p.evaluate(() => document.body.innerText.length)
      .catch((e) => { grund = String(e && e.message ? e.message : e).slice(0, 160); return -1; });
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await new Promise((r) => setTimeout(r, 1000));
  }
  return { wartete_ms: Date.now() - t0, laenge: avant, ruhig: calme >= 2, ...(grund ? { grund } : {}) };
}

/** L'ECRAN AVANT LE GESTE. 03.09 : `p = page` vaut `null` tant que `ecran()`
 *  n'a pas ete appele, et le geste mourait sur « Cannot read properties of
 *  null (reading 'evaluate') » — une phrase qui n'apprend rien a qui relit un
 *  rapport a 3 h du matin. On nomme la cause. */
function dieSeite(p, geste) {
  if (p) return p;
  throw new Error(`${geste}() a ete appele sans ecran : appelle d'abord \`await ecran()\` `
    + "(le pilote garde UN navigateur pour tout le tick, il n'en ouvre pas un par geste).");
}

/** Clique le premier element CLIQUABLE portant ce texte, puis attend que
 *  l'ecran se taise — jamais un delai fixe apres un clic. */
export async function klick(txt, { genau = false, p = page } = {}) {
  p = dieSeite(p, "klick");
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
export const text = (p = page) => dieSeite(p, "text").evaluate(() => document.body.innerText);

// ============================================================
//  04.09.2026 — K-1883 · LES PREUVES D'ECRAN TOMBAIENT A LA RACINE DU
//  DEPOT, ET LE PILOTE EN ETAIT LA CAUSE, PAS L'INDISCIPLINE DES SONDES.
//
//  LE FAIT MESURE : 750 fichiers .jpeg (83 Mo) a la racine de
//  C:/Users/wilfr/josan-app, dont des dizaines REECRITS a chaque ronde —
//  autant de « M » binaires dans `git status`, qui noient les vrais
//  fichiers touches. LA CAUSE : cette ligne prenait `datei` TEL QUEL, et
//  une trentaine de sondes lui passent un nom NU (« v10-r01-a13-trace.jpeg »).
//  Un nom nu se resout sur le repertoire courant : la racine.
//
//  LA REPARATION, QUI NE CASSE AUCUNE SONDE. Le nom NU — et lui seul —
//  se resout desormais sous docs/AUTOPILOT/V10/BILDER/<AAAA-MM-JJ>/. Un
//  appelant qui donne DEJA un chemin (absolu, ou portant un separateur —
//  les sondes qui ecrivent sous PREUVES/<date>/ le font a la main) garde
//  exactement ce qu'il a demande : on ne deplace pas ce qui etait deja
//  range. Le dossier du jour se cree a la volee ; sans lui, puppeteer
//  jetterait ENOENT et une sonde saine rougirait pour un dossier absent.
//
//  ET LA DATE EST CELLE DU JOUR, EN HEURE LOCALE. `toISOString()` rend
//  l'UTC : entre 00 h et 02 h en CEST, les preuves d'une ronde de nuit
//  seraient rangees sous la VEILLE, dans un dossier different de celui du
//  reste de la meme ronde. C'est exactement la faute que K-1884 vient de
//  payer sur les dates des bancs ; on ne la refait pas ici.
//
//  LE DOSSIER N'EST PAS SUIVI PAR GIT (.gitignore) : une preuve d'ecran
//  est un artefact de mesure, pas du patrimoine. Ce que le depot garde,
//  c'est le SCRIPT rejouable qui la refabrique (KONZEPT-V10 §4.1), et le
//  rapport JSON qui la cite.
// ============================================================
// La racine du depot se calcule depuis CE fichier (scripts/v10/fahrer.mjs),
// jamais depuis le cwd — c'est le cwd qui a fabrique le defaut.
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BILDER = join(REPO, "docs", "AUTOPILOT", "V10", "BILDER");
const heuteOrdner = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
/** Ou la capture doit vraiment s'ecrire. Pure, et exportee pour qu'un banc
 *  l'atteigne sans lancer ni navigateur ni ecran. */
export function bildPfad(datei, heute = heuteOrdner()) {
  const nom = String(datei || "");
  if (!nom) return nom;
  if (isAbsolute(nom) || /[\\/]/.test(nom)) return nom;
  return join(BILDER, heute, nom);
}
export const bild = (datei, p = page) => {
  const ziel = bildPfad(datei);
  try { mkdirSync(dirname(ziel), { recursive: true }); }
  catch { /* le dossier existe deja, ou le disque parlera au screenshot */ }
  return dieSeite(p, "bild").screenshot({ path: ziel, type: "jpeg", quality: 70 });
};

/** Le sol rendu du navigateur : a appeler a la fin du tick.
 *
 *  ET L'ECLUSE AVEC LUI (29.08). Un jeton garde apres la fermeture affame
 *  les cinq autres mesureurs pendant tout le plafond de 25 minutes. Il se
 *  rend donc ICI, et aussi a la mort du processus (voir plus bas) : un
 *  worker qui meurt au timeout ne doit pas emporter le navigateur de tout
 *  le monde. Le verrou orphelin finirait par se reprendre seul, mais 25
 *  minutes perdues sont 25 minutes perdues. */
export async function schliessen() {
  // 03.09 — LE JETON SE REND MEME SI LA FERMETURE ECHOUE. `nav.close()` qui
  // leve autrement que par un rejet (jamais vu, mais rien ne l'interdit)
  // sautait les trois lignes suivantes et gardait l'ecluse : d'ou le
  // `finally`. C'est la meme regle que partout ailleurs cette nuit — ce
  // qu'on a pris, on le rend TOUJOURS, pas seulement sur le chemin heureux.
  try {
    if (nav) { try { await nav.close(); } catch { /* deja fermee */ } }
  } finally {
    nav = null; page = null;
    bodenMenue = null; bodenProfil = null;
    if (jetonChrome) { try { gib("CHROME", MOI); } catch { /* la maison a disparu */ } jetonChrome = false; }
  }
}

// LE JETON RENDU MEME QUAND LE TICK MEURT MAL. `exit` couvre la fin
// normale et la plupart des sorties ; les deux signaux couvrent le
// taskkill du superviseur. On ne ferme pas le navigateur ici (rien
// d'asynchrone ne survit a `exit`) : on rend le seul bien partage.
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { if (jetonChrome) { try { gib("CHROME", MOI); } catch { /* la maison a disparu */ } jetonChrome = false; } });
}
