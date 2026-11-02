// ============================================================
//  SCHIRM · TEST 53 (LOHN-MONAT, MONATSABSCHLUSS ET DATEV) — la porte
//  de sortie du dossier R01.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.822-829, verbatim — « Clôture
//  un mois. Vérifie : le récapitulatif du mois · l'export DATEV (séparé
//  bureau/chantier) · ce qui est verrouillé après clôture · ce qui reste
//  modifiable · la réouverture si elle existe, avec sa trace. »
//
//  CE QUE CETTE SONDE PROUVE, ET CE QU'ELLE NE FAIT PAS :
//  Les CINQ portes d'export (CSV/DATEV du module, CSV/DATEV de l'écran
//  legacy LOHN-GRUNDLAGE, DATEV du Büro) et l'accord au centime
//  Lohnarten=Brutto (n°230, n°241 — depuis le 03.09, voir Q6/Q49 plus bas :
//  les Lohnarten BRUTES seules) sont déjà un BANC clos (UNIT/KETTE,
//  n241-zwei-tueren-ein-dateiname.test.js) — cette sonde ne le rejoue
//  pas, elle prouve à l'ÉCRAN, en production, que les cinq boutons
//  existent, se cliquent sans erreur et que la PORTE (MonatsAbschluss)
//  LIT correctement l'état du mois qu'elle exporte (n°231 : « la porte
//  lit l'abschluss »). Le CONTENU des fichiers téléchargés reste hors
//  du canal de mesure de cette sonde (n°275/276, doctrine déjà tenue
//  par TEST 50/51 : aucun intercepteur de download armé ici).
//
//  CE QUE CETTE SONDE NE FAIT JAMAIS : cliquer « Monat schließen » ou
//  « Monat wieder öffnen » sur un mois RÉEL. Fermer le mois où l'on vit
//  est une action financière et de droits qui touche la paie de tous les
//  Mitarbeiter réels — les deux interdits définitifs du contrat du
//  worker (« jamais l'argent... touchés »). La clôture comme
//  DROIT (fenêtres, qui peut, la réouverture avec sa trace) est exercée
//  À FOND dans la frontière R5, pas ici — le dossier R01 ne prouve que
//  la PORTE D'EXPORT respecte ce que R5 établit. Cette sonde se borne
//  donc à LIRE l'état de clôture (mois courant : offen ; mois passés :
//  geschlossen s'il en existe, jamais actionné) — jamais à l'écrire.
//
//  ------------------------------------------------------------------
//  03.09.2026 — CE QUE CET EN-TÊTE DISAIT ET QUI N'EST PLUS VRAI.
//
//  ① Il écrivait « le mois en cours (2026-08) ». C'était juste le jour de
//  sa rédaction, faux le 1er septembre à minuit : exactement la faute que
//  le banc `v10.keine-sonde-friert-ein-datum-ein` interdit depuis le
//  02.09. Le mois courant se lit à l'horloge, jamais dans un en-tête.
//
//  ② Elle lisait le mois SUR LEQUEL L'ÉCRAN AVAIT ATTERRI et l'appelait
//  « le mois courant ». K-1417 : la barre des mois porte TOUJOURS le mois
//  où l'on vit, mais l'ATTERRISSAGE suit les données (`MonatTab` :
//  `monatJetzt` s'il porte des Einsätze, sinon le DERNIER mois qui en
//  porte — donc parfois un mois passé, parfois déjà clôturé). Trois
//  rougeurs possibles, toutes muettes sur l'application : « le mois
//  courant est clôturé », « le récapitulatif n'a pas ses 9 colonnes »
//  (le module CACHE la table quand le mois n'a aucun Einsatz), et un
//  Brutto module ≠ legacy lu sur DEUX MOIS DIFFÉRENTS (les deux écrans
//  ont chacun leur `.mp`, jamais synchronisés). La sonde CHOISIT donc
//  maintenant son mois avant de lire — doctrine K-1414, outil partagé
//  `scripts/v10/schirm/lohn-monat-suchen.mjs`.
//
//  ③ `geschlossenPhoto` déréférençait `.kf-lt-betraege` sans garde après
//  un test sur le mot allemand « Netto-Stunden » — ce libellé passe par
//  `tt` (six langues) et le déréférencement nu jetait DANS `page.evaluate`,
//  ce qui tue la sonde entière au lieu de rendre un `null` lisible.
//
//  CE QUE LA SONDE ÉCRIT MALGRÉ TOUT (dit ici, pas caché) : les cinq
//  boutons d'export laissent chacun une trace `exportSpur` au journal
//  (n°378, « ein Export lässt wer und wann »). C'est le prix, connu et
//  accepté, de prouver la porte à l'écran ; aucune donnée de paie, aucun
//  état de mois n'est touché.
//
//  ------------------------------------------------------------------
//  MATIN DU 03.09.2026 — LES 31 RÈGLES SONT POSÉES, ET QUATRE TOUCHENT
//  CETTE PORTE-CI. La campagne est finie (245 défauts, 194 réparés, 69 des
//  73 clefs closes ; 7 « expected fail » restent dans ~790 fichiers et
//  ~10 975 tests verts — un expected fail n'est PAS un rouge). Ce que cette
//  sonde raconte de la porte DATEV doit maintenant dire la règle NOUVELLE :
//
//   · Q49 — LE TOTAL DU FICHIER DATEV EST L'AUSZAHLUNG, PAS LE BRUTTO.
//     L'arrondi ne touche que l'Auszahlung (Brutto et Abzüge restent au
//     centime) ; il a donc reçu sa PROPRE Lohnart, 2001 « Rundung
//     (Auszahlung) », à côté de la 2000 « Abzuege (Vorschuss/Kraftstoff) »
//     déjà négative (src/modules/lohn/logic.js l.775-835). La somme de TOUTES
//     les Lohnarten du fichier vaut donc l'euro VERSÉ — avant, le
//     Steuerberater déclarait 195,53 € pour une paie de 196,00 €.
//     ET CE QUI NE CHANGE PAS : la ligne 1000 (Grundlohn) à ZÉRO ne s'écrit
//     toujours pas — « un fichier relu ne porte pas de bruit » (l.796 :
//     `if (A.count || grundStd || grundEur)`). Un mois de pures absences
//     payées n'ouvre plus par « 1000;Grundlohn;0.00;0.00 ».
//   · Q6 — LA SENTINELLE S3 COMPARE AU BRUTTO. `pruefeLohnCent` ne somme
//     plus que les Lohnarten BRUTES : 2000 et 2001 en sortent
//     (src/lib/sentinelle.js l.125-166, `ABZUG_LOHNARTEN`). Sans cela, chaque
//     export DATEV d'un homme qui a une avance déposait un constat
//     `lohn_cent` — la sentinelle criait sur une paie juste. La formule
//     « l'accord au centime Lohnarten = Brutto » de l'en-tête ci-dessus reste
//     donc vraie, mais des LOHNARTEN BRUTES seulement.
//   · Q49, deuxième moitié — LA PHOTO DE CLÔTURE PREND `summe.brutto`, plus
//     `summe.bruttoGerundet` (src/modules/abschluss/logic.js l.188-203 et
//     249-257). Le panneau MONATSABSCHLUSS que cette sonde LIT photographie
//     donc le brut EXACT ; en régime « auf Euro », un mois à 202,51 € était
//     figé à 203,00 € et se relisait avec 0,49 € d'écart. La sonde ne clôt
//     toujours RIEN — elle lit.
//   · Q4 — la section LOHN-MONAT et l'onglet Büro portent désormais la
//     mention « Stunden gerundet angezeigt — der Lohn rechnet mit der exakten
//     Dauer. » (LohnBereich.jsx l.450 · BueroTab.jsx l.145/454, par `tt()`).
//     Elle se mesure ici : une phrase retirée d'un écran ne casse aucun test.
//
//  UN CINQUIÈME FAIT, DE NAVIGATION (Q16) : la barre d'onglets du module ne
//  montre « Lohn-Monat / Mitarbeiter-Verlauf / Nachweis » qu'aux profils qui
//  ne sont pas en `nurSuivi` (LohnBereich.jsx l.1319-1324) ; l'Einsatzleitung
//  n'y voit que « Büro ». Si l'écran ne se rend pas, ce peut être un DROIT et
//  non un défaut — l'échec le dit maintenant au lieu d'accuser l'application.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
// 03.09.2026 — RIEN DE CE QUE L'OUTIL PARTAGÉ SAIT DÉJÀ FAIRE N'EST RÉÉCRIT
// ICI : le parcours de la barre des mois (arrière PUIS avant, borné en pas, en
// temps et sur une barre qui ne bouge pas), la phrase d'échec qui nomme les
// mois visités, et l'horloge (`monatJetzt()`). Une sonde qui recopiait ce
// geste chez elle repartait tôt ou tard sur sa propre cécité (K-1414).
import { monatSuchenNachLabel, monatFehlschlagSatz, monatJetzt } from "../lohn-monat-suchen.mjs";

// ------------------------------------------------------------
//  03.09.2026 — LE MOIS COURANT SE LIT À L'HORLOGE (banc
//  `v10.keine-sonde-friert-ein-datum-ein`), mais l'écran ne l'affiche pas
//  en ISO : `monthLabel` = `toLocaleDateString(activeLocale(),
//  {month:"long", year:"numeric"})`, donc le NOM du mois suit la langue de
//  la session. Le motif couvre les trois langues sous lesquelles ce poste
//  tourne, plus l'année — assez pour reconnaître le mois de l'horloge dans
//  le libellé, jamais assez pour prendre un autre mois pour lui.
// ------------------------------------------------------------
const monatJetztMuster = () => {
  const d = new Date();
  const noms = [...new Set(["de-DE", "fr-FR", "en-GB"]
    .map((l) => d.toLocaleDateString(l, { month: "long" })))];
  return new RegExp(`(${noms.join("|")})\\s*\\.?\\s*${d.getFullYear()}`, "i");
};

/** Le libellé du mois affiché par la barre qui sait bouger. */
const liesMonatLabel = (page) => page.evaluate(() => {
  const barres = [...document.querySelectorAll(".mp")];
  const mp = barres.find((b) => b.querySelector("button")) || barres[0] || null;
  const l = mp ? mp.querySelector(".mp-l") : null;
  return l ? l.innerText.trim() : null;
});

/** Un libellé de mois lu à l'écran, rendu inoffensif comme motif exact. */
const alsMuster = (label) => new RegExp(String(label).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

// 03.09.2026 · Q4 — « Stunden gerundet angezeigt — der Lohn rechnet mit der
// exakten Dauer. » passe par `tt()` : on la reconnaît par le mot « arrondi »
// de chacune des six langues (src/i18n.auto.js), jamais par la seule chaîne
// allemande — sinon la sonde rougirait sur une session française saine.
const RUNDUNGS_HINWEIS = /gerundet|arrondi|rounded|yuvarlan|zaokr|rotunji/i;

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

async function segment(page, o, label) {
  const ok = await page.evaluate((label) => {
    const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((b) => (b.innerText || "").trim() === label);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, label);
  await o.attendre(1200);
  return ok;
}

// Les toasts s'EMPILENT (tableau, chacun 2600ms) — deux clics rapprochés
// laissent DEUX .toast en même temps dans le DOM. Le dernier ajouté (donc
// le dernier du DOM, l'ordre suit [...t, neuf]) est celui du clic qui vient
// d'avoir lieu ; querySelector seul aurait pris le PREMIER (le plus vieux).
import { freigabeFrageBeantworten, FREIGABE_FRAGE_MUSTER } from "./_lohn-freigabe-frage.mjs";

const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className } : null;
});

async function klickButtonInSektion(page, titleMuster, buttonText) {
  return page.evaluate((titleMuster, buttonText) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => new RegExp(titleMuster).test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const btn = [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === buttonText);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, titleMuster, buttonText);
}

// ---------- Le récapitulatif du module (ligne « Summe ») ----------
// 03.09.2026 — UN MOIS SANS EINSATZ N'EST PAS UNE TABLE CASSÉE. Le module
// n'affiche `table.tbl` QUE si `res.rows.length` (LohnBereich.jsx : sinon le
// seul « Keine Einsätze in diesem Monat »). Depuis K-1417 le mois courant
// s'ouvre même vide — et « la ligne Summe n'a pas ses 9 colonnes » aurait
// alors accusé l'application d'un zéro parfaitement juste. La sonde rend donc
// `tabelle` : le vide se NOMME, il ne rougit pas.
const liesModulRecap = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const monat = (s.querySelector(".mp-l") || {}).innerText || null;
  const tabelle = !!s.querySelector("table.tbl");
  const sum = s.querySelector("tr.st-sum");
  const tds = sum ? [...sum.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  const banniereFreigabe = [...s.querySelectorAll(".hint")].map((h) => h.innerText);
  return { monat, tabelle, tds, banniereFreigabe };
});

// ---------- Le récapitulatif de l'écran legacy LOHN-GRUNDLAGE ----------
// 03.09.2026 — LE MOIS DE CET ÉCRAN SE LIT, IL NE SE SUPPOSE PAS. Les deux
// écrans ont CHACUN leur `.mp` (LohnBereich.jsx:411 et legacy/App.jsx:7495) et
// rien ne les synchronise : comparer le Brutto de l'un à celui de l'autre sans
// avoir lu les deux libellés, c'est la cécité du mois de K-1414 par un
// troisième chemin. Le mois du legacy vit dans la `.plan-toolbar`, HORS de la
// section — on le prend donc à la barre, pas dans la section.
const liesLegacyRecap = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-GRUNDLAGE/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const titre = (s.querySelector(".sec-t") || {}).innerText || null;
  const barres = [...document.querySelectorAll(".mp")];
  const mp = barres.find((b) => b.querySelector("button")) || barres[0] || null;
  const monat = mp && mp.querySelector(".mp-l") ? mp.querySelector(".mp-l").innerText.trim() : null;
  const sum = s.querySelector("tr.totrow2");
  const tds = sum ? [...sum.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  return { titre, monat, tds };
});

// ---------- Le panneau MONATSABSCHLUSS (la porte de clôture) ----------
const liesAbschluss = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const chip = (s.querySelector(".sec-h .wchip") || {}).innerText || null;
  const punkte = [...s.querySelectorAll(".drow")].map((d) => ({
    label: (d.querySelector(".b.w150") || {}).innerText || null,
    marque: (d.querySelector("span") || {}).innerText || null,
  }));
  const boutons = [...s.querySelectorAll("button")].map((b) => b.innerText.trim());
  // 03.09.2026 — DEUX FAUTES DANS UNE SEULE LIGNE, corrigées ici.
  // ① Le test portait sur le mot allemand « Netto-Stunden » : ce libellé passe
  //    par `tt` (six langues) et la photo devenait invisible hors allemand.
  // ② Le déréférencement `.kf-lt-betraege.innerText` était NU : dès que le mot
  //    paraissait ailleurs dans la section, `querySelector` rendait `null` et
  //    l'exception partait DANS `page.evaluate` — elle ne tue pas une lecture,
  //    elle tue la sonde entière et emporte tout ce qui suit.
  //    La photo se lit maintenant par sa STRUCTURE, et son absence est un
  //    `null` que la sonde peut rapporter.
  const photo = s.querySelector(".kf-lt-betraege");
  const geschlossenPhoto = photo ? photo.innerText : null;
  return { chip, punkte, boutons, geschlossenPhoto };
});

export const probe = {
  nom: "lohn-monatsabschluss-datev",
  braucht: "sitzung",
  origine: "R01 · TEST 53 (LOHN-MONAT, MONATSABSCHLUSS ET DATEV)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ---------- 1. Le module « Lohn (automatisch) » → Lohn-Monat ----------
    let pret = await naviLohnAutomatisch(page, o);
    // 03.09.2026 · Q16 — un écran absent peut être un DROIT. La barre d'onglets
    // du module cache « Lohn-Monat » aux profils `nurSuivi` (l'Einsatzleitung
    // n'y voit que « Büro ») : l'échec le NOMME au lieu d'accuser l'application.
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » (module) se rend"
      + (pret ? "" : " — si le profil de la session est en « suivi seul » (Q16), l'onglet"
        + " Lohn-Monat n'existe pas pour lui : c'est un droit, pas un défaut"));
    if (!pret) return;

    // 03.09.2026 — LE MOIS ATTERRI N'EST PAS « LE MOIS COURANT ». L'écran ouvre
    // sur `monatJetzt` s'il porte des Einsätze, SINON sur le dernier mois qui
    // en porte (LohnBereich.jsx:169) : un mois passé, donc possiblement clos.
    // On lit d'abord le mois DE DONNÉES sur lequel on est tombé (c'est celui
    // qui a une table à montrer), et on nomme lequel c'est.
    const moisAtterri = await liesMonatLabel(page);
    const modul = await liesModulRecap(page);
    o.mesure("modul_recap_atterrissage", { mois_atterri: moisAtterri, mois_horloge: monatJetzt(), modul });
    o.ok(!!modul, "le récapitulatif du module se rend (section « LOHN-MONAT — AUTOMATISCH »)");
    // 03.09.2026 · Q4 — la mention de l'arrondi des heures vit dans les `.hint`
    // de la section, par `tt()` : on la reconnaît dans les six langues.
    o.ok(!!modul && (modul.banniereFreigabe || []).some((h) => RUNDUNGS_HINWEIS.test(h)),
      "Q4 : la section LOHN-MONAT porte la mention « Stunden gerundet angezeigt — der Lohn"
      + " rechnet mit der exakten Dauer. » — lu "
      + JSON.stringify((modul && modul.banniereFreigabe) || null));
    if (modul && modul.tabelle) {
      o.ok(Array.isArray(modul.tds) && modul.tds.length === 9,
        `le récapitulatif du mois (ligne « Summe ») porte ses 9 colonnes (Mitarbeiter, Einsätze, Netto h, Grundlohn, Zuschläge, Brutto, Abzüge, Auszahlung, —) — mois ${moisAtterri}, lu ${JSON.stringify(modul && modul.tds)}`);
    } else {
      // Un mois sans Einsatz cache la table entière : c'est la réponse juste,
      // pas un défaut. K-1417 l'a rendu ordinaire (le mois courant s'ouvre même
      // vide) — le dire vaut mieux qu'une rougeur qui ne dit rien.
      o.mesure("modul_mois_sans_einsatz",
        `${moisAtterri} ne porte aucun Einsatz — le module ne rend pas la table, la ligne « Summe » n'existe pas : rien à prouver ici, rien à reprocher à l'application`);
    }

    // ---------- 2. La PORTE lit l'état du MOIS DE L'HORLOGE : « offen » ----------
    // K-1417 : la barre porte TOUJOURS le mois où l'on vit — on va donc le
    // chercher (l'outil partagé regarde les deux côtés : l'atterrissage peut
    // être avant lui comme après, cas réel de février 2027 en K-1414).
    const versJetzt = await monatSuchenNachLabel(page, o, monatJetztMuster());
    o.mesure("mois_courant_atteint", { horloge: monatJetzt(), ...versJetzt });
    o.ok(versJetzt.trouve,
      `le mois de l'horloge (${monatJetzt()}) est dans la barre des mois et s'ouvre — K-1417 : il y entre toujours, même vide. ${versJetzt.trouve ? "" : monatFehlschlagSatz(`le mois courant (${monatJetzt()})`, versJetzt)}`);

    const abschlussAvant = await liesAbschluss(page);
    o.mesure("abschluss_mois_courant", { mois: versJetzt.mois, abschlussAvant });
    o.ok(!!abschlussAvant, "le panneau MONATSABSCHLUSS se rend sous le récapitulatif");
    if (versJetzt.trouve) {
      o.ok(!!abschlussAvant && !/^✓/.test(abschlussAvant.chip || ""),
        `le mois courant (${versJetzt.mois}) n'est PAS clôturé (chip ≠ « ✓ geschlossen ») — lu ${JSON.stringify(abschlussAvant && abschlussAvant.chip)}`);
      o.ok(!!abschlussAvant && abschlussAvant.boutons.some((b) => /schließen/i.test(b)),
        `la porte de clôture existe sur ${versJetzt.mois} (« Monat schließen » ou « Trotzdem schließen ») — jamais cliquée par cette sonde (action financière réelle, hors périmètre R01). Elle ne se rend QUE si le profil de la session a le domaine « abschluss » (roles.js : master/chefin/lohn par défaut, réglable depuis le 02.09 par « stammdaten.schreibrechte ») — lu${JSON.stringify(abschlussAvant && abschlussAvant.boutons)}`);
    } else {
      o.mesure("abschluss_non_juge",
        "le mois de l'horloge n'a pas pu être ouvert : l'état « offen » et la présence de la porte ne sont PAS jugés sur un autre mois — une cécité d'instrument ne se rend pas en verdict sur l'application");
    }

    // ---------- 3. Les DEUX portes d'export du module : CSV et DATEV ----------
    const csvOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "CSV");
    o.ok(csvOk, "le bouton « CSV » (module) se clique");
    await o.attendre(1200);
    const toastCsv = await liesToast(page);
    o.mesure("toast_csv_modul", toastCsv);
    o.ok(!!toastCsv && /CSV exportiert/.test(toastCsv.texte) && !/err/.test(toastCsv.type),
      `l'export CSV du module se déclenche sans erreur — lu ${JSON.stringify(toastCsv)}`);

    const datevOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "DATEV");
    o.ok(datevOk, "le bouton « DATEV » (module) se clique");
    // Décision 27 (05.09) : des lignes sans Lohn-Freigabe → la porte demande
    // d'abord « Datei jetzt erstellen ». La sonde répond ; sinon ni fichier ni toast.
    const frageDatev = await freigabeFrageBeantworten(page);
    o.mesure("frage_freigabe_datev", frageDatev);
    if (frageDatev.gestellt) o.ok(FREIGABE_FRAGE_MUSTER.test(frageDatev.texte), `la porte DATEV a dit « Zeilen ohne Lohn-Freigabe bleiben draußen » avant d'exporter — lu ${JSON.stringify(frageDatev.texte)}`);
    await o.attendre(1200);
    const toastDatev = await liesToast(page);
    o.mesure("toast_datev_modul", toastDatev);
    o.ok(!!toastDatev && /DATEV-Export erstellt/.test(toastDatev.texte) && !/err/.test(toastDatev.type),
      `l'export DATEV du module se déclenche sans erreur — lu ${JSON.stringify(toastDatev)}`);

    // ---------- 4. Le Büro : sa PROPRE porte DATEV, séparée du chantier (n°143/n°238) ----------
    const surBuero = await segment(page, o, "Büro");
    o.ok(surBuero, "l'onglet « Büro » se rend");
    // 03.09.2026 · Q4 — la MÊME mention sous la ventilation du Büro, où `fh()`
    // arrondit les heures de la même façon (BueroTab.jsx l.145 et l.454).
    const hintsBuero = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      return s ? [...s.querySelectorAll(".hint")].map((h) => (h.innerText || "").trim()).filter(Boolean) : null;
    });
    o.mesure("hints_buero_stunden", hintsBuero);
    o.ok(Array.isArray(hintsBuero) && hintsBuero.some((h) => RUNDUNGS_HINWEIS.test(h)),
      "Q4 : l'onglet Büro porte AUSSI la mention d'arrondi des heures — lu "
      + JSON.stringify(hintsBuero));
    const datevBueroOk = await klickButtonInSektion(page, "BÜRO-STUNDEN", "⬇ DATEV (Büro)");
    o.ok(datevBueroOk, "le bouton « DATEV (Büro) » se clique — porte distincte du chantier");
    o.mesure("frage_freigabe_buero", await freigabeFrageBeantworten(page));
    await o.attendre(1200);
    const toastBuero = await liesToast(page);
    o.mesure("toast_datev_buero", toastBuero);
    // 10.09.2026 : un second export du meme jour dit « Ersetzt die Datei vom … »
    // (dateien/lohnexport.js#ersetztText) — c'est un fichier PRODUIT, pas une erreur.
    o.ok(!!toastBuero && /DATEV-Export Büro erzeugt|Keine validierten Bürostunden|Ersetzt die (Datei|vorherige)/.test(toastBuero.texte) && !/err/.test(toastBuero.type),
      `l'export DATEV du Büro se déclenche sans erreur (fichier produit, ou motif « aucune heure validée » — jamais une exception) — lu ${JSON.stringify(toastBuero)}`);

    // ---------- 5. L'écran legacy « Lohn-Monat » (LOHN-GRUNDLAGE) — rechargement franc pour éviter la collision de libellé avec l'onglet du module (leçon TEST 51) ----------
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    // Un rechargement franc retombe sur l'écran de choix de profil (Team-Modus),
    // pas directement sur la barre latérale — il faut d'abord reprendre un rôle
    // (le même geste que naviLohnAutomatisch : « Lohn » cible ici le bouton de
    // rôle « Lohnbuchhaltung », seul candidat sur cet écran).
    const surProfilChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
    if (surProfilChoix) {
      await klickText(page, "Lohn");
      await o.attendre(1500);
    }
    const legacyOk = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".side-nav .side-grp-items button")]
        .find((b) => (b.innerText || "").trim() === "Lohn-Monat");
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.ok(legacyOk, "l'entrée de la barre latérale « Lohn-Monat » (écran legacy) se clique");
    let surLegacy = false;
    for (let i = 0; i < 10 && !surLegacy; i++) {
      await o.attendre(600);
      surLegacy = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-GRUNDLAGE/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    o.ok(surLegacy, "l'écran « LOHN-GRUNDLAGE » (legacy) se rend");
    if (surLegacy) {
      // 03.09.2026 — LE MÊME MOIS, POUR DE BON. Le legacy a sa PROPRE barre :
      // il atterrit où ses données le portent, pas là où le module s'est
      // arrêté. La comparaison des deux Brutto se faisait donc, jusqu'ici, sur
      // deux mois qui n'avaient aucune raison d'être le même — et l'écart
      // qu'elle rendait ROUGE ne disait rien du calcul de l'application.
      // On amène l'écran legacy sur le mois que le module a montré, AVANT de
      // lire ; l'outil partagé nomme les mois visités si le mois n'y est pas.
      const moisModule = (modul && modul.monat) || moisAtterri;
      const alignement = moisModule
        ? await monatSuchenNachLabel(page, o, alsMuster(moisModule))
        : { trouve: false, mois: null, visites: [] };
      o.mesure("legacy_alignement_mois", { cible: moisModule, ...alignement });

      const legacy = await liesLegacyRecap(page);
      o.mesure("legacy_recap_courant", legacy);
      o.ok(!!legacy && Array.isArray(legacy.tds) && legacy.tds.length === 8,
        `le récapitulatif legacy (ligne « Summe ») porte ses 8 colonnes (sans Abzüge/Auszahlung — n°241 : cet écran est le BRUT seul) — mois ${legacy && legacy.monat}, lu ${JSON.stringify(legacy && legacy.tds)}`);

      // Le même mois, la même Brutto (colonne 6 du module = index 5 zéro-indexé,
      // colonne 6 du legacy = index 5 aussi) — les deux écrans lisent le même
      // calcul. L'assertion ne se pose QUE si les deux libellés de mois sont
      // le même : sinon on n'a pas mesuré ce qu'on croit mesurer.
      const memeMois = !!(modul && modul.monat && legacy && legacy.monat && modul.monat === legacy.monat);
      if (modul && modul.tds && legacy && legacy.tds && memeMois) {
        o.mesure("brutto_module_vs_legacy", { mois: legacy.monat, module: modul.tds[5], legacy: legacy.tds[5] });
        o.ok(modul.tds[5] === legacy.tds[5],
          `le Brutto du module et de l'écran legacy, pour le même mois (${legacy.monat}), sont IDENTIQUES — lu module=${modul.tds[5]} legacy=${legacy.tds[5]}`);
      } else {
        o.mesure("brutto_non_compare",
          `les deux écrans ne montrent pas le même mois (module=${modul && modul.monat}, legacy=${legacy && legacy.monat})`
          + ` — la comparaison des Brutto n'est PAS faite : elle ne prouverait rien. `
          + (alignement.trouve ? "" : monatFehlschlagSatz(`le mois du module (${moisModule})`, alignement)));
      }

      // ---------- 6. Les DEUX portes d'export legacy : CSV et DATEV, noms distincts du module (n°241) ----------
      // Ces deux boutons vivent dans le `.plan-toolbar` de l'écran, PAS dans la
      // section `<Sec>` LOHN-GRUNDLAGE elle-même — klickButtonInSektion (qui ne
      // cherche que dans section.sec) les manque ; klickText global les trouve.
      const csvLegacyOk = await klickText(page, "CSV exportieren", { genau: true });
      o.ok(csvLegacyOk, "le bouton « CSV exportieren » (legacy) se clique");
      await o.attendre(1800);
      const toastCsvLegacy = await liesToast(page);
      o.mesure("toast_csv_legacy", toastCsvLegacy);
      o.ok(!!toastCsvLegacy && /CSV exportiert/.test(toastCsvLegacy.texte) && !/err/.test(toastCsvLegacy.type),
        `l'export CSV de l'écran legacy se déclenche sans erreur — lu ${JSON.stringify(toastCsvLegacy)}`);

      const datevLegacyOk = await klickText(page, "DATEV-Export", { genau: true });
      o.ok(datevLegacyOk, "le bouton « DATEV-Export » (legacy) se clique");
      await o.attendre(1800);
      const toastDatevLegacy = await liesToast(page);
      o.mesure("toast_datev_legacy", toastDatevLegacy);
      o.ok(!!toastDatevLegacy && /DATEV-Export erstellt/.test(toastDatevLegacy.texte) && !/err/.test(toastDatevLegacy.type),
        `l'export DATEV de l'écran legacy se déclenche sans erreur — lu ${JSON.stringify(toastDatevLegacy)}`);
    }
    await page.screenshot({ path: "v10-r01-test53-legacy-lohn-grundlage.jpeg", type: "jpeg", quality: 70 });

    // ---------- 7. Un mois PASSÉ, déjà clôturé s'il en existe — LECTURE SEULE. Jamais « schließen », jamais « öffnen » : ce sont des mois réels. ----------
    pret = await naviLohnAutomatisch(page, o);
    if (pret) {
      // 03.09.2026 — CE RECUL NOMME CE QU'IL A REGARDÉ (doctrine K-1414 : un
      // échec qui ne dit pas OÙ il a cherché se relit comme un défaut de
      // l'application). Trois corrections tenues ici :
      //  · le pas prend la barre QUI SAIT BOUGER — l'app rend plusieurs `.mp`
      //    et l'un d'eux n'a pas de bouton (legacy « Gesamt ») ; `.mp button`
      //    pris au document pouvait appartenir à une AUTRE barre que le `.mp-l`
      //    qu'on relisait ;
      //  · une barre qui ne bouge pas au clic arrête la boucle et le DIT, au
      //    lieu de brûler ses six pas en silence ;
      //  · la borne reste écrite (six mois), jamais une boucle libre.
      // L'outil partagé ne sert pas ici : il cherche un mois NOMMÉ ou une
      // ligne nommée, pas « le premier mois dont la chip est ✓ ».
      let trouve = null;
      const visites = [await liesMonatLabel(page)];
      let barreBloquee = false;
      for (let i = 0; i < 6 && !trouve; i++) {
        const avant = visites[visites.length - 1];
        const recule = await page.evaluate(() => {
          const barres = [...document.querySelectorAll(".mp")];
          const mp = barres.find((b) => b.querySelector("button"));
          const prev = mp ? [...mp.querySelectorAll("button")][0] : null;
          if (!prev || prev.disabled) return false;
          prev.click();
          return true;
        });
        if (!recule) break;
        await o.attendre(1500);
        const mLabel = await liesMonatLabel(page);
        visites.push(mLabel);
        if (mLabel && mLabel === avant) { barreBloquee = true; break; }
        const ab = await liesAbschluss(page);
        if (ab && /^✓/.test(ab.chip || "")) trouve = { mois: mLabel, ab };
      }
      o.mesure("mois_clos_trouve", { trouve, visites, barre_bloquee: barreBloquee });
      if (trouve) {
        o.ok(!trouve.ab.boutons.some((b) => /schließen/i.test(b)),
          `un mois clôturé (${trouve.mois}) ne propose PLUS « Monat schließen » — verrouillé, lu boutons=${JSON.stringify(trouve.ab.boutons)}`);
        o.ok(trouve.ab.boutons.some((b) => /wieder öffnen/i.test(b)),
          `un mois clôturé propose « Monat wieder öffnen » (réversible, avec motif) — JAMAIS cliqué par cette sonde (mois réel) — lu boutons=${JSON.stringify(trouve.ab.boutons)}`);
        // 03.09.2026 · Q49 — cette photo fige désormais `summe.brutto`, le brut
        // EXACT, et non plus `summe.bruttoGerundet` (abschluss/logic.js l.202,
        // 256). En régime « auf Euro », un mois à 202,51 € était photographié
        // 203,00 € et se relisait avec 0,49 € d'écart. On la LIT, on ne la
        // recalcule pas : le banc agenten-abschluss-q49-die-foto-am-cent tient
        // le centime, la sonde tient la LISIBILITÉ du document.
        o.ok(!!trouve.ab.geschlossenPhoto,
          `la photo du mois clos (Mitarbeiter/Netto-Stunden/Brutto exact — Q49) reste lisible — lu ${JSON.stringify(trouve.ab.geschlossenPhoto)}`);
        await page.screenshot({ path: "v10-r01-test53-mois-clos.jpeg", type: "jpeg", quality: 70 });
      } else {
        o.mesure("mois_clos_absent_motif",
          `aucun des mois parcourus en arrière n'est clôturé — visités : ${visites.filter(Boolean).join(" → ") || "aucun"}`
          + (barreBloquee ? " · la barre N'A PAS BOUGÉ au clic : cécité d'instrument, aucun verdict sur l'application" : "")
          + " — rien à observer en lecture seule sur ce point, non actionné par cette sonde");
      }
    }

    await page.screenshot({ path: "v10-r01-test53-lohn-monat-datev.jpeg", type: "jpeg", quality: 70 });
  },
};
