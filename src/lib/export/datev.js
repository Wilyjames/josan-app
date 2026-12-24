// ============================================================
//  Export DATEV (493/633) — deux fichiers exploitables par le Steuerberater.
//  Conventions DATEV/allemandes : séparateur « ; », décimale virgule,
//  dates JJMMAAAA, encodage UTF-8. Le BOM ne se pose qu'au download, et
//  jamais sur un fichier DATEV (règle du 27.10, `brand.js#csvMitBom`).
//
//   1) datevLohnCsv   — récap Lohn par Mitarbeiter (Personalnr, Stunden, Brutto)
//                       pour l'import en préparation de paie.
//   2) datevBuchungenCsv — « Buchungsstapel » (EXTF, format 700) : une écriture
//                       par facture/coût. Konto/Gegenkonto laissés vides (le
//                       Steuerberater les mappe à l'import) mais la structure
//                       est celle attendue par DATEV.
//
//  Fonctions PURES et testées. Le déclenchement du download est séparé
//  (csvDownload) pour rester testable sans DOM.
// ============================================================
import { csvMitBom } from "./brandText.js";
import { dateiAusgeben } from "../dateiAusgabe.js";   // MOBIL-B (30.11.2026) : la porte de sortie commune — même Blob (mêmes octets), même nom ; seule la livraison change

const two = (n) => String(n).padStart(2, "0");

// 03.09.2026, agents (rejeu du refus R01) — UN BELEGDATUM ALLEMAND PARTAIT
// AU MAUVAIS JOUR, OU NULLE PART.
//
// Le refus du 02.09 disait « aucune des quatre sources ne produit une chaîne
// allemande » — lu dans le code, jamais joué. Rejoué : la porte d'écriture des
// coûts (`statistik/repository.js`, `datum: k.datum || isoDay(new Date())`) ne
// juge AUCUNE forme, et l'export relit ce qu'elle a rangé. Mesure faite avant
// cette ligne, par `datevBuchungenCsv(kostenZuBuchungen(...))` :
//     "03.09.2026" -> "09032026"  (le 3 septembre remis au Steuerberater
//                                  comme un 9 mars — `new Date` lit MM.JJ)
//     "13.09.2026" -> ""          (ligne comptable SANS Belegdatum)
// Un chiffre mal daté dans un Buchungsstapel n'est pas un durcissement de
// contrat : c'est de l'argent rangé dans le mauvais mois, en silence.
//
// On reconnaît donc JJ.MM.AAAA AVANT `new Date`, sans rien changer d'autre :
// l'ISO, les `Date` et le « vide si invalide » suivent exactement le même
// chemin qu'avant. Aucune autre forme n'est devinée — une date ambiguë de plus
// (JJ/MM contre MM/JJ avec des barres) resterait un choix à trancher, pas une
// réparation.
const DE_DATUM = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/;
const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;

// ============================================================
//  16.10.2026 · BUGS-947 (constat L14, tranché par Proprietaire) — UN JOUR NU
//  ENTRAIT COMME MINUIT UTC ET ÉTAIT RELU AVEC DES ACCESSEURS LOCAUX.
//
//  LA MESURE QUI L'A SORTI. En jouant le banc F08 sous quatre fuseaux :
//      datevDatum("2026-01-01")   sous UTC et Europe/Berlin → 01012026 (juste)
//      datevDatum("2026-01-01")   sous America/New_York     → 31122025
//  `new Date("2026-01-01")` est minuit **UTC** ; `getDate/getMonth/
//  getFullYear` sont **locaux**. À l'ouest de Greenwich l'instant est encore
//  la veille, et c'est tout le Buchungsstapel qui recule d'un jour : le
//  WJ-Beginn, les Datum-vom/bis de l'en-tête, et CHAQUE Belegdatum. De
//  l'argent rangé dans le mauvais mois, en silence — la faute même que le
//  02.09 avait réparée pour la date allemande, restée ouverte pour l'ISO.
//
//  LA RÈGLE, ET POURQUOI ELLE N'EST PAS « ENVELOPPER DANS `berlinTag` ».
//  Mesuré avant d'écrire, sous quatre fuseaux : `berlinTag` est juste pour un
//  INSTANT, et FAUX pour une `Date` bâtie depuis des parties de calendrier
//  locales — sous Asia/Tokyo, `new Date(2026,0,1)` y devient le 31.12.2025.
//  Envelopper toute la fonction aurait donc cassé deux chemins qui marchent.
//  On sépare ce qui est de nature différente, au lieu d'uniformiser :
//
//   ① UNE CHAÎNE QUI NOMME UN JOUR est lue EN PARTIES, sans jamais passer par
//      `new Date` : l'allemande (déjà reconnue) et désormais l'ISO nue. Ni
//      fuseau, ni instant, donc aucun écart possible — pas même sous Tokyo.
//      C'EST LA RÉPARATION : le jour nu ne DEVIENT plus un instant, ce qui
//      vaut mieux que de corriger après coup un instant qu'on n'aurait pas dû
//      fabriquer. Et c'est la forme que la maison écrit vraiment : la porte
//      des coûts range `datum: k.datum || isoDay(new Date())`, un JOUR.
//   ② UN HORODATAGE COMPLET et une `Date` VIENNENT DE L'APPELANT, et leur jour
//      reste celui qu'il a écrit — inchangé.
//      Trois bancs indépendants fixent `datevDatum(new Date(j,m,t))` au jour
//      `t` — `agenten-r01` l.111, `lib/export/__tests__/datev.test.js` l.10,
//      `agenten-nachspiel-…-datev` l.191. Ce n'est donc pas un hasard mais le
//      CONTRAT de la maison : une `Date` bâtie depuis des parties dit le jour
//      de ces parties. Le dater à Berlin le casserait à l'est de Berlin, pour
//      réparer un cas que personne ne produit. Laissé tel quel, et dit.
//
//  CE QUE JE N'AI PAS FAIT, ET POURQUOI — j'avais d'abord daté AUSSI les
//  horodatages complets à Berlin, de ma propre initiative. Mesuré : cela rend
//  rouge `modules/lohn/__tests__/agenten-widerlegt-r01-r03` sous Asia/Tokyo,
//  un banc qui n'est pas de mon périmètre et qui épingle justement un défaut
//  de `revDate` (« 10.08.2026 » lu comme un 8 octobre) en autorisant DEUX
//  valeurs selon le moteur. Or l'horodatage qui arrive là est déjà faux avant
//  moi : le dater à Berlin ne ferait que rebaptiser un mauvais instant. Le
//  défaut mesuré, lui, ne porte que sur le JOUR NU. Je ne l'élargis donc pas
//  à deux heures du gel, et je le nomme au rapport pour le chantier d'après —
//  celui qui audite déjà les 104 `revDate`.
//
//  Ce que cela ne fait pas : deviner une forme de plus. Une date ambiguë
//  (JJ/MM contre MM/JJ avec des barres) reste un choix à trancher. Et le jour
//  d'une `Date` ou d'un horodatage reste dépendant du fuseau du lecteur —
//  noté au rapport L14 comme la part que je ne tranche pas seul, puisque la
//  trancher veut dire toucher des bancs hors de mon périmètre.
// ============================================================

/** Un jour écrit en PARTIES → JJMMAAAA, ou "" s'il est hors calendrier.
 *  Le contrôle se fait en UTC, où aucun jour ne dure 23 ni 25 heures : seule
 *  la date est en jeu, et `Date` ne peut pas rouler sur le mois suivant sans
 *  qu'on le voie (32.01.2026 et 2026-02-30 sont refusés, pas déplacés). */
function tagAusTeilen(jahr, monat, tag) {
  const d = new Date(Date.UTC(jahr, monat - 1, tag));
  if (Number.isNaN(d.getTime()) || d.getUTCFullYear() !== jahr
    || d.getUTCMonth() !== monat - 1 || d.getUTCDate() !== tag) return "";
  return two(tag) + two(monat) + jahr;
}

/** Jour (ISO nu ou JJ.MM.AAAA), instant horodaté, ou `Date` → JJMMAAAA, le
 *  format DATEV. Vide si illisible. Voir les deux cas ci-dessus. */
export function datevDatum(d) {
  const s = typeof d === "string" ? d.trim() : "";
  // ① Un JOUR écrit, lu en parties. Aucun fuseau n'entre ici.
  const de = DE_DATUM.exec(s);
  if (de) return tagAusTeilen(+de[3], +de[2], +de[1]);
  const iso = ISO_TAG.exec(s);
  if (iso) return tagAusTeilen(+iso[1], +iso[2], +iso[3]);
  // ② Un horodatage, une `Date`, toute autre valeur : le jour que l'appelant
  //    a écrit. Inchangé — voir « CE QUE JE N'AI PAS FAIT » ci-dessus.
  const dt = d instanceof Date ? d : (d ? new Date(d) : null);
  if (!dt || Number.isNaN(dt.getTime())) return "";
  return two(dt.getDate()) + two(dt.getMonth() + 1) + dt.getFullYear();
}

/** Q51 (02.09.2026, agents) — la date de l'EN-TÊTE technique EXTF, en
 *  AAAAMMJJ. Les lignes d'écriture, elles, gardent le JJMMAAAA de
 *  `datevDatum` : ce sont deux champs différents, pas deux avis. */
export function datevDatum8(d) {
  const j = datevDatum(d);
  return j ? j.slice(4) + j.slice(2, 4) + j.slice(0, 2) : "";
}

/** Longueur des comptes généraux (Sachkonten) — 4 chez DATEV. */
const SACHKONTENLAENGE = "4";

/** Nombre → montant DATEV (2 décimales, virgule, sans séparateur de milliers).
 *
 *  S063-5 (BUGS-947) — UN DEMI-CENTIME TOMBAIT DU MAUVAIS CÔTÉ.
 *  `1.005 * 100` ne vaut pas 100,5 en virgule flottante mais 100,49999999999999 :
 *  `Math.round` rendait donc 100, et le montant sortait « 1,00 » au lieu de
 *  « 1,01 ». Ce n'est pas un centime perdu dans l'abstrait — c'est une ligne du
 *  Buchungsstapel qui ne tombe pas juste au grand livre, et un écart d'un
 *  centime se cherche des heures.
 *  On ramène la valeur sur le centime AVANT d'arrondir, par un epsilon
 *  proportionnel : la correction ne touche que les montants qui tombent
 *  exactement sur un demi-centime, et aucun autre. */
export function datevBetrag(x) {
  const v = +x || 0;
  const cents = v * 100;
  const n = Math.round(cents + (cents >= 0 ? 1 : -1) * Math.abs(cents) * Number.EPSILON) / 100;
  return n.toFixed(2).replace(".", ",");
}

/** Échappe un champ CSV (guillemets DATEV : double les " et entoure si besoin). */
export function csvFeld(v, { immerQuote = false, formelSchutz = true } = {}) {   // F12f : formelSchutz — CSV de tableur ; les fichiers DATEV (import) le coupent et restent identiques à l'octet près (R34)
  const roh = v == null ? "" : String(v), s = formelSchutz && /^[=+\-@\t\r]/.test(roh) && !/^[+-]?\d[\d.]*(?:,\d+)?$/.test(roh) ? "'" + roh : roh;   // « =HYPERLINK(…) » n'est pas exécuté par Excel ; un montant « -12,50 » reste un nombre
  const muss = immerQuote || /[";\n\r]/.test(s);
  const e = s.replace(/"/g, '""');
  return muss ? `"${e}"` : e;
}

function csvZeile(felder, opt) { return felder.map((f) => csvFeld(f, { ...opt, formelSchutz: false })).join(";"); }   // F12f : seulement des fichiers DATEV ici

// ============================================================
//  1) DATEV Lohn — récap par Mitarbeiter
// ============================================================
/** rows: [{ personalnummer?, name, stunden, brutto, zeitraumVon?, zeitraumBis? }] */
export function datevLohnCsv(rows, { von = "", bis = "" } = {}) {
  const kopf = ["Personalnummer", "Name", "Zeitraum von", "Zeitraum bis", "Stunden", "Bruttolohn"];
  const zeilen = (rows || []).map((r) => csvZeile([
    r.personalnummer || "",
    r.name || "",
    datevDatum(r.zeitraumVon || von),
    datevDatum(r.zeitraumBis || bis),
    datevBetrag(r.stunden || 0),
    datevBetrag(r.brutto || 0),
  ]));
  return [csvZeile(kopf), ...zeilen].join("\r\n");
}

// ============================================================
//  2) DATEV Buchungsstapel (EXTF, format 700)
// ============================================================
// En-tête EXTF minimal (les champs non renseignés restent vides — DATEV les
// tolère). Berater/Mandant/WJ-Beginn passés en meta ; sinon vides.
export function extfKopf({ berater = "", mandant = "", wjBeginn = "", von = "", bis = "", bezeichnung = "Buchungsstapel" } = {}) {
  // F08 (BUGS-947) — L'« ERZEUGT-AM » DE L'EN-TETE PARTAIT EN JJMMAAAA.
  // Le champ 6 (index 5) de l'en-tête technique EXTF est un horodatage
  // AAAAMMJJHHMMSSFFF (17 chiffres), pas une date d'ecriture. Q51 a remis les
  // AUTRES dates de l'en-tête en AAAAMMJJ et a oublie celle-ci : elle sortait
  // en « JJMMAAAA » + « 000000 », soit 14 chiffres dont les quatre premiers
  // lus par l'import comme une annee (03092026000000 -> annee 0309).
  const jetzt = new Date();
  // 31 champs de l'en-tête technique EXTF v700 (ordre officiel, essentiels remplis).
  const f = new Array(31).fill("");
  f[0] = "EXTF"; f[1] = "700"; f[2] = "21"; f[3] = "Buchungsstapel"; f[4] = "7";
  f[5] = datevDatum8(jetzt) + two(jetzt.getHours()) + two(jetzt.getMinutes())
    + two(jetzt.getSeconds()) + String(jetzt.getMilliseconds()).padStart(3, "0"); // Erzeugt-am AAAAMMJJHHMMSSFFF
  // Q51 (02.09.2026, agents ; tranché par Proprietaire : « bug franc, réparer comme
  // la recommandation ») — L'EN-TÊTE PORTAIT DEUX DATES VOISINES DANS DEUX
  // FORMATS, ET LA CASE DE LA SACHKONTENLÄNGE PORTAIT UNE DATE. Dans l'ordre
  // officiel EXTF v700, le 13e champ (index 12) est le WJ-Beginn en AAAAMMJJ
  // et le 14e (index 13) est la LONGUEUR de compte général — 4 chez DATEV.
  // Les Datum-vom/bis (14, 15) sont eux aussi en AAAAMMJJ : un seul format de
  // date dans tout l'en-tête, celui que l'import attend.
  f[10] = berater; f[11] = mandant; f[12] = datevDatum8(wjBeginn);
  f[13] = SACHKONTENLAENGE;
  f[14] = datevDatum8(von);
  f[15] = datevDatum8(bis);
  f[16] = bezeichnung;
  return f.map((x) => csvFeld(x, { immerQuote: typeof x === "string" && x !== "" && isNaN(x), formelSchutz: false })).join(";");
}

// Colonnes de données du Buchungsstapel (sous-ensemble usuel et suffisant).
const BUCHUNG_KOPF = [
  "Umsatz (ohne Soll/Haben-Kz)", "Soll/Haben-Kennzeichen", "WKZ Umsatz",
  "Konto", "Gegenkonto (ohne BU-Schlüssel)", "BU-Schlüssel",
  "Belegdatum", "Belegfeld 1", "Belegfeld 2", "Buchungstext",
];

/** saetze: [{ betrag, sollHaben:'S'|'H', konto?, gegenkonto?, buSchluessel?,
 *            datum, belegfeld1?, belegfeld2?, buchungstext? }] */
export function datevBuchungenCsv(saetze, meta = {}) {
  // Convention DATEV : nombres/dates/comptes bruts ; champs texte entre guillemets.
  const T = (v) => csvFeld(v == null ? "" : v, { immerQuote: true, formelSchutz: false });
  // Q50 (02.09.2026, agents ; tranché par Proprietaire : « un montant négatif sort
  // au DATEV en H avec sa valeur absolue ») — UNE GUTSCHRIFT SORTAIT COMME UN
  // DÉBIT DU MÊME MONTANT : le signe était effacé deux fois. `Math.abs` prenait
  // la valeur, et le sens était posé en dur à « S » par `rechnungenZuBuchungen`
  // pour TOUTE facture. Une note de crédit de -500,00 € partait en débit de
  // 500,00 € : 1 000,00 € d'écart au grand livre sur une seule ligne, sans un
  // message. La fonction basse (`datevBetrag(-500)` → « -500,00 ») était juste ;
  // c'est ici, à la porte, que le sens se perdait. Le montant reste positif —
  // DATEV le veut ainsi — et c'est le Soll/Haben-Kennzeichen qui le porte.
  // S063-6 (BUGS-947) — UN MONTANT NÉGATIF RENDAIT « H » QUEL QUE SOIT LE SENS
  //  DEMANDÉ. La règle de Q50 est qu'un montant négatif INVERSE le sens (une
  //  note de crédit sur une facture de vente sort en H) ; le code l'écrivait
  //  « négatif ⇒ H », ce qui est la même chose tant que l'appelant demande S —
  //  et c'est le cas des quatre mappeurs. Mais `{ betrag: -100, sollHaben: "H" }`
  //  sortait « H 100,00 » au lieu de « S 100,00 » : l'écriture partait du mauvais
  //  côté du grand livre. On INVERSE le sens demandé, au lieu de l'écraser.
  const sinn = (s) => {
    const sh = s.sollHaben === "H" ? "H" : "S";
    if ((+s.betrag || 0) >= 0) return sh;
    return sh === "H" ? "S" : "H";
  };
  const zeilen = (saetze || []).map((s) => [
    datevBetrag(Math.abs(s.betrag || 0)),
    T(sinn(s)),
    T(s.wkz || "EUR"),
    s.konto || "",
    s.gegenkonto || "",
    s.buSchluessel || "",
    datevDatum(s.datum),
    T(s.belegfeld1 || ""),
    T(s.belegfeld2 || ""),
    T(s.buchungstext || ""),
  ].join(";"));
  return [extfKopf(meta), csvZeile(BUCHUNG_KOPF, { immerQuote: true }), ...zeilen].join("\r\n");
}

// ============================================================
//  Aides de mapping App → Buchungssätze
// ============================================================
/** Factures (rechnreg.rows) → écritures de produits (H sur compte de vente). */
export function rechnungenZuBuchungen(rows) {
  return (rows || [])
    .filter((r) => r && (+r.netto || +r.brutto))
    .map((r) => ({
      betrag: +r.brutto || +r.netto || 0,
      sollHaben: "S", // débit client (créance) ; contrepartie = produit
      datum: r.datum || null,
      belegfeld1: r.nr || "",
      belegfeld2: r.anr || "",
      buchungstext: [r.kunde, r.baustelle].filter(Boolean).join(" · ").slice(0, 60),
    }));
}

// ------------------------------------------------------------
//  n°280 — LA MAISON EXPORTAIT SES DÉPENSES ET GARDAIT SES RECETTES.
//
//  Mesuré à l'écran le 19.08, sur le fichier réellement remis : la table
//  « Rentabilität je Baustelle » affichait 310,46 € d'Erlös, et le CSV que le
//  bouton d'à côté livre au Steuerberater était identique au cent près à celui
//  d'avant la recette — 13 lignes, 5 871,98 €, toutes en `S`. Dans ce MÊME
//  fichier, les SEPT dépenses saisies à la main (3 108,00 €) étaient là.
//  Une porte pour sortir l'argent, aucune pour le faire rentrer.
//
//  Famille (ii) — une valeur que personne ne relit. `fin.rechnungen` est le
//  second canal de recette (porte « 2 · Manuell » de Kosten & Erlöse) ; le
//  n°278 l'a rendu visible à la carte et au Postfach, le n°279 au module LN,
//  et l'export, lui, ne le lisait toujours pas.
//
//  RIEN N'EST INVENTÉ ICI — chaque champ suit la convention déjà écrite :
//  · Konto/Gegenkonto restent VIDES (le Steuerberater les mappe à l'import) ;
//  · le sens est `S`, comme toute facture de vente (débit client, cf.
//    `rechnungenZuBuchungen`) — une recette manuelle est le MÊME fait ;
//  · le Belegdatum est `datum`, comme partout ailleurs dans ce fichier ;
//  · payée ou non ne change rien : une facture se comptabilise quand elle est
//    émise, et le registre exporte déjà ses lignes sans regarder l'encaissement.
//  Le texte reste en allemand fixe, comme « EXTF » et les en-têtes : un
//  document comptable ne doit pas changer de mot selon la langue de l'écran.
// ------------------------------------------------------------
/** Recettes SAISIES À LA MAIN (`fin.rechnungen`) → mêmes écritures que le
 *  registre, parce que c'est le même fait comptable entré par une autre porte.
 *  @param usedNr numéros vivants du Rechnungsausgang — `geld.js#registerNummern`.
 *    Une saisie manuelle qui porte l'un d'eux est DÉJÀ portée par le registre :
 *    l'exporter serait la compter deux fois. Cette règle est celle du moteur
 *    d'argent (`buildGeld`), appelée ici — jamais recopiée. */
export function manuelleRechnungenZuBuchungen(rows, usedNr) {
  const bekannt = usedNr instanceof Set ? usedNr : new Set(usedNr || []);
  const clean = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
  return (rows || [])
    .filter((r) => r && +r.betrag)
    // S063-4 (BUGS-947) : `clean(r.nr || r.anr)` ne regardait QUE `nr` dès que
    //  `nr` etait rempli. Une saisie manuelle portant un `nr` libre (« M-1 ») et
    //  un `anr` DEJA au registre passait la garde : la meme recette sortait
    //  deux fois dans le Buchungsstapel, et le CA remis au Steuerberater etait
    //  double sur cette ligne. Les DEUX numeros sont confrontes au registre.
    .filter((r) => !([r.nr, r.anr].map(clean).some((n) => n && bekannt.has(n))))
    .map((r) => ({
      betrag: +r.betrag || 0,
      sollHaben: "S",
      datum: r.datum || null,
      belegfeld1: r.nr || "",
      belegfeld2: r.anr || "",
      buchungstext: [r.baustelle, "manuell erfasst"].filter(Boolean).join(" · ").slice(0, 60),
    }));
}

/** Kostenpositionen → écritures de charges (S sur compte de charge). */
export function kostenZuBuchungen(kosten) {
  return (kosten || [])
    .filter((k) => k && +k.betrag)
    .map((k) => ({
      betrag: +k.betrag || 0,
      sollHaben: "S",
      datum: k.datum || null,
      belegfeld1: k.id || "",
      belegfeld2: k.baustelle || "",
      buchungstext: [k.kategorie, k.bezeichnung].filter(Boolean).join(" · ").slice(0, 60),
    }));
}

// ------------------------------------------------------------
//  n°280 — LA LISTE DES CANAUX SORT DU JSX.
//
//  Le defaut n'etait pas dans une fonction : il etait dans la LISTE des canaux
//  assemblee en ligne dans `StatistikBereich.jsx`. Trois spreads, aucun test
//  possible, et un quatrieme canal oublie sans que rien ne puisse le dire.
//  La composition a maintenant un corps nommable — donc verifiable, donc
//  capable de refuser le prochain oubli.
// ------------------------------------------------------------
/** Toutes les ecritures d'un Buchungsstapel, dans l'ordre du fichier :
 *  recettes du registre, recettes saisies a la main, depenses saisies a la
 *  main, positions de couts. `usedNr` = `geld.js#registerNummern`. */
export function buchungsstapelSaetze({ regRows = [], manuelle = [], usedNr = null,
  ausgaben = [], positionen = [] } = {}) {
  return [
    ...rechnungenZuBuchungen(regRows),
    ...manuelleRechnungenZuBuchungen(manuelle, usedNr),
    ...kostenZuBuchungen(ausgaben),
    ...kostenZuBuchungen(positionen),
  ];
}

// ============================================================
//  Download
//  28.10.2026 · EXT-06 · BEFUND E06-2 — LE BOM PARTAIT AUSSI DANS LE DATEV.
//  Cette porte posait « \uFEFF » devant TOUT fichier, donc devant
//  `DATEV_Lohn_*.csv` et `DATEV_Buchungen_*.csv` (Statistik) : l'en-tête EXTF
//  commençait par « \uFEFFEXTF ». La règle du 27.10 (Koordinator) est écrite
//  dans `brand.js#csvMitBom` — BOM pour Excel, jamais pour un fichier DATEV —
//  et les portes de la paie la suivaient déjà. On la DEMANDE ici, sans la
//  recopier : le Rentabilität-CSV (n°88) garde son BOM.
// ============================================================
export function csvDownload(text, dateiname) {
  if (typeof document === "undefined") return;
  const blob = new Blob([csvMitBom(dateiname, text)], { type: "text/csv;charset=utf-8" });
  dateiAusgeben({ blob, name: dateiname }).catch(() => {});   // MOBIL-B : au bureau, le lien `download` d'hier, synchrone
}
