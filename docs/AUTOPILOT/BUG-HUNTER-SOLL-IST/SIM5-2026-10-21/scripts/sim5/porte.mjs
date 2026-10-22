// ============================================================
//  SIM5-2026-10-21 · LOT 0 · LA PORTE DE CONNEXION DE LA CAMPAGNE SIM5.
//
//  MESURE DU 21.10 (lot 0, cet essai de fumée) : aucune des DEUX portes
//  existantes ne convient telle quelle à notre mélange de comptes
//  (Disposition p-rolle-* ET Mitarbeiter p-sim5-m0X, dans un Chrome
//  HEADLESS) :
//    · scripts/v10/oeil/vt2609-anmeldung.mjs#anmeldenVt2609ImFenster tape
//      le mot de passe au clavier (sûr en headless) MAIS ne clique JAMAIS
//      l'onglet « Disposition »/« Mitarbeiter » (Wortlaut 550, 14.10) : sur
//      un compte Disposition, l'onglet reste sur « Mitarbeiter » par
//      défaut, et l'écran répond « Dieses Konto ist mit keiner
//      Mitarbeiter-Akte verknüpft » — MESURÉ ICI MÊME, auth/v1/token à 200,
//      ce n'est PAS un mot de passe refusé ;
//    · scripts/v10/oeil/anmeldung-im-fenster.mjs#anmeldenImFenster clique
//      bien cet onglet, MAIS colle les identifiants par le PRESSE-PAPIERS
//      Windows (scripts/marathon/josan-secret-clipboard.ps1) — que son
//      propre commentaire (K-1788) décrit comme ILLISIBLE par un Chrome
//      HEADLESS, et vérifie lui-même (collageUrteil : 0 signe collé). Notre
//      essai de fumée tourne headless (RAM : 7,2 Go, un seul Chrome).
//
//  CE FICHIER NE RÉINVENTE PAS LA LECTURE D'ÉCRAN : il réutilise TEL QUEL
//  scripts/v10/gemeinsam.mjs (sitzungAmSchirm, schirmLesen, schirmDeutung,
//  schirmUrteil, warten) — le même juge des deux portes existantes — et
//  scripts/v10/oeil/vt2609-profile.mjs#geheimnisLesen (coffre DPAPI,
//  identique à vt2609-anmeldung.mjs). Il COMBINE : la frappe clavier (sûre
//  en headless) + le clic de l'onglet « disposition »/« mitarbeiter »
//  (copié mot pour mot de anmeldenImFenster, même sélecteur
//  `form button[data-welt="…"]`, même défaut « disposition », même garde
//  « build d'avant la règle, pas de data-welt : on n'y clique rien »).
//
//  Rend { lebt, zustand, geste, grund, sekunden } — même forme que les deux
//  portes existantes, pour rester interchangeable dans comptes.mjs.
// ============================================================
import {
  sitzungAmSchirm, schirmLesen, schirmDeutung, schirmUrteil, warten,
} from "../../../../../../scripts/v10/gemeinsam.mjs";
import { geheimnisLesen } from "../../../../../../scripts/v10/oeil/vt2609-profile.mjs";

/** Les lignes rendues par les <form> : témoin d'un message neuf après clic
 *  (copié de anmeldung-im-fenster.mjs#texteDuFormulaires). */
async function texteDuFormulaires(page) {
  try {
    return await page.evaluate(() => [...document.querySelectorAll("form")]
      .flatMap((f) => (f.innerText || "").split("\n"))
      .map((s) => s.trim()).filter(Boolean));
  } catch { return []; }
}

/** Les bandeaux de refus de la maison, OU QU'ILS SOIENT dans la page — pas
 *  seulement dans un <form>. CONSIGNES-SIM5.md §4 nomme .jg-err et
 *  [role=alert] ; un refus rendu hors du formulaire echappait sinon a la
 *  lecture (mesure du 21.10, lot 0 bis). */
async function bandeauxDeLaPage(page) {
  try {
    return await page.evaluate(() => {
      const vu = new Set();
      for (const sel of [".jg-err", "[role=alert]"]) {
        for (const el of document.querySelectorAll(sel)) {
          const t = (el.innerText || "").replace(/\s+/g, " ").trim();
          if (t) vu.add(t.slice(0, 200));
        }
      }
      return [...vu];
    });
  } catch { return []; }
}

/** `welt` : "disposition" (p-rolle-*, défaut) ou "mitarbeiter" (p-sim5-m0X).
 *  Un build sans `data-welt` ne fait rien cliquer (même garde que la porte
 *  générale). */
async function basculerMonde(page, welt) {
  await page.evaluate((w) => {
    const t = document.querySelector(`form button[data-welt="${w}"]`);
    if (t && t.getAttribute("aria-pressed") !== "true") t.click();
  }, welt === "mitarbeiter" ? "mitarbeiter" : "disposition");
}

/**
 * Connecte `page` (déjà portée sur l'app) avec le mot de passe de campagne,
 * dans le MONDE `welt`. Ne journalise, n'imprime ni ne rend jamais le
 * secret — seule sa LONGUEUR (comme les deux portes existantes).
 */
export async function connecter(page, { konto, mail, welt = "disposition", sekunden = 40, nachSekunden = 45, aufProfilwahl = null } = {}) {
  const depart = Date.now();
  const seit = () => Math.round((Date.now() - depart) / 100) / 10;

  const avant = await sitzungAmSchirm(page, { sekunden, aufProfilwahl });
  if (avant.lebt) return { lebt: true, zustand: avant.zustand, geste: "schon_offen", grund: avant.grund, sekunden: seit() };
  if (avant.zustand !== "anmeldeformular") {
    return { lebt: false, zustand: avant.zustand, geste: "nichts", grund: avant.grund, sekunden: seit() };
  }

  const forme = await page.evaluate(() => ({
    mails: document.querySelectorAll("form input[type=email]").length,
    pws: document.querySelectorAll("form input[type=password]").length,
    knopf: document.querySelectorAll("form button[type=submit]").length,
  }));
  if (forme.mails !== 1 || forme.pws !== 1 || forme.knopf < 1) {
    return { lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(),
      grund: `le formulaire de connexion n'est pas celui attendu (mails=${forme.mails} pws=${forme.pws} knopf=${forme.knopf})` };
  }

  // ORDRE identique à anmeldung-im-fenster.mjs#anmeldenImFenster : remplir
  // D'ABORD, basculer le monde ENSUITE, juste avant de soumettre — l'ordre
  // prouvé par la porte générale, pas deviné.
  let pw = null;
  let zeichen = { mail: 0, pw: 0 };
  try {
    pw = geheimnisLesen();
    await page.click("form input[type=email]", { clickCount: 3 });
    await page.type("form input[type=email]", mail || konto, { delay: 5 });
    await page.click("form input[type=password]", { clickCount: 3 });
    await page.type("form input[type=password]", pw, { delay: 5 });
    zeichen = await page.evaluate(() => ({
      mail: (document.querySelector("form input[type=email]") || {}).value?.length || 0,
      pw: (document.querySelector("form input[type=password]") || {}).value?.length || 0,
    }));
  } catch (e) {
    return { lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(),
      grund: `le coffre n'a pas pu etre lu ou tape : ${(e && e.message) || e}` };
  } finally { pw = null; }

  if (!zeichen.mail || !zeichen.pw) {
    return { lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(), zeichen,
      grund: `un champ du formulaire est reste vide (adresse ${zeichen.mail} signes, mot de passe ${zeichen.pw}) : defaut d'instrument, pas un mauvais mot de passe` };
  }

  await basculerMonde(page, welt);
  const avantTexte = await texteDuFormulaires(page);
  const clic = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return { da: false };
    if (b.disabled) return { da: true, deaktiviert: true };
    b.click();
    return { da: true, deaktiviert: false };
  });
  if (!clic.da) return { lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(), grund: "aucun bouton de soumission trouve" };
  if (clic.deaktiviert) return { lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(), grund: "le bouton « Anmelden » etait desactive : rien n'a ete soumis" };

  const findeDepart = Date.now();
  let zustand = "unentschieden", profilwahlDurchschritten = false;
  while (Date.now() - findeDepart < nachSekunden * 1000) {
    await warten(1000);
    let vue;
    try { vue = await schirmLesen(page); } catch { continue; }
    zustand = schirmDeutung(vue);
    if (zustand === "profilwahl" && typeof aufProfilwahl === "function" && !profilwahlDurchschritten) {
      profilwahlDurchschritten = true;
      await aufProfilwahl(page);
      await warten(2500);
      continue;
    }
    const urteil = schirmUrteil(zustand);
    if (urteil.gesetzt) {
      if (urteil.lebt) return { lebt: true, zustand, geste: "angemeldet", grund: urteil.grund, sekunden: seit() };
      // Le refus NOMME : un message neuf dans le <form>, ou un bandeau de la
      // maison (.jg-err / [role=alert]) n'importe ou dans la page. Celui-la
      // est une reponse, et on conclut tout de suite.
      if (zustand === "anmeldeformular") {
        const neu = avantTexte.length
          ? (await texteDuFormulaires(page)).filter((l) => l.length >= 5 && !avantTexte.includes(l))
          : [];
        const bandeaux = await bandeauxDeLaPage(page);
        if (neu.length || bandeaux.length) {
          const dit = [...neu, ...bandeaux].join(" · ").slice(0, 200);
          return { lebt: false, zustand, geste: "nichts", sekunden: seit(), bandeaux,
            grund: `le formulaire a repondu : « ${dit} » (identifiants refuses, mauvais monde, compte non active, ou trop d'essais)` };
        }
        // MESURE DU 21.10 (lot 0 bis, cloud) : apres un POST /auth/v1/token a
        // 200 et SANS aucun bandeau, cet ecran re-rend le formulaire de
        // connexion pendant son amorcage, puis pose la maison vers 17-18 s.
        // L'ancien code concluait des la PREMIERE vue du formulaire (~12 s) :
        // un compte sur deux etait declare refuse alors qu'il se connectait.
        // CONSIGNES-SIM5.md §4 : « attends jusqu'a 45 s par demi-seconde avant
        // de conclure ». Un formulaire SANS message n'est donc pas un verdict :
        // on continue d'attendre jusqu'au bout du budget.
        continue;
      }
      return { lebt: false, zustand, geste: "nichts", sekunden: seit(), grund: urteil.grund };
    }
  }
  const bandeauxFin = await bandeauxDeLaPage(page);
  return { lebt: false, zustand, geste: "nichts", sekunden: seit(), bandeaux: bandeauxFin,
    grund: `l'ecran est reste sur « ${zustand} » ${nachSekunden} s apres la soumission${bandeauxFin.length ? ` — bandeau : « ${bandeauxFin.join(" · ").slice(0, 200)} »` : " (aucun bandeau de refus a l'ecran)"}` };
}
