// ============================================================
//  K-0084 · LA CELLULE « dunkel » DE L'OEIL EST-ELLE UNE MESURE, OU LE
//  DOUBLE DE SA JUMELLE « hell » ? On mesure sur les deux sols :
//    (a) le sol de l'Oeil  : vite preview local, exactement son harnais ;
//    (b) le sol du contrat : josan-cockpit.de, l'Anmeldung publique.
//  Trois lectures par sol, a la largeur de K-0084 (tablette 768x1024) :
//    1. prefers-color-scheme: light   -> data-theme, fonds, empreinte
//    2. prefers-color-scheme: dark    -> idem
//    3. data-theme force a "dark"     -> les regles sombres existent-elles ?
//
//  CE QUE LA MESURE A DONNE, ET CE QUE LE BANC EN A FAIT (29.08) : l'axe
//  etait inerte. L'Oeil armait le theme par `prefers-color-scheme`, l'app
//  le pose par l'ATTRIBUT `data-theme` (App.jsx, applyUi) — les deux ne se
//  rencontrent jamais. Repare dans oeil.mjs (`evaluateOnNewDocument`) et
//  garde par src/__tests__/v10.oeil-theme-axe.test.js.
//
//  RELECTURE DU 02.09.2026 — CE QUE CETTE SONDE PEUT ET NE PEUT PAS DIRE.
//  Lu dans le code servi ce soir : la porte publique n'est plus l'ecran
//  `.login` du legacy, c'est src/AuthGate.jsx (main.jsx l.47 : sans compte
//  de harnais, c'est AuthGate qui est monte). Or AuthGate porte son fond
//  EN DUR — `.jg-root` a `background:"#0A1523"` en style inline — et pas
//  une seule regle `[data-theme=dark]` ni un `prefers-color-scheme`. Sur
//  l'Anmeldung, « hell » DOIT donc rendre la meme image que « dunkel » :
//  c'est une propriete de l'ecran, pas une cecite de l'instrument. Les
//  regles sombres qui existent (styles.js l.1045-1046, `[data-theme=dark]
//  .lg-form/.lg-card`) vivent sur l'ecran LEGACY, derriere le harnais.
//  La sonde lit donc les DEUX peaux et NOMME celle qu'elle a trouvee : un
//  `null` muet passerait pour une mesure.
//
//  TROIS AUTRES DEFAUTS D'INSTRUMENT CORRIGES LE 02.09 :
//   · le gel de la video etait l'ANCIEN gel (K-0085/n426) : `currentTime=0`
//     puis abandon SILENCIEUX au bout de 1500 ms. Il photographiait le
//     poster /rail-bg.jpg au lieu du film, et c'est precisement ce poster
//     qui a fabrique l'empreinte e74e6d2765ff69c4 de K-0084. Une sonde qui
//     enquete sur un doublon ne peut pas garder le gel qui l'a fabrique.
//     On attend `readyState >= 2`, et le gel REND COMPTE de lui-meme ;
//   · `waitUntil: "networkidle2"` a 45 s : K-0071 (le fichier voisin
//     k71-netzruhe-diagnose.mjs) a MESURE 11,4 / 18,2 / 21,2 s, et plus de
//     30 s a six mesureurs. La page rejoue une rafale `/rest/v1/app_state`
//     toutes les 15 s : le silence reseau n'est pas un etat, c'est un creux
//     a viser. On charge en `domcontentloaded` et on pose une accalmie
//     BORNEE ;
//   · Chrome s'ouvrait hors de l'ECLUSE (decision de le propriétaire du 29.08 : un
//     seul Chrome vit a la fois, la machine a 7,2 Go), et ne se fermait pas
//     si une lecture jetait. Ecluse prise, navigateur et jeton rendus dans
//     un `finally`.
//
//  Rejouable tel quel :  node scripts/v10/oeil/k0084-dunkel-est-un-double.mjs
//  Rapport : docs/AUTOPILOT/V10/K0084-DUNKEL-DOUBLE-PROBE.json
// ============================================================
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import puppeteer from "puppeteer-core";
import { chromePfad } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const TMP = join(repo, "scripts", "v10", "tmp");
const DOCS = join(repo, "docs", "AUTOPILOT", "V10");

// 02.09 — la sonde ecrivait dans scripts/v10/tmp/ et docs/ sans s'assurer
// qu'ils existent, et par chemins RELATIFS au repertoire courant : lancee
// d'ailleurs que la racine, elle fabriquait des dossiers a cote (meme faute
// que K-0997 pour les profils Chrome). Chemins absolus, dossiers poses.
mkdirSync(TMP, { recursive: true });
mkdirSync(DOCS, { recursive: true });

// Nom unique par processus (banc v10.ecluse-navigateur ③) : deux porteurs du
// meme nom se rendraient le verrou l'un de l'autre.
const MOI_CHROME = `k0084-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

// 02.09 — LIRE nommait `.lg-form` / `.lg-card` seuls. Ces classes sont celles
// de l'ecran LEGACY (src/legacy/App.jsx l.1200-1201) ; la porte publique est
// AuthGate (`.jg-root`, `.jg-wrap`, `.jg-tabs`). Sur les deux sols la sonde
// ne lisait donc que des `null`, et un `null` muet se lit comme une mesure.
const LIRE = () => {
  const g = (sel) => {
    const e = document.querySelector(sel);
    if (!e) return null;
    const s = getComputedStyle(e);
    return { fond: s.backgroundColor, image: s.backgroundImage.slice(0, 60), couleur: s.color };
  };
  const jg = g(".jg-root");
  const lg = g(".lg-form");
  return {
    // Quelle porte a-t-on sous les yeux ? « aucune » est un resultat, pas un vide.
    peau: jg ? "authgate" : (lg ? "legacy" : "aucune"),
    dataTheme: document.documentElement.dataset.theme ?? null,
    mediaDark: matchMedia("(prefers-color-scheme: dark)").matches,
    jgRoot: jg,
    jgWrap: g(".jg-wrap"),
    jgTabs: g(".jg-tabs"),
    lgForm: lg,
    lgCard: g(".lg-card"),
    corps: getComputedStyle(document.body).backgroundColor,
  };
};

// ============================================================
//  LE GEL (n426 / K-0085) — FIGER NE SUFFIT PAS, IL FAUT AVOIR DE QUOI
//  FIGER. La video de l'Anmeldung est posee derriere un poster
//  (AuthGate.jsx : preload="metadata" poster="/rail-bg.jpg") et Chrome ne
//  peint la frame qu'a partir de readyState >= 2. On attend les DONNEES,
//  puis on gele, et le gel se nomme : un gel manque devient un TROU, pas
//  un ecart. Meme geste que oeil.mjs — c'est la seule facon que les deux
//  instruments parlent de la meme image.
// ============================================================
async function figer(page) {
  await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
  const gel = await page.evaluate(async (budget) => {
    const attendre = (v, ev, ms) => new Promise((res) => {
      let clos = false;
      const fini = (ok) => { if (!clos) { clos = true; res(ok); } };
      v.addEventListener(ev, () => fini(true), { once: true });
      setTimeout(() => fini(false), ms);
    });
    const etats = [];
    for (const v of [...document.querySelectorAll("video")]) {
      try {
        if (v.readyState < 2) { try { v.load(); } catch { /* pas de source */ } await attendre(v, "loadeddata", budget); }
        v.pause();
        if (v.currentTime !== 0) { const seek = attendre(v, "seeked", budget); v.currentTime = 0; await seek; }
        etats.push({
          readyState: v.readyState, currentTime: v.currentTime, paused: v.paused,
          peint: v.readyState >= 2 ? "frame" : "poster",
          gele: v.readyState >= 2 && v.paused && v.currentTime === 0,
        });
      } catch (e) {
        // Le silence etait la faute d'origine : une erreur de gel se PORTE.
        etats.push({ gele: false, erreur: String(e).slice(0, 120) });
      }
    }
    return etats;
  }, 8000);
  await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
  await new Promise((r) => setTimeout(r, 700));
  return { videos: gel, gelOk: gel.every((g) => g.gele) };
}

// ============================================================
//  L'ACCALMIE, BORNEE (K-0071). `networkidle2` demande a viser un creux
//  entre deux battements de coeur de l'app : le demarrage tire une rafale
//  de `/rest/v1/app_state` et le filet des 15 s la REJOUE sans fin. On
//  compte donc les connexions en vol nous-memes, et on RENONCE proprement
//  au bout d'un budget nomme au lieu de mourir sur un « Navigation timeout ».
// ============================================================
async function accalmie(page, { budgetMs = 25000, calmeMs = 1200 } = {}) {
  const enVol = new Set();
  const ajoute = (r) => enVol.add(r);
  const retire = (r) => enVol.delete(r);
  page.on("request", ajoute);
  page.on("requestfinished", retire);
  page.on("requestfailed", retire);
  try {
    const fin = Date.now() + budgetMs;
    let depuis = null;
    while (Date.now() < fin) {
      await new Promise((r) => setTimeout(r, 200));
      if (enVol.size <= 2) {
        if (depuis === null) depuis = Date.now();
        if (Date.now() - depuis >= calmeMs) return { calme: true, restants: enVol.size };
      } else depuis = null;
    }
    return { calme: false, restants: enVol.size };
  } finally {
    page.off("request", ajoute);
    page.off("requestfinished", retire);
    page.off("requestfailed", retire);
  }
}

async function surSol(nav, base, nom, prefixe) {
  const res = { sol: nom, base };
  for (const [cle, dark] of [["hell", false], ["dunkel", true]]) {
    const page = await nav.newPage();
    // 02.09 — la page ne se fermait pas si une lecture jetait : chaque echec
    // laissait un onglet (et sa video) vivant jusqu'a la fin du processus.
    try {
      await page.setRequestInterception(true);
      page.on("request", (rq) => {
        const u = rq.url();
        if (u.includes("fonts.googleapis.com") || u.includes("fonts.gstatic.com")) rq.abort();
        else rq.continue();
      });
      await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
      await page.setViewport({ width: 768, height: 1024, deviceScaleFactor: 1 });
      await page.goto(base + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
      res[`${cle}_accalmie`] = await accalmie(page);
      const g = await figer(page);
      res[cle] = await page.evaluate(LIRE);
      res[cle].gel = g;
      const png = join(TMP, `${prefixe}-${cle}.png`);
      await page.screenshot({ path: png, fullPage: false });
      res[cle].empreinte = createHash("sha256").update(readFileSync(png)).digest("hex").slice(0, 16);
      await page.screenshot({ path: join(TMP, `${prefixe}-${cle}.jpeg`), type: "jpeg", quality: 72 });
      // 3e lecture : on FORCE l'attribut que l'app pose apres connexion.
      if (dark) {
        await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
        await new Promise((r) => setTimeout(r, 400));
        res.force = await page.evaluate(LIRE);
        const pf = join(TMP, `${prefixe}-force.png`);
        await page.screenshot({ path: pf, fullPage: false });
        res.force.empreinte = createHash("sha256").update(readFileSync(pf)).digest("hex").slice(0, 16);
        await page.screenshot({ path: join(TMP, `${prefixe}-force.jpeg`), type: "jpeg", quality: 72 });
      }
    } catch (e) {
      // Un sol qui tombe se NOMME et n'emporte pas l'autre : la production
      // peut etre injoignable pendant que le sol local repond tres bien.
      res[`${cle}_echec`] = String(e).slice(0, 200);
    } finally {
      await page.close().catch(() => { /* l'onglet est deja parti */ });
    }
  }

  // 02.09 — le verdict se prononcait sur `res.hell.empreinte` sans verifier
  // que la lecture avait eu lieu : un sol tombe jetait un TypeError qui
  // effacait le sol deja mesure. Et une empreinte non gelee ne se compare a
  // rien du tout (n426) : c'est un TROU, pas une egalite.
  const gele = (c) => !!(res[c] && res[c].gel && res[c].gel.gelOk);
  res.hell_egal_dunkel = (res.hell && res.dunkel)
    ? (gele("hell") && gele("dunkel") ? res.hell.empreinte === res.dunkel.empreinte : "GEL_IMPOSSIBLE")
    : "NON_MESURE";
  res.force_change_le_rendu = (res.force && res.dunkel && gele("dunkel"))
    ? res.force.empreinte !== res.dunkel.empreinte
    : "NON_MESURE";
  // La lecture qui donne son sens au reste : sur AuthGate le doublon est
  // ATTENDU (fond en dur, aucune regle de theme). Le dire ici evite qu'un
  // futur relecteur reouvre K-0084 sur une egalite qui n'a rien d'anormal.
  res.peau = (res.hell && res.hell.peau) || (res.dunkel && res.dunkel.peau) || "inconnue";
  res.doublon_attendu_sur_cette_peau = res.peau === "authgate";
  return res;
}

// ============================================================
//  L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire) : un seul Chrome vit
//  a la fois. Cette sonde l'ouvrait sans demander — elle figurait pour cela
//  dans scripts/v10/schirm/LANCEURS-SANS-ECLUSE.json, la liste gelee des 70
//  lanceurs anterieurs. Cette liste ne peut que RETRECIR : voici une ligne
//  de moins a porter.
// ============================================================
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
  }
}

const rapport = { joue_le: new Date().toISOString(), sols: [] };
let nav = null;
try {
  nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    args: ["--no-first-run", "--disable-extensions", "--hide-scrollbars", "--disable-gpu",
      "--force-color-profile=srgb", "--force-device-scale-factor=1", "--disable-lcd-text", "--font-render-hinting=none"],
  });
  rapport.sols.push(await surSol(nav, "http://localhost:4173", "oeil-local", "k0084-local"));
  rapport.sols.push(await surSol(nav, "https://josan-cockpit.de", "production", "k0084-prod"));
} finally {
  // 02.09 — le navigateur et le jeton d'ecluse ne se rendaient que sur le
  // chemin heureux : une lecture qui jetait affamait les cinq autres
  // mesureurs pendant tout le plafond de detention. Et le rapport se perdait
  // avec elle : ce qui a ete mesure s'ecrit, meme quand la suite tombe.
  if (nav) await nav.close().catch(() => { /* deja tombe */ });
  try { gib("CHROME", MOI_CHROME); } catch { /* rendu par le handler de sortie */ }
  writeFileSync(join(DOCS, "K0084-DUNKEL-DOUBLE-PROBE.json"), JSON.stringify(rapport, null, 2));
}
console.log(JSON.stringify(rapport, null, 2));
console.log("Rapport: docs/AUTOPILOT/V10/K0084-DUNKEL-DOUBLE-PROBE.json");
