// ============================================================
//  SCHIRM · R01 · BATTERIE A11 (L'ARGENT)
//
//  ORIGINE (docs/AUTOPILOT/V10/DOSSIERS/R01.md, § A11, verbatim) :
//  « Ce Revier EST l'argent : l'accord au centime est la loi de chaque
//  rubrique ; Auszahlung = Brutto moins Abzuege (les Abzuege naissent en
//  R3, la PORTE d'ici les lit) ; jamais un euro sans ligne, jamais une
//  ligne sans euro. »
//
//  CE QUE CETTE SONDE PROUVE, EN LECTURE SEULE, SUR TOUTE LA POPULATION
//  RÉELLE DU MOIS COURANT (aucun semis posé — le module porte déjà, à ce
//  stade de la campagne, aussi bien des Mitarbeiter réels que les comptes
//  P-R01-* nourris par les TESTs précédents ; A11 ne discrimine pas la
//  source, elle vérifie l'ARITHMÉTIQUE de CHAQUE ligne rendue) :
//    · pour CHAQUE ligne du tableau « LOHN-MONAT — AUTOMATISCH »,
//      Auszahlung == Brutto + Abzüge (Abzüge affiché déjà signé, doctrine
//      n°113 : une case vide « – » vaut 0) — au centime, jamais approché ;
//    · aucune ligne ne porte un Brutto, un Abzüge ou un Auszahlung vide
//      ou non numérique (« jamais une ligne sans euro ») ;
//    · la ligne « Summe » (le total du mois) égale la somme des lignes
//      individuelles, au centime — « jamais un euro sans ligne » : aucun
//      euro du total ne peut provenir d'une ligne que l'écran ne montre
//      pas.
//  A2 avait déjà prouvé ce fait sur UN témoin (T4-MA-STORNO, 88,00 / −6,98
//  / 81,02). A11 l'étend à TOUTE la population rendue, ligne par ligne.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(600);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

// Parse un montant tel qu'affiché : "81,02 €", "−6,98 €" (moins unicode,
// pose par minus() dans le code source), "–" (case vide, vaut 0),
// "1.007,00 €" (séparateur de mille).
function parseEur(txt) {
  if (txt == null) return null;
  const t = String(txt).trim();
  if (t === "–" || t === "-" || t === "") return 0;
  const norm = t.replace(/€/g, "").trim()
    .replace(/−/g, "-")   // signe moins unicode -> ascii
    .replace(/\./g, "")        // separateur de mille
    .replace(",", ".");        // separateur decimal
  const n = Number(norm);
  return Number.isFinite(n) ? n : null;
}

const liesPopulation = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const monat = (s.querySelector(".mp-l") || {}).innerText || null;
  const lignes = [...s.querySelectorAll("table.tbl tbody tr.lm-row")]
    .map((tr) => [...tr.querySelectorAll("td")].map((td) => td.innerText.trim()));
  const sumTr = s.querySelector("table.tbl tbody tr.st-sum");
  const sumTds = sumTr ? [...sumTr.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  return { monat, lignes, sumTds };
});

export const probe = {
  nom: "lohn-a11-auszahlung-egale-brutto-moins-abzuege",
  braucht: "sitzung",
  origine: "R01 · BATTERIE A11 (L'ARGENT)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const surProfilwahl = await page.evaluate(() => !!document.querySelector(".pw-h1"));
    if (surProfilwahl) { await klickText(page, "Administrator"); await o.attendre(2000); }

    const pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » se rend");
    if (!pret) return;

    const etat = await liesPopulation(page);
    o.mesure("population_mois_courant", etat);
    o.ok(!!etat && Array.isArray(etat.lignes) && etat.lignes.length > 0,
      `le mois courant (${etat && etat.monat}) porte au moins une ligne rendue — lu ${etat && etat.lignes && etat.lignes.length}`);
    if (!etat || !etat.lignes.length) return;

    // ---------- 1. chaque ligne : Auszahlung = Brutto + Abzüge, au centime ----------
    const vides = [];
    const faux = [];
    const parses = etat.lignes.map((cols) => {
      const nom = cols[0];
      const brutto = parseEur(cols[5]);
      const abzuege = parseEur(cols[6]);
      const auszahlung = parseEur(cols[7]);
      if (brutto === null || abzuege === null || auszahlung === null || cols.length !== 9) {
        vides.push({ nom, cols });
        return null;
      }
      const attendu = Math.round((brutto + abzuege) * 100) / 100;
      const lu = Math.round(auszahlung * 100) / 100;
      if (Math.abs(attendu - lu) > 0.001) faux.push({ nom, brutto, abzuege, auszahlung, attendu });
      return { nom, brutto, abzuege, auszahlung };
    });
    o.mesure("lignes_vides_ou_non_numeriques", vides);
    o.ok(vides.length === 0,
      `aucune ligne ne porte un Brutto/Abzüge/Auszahlung vide ou non numérique — fautives: ${JSON.stringify(vides)}`);

    o.mesure("lignes_ou_auszahlung_ne_colle_pas", faux);
    o.ok(faux.length === 0,
      `sur les ${etat.lignes.length} lignes rendues, Auszahlung = Brutto + Abzüge au centime, sans exception — fautives: ${JSON.stringify(faux)}`);

    // ---------- 2. la Summe égale la somme des lignes, au centime ----------
    const valides = parses.filter(Boolean);
    const sommeBrutto = Math.round(valides.reduce((a, p) => a + p.brutto, 0) * 100) / 100;
    const sommeAbzuege = Math.round(valides.reduce((a, p) => a + p.abzuege, 0) * 100) / 100;
    const sommeAuszahlung = Math.round(valides.reduce((a, p) => a + p.auszahlung, 0) * 100) / 100;

    const sumBruttoAffiche = etat.sumTds ? parseEur(etat.sumTds[5]) : null;
    const sumAbzuegeAffiche = etat.sumTds ? parseEur(etat.sumTds[6]) : null;
    const sumAuszahlungAffiche = etat.sumTds ? parseEur(etat.sumTds[7]) : null;

    o.mesure("summe_calculee_vs_affichee", {
      calculee: { brutto: sommeBrutto, abzuege: sommeAbzuege, auszahlung: sommeAuszahlung },
      affichee: { brutto: sumBruttoAffiche, abzuege: sumAbzuegeAffiche, auszahlung: sumAuszahlungAffiche },
    });
    o.ok(sumBruttoAffiche !== null && Math.abs(sumBruttoAffiche - sommeBrutto) < 0.005,
      `Summe Brutto affichée = somme des lignes individuelles, au centime — affiché ${sumBruttoAffiche}, calculé ${sommeBrutto}`);
    o.ok(sumAbzuegeAffiche !== null && Math.abs(sumAbzuegeAffiche - sommeAbzuege) < 0.005,
      `Summe Abzüge affichée = somme des lignes individuelles, au centime — affiché ${sumAbzuegeAffiche}, calculé ${sommeAbzuege}`);
    o.ok(sumAuszahlungAffiche !== null && Math.abs(sumAuszahlungAffiche - sommeAuszahlung) < 0.005,
      `Summe Auszahlung affichée = somme des lignes individuelles, au centime — jamais un euro sans ligne — affiché ${sumAuszahlungAffiche}, calculé ${sommeAuszahlung}`);

    // ---------- 3. la Summe Auszahlung égale aussi Summe Brutto + Summe Abzüge ----------
    o.ok(sumAuszahlungAffiche !== null && sumBruttoAffiche !== null && sumAbzuegeAffiche !== null
      && Math.abs(sumAuszahlungAffiche - Math.round((sumBruttoAffiche + sumAbzuegeAffiche) * 100) / 100) < 0.005,
      `au niveau du total aussi, Auszahlung = Brutto + Abzüge — affiché brutto=${sumBruttoAffiche} abzuege=${sumAbzuegeAffiche} auszahlung=${sumAuszahlungAffiche}`);

    await page.screenshot({ path: "v10-r01-a11-argent-population.jpeg", type: "jpeg", quality: 70 });
  },
};
