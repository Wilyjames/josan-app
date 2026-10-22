// ============================================================
//  SIM5-2026-10-21 · ESSAI CLOUD (Sonnet 5) · LA PREUVE DE MESURE.
//
//  Ce fichier ne mesure AUCUNE des 144 etapes : il prouve seulement que
//  l'environnement cloud « Josan LAUF 4 Ecran » sait, de bout en bout :
//    1. lancer le Chromium deja present (resoudreCheminChromium, lot K9 —
//       `chromium.launch()` sans option echoue dans ce conteneur, revision
//       1248 attendue contre 1194 posee) ;
//    2. passer la porte de la maison avec le compte PRETE `p-rolle-qm`, le
//       secret lu par `geheimnisLesen()` dans l'environnement (jamais
//       affiche, jamais en argument, jamais dans un page.evaluate) ;
//    3. poser la garde reseau du JEU REEL sur le contexte (gardeJeuPoser) ;
//    4. lire un ecran du perimetre QM — `qmcockpit`, la QM-Uebersicht du
//       chapitre 22 (roles.js:540 la donne a `qm` ; son atterrissage est
//       `postfach`, roles.js:648) — et relever le `build_servi` SUR LA PAGE ;
//    5. se DECONNECTER par le geste de l'application, et effacer l'etat de
//       session local : le compte est rendu a S2, a qui il appartient.
//
//  Aucune ecriture de jeu : lecture seule. Aucun page.clock, aucune horloge
//  truquee. La production n'est jamais adressee (la garde la classe MONDE
//  INTERDIT ; la preuve de ce blocage est rendue sans navigateur par
//  garde-reseau.mjs, et le mecanisme d'abandon est eprouve ici sur un hote
//  hors allowlist, jamais sur la production elle-meme).
// ============================================================
import { mkdirSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import {
  resoudreCheminChromium, ouvrirCompte, fermerCompte, nouveauGeste, abandonsDuGeste,
  SIM5_STATE_DIR, STAGING,
} from "./comptes.mjs";
import { statePfad } from "../../../../../../scripts/v10/lauf4/ecran/konten.mjs";
import { navigieren, RUN_DIR } from "./aides.mjs";

const KONTO = "p-rolle-qm";
const ID = "ESSAI-CLOUD-SONNET5";
const PREUVES = join(RUN_DIR, "evidence", ID);

/** Le nom du paquet servi, lu SUR LA PAGE (jamais une heure annoncee). */
function lireBuild(page) {
  return page.evaluate(() => {
    const srcs = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = srcs.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

const resultat = {
  id: ID, compte: KONTO, monde: STAGING,
  horodatage_berlin: null, build_servi: null,
  chromium: null, porte: null, garde: null,
  ecran_atterrissage: null, ecran_lu: null, capture: null,
  abandons_garde: null, deconnexion: null, etat_local_efface: null,
  erreur: null,
};

mkdirSync(PREUVES, { recursive: true });
resultat.horodatage_berlin = new Date().toLocaleString("de-DE", { timeZone: "Europe/Berlin" });

const executablePath = resoudreCheminChromium();
resultat.chromium = { executablePath: executablePath || null, voie: executablePath ? "resoudreCheminChromium (lot K9)" : "defaut Playwright" };
if (!executablePath) { console.error("aucun Chromium trouve sous PLAYWRIGHT_BROWSERS_PATH"); process.exit(2); }

const browser = await chromium.launch({ headless: true, executablePath });
resultat.chromium.version = browser.version();
let compte = null;
try {
  nouveauGeste(ID);
  compte = await ouvrirCompte(browser, KONTO, { pfad: "/" });
  resultat.porte = { lebt: true, grund: "contexte ouvert par la porte de la maison (porte.mjs#connecter)" };
  resultat.garde = { posee: true, grund: "gardeJeuPoser a rendu true sur ce contexte (sinon ouvrirCompte leve)" };

  const page = compte.page;
  resultat.build_servi = await lireBuild(page);
  await attendre(3000);
  resultat.ecran_atterrissage = await page.evaluate(() => location.pathname).catch(() => null);

  // L'ecran du perimetre QM : la QM-Uebersicht du chapitre 22.
  const nav = await navigieren(page, "/qmcockpit");
  await attendre(2500);
  const lu = await page.evaluate(() => {
    const tor = document.querySelector('[data-anker="qmcockpit.tor"]');
    const texte = tor ? (tor.innerText || "").replace(/\s+/g, " ").trim() : null;
    const menu = document.querySelector('[data-view="qmcockpit"]');
    return {
      adresse: location.pathname,
      ancre_qmcockpit_tor_presente: !!tor,
      menu_qmcockpit_visible: !!menu,
      menu_qmcockpit_libelle: menu ? (menu.innerText || "").replace(/\s+/g, " ").trim() : null,
      texte_ecran: texte ? texte.slice(0, 700) : null,
      longueur_texte_ecran: texte ? texte.length : 0,
      sections: document.querySelectorAll("section").length,
    };
  });
  resultat.ecran_lu = { nav, ...lu, build_servi_relu: await lireBuild(page) };

  // Capture de l'ELEMENT utile seulement (jamais la page entiere) : l'ancre de
  // l'ecran QM lui-meme (App.jsx:5731, `data-anker="qmcockpit.tor"`).
  const fichier = join(PREUVES, "qmcockpit.png");
  try {
    await page.locator('[data-anker="qmcockpit.tor"]').first().screenshot({ path: fichier, timeout: 10000 });
    resultat.capture = { fichier: `evidence/${ID}/qmcockpit.png`, cible: '[data-anker="qmcockpit.tor"]' };
  } catch (e) {
    resultat.capture = { fichier: null, erreur: String(e.message).split("\n")[0] };
  }

  resultat.abandons_garde = abandonsDuGeste();

  // ---- La deconnexion par le geste de l'application. ----
  const bouton = page.getByRole("button", { name: /Abmelden/i }).first();
  const vu = await bouton.count().then((n) => n > 0).catch(() => false);
  if (vu) {
    await bouton.click().catch(() => {});
    await attendre(4000);
    const apres = await page.evaluate(() => ({
      formulaire: document.querySelectorAll("form input[type=password]").length,
      adresse: location.pathname,
    })).catch(() => null);
    resultat.deconnexion = { geste: "bouton Abmelden clique", apres, propre: !!(apres && apres.formulaire === 1) };
  } else {
    resultat.deconnexion = { geste: "aucun bouton Abmelden atteignable depuis cet ecran", propre: false };
  }
} catch (e) {
  resultat.erreur = String(e && e.message ? e.message : e).split("\n").slice(0, 3).join(" | ");
} finally {
  if (compte) await fermerCompte(compte).catch(() => {});
  await browser.close().catch(() => {});
  // L'etat porte un jeton : le compte est PRETE, on ne laisse rien derriere.
  try {
    const p = statePfad(SIM5_STATE_DIR, KONTO);
    if (existsSync(p)) { unlinkSync(p); resultat.etat_local_efface = true; }
    else resultat.etat_local_efface = "aucun fichier d'etat a effacer";
  } catch (e) { resultat.etat_local_efface = `echec : ${e.message}`; }
}

writeFileSync(join(PREUVES, "mesure.json"), JSON.stringify(resultat, null, 2) + "\n", "utf8");
console.log(JSON.stringify(resultat, null, 2));
process.exit(resultat.erreur ? 1 : 0);
