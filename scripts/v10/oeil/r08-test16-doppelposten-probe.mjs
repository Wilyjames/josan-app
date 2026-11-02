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
//  (1) la pastille "Doppel: 2×" par LIGNE (App.jsx : `dayCount` l.2576,
//      la pastille elle-meme l.3954 — relu le 03.09.2026 ; les numeros
//      « l.3718 » dataient d'avant la campagne des 45 reparations) ;
//  (2) le tiroir Befund SOUS la Schicht (einsatzsteuerung/logic.js,
//      fonction `befund`, dedoublonnage `einmal()`) — la meme
//      personne posee deux fois ne doit PAS faire compter deux fois un
//      seul et meme probleme (etalon n178, deja banc-teste par
//      n178-ein-problem-zaehlt-einmal.test.js, jamais rejoue a l'ecran
//      dans cette campagne).
//
//  SEMIS ISOLE, MEME DISCIPLINE QUE K-0083/K-0089 : deux lignes ajoutees
//  puis retirees, aucune modification permanente au Kasten Samstag de
//  P-R08-BAUSTELLE, sol re-verifie identique a l'avant en fin de tick.
//
//  ---- ADAPTATION DU 03.09.2026 (tick oeil-63, apres K-1452..K-1542) ----
//  Trois defauts D'INSTRUMENT repares ici ; aucun n'etait un defaut de
//  l'application :
//   1. LE SOL N'ETAIT RENDU QUE SI TOUT ALLAIT BIEN. Le nettoyage vivait
//      dans le `try` : la moindre erreur entre la 1re et la 2e ligne
//      laissait une (ou deux) ligne(s) EN PRODUCTION. Il est passe dans
//      le `finally`, idempotent, et il retire aussi les lignes VIDES que
//      la sonde a creees — Q25 (02.09.2026) : « + Mitarbeiter » ne
//      pre-choisit plus de fonction, la ligne naît nue et la carte
//      affiche « (offen) » (App.jsx l.2127) ; une ligne abandonnee avant
//      la saisie du nom restait donc invisible a un nettoyage qui ne
//      cherchait que le nom du candidat.
//   2. LE CLIC « + Mitarbeiter » VISAIT TOUT L'ECRAN. `klick()` prend le
//      plus COURT des elements qui contiennent le texte : sur un Kasten a
//      plusieurs jours actifs, ou a cote du « + Material » (meme classe
//      `.btn-addp`, App.jsx l.4029 et l.4100), rien ne disait QUEL bouton.
//      Le clic est desormais porte sur le bloc `.k2-day` qui tient la
//      table d'equipe, comme dans r08-test16-ruhezeit-probe.mjs.
//   3. LES SELECTEURS `tr:nth-child(n)` ETAIENT COMPTES SUR TOUTES LES
//      TABLES `.k2-team` A LA FOIS — l'equipe ET le materiel, qui porte
//      la meme classe (App.jsx l.4083) : le n-ieme d'une liste melangee
//      ne designe pas la n-ieme ligne d'un tbody. Tout se lit maintenant
//      DANS le bloc du jour, table d'equipe seule (`:not(.k2-mat)`).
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

// 03.09.2026 — La table du MATERIEL porte la meme classe `.k2-team`
// (App.jsx l.4083 : `table.k2-team.k2-mat`). Toute lecture d'equipe passe
// donc par `:not(.k2-mat)`, et par le bloc du JOUR : deux jours actifs sur
// le meme Kasten faisaient lire les lignes de l'autre.
const SEL_TEAM = "table.k2-team:not(.k2-mat) tbody tr";

/** L'index du bloc `.k2-day` qui tient la table d'equipe. Nomme, jamais
 *  suppose : le rapport doit dire SUR QUEL jour la sonde a travaille. */
async function blocEquipeIndex(page) {
  return page.evaluate((sel) => {
    const blocs = [...document.querySelectorAll("#k2-detail .k2-day")];
    const i = blocs.findIndex((b) => b.querySelector(sel.split(" tbody")[0]));
    return { index: i, jour: i >= 0 ? (blocs[i].querySelector(".k2-dn")?.textContent || "").trim() : null, jours_actifs: blocs.length };
  }, SEL_TEAM);
}

/** Les lignes de l'equipe (Gemeldet als) DANS LE BLOC DU JOUR vise. */
async function lireLignes(page, iJour) {
  return page.evaluate((nom, i, sel) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const rows = bloc ? [...bloc.querySelectorAll(sel)] : [];
    return rows.map((tr) => {
      const gInp = tr.querySelector('input[list="k2-manames"]');
      const chips = [...tr.querySelectorAll(".wchip")].map((c) => ({ texte: c.innerText.trim(), titre: c.getAttribute("title") }));
      // 03.09.2026 — « Doppel: » passe par tt() (App.jsx l.3954, six
      // langues) : la pastille se reconnait a son TITRE et a son motif
      // « n× », jamais au seul mot allemand. Une sonde qui lit une langue
      // rendrait ROUGE un ecran traduit.
      const estDoppel = (c) => /mehrfach|Doppel|plusieurs fois|multiple/i.test(c.titre || "") || /^\D*\d+\s*×$/.test(c.texte || "");
      return {
        valeur: gInp ? gInp.value : null,
        doppel_present: chips.some(estDoppel),
        doppel_texte: (chips.find(estDoppel) || {}).texte || null,
      };
    }).filter((r) => r.valeur === nom);
  }, CANDIDAT, iJour, SEL_TEAM);
}

/** Le tiroir Befund rendu sous la Schicht (befund-sek / befund-zeile),
 *  DANS le bloc du jour vise (03.09.2026 : chaque jour a le sien). */
async function lireBefund(page, iJour) {
  return page.evaluate((nom, i) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i] || document;
    const sections = [...bloc.querySelectorAll(".befund .befund-sek")];
    return sections.map((sec) => {
      const ebene = [...sec.classList].find((c) => c !== "befund-sek") || null;
      const anzahl = Number((sec.querySelector(".befund-kopf .n") || {}).innerText || "0");
      const zeilesDuCandidat = [...sec.querySelectorAll(".befund-zeile")]
        .filter((z) => (z.querySelector("b") || {}).innerText === nom)
        .map((z) => (z.innerText || "").replace(/\n/g, " · "));
      return { ebene, anzahl, zeiles_total: sec.querySelectorAll(".befund-zeile").length, zeiles_du_candidat: zeilesDuCandidat };
    });
  }, CANDIDAT, iJour);
}

/** Combien de lignes d'equipe le bloc du jour porte, en tout. */
async function compterLignes(page, iJour) {
  return page.evaluate((i, sel) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    return bloc ? bloc.querySelectorAll(sel).length : -1;
  }, iJour, SEL_TEAM);
}

async function ajouterLigne(page, iJour) {
  const avant = await compterLignes(page, iJour);
  // 03.09.2026 — le bouton se prend DANS le bloc du jour, et « Material »
  // s'exclut par le texte : les deux boutons partagent la classe .btn-addp.
  const ok = await page.evaluate((i) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    if (!bloc) return false;
    const b = [...bloc.querySelectorAll(".btn-addp")].find((x) => !/Material/i.test(x.textContent || ""));
    if (!b) return false;
    b.click();
    return true;
  }, iJour);
  if (!ok) throw new Error("bouton '+ Mitarbeiter' introuvable dans le bloc du jour n°" + iJour);
  await stabil(page, { minMs: 300 });
  const apres = await compterLignes(page, iJour);
  if (apres !== avant + 1) throw new Error("le nombre de lignes n'a pas augmente de 1 apres '+ Mitarbeiter' (" + avant + " -> " + apres + ")");
  lignesPosees++;                                   // le finally doit savoir
  const ok2 = await page.evaluate((i, sel, val) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const rows = [...bloc.querySelectorAll(sel)];
    const inp = rows[rows.length - 1]?.querySelector('input[list="k2-manames"]');
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return inp.value === val;
  }, iJour, SEL_TEAM, CANDIDAT);
  if (!ok2) throw new Error("saisie du nom sur la nouvelle ligne a echoue");
  await stabil(page, { minMs: 400 });
}

/** Retire les lignes du candidat ET les lignes VIDES posees par la sonde
 *  (Q25 : une ligne neuve n'a ni nom ni fonction — « (offen) »). La borne
 *  vaut le nombre de lignes reellement posees, jamais un chiffre magique :
 *  une boucle qui s'arrete a 5 laisserait la 6e en production. */
async function supprimerLignesSonde(page, iJour, aRetirer, videsAvant) {
  let boucle = 0;
  const borne = Math.max(0, aRetirer) + 2;
  while (boucle < borne) {
    const supprime = await page.evaluate((nom, i, sel, videsGarder) => {
      const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
      if (!bloc) return false;
      const rows = [...bloc.querySelectorAll(sel)];
      const val = (tr) => (tr.querySelector('input[list="k2-manames"]') || {}).value;
      let cible = rows.find((tr) => val(tr) === nom);
      if (!cible) {
        // Une ligne VIDE n'est retiree que s'il y en a PLUS qu'avant le
        // semis : la production a le droit d'en porter, et le sol se rend
        // tel qu'il etait, ni plus propre ni plus sale.
        const vides = rows.filter((tr) => typeof val(tr) === "string" && val(tr).trim() === "");
        if (vides.length <= videsGarder) return false;
        cible = vides[vides.length - 1];
      }
      const bouton = cible ? cible.querySelector(".edp-del") : null;
      if (!bouton) return false;
      bouton.click();
      return true;
    }, CANDIDAT, iJour, SEL_TEAM, videsAvant);
    if (!supprime) break;
    await stabil(page, { minMs: 300 });
    boucle++;
  }
  return boucle;
}

// 03.09.2026 — l'etat que le `finally` doit connaitre vit HORS du `try` :
// un nettoyage qui ne peut pas nommer la page ni le jour ne nettoie rien.
let page = null;
let iJour = -1;
let videsAvant = 0;
let lignesPosees = 0;
let nettoye = false;

try {
  page = await ecran({ profil: "Einsatzleiter" });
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

  const solAvant = await page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    return { carte_texte: carte ? carte.innerText.slice(0, 200) : null };
  }, NOM_TEST);

  const bloc = await blocEquipeIndex(page);
  rapport.bloc_equipe = bloc;
  if (bloc.index < 0) throw new Error("aucun bloc .k2-day ne porte de table d'equipe sur ce Kasten");
  iJour = bloc.index;
  // Combien de lignes VIDES la production porte deja : le nettoyage ne
  // doit rendre le sol ni plus propre ni plus sale qu'il ne l'a trouve.
  videsAvant = await page.evaluate((i, sel) => {
    const b = document.querySelectorAll("#k2-detail .k2-day")[i];
    return b ? [...b.querySelectorAll(sel)].filter((tr) => ((tr.querySelector('input[list="k2-manames"]') || {}).value || "").trim() === "").length : 0;
  }, iJour, SEL_TEAM);
  rapport.lignes_vides_avant = videsAvant;

  const lignesAvant = await lireLignes(page, iJour);
  const befundAvant = await lireBefund(page, iJour);
  rapport.avant = { sol: solAvant, lignes_candidat: lignesAvant, befund: befundAvant };
  if (lignesAvant.length) throw new Error(CANDIDAT + " porte deja une ligne sur ce Kasten — sonde non jetable");

  rapport.storage_candidat = await lireStorageCandidat(page);

  // ---- POSER LE CANDIDAT UNE PREMIERE FOIS ----
  await ajouterLigne(page, iJour);
  await bildSur("r08-t16d-b-premiere-ligne.jpeg", page);
  const apres1 = { lignes: await lireLignes(page, iJour), befund: await lireBefund(page, iJour) };
  rapport.apres_premiere_ligne = apres1;
  rapport.etapes.push({ pas: "premiere_ligne_posee", ok: apres1.lignes.length === 1 && !apres1.lignes[0].doppel_present });

  // ---- POSER LE CANDIDAT UNE SECONDE FOIS, MEME JOUR, MEME BAUSTELLE ----
  await ajouterLigne(page, iJour);
  await bildSur("r08-t16d-c-seconde-ligne-doppel.jpeg", page);
  const apres2 = { lignes: await lireLignes(page, iJour), befund: await lireBefund(page, iJour) };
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
  const nbSupprimees = await supprimerLignesSonde(page, iJour, lignesPosees, videsAvant);
  nettoye = true;
  rapport.lignes_supprimees = nbSupprimees;
  await bildSur("r08-t16d-d-apres-nettoyage.jpeg", page);

  const lignesApresNettoyage = await lireLignes(page, iJour);
  const befundApresNettoyage = await lireBefund(page, iJour);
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
  const solApres = await page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    return { carte_texte: carte ? carte.innerText.slice(0, 200) : null };
  }, NOM_TEST);
  rapport.sol_apres = solApres;
  rapport.sol_identique = solApres.carte_texte === solAvant.carte_texte;
  rapport.etapes.push({ pas: "sol_identique_a_lavant", ok: rapport.sol_identique });
  await bildSur("r08-t16d-e-mosaique-reverifiee.jpeg", page);

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  process.exitCode = 1;
} finally {
  // 03.09.2026 — LE SOL SE REND TOUJOURS. Si la mesure est morte apres
  // avoir pose une ligne, c'est ici — et seulement ici — qu'elle repart.
  // Le nettoyage ne peut pas faire echouer le rapport : son propre echec
  // s'ECRIT (jamais un catch muet), il ne se jette pas.
  if (!nettoye && lignesPosees > 0 && page) {
    try {
      const n = await supprimerLignesSonde(page, iJour, lignesPosees, videsAvant);
      rapport.nettoyage_de_secours = { lignes_posees: lignesPosees, lignes_retirees: n };
      rapport.sol_rendu = n >= lignesPosees;
    } catch (e2) {
      rapport.nettoyage_de_secours = { lignes_posees: lignesPosees, echec: String((e2 && e2.message) || e2) };
      rapport.sol_rendu = false;
    }
  }
  // Le rapport se dit APRES le nettoyage : sinon la ligne "sol_rendu" —
  // la seule qui dise si la production est propre — n'atteindrait jamais
  // la sortie standard (03.09.2026).
  console.log(JSON.stringify(rapport, null, 2));
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R08-TEST16-DOPPELPOSTEN.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
