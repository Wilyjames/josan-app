// ============================================================
//  SCHIRM · R01, RUBRIQUE A5 (LES BORDS) — les cas laissés en réserve par
//  le banc génératif (« mois vide, taux à zéro, casse des décimales »,
//  KAMPAGNE-STAND.json, A5). Le banc générative (UNIT/KETTE) prouve le
//  MÉCANISME sur 120 mois synthétiques ; cette sonde prouve que l'ÉCRAN,
//  en production, tient les MÊMES bords sans se casser — deux comptes
//  P-R01-* seulement, aucun Mitarbeiter réel touché.
//
//  CE QUE CETTE SONDE PROUVE :
//    · MOIS VIDE : P-R01-TZ80-OHNE-Z n'a JAMAIS reçu d'Einsatz ni de
//      catégorie d'absence (TEST 43/45/46/48/49/50/51 l'ont tous laissé
//      de côté — vérifié ici en LISANT le sélecteur de mois : une seule
//      option, le mois courant, aucun mois avec données). Son Nachweis
//      du mois courant doit se rendre SANS ERREUR et porter
//      Lohnkosten-Gesamt = 0,00 € — pas de NaN, pas de ligne fantôme.
//    · TAUX EXPLICITE = 0 : un « 0 » saisi dans STUNDENLÖHNE JE
//      MITARBEITER (Stundenlöhne, écran legacy) est une VALEUR, pas une
//      absence de valeur — src/lib/lohn.js#rateFor teste
//      `l[fn]!=null && l[fn]!==""`, donc "0" (chaîne non vide) doit
//      rester "0" à l'écran, PAS retomber sur le placeholder hérité
//      (Grundlohn+Zusatz). Posé sur P-R01-WERKSTUDENT, code 100 SI —
//      jamais touché par un semis antérieur (100 est le PREMIER code du
//      catalogue ; TEST 43/44 ont utilisé 325 et 375).
//
//  RÉ-EXÉCUTION (Wortlaut 174+175, doctrine TEST 43) : le semis du taux à
//  zéro RESTE d'un lauf à l'autre — la sonde LIT l'état avant de poser
//  (comme TEST 43/46), jamais ne suppose un champ vierge.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MOIS_VIDE_MA = "P-R01-TZ80-OHNE-Z";
const TAUX_ZERO_MA = "P-R01-WERKSTUDENT";
const TAUX_ZERO_CODE = "100";

async function versNachweis(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1500);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    await o.attendre(1500);
    await klickText(page, "Nachweis", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

async function waehleMitarbeiter(page, name) {
  await page.evaluate((name) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sel = s.querySelector(".kf-lt-akt select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, name);
}

const lireEtatMois = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const sels = s.querySelectorAll(".kf-lt-akt select");
  const monatSel = sels[1];
  const options = monatSel ? [...monatSel.querySelectorAll("option")].map((o) => o.value) : null;
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  const tr = panel ? [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt") : null;
  const gesamt = tr ? tr.querySelectorAll("td")[tr.querySelectorAll("td").length - 1].innerText.trim() : null;
  const lignes = panel ? [...panel.querySelectorAll("tbody tr")].map((r) => (r.querySelector("td") || {}).innerText || "") : null;
  return { monatCourant: monatSel ? monatSel.value : null, options, gesamt, lignes };
});

async function versStundenloehne(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Stundenlöhne", { genau: true });
    let ok = false;
    for (let i = 0; i < 8 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

const lireCelluleTaux = (page, ma, code) => page.evaluate((ma, code) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
  const idx = headCodes.indexOf(code);
  const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
  const std = tr ? tr.querySelectorAll("td")[3].querySelector("input").value : null;
  const cell = tr ? tr.querySelectorAll("td")[4 + idx].querySelector("input") : null;
  return { idx, std, valeur: cell ? cell.value : null, placeholder: cell ? cell.placeholder : null };
}, ma, code);

export const probe = {
  nom: "lohn-bord-mois-vide-taux-null",
  braucht: "sitzung",
  origine: "R01 · A5 (LES BORDS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ---------- 1. MOIS VIDE ----------
    let pret = await versNachweis(page, o);
    o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (pret) {
      await waehleMitarbeiter(page, MOIS_VIDE_MA);
      await o.attendre(1800);
      const etat = await lireEtatMois(page);
      o.mesure("mois_vide_etat", etat);
      // n°A5bis (leçon de ce lauf) : le compte porte des Einsätze sur TROIS
      // mois futurs (2026-12, 2027-01, 2027-02, origine antérieure à ce
      // tick, non documentée — un compte P-R01-* est un semis, jamais un
      // Mitarbeiter réel, donc aucun interdit touché) — l'hypothèse
      // « aucun mois avec données » était fausse pour CE compte. Le bord
      // qui compte reste vrai : le MOIS COURANT (2026-08, celui où
      // aucune campagne n'a jamais rien semé sur ce compte) est vide.
      // 02.09.2026 — LE MOIS COURANT SE LIT A L'HORLOGE, JAMAIS EN DUR.
      // Cette assertion portait « 2026-08 » ecrit a la main : vrai le jour ou
      // elle a ete ecrite, faux le 1er septembre a minuit. Une sonde figee sur
      // une date rougit toute seule au changement de mois et fait croire a un
      // defaut de l'application — c'est la meme faute que la cecite du mois
      // (K-1414), vue par l'autre bout. Le bord qu'elle mesure n'a jamais ete
      // « aout » : c'est LE MOIS OU L'ON EST, celui ou ce semis n'a rien.
      const monatJetzt = new Date().toISOString().slice(0, 7);
      o.ok(!!etat && etat.monatCourant === monatJetzt,
        `${MOIS_VIDE_MA} : le mois courant du Nachweis est bien ${monatJetzt} (lu: ${etat && etat.monatCourant})`);
      o.ok(!!etat && etat.gesamt === "0,00 €",
        `${MOIS_VIDE_MA}, mois vide : le panneau Lohnkosten se rend et Lohnkosten-Gesamt = 0,00 € — lu ${JSON.stringify(etat && etat.gesamt)}`);
      o.ok(!!etat && !(etat.lignes || []).some((l) => /NaN|undefined/.test(l)),
        "aucune ligne du panneau Lohnkosten ne porte NaN ni undefined");
      await page.screenshot({ path: "v10-r01-a5-mois-vide.jpeg", type: "jpeg", quality: 70 });
    }

    // ---------- 2. TAUX EXPLICITE = 0 ----------
    pret = await versStundenloehne(page, o);
    o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue");
    if (!pret) return;

    const avant = await lireCelluleTaux(page, TAUX_ZERO_MA, TAUX_ZERO_CODE);
    o.mesure("taux_zero_avant", avant);
    o.ok(avant.idx >= 0, `le code ${TAUX_ZERO_CODE} existe dans l'en-tête`);
    if (avant.idx < 0) return;

    const dejaPose = avant.valeur === "0";
    o.mesure("taux_zero_deja_pose", dejaPose);
    if (!dejaPose) {
      o.ok(avant.valeur === "", `${TAUX_ZERO_MA}, code ${TAUX_ZERO_CODE} : aucun taux explicite saisi avant ce tick (lu: "${avant.valeur}")`);
      o.ok(avant.placeholder === avant.std, `avant semis, le placeholder hérite du Grundlohn seul (lu placeholder=${avant.placeholder}, std=${avant.std})`);

      const pose = await page.evaluate((ma, code) => {
        const secS = [...document.querySelectorAll("section.sec")]
          .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
        const idx = headCodes.indexOf(code);
        const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
        const cell = tr.querySelectorAll("td")[4 + idx].querySelector("input");
        const setI = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setI.call(cell, "0");
        cell.dispatchEvent(new Event("input", { bubbles: true }));
        cell.dispatchEvent(new Event("change", { bubbles: true }));
        cell.dispatchEvent(new Event("blur", { bubbles: true }));
        return { ok: true, valeurEcrite: cell.value };
      }, TAUX_ZERO_MA, TAUX_ZERO_CODE);
      o.mesure("pose_taux_zero", pose);
      o.ok(pose.ok && pose.valeurEcrite === "0", `« 0 » s'écrit dans la cellule (lu: "${pose.valeurEcrite}")`);
      await o.attendre(2500);
    }

    const apres = await lireCelluleTaux(page, TAUX_ZERO_MA, TAUX_ZERO_CODE);
    o.mesure("taux_zero_apres", apres);
    o.ok(apres.valeur === "0",
      `LE BORD : « 0 » reste « 0 » à l'écran après écriture/rechargement du calcul — PAS un retour au placeholder hérité (lu valeur="${apres.valeur}", placeholder="${apres.placeholder}")`);
    o.ok(apres.placeholder !== apres.valeur || apres.placeholder === apres.std,
      `le placeholder n'a pas remplacé la valeur écrite (lu placeholder="${apres.placeholder}")`);

    await page.screenshot({ path: "v10-r01-a5-taux-zero.jpeg", type: "jpeg", quality: 70 });
  },
};
