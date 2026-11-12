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
//
//  ── MATIN DU 03.09.2026 · LES 31 RÈGLES SONT POSÉES ───────────────────
//  La campagne est FINIE (245 défauts mesurés, 194 réparés, 69 des 73 clefs
//  closes ; il reste 7 « expected fail » dans une suite de ~790 fichiers et
//  ~10 975 tests verts — un expected fail n'est PAS un rouge). le propriétaire a
//  tranché les 31 questions en bloc et 15 agents les ont câblées. TROIS
//  d'entre elles changent CE QUE CETTE SONDE DOIT MESURER — la règle NOUVELLE,
//  jamais l'ancienne :
//
//   · Q49 — L'ARRONDI NE TOUCHE QUE L'AUSZAHLUNG. Jusqu'au 02.09, l'Auszahlung
//     descendait de `bruttoGerundet` pendant que les exports publiaient le
//     Brutto au centime. Règle retenue : Brutto et Abzüge restent AU CENTIME,
//     seule l'Auszahlung est arrondie selon `Konditionen ▸ Brutto-Rundung`
//     (« keine » par défaut · « auf Cent » · « auf Euro » —
//     src/modules/lohn/logic.js l.49 et l.593-604), et l'écart porte son propre
//     champ `rundung` (colonne du CSV du mois, Lohnart DATEV 2001).
//     CONSÉQUENCE POUR L'INSTRUMENT : « Auszahlung = Brutto + Abzüge » n'est
//     une égalité AU CENTIME que si le régime est « keine » ou « auf Cent ».
//     En « auf Euro », l'écart légitime va jusqu'à un demi-euro par ligne —
//     et L'ÉCRAN N'A PAS DE COLONNE `Rundung` (LohnBereich.jsx : 9 colonnes,
//     inchangées) pour le dire. A11 reconnaît donc ce régime à sa signature
//     (chaque Auszahlung est un euro entier, et vaut l'arrondi de Brutto+Abzüge)
//     au lieu d'accuser l'application d'un calcul faux.
//     Q49, deuxième moitié : la photo de clôture prend désormais `summe.brutto`
//     (abschluss/logic.js l.202 et 256), plus `summe.bruttoGerundet` — A11 ne
//     la lit pas, TEST 53 s'en charge.
//   · Q11 — UN MOIS SANS HEURES MAIS AVEC UNE COUPE OUVRE SA LIGNE :
//     Brutto 0,00 € · Abzüge −300,00 € · Auszahlung −300,00 € (logic.js
//     l.630-682, `ohneEinsatz: true`). Ces lignes-là sont désormais ORDINAIRES
//     dans le tableau : A11 ne doit ni les compter pour des lignes vides, ni
//     s'étonner d'un versement négatif. L'écran le marque : la case Auszahlung
//     porte la classe `red` et le title « Die Abzüge übersteigen den Lohn
//     dieses Monats » (LohnBereich.jsx l.552-554). A11 le VÉRIFIE.
//   · Q4 — « Stunden gerundet angezeigt — der Lohn rechnet mit der exakten
//     Dauer. » : la section porte maintenant cette mention en `.hint`
//     (LohnBereich.jsx l.450, par `tt()`, donc six langues). C'est la moitié
//     qui protège l'autre : le chiffre ne bouge pas, la raison de l'écart
//     devient visible. A11 la mesure — une mention qui disparaît est une
//     décision perdue.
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
  const trs = [...s.querySelectorAll("table.tbl tbody tr.lm-row")];
  const lignes = trs.map((tr) => [...tr.querySelectorAll("td")].map((td) => td.innerText.trim()));
  // 03.09.2026 · Q11 — LE VERSEMENT NÉGATIF SE MONTRE, IL NE S'ARRONDIT PAS À
  // ZÉRO. La case Auszahlung porte `red` et un title quand elle passe sous
  // zéro (LohnBereich.jsx l.552-554) : on lit la MARQUE en même temps que le
  // nombre, sinon on ne peut pas prouver que l'écran l'a dite.
  const marque = trs.map((tr) => {
    const td = [...tr.querySelectorAll("td")][7] || null;
    return td ? { rouge: td.classList.contains("red"), titre: td.getAttribute("title") || "" } : null;
  });
  const sumTr = s.querySelector("table.tbl tbody tr.st-sum");
  const sumTds = sumTr ? [...sumTr.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  const sumRouge = sumTr
    ? !!([...sumTr.querySelectorAll("td")][7] || { classList: { contains: () => false } }).classList.contains("red")
    : null;
  // « Keine Einsätze in diesem Monat. » : le mois est LÉGITIMEMENT vide, ce
  // n'est pas une panne du tableau. La sonde doit savoir faire la différence.
  const leerSatz = /Keine Einsätze in diesem Monat/.test((s.querySelector(".sec-b") || {}).innerText || "");
  // 03.09.2026 · Q4 — la mention d'arrondi vit dans les `.hint` de la section.
  const hinweise = [...s.querySelectorAll(".hint")].map((h) => (h.innerText || "").trim()).filter(Boolean);
  return { monat, lignes, marque, sumTds, sumRouge, leerSatz, hinweise };
});

// 03.09.2026 · Q4 — la phrase passe par `tt()` : elle se lit dans les SIX
// langues de l'app (src/i18n.auto.js). On reconnaît la mention par le mot
// « arrondi » de chaque langue, jamais par la seule chaîne allemande — sinon
// la sonde rougirait sur une session française parfaitement saine.
const RUNDUNGS_HINWEIS = /gerundet|arrondi|rounded|yuvarlan|zaokr|rotunji/i;

// 03.09.2026 · Q49 — « auf Euro » ne peut écarter l'Auszahlung de plus d'un
// demi-euro : au-delà, ce n'est plus l'arrondi, c'est un défaut.
const ARRONDI_MAX_EURO = 0.5;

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

      // ============================================================
      //  03.09.2026 (soir, correcteur R01) — UNE SONDE QUI EXIGE UN SEMIS
      //  QU'ELLE N'A PAS LE DROIT DE FAIRE ROUGIT SANS RIEN PROUVER.
      //  Cette assertion exigeait « au moins une ligne rendue » dans le mois
      //  COURANT. Or le cadre SCHIRM interdit de semer, et le mois courant
      //  (September 2026) ne porte aucun Einsatz : l'écran dit « Keine
      //  Einsätze in diesem Monat. » et c'est LA RÉPONSE JUSTE, écrite noir
      //  sur blanc dans LohnBereich.jsx (commentaire K-1417, décision de
      //  le propriétaire du 02.09) : « LE MOIS OÙ L'ON VIT S'OUVRE TOUJOURS, MÊME
      //  VIDE : on doit pouvoir y lire le ZÉRO, QUI EST LA RÉPONSE JUSTE. »
      //  La sonde rougissait donc à chaque tour (rondes 2 ET 3, assertion
      //  4/5) sur un fait qui n'est pas un défaut — banc vert
      //  src/modules/lohn/__tests__/messung-r01-a11-mois-courant-vide-est-la-reponse-juste.test.js
      //  (berechneLohnMonat rend rows:[], summe.brutto:0, jamais de NaN, et
      //  l'identité A11 reste vraie sur la somme : 0 = 0).
      //  DÉSORMAIS : un mois vide N'EST PLUS UN ROUGE, c'est une mesure — on
      //  exige que l'écran le DISE (la phrase) au lieu de rester muet, et
      //  l'identité de l'argent se mesure sur les lignes quand il y en a.
      // ============================================================
      const moisVide = Array.isArray(etat.lignes) && etat.lignes.length === 0;
      o.mesure("mois_courant_lignes", { monat: etat.monat, lignes: (etat.lignes || []).length, leerSatz: !!etat.leerSatz });
      if (moisVide) {
        o.ok(!!etat.leerSatz,
          `le mois courant (${etat.monat}) est VIDE et l'écran le DIT — « Keine Einsätze in diesem Monat. »`
          + ` : le zéro est la réponse juste (K-1417), jamais un écran muet`);
        // Rien à mesurer sur l'argent ce mois-ci, et on ne l'invente pas :
        // le reste de la volée est SANS OBJET, pas rouge.
        o.mesure("identite_a11_sans_objet", "mois courant vide — aucune ligne d'argent à confronter");
        return;
      }
      o.ok(Array.isArray(etat.lignes) && etat.lignes.length > 0,
        `le mois courant (${etat.monat}) porte des lignes rendues — lu ${etat.lignes && etat.lignes.length}`);
      if (!etat.lignes.length) return;

      // ---------- 0bis. Q4 : LA MENTION DE L'ARRONDI DES HEURES ----------
      // 03.09.2026 — décision de le propriétaire. Elle ne coûte rien à mesurer et elle
      // se perd sans bruit : une phrase retirée d'un écran ne casse aucun test.
      o.mesure("hinweise_de_la_section", etat.hinweise);
      o.ok((etat.hinweise || []).some((h) => RUNDUNGS_HINWEIS.test(h)),
        "Q4 : la section porte la mention « Stunden gerundet angezeigt — der Lohn rechnet"
        + " mit der exakten Dauer. » (le chiffre ne bouge pas, la raison de l'écart se dit)"
        + ` — hints lus : ${JSON.stringify(etat.hinweise)}`);

      // ---------- 1. chaque ligne : Auszahlung = Brutto + Abzüge ----------
      // 03.09.2026 · Q49 — AU CENTIME, SAUF SI LA MAISON ARRONDIT À L'EURO.
      // L'arrondi ne touche QUE l'Auszahlung ; l'écran ne montre pas la colonne
      // `rundung` qui le dit. On sépare donc trois familles au lieu d'une :
      // les lignes exactes, les lignes que l'arrondi « auf Euro » explique
      // ENTIÈREMENT (Auszahlung = euro entier = arrondi de Brutto+Abzüge), et
      // les FAUSSES. Seules les dernières rougissent.
      const vides = [];
      const malFormees = [];   // 03.09 : une ligne au mauvais nombre de colonnes
      const faux = [];         // n'est pas « une ligne sans euro » — on ne mélange plus.
      const arrondies = [];    // Q49 : l'écart EST l'arrondi, et rien d'autre.
      const parses = etat.lignes.map((cols, i) => {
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
        const ecart = Math.round((lu - attendu) * 100) / 100;
        const entier = Math.abs(lu - Math.round(lu)) < 0.001;
        const parLArrondi = ecart !== 0 && Math.abs(ecart) <= ARRONDI_MAX_EURO
          && entier && Math.round(attendu) === Math.round(lu);
        if (ecart !== 0 && parLArrondi) arrondies.push({ nom, brutto, abzuege, auszahlung, attendu, rundung: ecart });
        else if (Math.abs(ecart) > 0.001) faux.push({ nom, brutto, abzuege, auszahlung, attendu, ecart });
        return { nom, brutto, abzuege, auszahlung, rundung: parLArrondi ? ecart : 0, marque: (etat.marque || [])[i] || null };
      });

      o.mesure("lignes_au_mauvais_nombre_de_colonnes", malFormees);
      o.ok(malFormees.length === 0,
        `chaque ligne du tableau porte ses ${SPALTEN} colonnes — fautives: ${JSON.stringify(malFormees)}`);

      o.mesure("lignes_vides_ou_non_numeriques", vides);
      o.ok(vides.length === 0,
        `aucune ligne ne porte un Brutto/Abzüge/Auszahlung vide ou non numérique — fautives: ${JSON.stringify(vides)}`);

      // Q49 : le régime d'arrondi se DÉDUIT des lignes (l'écran ne l'écrit
      // nulle part) et se dit au rapport. « keine » / « auf Cent » = égalité au
      // centime ; « auf Euro » = l'écart appartient au champ `rundung`.
      const regime = arrondies.length ? "auf Euro (Q49 : l'écart est le champ « rundung »)"
        : "keine / auf Cent (l'égalité tient au centime)";
      o.mesure("regime_brutto_rundung_deduit", { regime, lignes_arrondies: arrondies });

      o.mesure("lignes_ou_auszahlung_ne_colle_pas", faux);
      o.ok(faux.length === 0,
        `sur les ${etat.lignes.length} lignes rendues de ${etat.monat}, Auszahlung = Brutto + Abzüge`
        + ` — au centime, ou à l'euro près quand la maison arrondit (Q49, régime déduit : ${regime})`
        + ` — fautives: ${JSON.stringify(faux)}`);

      // ---------- 1bis. Q11 : LA LIGNE NÉE D'UNE SEULE COUPE ----------
      // 03.09.2026 — un mois sans heures mais avec un Vorschuss retenu ouvre sa
      // ligne (Brutto 0,00 €, Auszahlung négative). Elle est ORDINAIRE : elle
      // passe les mêmes contrôles que les autres. Ce que la sonde vérifie en
      // plus, c'est que l'écran DIT le versement négatif au lieu de le taire.
      const negatives = parses.filter((p) => p && p.auszahlung < 0);
      o.mesure("lignes_auszahlung_negative_Q11", negatives.map((p) =>
        ({ nom: p.nom, brutto: p.brutto, abzuege: p.abzuege, auszahlung: p.auszahlung, marque: p.marque })));
      if (negatives.length) {
        const muettes = negatives.filter((p) => !(p.marque && p.marque.rouge));
        o.ok(muettes.length === 0,
          `Q11 : chaque versement négatif est marqué en rouge sur sa case Auszahlung`
          + ` (« Die Abzüge übersteigen den Lohn dieses Monats ») — muettes: ${JSON.stringify(muettes)}`);
      } else {
        o.mesure("Q11_sans_cas_ce_mois",
          `aucune ligne du mois ${etat.monat} ne porte d'Auszahlung négative — la règle Q11 n'a rien à`
          + " montrer ici ; ce n'est ni un vert ni un rouge, c'est un mois sans coupe supérieure au brut");
      }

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
      // 03.09.2026 · Q49 — LE TOTAL N'EST PLUS UN SECOND ARRONDI. `summe.auszahlung`
      // est la SOMME des virements (logic.js l.686 : « une seule autorité par
      // centime »), donc l'écart du total est exactement la somme des arrondis
      // des lignes — au plus un demi-euro par ligne, jamais un demi-euro tout
      // court. La tolérance suit donc le nombre de lignes arrondies.
      const toleranceTotal = arrondies.length ? ARRONDI_MAX_EURO * arrondies.length + 0.005 : 0.005;
      const ecartTotal = (sumAuszahlungAffiche !== null && sumBruttoAffiche !== null && sumAbzuegeAffiche !== null)
        ? Math.round((sumAuszahlungAffiche - (sumBruttoAffiche + sumAbzuegeAffiche)) * 100) / 100
        : null;
      const rundungLignes = Math.round(arrondies.reduce((s, a) => s + a.rundung, 0) * 100) / 100;
      o.mesure("summe_ecart_de_l_arrondi_Q49",
        { ecart_total: ecartTotal, somme_des_arrondis_des_lignes: rundungLignes, tolerance: toleranceTotal });
      o.ok(ecartTotal !== null && Math.abs(ecartTotal) <= toleranceTotal
        && (!arrondies.length || !toutesLues || Math.abs(ecartTotal - rundungLignes) < 0.005),
        `au niveau du total aussi, Auszahlung = Brutto + Abzüge (+ l'arrondi Q49, qui vaut la somme des`
        + ` arrondis des lignes : ${rundungLignes} €) — affiché brutto=${sumBruttoAffiche}`
        + ` abzuege=${sumAbzuegeAffiche} auszahlung=${sumAuszahlungAffiche}, écart lu ${ecartTotal}`);

      // Q11, au pied du tableau : un total négatif se marque comme une ligne.
      if (sumAuszahlungAffiche !== null && sumAuszahlungAffiche < 0) {
        o.ok(etat.sumRouge === true,
          `Q11 : la Summe Auszahlung est négative (${sumAuszahlungAffiche}) — elle se montre en rouge`
          + ` comme les lignes, lu rouge=${etat.sumRouge}`);
      }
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
