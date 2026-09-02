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
//
//  ── MISE À JOUR DE LA NUIT DU 02→03.09.2026 ────────────────────────────
//  L'en-tête ci-dessus disait « DU MOIS COURANT » ; l'instrument, lui, lisait
//  le mois SUR LEQUEL L'ÉCRAN AVAIT ATTERRI, sans jamais toucher au sélecteur
//  `.mp`. C'est exactement la cécité du mois de K-1414 : la barre des mois ne
//  porte que les mois qui comptent une Schicht, l'atterrissage suit les
//  données, et le 02.09 elle « spingait d'août à décembre ». Une A11 verte sur
//  février 2027 ne disait rien de l'argent de septembre — et une A11 rouge
//  n'aurait rien dit de l'application non plus.
//  Corrigé cette nuit : la sonde CHOISIT son mois avant de lire, par l'outil
//  partagé scripts/v10/schirm/lohn-monat-suchen.mjs, et le mois qu'elle vise
//  est lu À L'HORLOGE, jamais écrit en dur (banc
//  src/__tests__/v10.keine-sonde-friert-ein-datum-ein.test.js). K-1417 le rend
//  atteignable : le mois courant EST toujours dans la barre.
//
//  CONTEXTE DE LA CAMPAGNE DE CETTE NUIT (hors moteur) : 32 agents de mesure
//  ont rapporté 245 défauts, dont 73 graves confirmés (registre K-1452..K-1524,
//  dossier des règles K-1525 clos par K-1542, toutes recommandations retenues) ;
//  45 agents de réparation en ont réparé la quasi-totalité
//  (docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md). Leurs bancs vivent sous
//  src/**/__tests__/agenten-<territoire>-*.test.js et prouvent un défaut par
//  `it.fails(...)` : ces « expected fail » ne sont PAS des rouges de la suite.
//  A11 n'en lit aucun — elle mesure l'écran rendu, pas un bilan vitest.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

// 03.09.2026 · K-1414 + banc v10.keine-sonde-friert-ein-datum-ein : le mois
// visé se LIT à l'horloge. Le libellé de `.mp-l` vient de monthLabel() qui
// formate avec activeLocale() — et l'app parle six langues
// (src/i18n.js : de-DE, fr-FR, en-GB, tr-TR, pl-PL, ro-RO). On accepte donc le
// nom du mois courant dans CHACUNE d'elles, suivi de l'année.
const LOCALES_DER_APP = ["de-DE", "fr-FR", "en-GB", "tr-TR", "pl-PL", "ro-RO"];
const regexSicher = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function moisCourantMuster(jetzt = new Date()) {
  const noms = [...new Set(LOCALES_DER_APP
    .map((l) => jetzt.toLocaleDateString(l, { month: "long" }))
    .filter(Boolean))];
  return new RegExp(`(?:${noms.map(regexSicher).join("|")})\\s+${jetzt.getFullYear()}`, "i");
}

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

// 03.09.2026 · lohn-monat-suchen.mjs ne sait que RECULER (c'est son geste, et
// il ne se duplique pas ici). Or l'écran peut atterrir AVANT le mois courant
// aussi bien qu'après. On se pose donc d'abord au DERNIER mois de la barre —
// borné, jamais une boucle ouverte — puis on laisse l'outil partagé reculer
// jusqu'au mois courant. Ce petit geste-là manque au module partagé ; il ne
// double rien de ce qu'il offre.
async function ansEndeDerMonatsleiste(page, o, { max = 24, warten = 500 } = {}) {
  const visites = [];
  for (let i = 0; i < max; i++) {
    const pas = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".mp button")][1];
      const lab = document.querySelector(".mp .mp-l");
      const mois = lab ? lab.innerText.trim() : null;
      if (!b || b.disabled) return { mois, avance: false };
      b.click();
      return { mois, avance: true };
    });
    visites.push(pas.mois);
    if (!pas.avance) return { visites, borne_atteinte: true };
    await o.attendre(warten);
  }
  return { visites, borne_atteinte: false };
}

// Parse un montant tel qu'affiché : "81,02 €", "−6,98 €" (moins unicode,
// posé par minus() dans le code source — LohnBereich.jsx : String(s).replace("-","−")),
// "–" (case vide, vaut 0), "1.007,00 €" (séparateur de mille).
function parseEur(txt) {
  if (txt == null) return null;
  // 03.09.2026 : les espaces insécables (U+00A0 / U+202F) que peut poser un
  // formateur de devise ne doivent pas faire lire `null` là où l'écran montre
  // un euro parfaitement valide — on les retire avec toutes les autres espaces.
  const t = String(txt).replace(/[\s  ]/g, " ").trim();
  // « – » (demi-cadratin, le marqueur de case vide de LohnBereich.jsx), « — »
  // (cadratin, employé ailleurs dans le module) et « - » valent tous 0.
  if (t === "–" || t === "—" || t === "-" || t === "") return 0;
  const norm = t.replace(/€/g, "")
    .replace(/[\s  ]/g, "")
    .replace(/[−–—]/g, "-")    // moins unicode / tirets -> moins ascii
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
  // « Keine Einsätze in diesem Monat. » : le mois est LÉGITIMEMENT vide, ce
  // n'est pas une panne du tableau. La sonde doit savoir faire la différence.
  const leerSatz = /Keine Einsätze in diesem Monat/.test((s.querySelector(".sec-b") || {}).innerText || "");
  return { monat, lignes, sumTds, leerSatz };
});

// LohnBereich.jsx, tableau « LOHN-MONAT — AUTOMATISCH » : 9 colonnes.
// 0 Mitarbeiter · 1 Einsätze · 2 Netto h · 3 Grundlohn · 4 Zuschläge ·
// 5 Brutto € · 6 Abzüge · 7 Auszahlung € · 8 chevron (▴/▾).
const SPALTEN = 9;
const I_BRUTTO = 5;
const I_ABZUEGE = 6;
const I_AUSZAHLUNG = 7;

export const probe = {
  nom: "lohn-a11-auszahlung-egale-brutto-moins-abzuege",
  braucht: "sitzung",
  origine: "R01 · BATTERIE A11 (L'ARGENT)",
  joue: async (page, o) => {
    // 03.09.2026 : la photo est la PIÈCE de cette sonde. Elle partait après le
    // dernier `o.ok`, donc jamais quand la sonde sortait tôt — c'est-à-dire
    // exactement quand on aurait voulu la voir. Elle se prend maintenant dans
    // un `finally`, et son propre échec ne mange plus l'erreur : il se mesure.
    try {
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

      // ---------- 0. CHOISIR LE MOIS AVANT DE LIRE (K-1414 / K-1417) ----------
      const muster = moisCourantMuster();
      const bout = await ansEndeDerMonatsleiste(page, o);
      const auf = await monatSuchenNachLabel(page, o, muster);
      o.mesure("choix_du_mois_courant", { muster: String(muster), fin_de_barre: bout, recul: auf });
      o.ok(auf.trouve,
        auf.trouve
          ? `la barre des mois porte le mois courant et la sonde s'y est posée : ${auf.mois}`
          : monatFehlschlagSatz(`le mois courant (${String(muster)})`, auf));
      // K-1417 : le mois courant est TOUJOURS dans la barre. S'il manque, ce
      // n'est plus l'arithmétique d'A11 qu'on mesure — on s'arrête au lieu de
      // rendre un verdict sur l'argent d'un autre mois.
      if (!auf.trouve) return;

      const etat = await liesPopulation(page);
      o.mesure("population_mois_courant", etat);
      o.ok(!!etat, "le tableau du mois courant se relit après le choix du mois");
      if (!etat) return;

      o.ok(Array.isArray(etat.lignes) && etat.lignes.length > 0,
        `le mois courant (${etat.monat}) porte au moins une ligne rendue — lu ${etat.lignes && etat.lignes.length}`
        + (etat.leerSatz ? " ; l'écran dit « Keine Einsätze in diesem Monat. »" : ""));
      if (!etat.lignes.length) return;

      // ---------- 1. chaque ligne : Auszahlung = Brutto + Abzüge, au centime ----------
      const vides = [];
      const malFormees = [];   // 03.09 : une ligne au mauvais nombre de colonnes
      const faux = [];         // n'est pas « une ligne sans euro » — on ne mélange plus.
      const parses = etat.lignes.map((cols) => {
        const nom = cols[0];
        if (cols.length !== SPALTEN) { malFormees.push({ nom, colonnes: cols.length, cols }); return null; }
        const brutto = parseEur(cols[I_BRUTTO]);
        const abzuege = parseEur(cols[I_ABZUEGE]);
        const auszahlung = parseEur(cols[I_AUSZAHLUNG]);
        if (brutto === null || abzuege === null || auszahlung === null) {
          vides.push({ nom, brutto: cols[I_BRUTTO], abzuege: cols[I_ABZUEGE], auszahlung: cols[I_AUSZAHLUNG] });
          return null;
        }
        const attendu = Math.round((brutto + abzuege) * 100) / 100;
        const lu = Math.round(auszahlung * 100) / 100;
        if (Math.abs(attendu - lu) > 0.001) faux.push({ nom, brutto, abzuege, auszahlung, attendu });
        return { nom, brutto, abzuege, auszahlung };
      });

      o.mesure("lignes_au_mauvais_nombre_de_colonnes", malFormees);
      o.ok(malFormees.length === 0,
        `chaque ligne du tableau porte ses ${SPALTEN} colonnes — fautives: ${JSON.stringify(malFormees)}`);

      o.mesure("lignes_vides_ou_non_numeriques", vides);
      o.ok(vides.length === 0,
        `aucune ligne ne porte un Brutto/Abzüge/Auszahlung vide ou non numérique — fautives: ${JSON.stringify(vides)}`);

      o.mesure("lignes_ou_auszahlung_ne_colle_pas", faux);
      o.ok(faux.length === 0,
        `sur les ${etat.lignes.length} lignes rendues de ${etat.monat}, Auszahlung = Brutto + Abzüge au centime, sans exception — fautives: ${JSON.stringify(faux)}`);

      // ---------- 2. la Summe égale la somme des lignes, au centime ----------
      // 03.09 : le total ne se compare aux lignes QUE si toutes les lignes ont
      // été lues. Une seule ligne écartée plus haut, et « la Summe ne colle
      // pas » accuserait l'application d'un trou que la sonde a creusé
      // elle-même. Le fait est alors NOMMÉ, pas maquillé en vert.
      const valides = parses.filter(Boolean);
      const toutesLues = valides.length === etat.lignes.length;
      o.mesure("lignes_lues_sur_rendues", { lues: valides.length, rendues: etat.lignes.length });

      const sommeBrutto = Math.round(valides.reduce((a, p) => a + p.brutto, 0) * 100) / 100;
      const sommeAbzuege = Math.round(valides.reduce((a, p) => a + p.abzuege, 0) * 100) / 100;
      const sommeAuszahlung = Math.round(valides.reduce((a, p) => a + p.auszahlung, 0) * 100) / 100;

      const sumBruttoAffiche = etat.sumTds ? parseEur(etat.sumTds[I_BRUTTO]) : null;
      const sumAbzuegeAffiche = etat.sumTds ? parseEur(etat.sumTds[I_ABZUEGE]) : null;
      const sumAuszahlungAffiche = etat.sumTds ? parseEur(etat.sumTds[I_AUSZAHLUNG]) : null;

      o.mesure("summe_calculee_vs_affichee", {
        mois: etat.monat,
        calculee: { brutto: sommeBrutto, abzuege: sommeAbzuege, auszahlung: sommeAuszahlung },
        affichee: { brutto: sumBruttoAffiche, abzuege: sumAbzuegeAffiche, auszahlung: sumAuszahlungAffiche },
      });

      o.ok(!!etat.sumTds, `la ligne « Summe » du mois ${etat.monat} se rend`);

      if (!toutesLues) {
        o.ok(false, `le total ne se compare pas : ${etat.lignes.length - valides.length} ligne(s) sur ${etat.lignes.length}`
          + " n'ont pas pu être lues (voir les mesures ci-dessus) — la comparaison Summe/lignes est suspendue"
          + " plutôt que rendue sur une population amputée");
      } else {
        o.ok(sumBruttoAffiche !== null && Math.abs(sumBruttoAffiche - sommeBrutto) < 0.005,
          `Summe Brutto affichée = somme des lignes individuelles, au centime — affiché ${sumBruttoAffiche}, calculé ${sommeBrutto}`);
        o.ok(sumAbzuegeAffiche !== null && Math.abs(sumAbzuegeAffiche - sommeAbzuege) < 0.005,
          `Summe Abzüge affichée = somme des lignes individuelles, au centime — affiché ${sumAbzuegeAffiche}, calculé ${sommeAbzuege}`);
        o.ok(sumAuszahlungAffiche !== null && Math.abs(sumAuszahlungAffiche - sommeAuszahlung) < 0.005,
          `Summe Auszahlung affichée = somme des lignes individuelles, au centime — jamais un euro sans ligne — affiché ${sumAuszahlungAffiche}, calculé ${sommeAuszahlung}`);
      }

      // ---------- 3. la Summe Auszahlung égale aussi Summe Brutto + Summe Abzüge ----------
      // Celle-ci ne dépend PAS de la lecture des lignes : elle se tient toute
      // seule sur la ligne « Summe », et reste donc mesurée dans tous les cas.
      o.ok(sumAuszahlungAffiche !== null && sumBruttoAffiche !== null && sumAbzuegeAffiche !== null
        && Math.abs(sumAuszahlungAffiche - Math.round((sumBruttoAffiche + sumAbzuegeAffiche) * 100) / 100) < 0.005,
        `au niveau du total aussi, Auszahlung = Brutto + Abzüge — affiché brutto=${sumBruttoAffiche} abzuege=${sumAbzuegeAffiche} auszahlung=${sumAuszahlungAffiche}`);
    } finally {
      try {
        await page.screenshot({ path: "v10-r01-a11-argent-population.jpeg", type: "jpeg", quality: 70 });
      } catch (e) {
        // Jamais avalée en silence : la photo qui manque se lit dans le rapport.
        o.mesure("photo_impossible", String((e && e.message) || e));
      }
    }
  },
};
