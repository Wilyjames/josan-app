// ============================================================
//  V10 · R08 — TEST 16, VOLET "DEUX SCHICHTEN POUR LA MEME PERSONNE
//  AU MEME MOMENT" + ETALON n178 (LE PANNEAU COMPTE DES PROBLEMES,
//  PAS DES LIGNES) REJOUES A L'ECRAN, EN PRODUCTION.
//
//  Continue le dossier R08 (K-0121 : ArbZG >10h et Ruhezeit <11h deja
//  eprouves par K-0083/K-0089 ; la discordance Unterkunft/Kraftstoff
//  attend un tick de JUGEMENT). Ce tick avance la partie MESURE encore
//  ouverte de TEST 16 sans cette dependance : poser DEUX FOIS le MEME
//  candidat sur LA MEME Schicht (meme jour, meme Baustelle) et lire
//  DEUX signaux distincts, tous deux au moment meme de la saisie :
//
//  (1) la pastille "Doppel: 2×" par LIGNE (App.jsx l.3718, dayCount) ;
//  (2) le tiroir Befund SOUS la Schicht (einsatzsteuerung/logic.js,
//      fonction `befund`, dedoublonnage `einmal()` l.760) — la meme
//      personne posee deux fois ne doit PAS faire compter deux fois un
//      seul et meme probleme (etalon n178, deja banc-teste par
//      n178-ein-problem-zaehlt-einmal.test.js, jamais rejoue a l'ecran
//      dans cette campagne).
//
//  SEMIS ISOLE, MEME DISCIPLINE QUE K-0083/K-0089 : deux lignes ajoutees
//  puis retirees, aucune modification permanente au Kasten Samstag de
//  P-R08-BAUSTELLE, sol re-verifie identique a l'avant en fin de tick.
//
//  Usage : node scripts/v10/oeil/r08-test16-doppelposten-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const NOM_TEST = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-VOLLZEIT";

const rapport = { am: new Date().toISOString(), etapes: [] };
function bildSur(nom, page) { return bild(nom, page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

async function lireStorageCandidat(page) {
  return page.evaluate(async (nom) => {
    const rep = await window.storage.get("app:stammdaten", true);
    const s = rep && rep.value ? JSON.parse(rep.value) : {};
    const ma = (s.mitarbeiter || []).find((m) => m.name === nom);
    return { present: !!ma, start: ma ? (ma.start || null) : null };
  }, CANDIDAT);
}

/** Les lignes de l'equipe (Gemeldet als), dans le SEUL tableau k2-team
 *  rendu (un seul jour actif sur ce Kasten). */
async function lireLignes(page) {
  return page.evaluate((nom) => {
    const rows = [...document.querySelectorAll("#k2-detail table.k2-team tbody tr")];
    return rows.map((tr) => {
      const gInp = tr.querySelector('input[list="k2-manames"]');
      const chips = [...tr.querySelectorAll(".wchip")].map((c) => ({ texte: c.innerText.trim(), titre: c.getAttribute("title") }));
      return {
        valeur: gInp ? gInp.value : null,
        doppel_present: chips.some((c) => /^Doppel:/.test(c.texte)),
        doppel_texte: (chips.find((c) => /^Doppel:/.test(c.texte)) || {}).texte || null,
      };
    }).filter((r) => r.valeur === nom);
  }, CANDIDAT);
}

/** Le tiroir Befund rendu sous la Schicht (befund-sek / befund-zeile). */
async function lireBefund(page) {
  return page.evaluate((nom) => {
    const sections = [...document.querySelectorAll("#k2-detail .befund .befund-sek")];
    return sections.map((sec) => {
      const ebene = [...sec.classList].find((c) => c !== "befund-sek") || null;
      const anzahl = Number((sec.querySelector(".befund-kopf .n") || {}).innerText || "0");
      const zeilesDuCandidat = [...sec.querySelectorAll(".befund-zeile")]
        .filter((z) => (z.querySelector("b") || {}).innerText === nom)
        .map((z) => (z.innerText || "").replace(/\n/g, " · "));
      return { ebene, anzahl, zeiles_total: sec.querySelectorAll(".befund-zeile").length, zeiles_du_candidat: zeilesDuCandidat };
    });
  }, CANDIDAT);
}

async function ajouterLigne(page) {
  const avant = (await lireLignesToutes(page)).length;
  const ok = await klick("+ Mitarbeiter", { p: page, genau: false });
  if (!ok) throw new Error("clic '+ Mitarbeiter' a echoue");
  await stabil(page, { minMs: 300 });
  const apres = await lireLignesToutes(page);
  if (apres.length !== avant + 1) throw new Error("le nombre de lignes n'a pas augmente de 1 apres '+ Mitarbeiter' (" + avant + " -> " + apres.length + ")");
  const derniere = apres[apres.length - 1];
  const ok2 = await page.evaluate((sel, val) => {
    const inp = document.querySelector(sel);
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, derniere.selecteur, CANDIDAT);
  if (!ok2) throw new Error("saisie du nom sur la nouvelle ligne a echoue");
  await stabil(page, { minMs: 400 });
}

async function lireLignesToutes(page) {
  return page.evaluate(() => {
    const rows = [...document.querySelectorAll("#k2-detail table.k2-team tbody tr")];
    return rows.map((tr, i) => ({ index: i, selecteur: `#k2-detail table.k2-team tbody tr:nth-child(${i + 1}) input[list="k2-manames"]` }));
  });
}

async function supprimerLignesCandidat(page) {
  let boucle = 0;
  while (boucle < 5) {
    const supprime = await page.evaluate((nom) => {
      const rows = [...document.querySelectorAll("#k2-detail table.k2-team tbody tr")];
      const cible = rows.find((tr) => (tr.querySelector('input[list="k2-manames"]') || {}).value === nom);
      if (!cible) return false;
      const bouton = cible.querySelector(".edp-del");
      if (!bouton) return false;
      bouton.click();
      return true;
    }, CANDIDAT);
    if (!supprime) break;
    await stabil(page, { minMs: 300 });
    boucle++;
  }
  return boucle;
}

try {
  const page = await ecran({ profil: "Einsatzleiter" });
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  const okNav1 = await klick("PLANUNG") && await klick("Wochenplan", { genau: false });
  if (!okNav1) throw new Error("navigation 'Wochenplan' a echoue");

  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!okSearch) throw new Error("champ de recherche introuvable");
  await stabil(page, { minMs: 400 });

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await stabil(page, { minMs: 400 });
  await bildSur("r08-t16d-a-detail-avant.jpeg", page);

  const solAvant = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return { carte_texte: carte ? carte.innerText.slice(0, 200) : null };
  });
  const lignesAvant = await lireLignes(page);
  const befundAvant = await lireBefund(page);
  rapport.avant = { sol: solAvant, lignes_candidat: lignesAvant, befund: befundAvant };
  if (lignesAvant.length) throw new Error(CANDIDAT + " porte deja une ligne sur ce Kasten — sonde non jetable");

  rapport.storage_candidat = await lireStorageCandidat(page);

  // ---- POSER LE CANDIDAT UNE PREMIERE FOIS ----
  await ajouterLigne(page);
  await bildSur("r08-t16d-b-premiere-ligne.jpeg", page);
  const apres1 = { lignes: await lireLignes(page), befund: await lireBefund(page) };
  rapport.apres_premiere_ligne = apres1;
  rapport.etapes.push({ pas: "premiere_ligne_posee", ok: apres1.lignes.length === 1 && !apres1.lignes[0].doppel_present });

  // ---- POSER LE CANDIDAT UNE SECONDE FOIS, MEME JOUR, MEME BAUSTELLE ----
  await ajouterLigne(page);
  await bildSur("r08-t16d-c-seconde-ligne-doppel.jpeg", page);
  const apres2 = { lignes: await lireLignes(page), befund: await lireBefund(page) };
  rapport.apres_seconde_ligne = apres2;

  // ---- (1) LA PASTILLE PAR LIGNE : "Doppel: 2×" sur LES DEUX lignes ----
  const doppelSurLesDeux = apres2.lignes.length === 2 && apres2.lignes.every((l) => l.doppel_present && /2\s*×/.test(l.doppel_texte || ""));
  rapport.etapes.push({ pas: "doppel_chip_sur_les_deux_lignes", ok: doppelSurLesDeux, detail: apres2.lignes });

  // ---- (2) ETALON n178 : chaque section du Befund NE COMPTE le candidat
  //      qu'UNE FOIS, meme s'il occupe deux postens identiques ----
  const candidatJamaisDouble = apres2.befund.every((sec) => sec.zeiles_du_candidat.length <= 1);
  rapport.etapes.push({ pas: "n178_candidat_jamais_double_dans_befund", ok: candidatJamaisDouble, detail: apres2.befund });
  // Le compte du jeton (sek.anzahl) doit rester le NOMBRE DE PERSONNES
  // concernees, jamais superieur au nombre de .befund-zeile REELLEMENT
  // rendues pour cette section (n171/n178 meme famille : un compteur
  // qui n'est pas le total de ce qu'il annonce).
  const anzahlCoherent = apres2.befund.every((sec) => sec.anzahl === sec.zeiles_total);
  rapport.etapes.push({ pas: "anzahl_egale_zeiles_total", ok: anzahlCoherent, detail: apres2.befund });

  // ---- NETTOYAGE : retirer les deux lignes, sol identique a l'avant ----
  const nbSupprimees = await supprimerLignesCandidat(page);
  rapport.lignes_supprimees = nbSupprimees;
  await bildSur("r08-t16d-d-apres-nettoyage.jpeg", page);

  const lignesApresNettoyage = await lireLignes(page);
  const befundApresNettoyage = await lireBefund(page);
  rapport.apres_nettoyage = { lignes_candidat: lignesApresNettoyage, befund: befundApresNettoyage };
  rapport.etapes.push({ pas: "nettoyage_complet", ok: nbSupprimees === 2 && lignesApresNettoyage.length === 0 && befundApresNettoyage.length === 0 });

  await klick("PLANUNG");
  await klick("Wochenplan", { genau: false });
  await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur); inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, "Suchen — Baustelle", NOM_TEST);
  await stabil(page, { minMs: 400 });
  const solApres = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return { carte_texte: carte ? carte.innerText.slice(0, 200) : null };
  });
  rapport.sol_apres = solApres;
  rapport.sol_identique = solApres.carte_texte === solAvant.carte_texte;
  rapport.etapes.push({ pas: "sol_identique_a_lavant", ok: rapport.sol_identique });
  await bildSur("r08-t16d-e-mosaique-reverifiee.jpeg", page);

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R08-TEST16-DOPPELPOSTEN.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
