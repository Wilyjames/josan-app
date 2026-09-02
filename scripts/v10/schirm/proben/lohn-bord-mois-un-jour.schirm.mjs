// ============================================================
//  SCHIRM · R01, RUBRIQUE A5 (LES BORDS) — tentative sur le bord « mois
//  à un seul jour », laissé en réserve par
//  lohn-bord-mois-vide-taux-null.schirm.mjs (KAMPAGNE-STAND.json, A5 :
//  « mois vide, taux à zéro, mois à un seul jour, casse des décimales »
//  — les deux premiers sont clos).
//
//  L'HYPOTHÈSE DE DÉPART ÉTAIT FAUSSE, ET LA SONDE LE DIT : P-R01-
//  TZ80-OHNE-Z porte trois mois futurs (2026-12, 2027-01, 2027-02) dans
//  son sélecteur de Nachweis — mais lire le tableau journalier (au lieu
//  de supposer qu'un mois listé porte forcément des lignes) montre que
//  les TROIS sont à ZÉRO ligne confirmée (gesamt 0,00 €), au même titre
//  qu'un mois réellement vide : ce sont très probablement des Einsätze
//  À L'ÉTAT BROUILLON (offen, jamais confirmés — nachweis.js l.211,
//  TEST 49 : « nicht bestätigt: erscheint hier nie »), pas des jours
//  payés. Le sélecteur de mois les liste (il lit le Wochenplan, pas le
//  Nachweis) alors que le Nachweis les ignore tous les trois — un fait
//  neuf, mesuré, qui n'est PAS un défaut (comportement déjà voulu et
//  câblé par TEST 49) mais qui n'est pas non plus le bord cherché.
//
//  CE QUE CETTE SONDE PROUVE, DONC, TEL QUEL : sur les trois mois qui
//  APPARAISSENT dans le sélecteur sans porter aucune ligne confirmée,
//  le Nachweis se rend SANS ERREUR (pas de NaN, pas de ligne fantôme),
//  Lohnkosten-Gesamt = 0,00 € comme un mois vide, et le sélecteur reste
//  fonctionnel après le retour au mois courant.
//
//  LE BORD « MOIS À UN SEUL JOUR » RESTE OUVERT, ET C'EST ÉCRIT AU
//  REGISTRE : aucun compte P-R01-* ne porte aujourd'hui un mois avec
//  EXACTEMENT une journée confirmée. Le fermer exige de semer un
//  Einsatz réel puis de le CONFIRMER (Bestätigungen → Rückmeldung
//  erfassen, comme TEST 50 l'a déjà fait) sur un mois neuf — un geste
//  à plusieurs écrans que ce tick n'a pas eu le temps de jouer avant
//  l'expiration de la session (Wortlaut 181, jeton à durée limitée).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MA = "P-R01-TZ80-OHNE-Z";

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

async function waehleMonat(page, monat) {
  return page.evaluate((monat) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sels = s.querySelectorAll(".kf-lt-akt select");
    const monatSel = sels[1];
    if (!monatSel) return false;
    const hat = [...monatSel.querySelectorAll("option")].some((o) => o.value === monat);
    if (!hat) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(monatSel, monat);
    monatSel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, monat);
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
  const panelLignes = panel ? [...panel.querySelectorAll("tbody tr")].map((r) => (r.querySelector("td") || {}).innerText || "") : null;
  // le tableau JOURNALIER : la table dont la première colonne d'en-tête est "Tag"
  const toutesTables = [...s.querySelectorAll(".table-scroll table")].map((t) => [...t.querySelectorAll("thead th")].map((th) => th.innerText.trim()));
  // n.b. : le CSS applique text-transform:uppercase aux thead th — innerText
  // reflète le RENDU ("TAG"), pas le texte source JSX ("Tag").
  const journalier = [...s.querySelectorAll(".table-scroll table")].find((t) => {
    const th = t.querySelector("thead th");
    return th && th.innerText.trim().toUpperCase() === "TAG";
  });
  const journalierLignes = journalier
    ? [...journalier.querySelectorAll("tbody tr")].map((r) => [...r.querySelectorAll("td")].map((td) => td.innerText.trim()))
    : null;
  const vide = journalierLignes && journalierLignes.length === 1 && /Kein Eintrag/.test(journalierLignes[0][0] || "");
  return {
    monatCourant: monatSel ? monatSel.value : null,
    options,
    gesamt,
    panelLignes,
    journalierNbLignes: vide ? 0 : (journalierLignes ? journalierLignes.length : null),
    journalierLignes: vide ? [] : journalierLignes,
    toutesTables,
  };
});

export const probe = {
  nom: "lohn-bord-mois-un-jour",
  braucht: "sitzung",
  origine: "R01 · A5 (LES BORDS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    let pret = await versNachweis(page, o);
    o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (!pret) return;

    await waehleMitarbeiter(page, MA);
    await o.attendre(1800);
    const etatInitial = await lireEtatMois(page);
    o.mesure("mois_un_jour_options", etatInitial && etatInitial.options);
    const candidats = ((etatInitial && etatInitial.options) || []).filter((m) => m !== "2026-08");
    o.ok(candidats.length > 0, `${MA} porte au moins un mois futur avec données (lu: ${JSON.stringify(candidats)})`);
    if (!candidats.length) return;

    const parMois = {};
    for (const mois of candidats) {
      const bascule = await waehleMonat(page, mois);
      o.ok(bascule, `le sélecteur de mois accepte ${mois} (option présente et sélectionnable)`);
      await o.attendre(1500);
      const etat = await lireEtatMois(page);
      parMois[mois] = etat;
    }
    o.mesure("mois_un_jour_par_mois", Object.fromEntries(
      Object.entries(parMois).map(([m, e]) => [m, { gesamt: e && e.gesamt, journalierNbLignes: e && e.journalierNbLignes, toutesTables: e && e.toutesTables }])
    ));

    // L'HYPOTHÈSE INITIALE ÉTAIT FAUSSE (voir l'en-tête) : les trois mois
    // listés par le sélecteur ne portent AUCUNE ligne confirmée — ce sont
    // des Einsätze brouillon (jamais confirmés), pas un « mois à un seul
    // jour ». La sonde le CONSTATE au lieu de le supposer, et prouve
    // seulement ce qui est vrai : chacun se rend sans casse, à 0,00 €,
    // comme un mois vide.
    const unSeulJour = Object.entries(parMois).find(([, e]) => e && e.journalierNbLignes === 1);
    o.mesure("mois_un_jour_trouve", !!unSeulJour);
    for (const [mois, etat] of Object.entries(parMois)) {
      o.ok(!!etat && etat.journalierNbLignes === 0,
        `${mois} (listé par le sélecteur, jamais confirmé) : zéro ligne journalière — pas le bord cherché, mais mesuré tel quel (lu: ${etat && etat.journalierNbLignes})`);
      o.ok(!!etat && etat.gesamt === "0,00 €" && !/NaN|undefined/.test(JSON.stringify(etat.panelLignes)),
        `${mois} : Lohnkosten-Gesamt = 0,00 € sans NaN ni undefined (lu gesamt=${etat && JSON.stringify(etat.gesamt)})`);
    }

    // le sélecteur de mois reste fonctionnel après avoir traversé les
    // trois mois brouillon : on revient au mois courant et on relit.
    // 02.09.2026 — LE MOIS COURANT SE LIT A L'HORLOGE, JAMAIS EN DUR. « 2026-08 »
    // ecrit a la main etait vrai le jour de l'ecriture et faux le 1er septembre
    // a minuit : une sonde figee sur une date rougit toute seule au changement
    // de mois et fait croire a un defaut de l'application.
    const monatJetzt = new Date().toISOString().slice(0, 7);
    const retour = await waehleMonat(page, monatJetzt);
    o.ok(retour, `après les trois mois brouillon, le sélecteur revient sans erreur au mois courant (${monatJetzt})`);
    await o.attendre(1200);
    const finale = await lireEtatMois(page);
    o.ok(!!finale && finale.monatCourant === monatJetzt, `le mois courant relu est bien ${monatJetzt} (lu: ${finale && finale.monatCourant})`);
    await page.screenshot({ path: "v10-r01-a5-mois-brouillon.jpeg", type: "jpeg", quality: 70 });
  },
};
