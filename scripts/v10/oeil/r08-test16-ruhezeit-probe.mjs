// ============================================================
//  V10 · R08 — TEST 16 : "<11h Ruhe" PROUVE A L'ECRAN
//  (etalon n179 "la pastille de repos suit le JOUR").
//
//  Continue le dossier R08 (commit edda3e12, K-0083) : le volet ">10h"
//  d'ArbZG a ete seme et a livre n393 (cle arbzg non normalisee, muette
//  sur les sites ligne/mosaique). Ce tick seme l'AUTRE volet du meme
//  TEST 16 -- le repos insuffisant entre deux jours -- sur un site
//  DEJA NORMALISE et distinct de celui qui porte n393 : `ruheChip`
//  (App.jsx l.2632 le 03.09.2026 — l.2554 avant ; cle namensSchluessel
//  des DEUX cotes, alimentee par
//  `ruheJeTag`/`ruheVerstoesse`, PAS par `arbzgMap`). Objectif : verifier
//  si la regle de repos elle-meme est juste, independamment du defaut
//  de casse deja constate, ET verifier si la pastille du mosaique
//  (`.wm-warn`, App.jsx l.2119 — relu le 03.09.2026, elle vivait a
//  l.1990-2041 avant la campagne des 45 reparations ; elle ne lit QUE
//  `c.warn`, nourri par `arbzg`) reste
//  muette pour un repos insuffisant -- ce que n393 ne couvrait pas
//  explicitement (il ne parlait que de la cle, pas de la source).
//
//  SEMIS : Kasten Samstag de P-R08-BAUSTELLE porte a 11:00-20:00 (9h,
//  PAS de violation >10h -- volet isole), Sonntag ACTIVE avec
//  06:00-14:00 (8h, PAS de violation >10h non plus). Repos entre les
//  deux : (24:00-20:00)+06:00 = 10h < 11h -- violation UNIQUEMENT du
//  repos. CANDIDAT (P-R01-VOLLZEIT, documents Pflicht deja valides)
//  pose sur LES DEUX jours. Nettoyage identique a K-0079/K-0083 :
//  lignes supprimees, heures Samstag restaurees, Sonntag DESACTIVE.
//
//  ---- ADAPTATION DU 03.09.2026 (tick oeil-63, apres K-1452..K-1542) ----
//  Deux defauts D'INSTRUMENT repares, tous deux du cote de la sonde :
//   1. L'HEURE A RESTAURER ETAIT ECRITE EN DUR (« 07:00-15:00 »). Une
//      sonde qui REMET une valeur qu'elle n'a pas LUE n'est pas un
//      nettoyage, c'est une seconde ecriture : le jour ou le Kasten
//      Samstag ne porte plus 07:00-15:00, la sonde le lui impose. Elle
//      lit desormais la valeur AVANT d'ecrire, et rend exactement
//      celle-la (meme famille que K-1414 : une sonde ne fige pas ce
//      qu'elle peut lire).
//   2. LE NETTOYAGE VIVAIT DANS LE `try`. Cette sonde ecrit QUATRE fois
//      en production (heures Samstag, activation Sonntag, deux lignes) ;
//      la moindre erreur avant la fin laissait le Kasten ouvert un
//      dimanche, avec deux personnes posees dessus. Le nettoyage est
//      passe dans le `finally`, idempotent, et son propre echec s'ECRIT
//      dans le constat au lieu d'etre avale.
//  Les helpers dupliques (`warten`, le clic par texte, l'attente du
//  menu) viennent maintenant de scripts/v10/gemeinsam.mjs — trois copies
//  du meme geste, c'etait trois endroits ou le corriger.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad, warten, klickText, wartenAufMenue } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-VOLLZEIT";
// 03.09.2026 — la valeur d'origine se LIT a l'ecran (voir l'en-tete) ;
// elle n'a plus de valeur en dur. `null` = rien n'a encore ete ecrit.
let saAvant = null;
const SA_TEST = "11:00-20:00";
const SO_TEST = "06:00-14:00";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });

// Trouve le bloc .k2-day dont le nom (.k2-dn) correspond, rend un index stable.
async function jourIndex(p, nomJour) {
  return p.evaluate((nom) => {
    const blocs = [...document.querySelectorAll("#k2-detail .k2-day")];
    return blocs.findIndex((b) => (b.querySelector(".k2-dn")?.textContent || "").trim() === nom);
  }, nomJour);
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { erreurs_console: [] };
// 03.09.2026 — ce que le `finally` doit connaitre vit HORS du `try` :
// un nettoyage qui ne peut nommer ni la page ni ce qui a ete ecrit ne
// rend rien du tout.
let page = null;
let sonntagActive = false;
let lignesPosees = 0;
let nettoye = false;

/** Le nettoyage, ecrit UNE fois et appele DEUX : a la fin du chemin
 *  normal, et dans le `finally` si le chemin normal n'y est pas arrive.
 *  Il ne rend que ce que la sonde a ecrit : lignes posees, heures lues
 *  avant l'ecriture, Sonntag desactive seulement si c'est elle qui l'a
 *  active. */
async function nettoyer(p, c) {
  const iSa2 = await jourIndex(p, "Samstag");
  const iSo2 = await jourIndex(p, "Sonntag");
  const supprimerLigne = (i) => p.evaluate((k) => {
    const row = document.querySelectorAll("#k2-detail .k2-day")[k]?.querySelector('input[list="k2-manames"]')?.closest("tr");
    const bouton = row ? row.querySelector(".edp-del") : null;
    if (!bouton) return false;
    bouton.click(); return true;
  }, i);

  if (iSo2 >= 0) { c.ligne_sonntag_supprimee = await supprimerLigne(iSo2); await warten(800); }
  if (iSa2 >= 0) { c.ligne_samstag_supprimee = await supprimerLigne(iSa2); await warten(800); }

  if (saAvant !== null && iSa2 >= 0) {
    c.heures_samstag_restaurees_ecriture_ok = await p.evaluate((i, val) => {
      const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
      const inp = bloc?.querySelector("input.k2-in.t");
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("blur", { bubbles: true }));
      return inp.value === val;
    }, iSa2, saAvant);
    c.heures_samstag_rendues = saAvant;
    await warten(800);
  }

  // Desactiver Sonntag : la ligne est deja retiree, betroffen sera vide
  // -> pas de boite de confirmation. Et on ne touche au jour que si
  // c'est CETTE sonde qui l'a ouvert.
  if (sonntagActive) {
    c.sonntag_desactive = await p.evaluate(() => {
      const btns = [...document.querySelectorAll("#k2-detail .k2-days .daychip")];
      const so = btns.find((b) => (b.textContent || "").trim() === "So" && b.className.includes("on"));
      if (!so) return false;
      so.click(); return true;
    });
    await warten(1000);
  }
}

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  // 03.09.2026 — l'attente du menu est le geste de gemeinsam.mjs
  // (wartenAufMenue, n°387) : une copie de plus, c'est un endroit de
  // plus ou la borne de 30 s se desynchronise du reste du V10.
  if (!(await wartenAufMenue(page, 45))) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  await klickText(page, "PLANUNG");
  await warten(600);
  await klickText(page, "Wochenplan", { genau: false });
  await warten(1200);

  const chercher = async (valeur) => page.evaluate((placeholderBit, val) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", valeur);

  if (!(await chercher(NOM_TEST))) throw new Error("champ de recherche introuvable");
  await warten(1200);

  // ---- SOL AVANT (mosaique) ----
  const solAvantMosaik = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE") && /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    return carte ? { texte: carte.innerText.slice(0, 200), warn_present: !!carte.querySelector(".wm-warn") } : null;
  });
  constats.sol_avant_mosaik = solAvantMosaik;

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);
  await bild(page, "r08-t16c-a-detail-avant.jpeg");

  // ---- SAMSTAG : etendre a 11:00-20:00 (9h, pas de violation >10h) ----
  const iSa = await jourIndex(page, "Samstag");
  if (iSa < 0) throw new Error("bloc Samstag introuvable");
  // 03.09.2026 — LIRE AVANT D'ECRIRE : le nettoyage rendra CETTE
  // valeur-la, pas une constante ecrite six semaines plus tot.
  saAvant = await page.evaluate((i) => {
    const inp = document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector("input.k2-in.t");
    return inp ? inp.value : null;
  }, iSa);
  constats.heures_samstag_avant = saAvant;
  if (saAvant === null) throw new Error("champ heures Samstag introuvable — rien n'a ete ecrit");
  const saOk = await page.evaluate((i, val) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const inp = bloc?.querySelector("input.k2-in.t");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, iSa, SA_TEST);
  if (!saOk) throw new Error("champ heures Samstag introuvable");
  await warten(800);

  // ---- Poser CANDIDAT sur Samstag ----
  const dejaLigneSa = await page.evaluate((i) => !!document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]'), iSa);
  if (!dejaLigneSa) {
    const ajouteSa = await page.evaluate((i) => { document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector(".btn-addp")?.click(); return true; }, iSa);
    constats.ligne_ajoutee_samstag = ajouteSa;
    lignesPosees++;
    await warten(800);
  }
  const nomOkSa = await page.evaluate((i, val) => {
    const inp = document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]');
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return inp.value === val;
  }, iSa, CANDIDAT);
  constats.porte_a_accepte_le_nom_samstag = nomOkSa;
  await warten(1000);
  await bild(page, "r08-t16c-b-samstag-etendu-et-pose.jpeg");

  // ---- ACTIVER SONNTAG (daychip "So") ----
  const soActive = await page.evaluate(() => {
    const btns = [...document.querySelectorAll("#k2-detail .k2-days .daychip")];
    const so = btns.find((b) => (b.textContent || "").trim() === "So");
    if (!so) return false;
    so.click(); return true;
  });
  if (!soActive) throw new Error("daychip Sonntag introuvable");
  sonntagActive = true;                 // le finally doit savoir quoi refermer
  await warten(1000);

  const iSo = await jourIndex(page, "Sonntag");
  if (iSo < 0) throw new Error("bloc Sonntag introuvable apres activation");

  const soHeuresOk = await page.evaluate((i, val) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const inp = bloc?.querySelector("input.k2-in.t");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, iSo, SO_TEST);
  if (!soHeuresOk) throw new Error("champ heures Sonntag introuvable");
  await warten(800);

  const ajouteSo = await page.evaluate((i) => { document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector(".btn-addp")?.click(); return true; }, iSo);
  constats.ligne_ajoutee_sonntag = ajouteSo;
  lignesPosees++;
  await warten(800);

  const nomOkSo = await page.evaluate((i, val) => {
    const inp = document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]');
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return inp.value === val;
  }, iSo, CANDIDAT);
  constats.porte_a_accepte_le_nom_sonntag = nomOkSo;
  await warten(1500);
  await bild(page, "r08-t16c-c-sonntag-active-et-pose.jpeg");

  // ---- LIRE LES CHIPS SUR LA LIGNE SONNTAG (au moment de la saisie) ----
  const releveSo = await page.evaluate((i) => {
    const row = document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]')?.closest("tr");
    if (!row) return null;
    const chips = [...row.querySelectorAll(".wchip")].map((c) => ({ texte: c.innerText.trim(), titre: c.getAttribute("title") }));
    return { chips };
  }, iSo);
  constats.releve_ligne_sonntag = releveSo;
  constats.ruheChip_present = !!(releveSo && releveSo.chips.some((c) => /ruhezeit/i.test(c.titre || "") || /⏱/.test(c.texte || "")));
  constats.az_chip_present = !!(releveSo && releveSo.chips.some((c) => /arbeitszeitgesetz/i.test(c.titre || "") || /arbzg/i.test(c.texte || "")));

  // ---- Meme releve sur la ligne SAMSTAG (l'autre bout de la paire) ----
  const releveSa = await page.evaluate((i) => {
    const row = document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]')?.closest("tr");
    if (!row) return null;
    const chips = [...row.querySelectorAll(".wchip")].map((c) => ({ texte: c.innerText.trim(), titre: c.getAttribute("title") }));
    return { chips };
  }, iSa);
  constats.releve_ligne_samstag = releveSa;

  // ---- RETOUR AU MOSAIQUE, PASTILLE .wm-warn AVANT NETTOYAGE ----
  await klickText(page, "PLANUNG");
  await warten(500);
  await klickText(page, "Wochenplan");
  await warten(1200);
  await chercher(NOM_TEST);
  await warten(1200);
  const mosaikPendantViolation = await page.evaluate(() => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return cartes.map((c) => ({ texte: c.innerText.slice(0, 200), warn_present: !!c.querySelector(".wm-warn") }));
  });
  constats.mosaik_pendant_violation = mosaikPendantViolation;
  await bild(page, "r08-t16c-d-mosaique-pendant-violation.jpeg");

  // ---- NETTOYAGE : rouvrir, puis rendre le sol (voir nettoyer()) ----
  const ouverte2 = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte2) throw new Error("impossible de rouvrir le detail pour le nettoyage");
  await warten(1000);

  await nettoyer(page, constats);
  nettoye = true;
  await bild(page, "r08-t16c-e-apres-nettoyage.jpeg");

  // ---- RE-VERIFICATION FINALE : mosaique identique au sol avant ----
  await klickText(page, "PLANUNG");
  await warten(500);
  await klickText(page, "Wochenplan");
  await warten(1200);
  await chercher(NOM_TEST);
  await warten(1200);
  const solApresMosaik = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE") && /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    return carte ? { texte: carte.innerText.slice(0, 200), warn_present: !!carte.querySelector(".wm-warn") } : null;
  });
  constats.sol_apres_mosaik = solApresMosaik;
  constats.sol_identique = !!(solAvantMosaik && solApresMosaik && solAvantMosaik.texte === solApresMosaik.texte);
  await bild(page, "r08-t16c-f-mosaique-revevifie.jpeg");

} catch (e) {
  constats.erreur = String(e && e.message || e);
  process.exitCode = 1;
} finally {
  // 03.09.2026 — LE SOL SE REND TOUJOURS. Quatre ecritures en production
  // (heures, jour ouvert, deux lignes) : si la mesure meurt en chemin,
  // c'est ICI qu'elles repartent. L'echec du nettoyage s'ECRIT, il ne se
  // jette pas — un catch muet ferait passer un Kasten sali pour propre.
  if (!nettoye && page && (lignesPosees > 0 || sonntagActive || saAvant !== null)) {
    try {
      await nettoyer(page, constats);
      constats.nettoyage_de_secours = { lignes_posees: lignesPosees, sonntag_ouvert_par_la_sonde: sonntagActive };
      constats.sol_rendu = true;
    } catch (e2) {
      constats.nettoyage_de_secours = { echec: String((e2 && e2.message) || e2), lignes_posees: lignesPosees, sonntag_ouvert_par_la_sonde: sonntagActive };
      constats.sol_rendu = false;
    }
  }
  // Le constat se dit APRES le nettoyage : « sol_rendu » est la seule
  // ligne qui dise si la production est propre.
  console.log(JSON.stringify(constats, null, 2));
  await nav.close();
}
