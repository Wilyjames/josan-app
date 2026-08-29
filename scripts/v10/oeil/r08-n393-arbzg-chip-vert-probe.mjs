// ============================================================
//  V10 · R08 — n°393 : LE VERT, REJOUE A L'ECRAN DE PRODUCTION.
//
//  Rejoue EXACTEMENT le scenario qui avait mis le defaut a nu :
//  r08-test16-arbzg-uebertag-probe.mjs (K-0083, 28.08). Le Kasten Samstag
//  de P-R08-BAUSTELLE est etendu a 07:00-19:00 (12 h nettes, au-dela des
//  dix heures de l'ArbZG), P-R01-VOLLZEIT y est pose, et l'on lit DEUX
//  surfaces, pas une :
//
//    (1) LA LIGNE, au moment meme de la saisie — le chip "⚠ ArbZG"
//        (App.jsx, ligne planifiee). Muet le 28.08.
//    (2) LA CARTE DU MOSAIQUE, sans ouvrir le detail — la pastille
//        ".wm-warn". Muette le 28.08 aussi (K-0089), meme cause.
//
//  Les deux lisaient `arbzg[nom|jour]` avec le nom tel qu'ecrit, quand le
//  plan avait pose la clef en minuscules. Le correctif du n°393 les fait
//  passer par `arbzgHinweise`. Ce banc-ci n'est PAS un verdict : le
//  verdict est l'ecran, c'est pourquoi on le joue en production.
//
//  DISCIPLINE DE SOL (K-0079, K-0083, K-0089) : la ligne posee est
//  TOUJOURS une ligne NEUVE (jamais celle d'un autre tick vivant), les
//  heures d'origine sont RELUES avant d'etre changees et restaurees
//  telles quelles, et le mosaique est recompare octet pour octet.
//
//  Usage : node scripts/v10/oeil/r08-n393-arbzg-chip-vert-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-VOLLZEIT";
const HEURES_TEST = "07:00-19:00";
// Les heures d'origine du Kasten, etablies et restaurees par K-0079, K-0083 et
// K-0089. Elles servent de FILET : si un essai precedent est mort avant son
// nettoyage, le champ porte encore HEURES_TEST, et restaurer « ce qu'on a lu »
// graverait le semis dans le plan au lieu de l'effacer.
const HEURES_ORIGINE = "07:00-15:00";
// Une ligne de personne = DEUX champs sur la meme datalist (gemeldet, puis
// abgerechnet). Compter les champs pour compter les lignes, c'est compter
// double : la mesure du 29.08 a bute exactement la-dessus (0 -> 2).
const FELDER_PRO_ZEILE = 2;

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });

async function klickTexte(p, txt, { tag = "button, a, [role=button], [role=tab], li, div[onclick], summary, label", genau = false } = {}) {
  return p.evaluate((txt, tag, genau) => {
    const els = [...document.querySelectorAll(tag)].filter((e) => {
      const t = (e.innerText || e.textContent || "").trim();
      return t && (genau ? t === txt : t.includes(txt));
    }).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt, tag, genau);
}

async function setzeFeld(p, selecteur, valeur) {
  return p.evaluate((sel, val) => {
    const inp = document.querySelector(sel);
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, selecteur, valeur);
}

/** Le mosaique, filtre sur la Baustelle : ce que la carte dit, et si elle
 *  porte la pastille d'avertissement. C'est la surface (2). */
async function mosaiqueLesen(page) {
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await warten(1200);
  await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur); inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, "Suchen — Baustelle", NOM_TEST);
  await warten(1500);
  return page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return { gefunden: false };
    const warn = cible.querySelector(".wm-warn");
    return {
      gefunden: true,
      karten_gesamt: cartes.length,
      karte_texte: cible.innerText.slice(0, 200),
      warn_present: !!warn,
      warn_titel: warn ? warn.getAttribute("title") : null,
    };
  }, NOM_TEST);
}

async function detailOeffnen(page) {
  const ok = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ok) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1200);
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await warten(1000);
    dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto") && document.body.innerText.includes("Showroom"));
  }
  if (!dedans) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  // ---- SOL AVANT : la carte du mosaique, sans violation ----
  constats.mosaique_avant = await mosaiqueLesen(page);
  if (!constats.mosaique_avant.gefunden) throw new Error(`aucune carte ${NOM_TEST} au mosaique`);
  await bild(page, "r08-n393-a-mosaique-avant.jpeg");

  await detailOeffnen(page);
  await bild(page, "r08-n393-b-detail-avant.jpeg");

  // Les heures d'ORIGINE se relisent : on ne restaure jamais une valeur devinee.
  const heuresAvant = await page.evaluate(() => document.querySelector("#k2-detail input.k2-in.t")?.value || null);
  constats.heures_avant = heuresAvant;
  const felderAvant = await page.evaluate(() => document.querySelectorAll('#k2-detail input[list="k2-manames"]').length);
  constats.felder_avant = felderAvant;
  constats.lignes_avant = felderAvant / FELDER_PRO_ZEILE;

  // ---- SEMIS : douze heures, puis le candidat sur une ligne NEUVE ----
  if (!await setzeFeld(page, "#k2-detail input.k2-in.t", HEURES_TEST))
    throw new Error("champ des heures (k2-in.t) introuvable dans #k2-detail");
  await warten(1000);
  constats.heures_apres_extension = await page.evaluate(() => document.querySelector("#k2-detail input.k2-in.t")?.value || null);

  // TOUJOURS une ligne neuve : reutiliser une ligne existante serait ecrire
  // dans le poste d'un autre tick vivant (lecon de K-0235).
  constats.ligne_ajoutee = await klickTexte(page, "+ Mitarbeiter", { genau: false });
  await warten(900);
  const felderPendant = await page.evaluate(() => document.querySelectorAll('#k2-detail input[list="k2-manames"]').length);
  if (felderPendant !== felderAvant + FELDER_PRO_ZEILE)
    throw new Error(`la ligne neuve n'est pas apparue (${felderAvant} -> ${felderPendant} champs)`);

  const nomOk = await page.evaluate((val) => {
    const inps = [...document.querySelectorAll('#k2-detail input[list="k2-manames"]')];
    const inp = inps[inps.length - 2];               // « gemeldet » de MA ligne
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, CANDIDAT);
  if (!nomOk) throw new Error("champ Gemeldet als (k2-manames) introuvable");
  await warten(1500);
  await bild(page, "r08-n393-c-candidat-pose.jpeg");

  // ---- SURFACE (1) : LE CHIP DE LA LIGNE, AU MOMENT DE LA SAISIE ----
  const releve = await page.evaluate(() => {
    const inps = [...document.querySelectorAll('#k2-detail input[list="k2-manames"]')];
    const row = inps[inps.length - 2]?.closest("tr");
    if (!row) return null;
    return {
      nom_lu: inps[inps.length - 2].value,
      chips: [...row.querySelectorAll(".wchip")].map((c) => ({ texte: c.innerText.trim(), titre: c.getAttribute("title") })),
      html_row_snippet: row.innerHTML.slice(0, 1400),
    };
  });
  constats.releve_ligne = releve;
  constats.porte_a_accepte_le_nom = releve?.nom_lu === CANDIDAT;
  constats.badge_arbzg_present = !!(releve && releve.chips.some(
    (c) => /arbeitszeitgesetz/i.test(c.titre || "") || />\s*10h/i.test(c.texte || "")));

  // ---- SURFACE (2) : LA PASTILLE DU MOSAIQUE, PENDANT LA VIOLATION ----
  constats.mosaique_pendant = await mosaiqueLesen(page);
  await bild(page, "r08-n393-d-mosaique-pendant-violation.jpeg");

  // ---- NETTOYAGE : ma ligne, puis les heures d'origine ----
  await detailOeffnen(page);
  constats.ligne_supprimee = await page.evaluate(() => {
    const inps = [...document.querySelectorAll('#k2-detail input[list="k2-manames"]')];
    const row = inps[inps.length - 2]?.closest("tr");
    const bouton = row ? row.querySelector(".edp-del") : null;
    if (!bouton) return false;
    bouton.click(); return true;
  });
  await warten(900);
  const heuresZiel = heuresAvant === HEURES_TEST ? HEURES_ORIGINE : heuresAvant;
  constats.heures_rendues = heuresZiel;
  constats.heures_restaurees_ecriture_ok = await setzeFeld(page, "#k2-detail input.k2-in.t", heuresZiel);
  await warten(1000);
  constats.felder_apres = await page.evaluate(() => document.querySelectorAll('#k2-detail input[list="k2-manames"]').length);
  constats.lignes_apres = constats.felder_apres / FELDER_PRO_ZEILE;
  await bild(page, "r08-n393-e-apres-nettoyage.jpeg");

  // ---- RE-VERIFICATION : le sol rendu tel qu'il etait ----
  constats.mosaique_apres = await mosaiqueLesen(page);
  constats.sol_identique = constats.mosaique_apres.karte_texte === constats.mosaique_avant.karte_texte;
  constats.warn_eteint_apres = constats.mosaique_apres.warn_present === false;
  await bild(page, "r08-n393-f-mosaique-reverifie.jpeg");

  constats.verdikt = {
    ligne_parle: constats.badge_arbzg_present,
    mosaique_parle: constats.mosaique_pendant.warn_present === true,
    sol_rendu: constats.sol_identique && constats.felder_apres === felderAvant,
  };

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}
