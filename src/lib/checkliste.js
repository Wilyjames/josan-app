// ============================================================
//  UPDATE 3 · 29.09.2026 — LA BAUSTELLEN-CHECKLISTE VIVANTE.
//  (Concept du 28.09, clause 219 du Wortlaut, phase C ; relevé D3 =
//   docs/UPDATES-13/D2-D4-checkliste-matrice.md ; F1, F2, F4.)
//
//  ============================================================
//  UN BROUILLON PAR AKTE, JAMAIS UN PAR SEMAINE.
//
//  Le fait mesuré, D3 §2.1 : « Main KORIDOR » couvre du 01.08 au 10.09, soit
//  six semaines calendaires, et c'est UNE SEULE fiche — une page de checklist,
//  une page d'annexe. L'application, elle, range le dossier d'un chantier à la
//  SEMAINE : `postfachBaustellen` a pour clé `${week.tag}|${bi}`, et ses
//  quatre volets (`postfachLn`, `postfachMaterial`, `postfachEreignisse`,
//  `postfachTeam`) prennent tous `(week, bi)`. Six semaines donnaient donc six
//  dossiers et auraient donné six checklistes.
//
//  D3 §5 le dit mot pour mot : « Il manque une fonction qui, à partir d'une
//  grappe de `baustellenRegister`, rassemble les volets de toutes les semaines
//  concernées. Elle n'existe pas aujourd'hui. » C'est `postfachDerGruppe`,
//  plus bas. Elle n'écrit pas un cinquième volet : elle APPELLE les quatre qui
//  existent, semaine par semaine, et les recoud. Deux assemblages séparés
//  auraient divergé au premier champ ajouté — c'est le motif de `leererTag` et
//  de `matNormalisieren`.
//
//  ============================================================
//  CE FICHIER EST PUR. Aucune I/O, aucun repository, aucune horloge cachée :
//  `jetzt` entre par l'appelant (« bancs figés par la date », 16.09). Il
//  importe des LOGIQUES (woche, funktionen, psa, dateien/logic,
//  projekte/logic, material/logic), jamais une porte.
//
//  ============================================================
//  LES SEPT RÈGLES QU'IL REND IMPOSSIBLES À OUBLIER.
//
//  ① AUCUNE CASE « OK » N'EST COCHÉE, JAMAIS. Sur les 38 fiches réelles,
//     0 case sur 1 102 était cochée et 0 signature déposée (D3 §2.2) : ce
//     n'est pas un retard à rattraper, c'est un geste humain que
//     l'application n'usurpe pas (clause 223, réponse 29). La colonne `OK`
//     est une COLONNE DE CASES dans le gabarit — `art: "kasten"` — et le
//     moteur la dessine vide.
//
//  ② `IST` RESTE VIDE, ET L'ÉCRAN DIT POURQUOI. L'`IST` vient des
//     consommations confirmées, donc de l'update 12, qui n'existe pas. Une
//     sortie de stock n'est pas une consommation (F2). Les cellules `IST`
//     valent donc `null` — le PDF imprime « zu ergänzen » — et une entrée
//     nommée entre dans la liste « à compléter » avec son motif.
//
//  ③ UNE CASE VIDE N'EST PAS UN ZÉRO, ET UN INCONNU N'EST PAS UNE VALEUR.
//     Un `SOLL` sans ligne de plan reste `null`, jamais `0` : zéro dirait
//     « rien de prévu », le vide dit « non renseigné » (D3 §3.2). Aucun
//     garde-fou `x || {}` : un champ absent se lit absent.
//
//  ④ LE PROPRIÉTAIRE DE L'AUFTRAG CHOISIT LA SECTION — Wortlaut 246 : « si le
//     auftrag est de josan tu remplis le A) Von Josan GmbH zu erledigen … si
//     le auftrag est d'une fremdfirma c'est le B ». La marque est celle du
//     Schicht-Detail, « Eigentum der Maßnahme » (`z.eigentum.massnahme`,
//     update 2), consolidée sur les jours de l'A-Nummer. UNE section est
//     remplie, l'autre dit « entfällt ». Inconnu ou contradictoire : AUCUNE
//     section n'est remplie, et la liste « à compléter » dit où trancher —
//     jamais « Josan » par déduction (`eigentumWert` retombe sur `unbekannt`,
//     jamais sur `josan`). La règle d'avant rangeait ligne par ligne (article
//     du catalogue en A, jour « fremd » en B) : Proprietaire l'a remplacée.
//     Wortlaut 254 : « le eigentum du maßnahme se lit egalement dans le panel
//     du baustelle (wochenplannung) … tu prend tout ces infos la bas ». Le
//     Baustellenkasten porte donc sa marque (`block.eigentum`), et chaque jour
//     la sienne. Depuis le 01.10.2026, le Kasten décide dès qu'il tranche, et
//     la Maßnahme entraîne Personal, Material et Leistung (`tagEigentum`) ; le jour importé ne parle
//     que quand le Kasten se tait, et deux tels jours qui se contredisent
//     restent « gemischt ».
//
//  ⑦ UNE CHECKLISTE PAR A-NUMMER, SUR TOUS SES JOURS — Wortlaut 246 : « le
//     checkliste ne se fait que sur un chantier qui a un A-Nummer unique ».
//     La grappe restreinte (`gruppe.nurAnr`) ne garde que les jours de cette
//     A-Nummer ; un jour sans A-Nummer n'appartient à aucune Checkliste et
//     se nomme. Le SOLL, le matériel et le personnel viennent du Wochenplan ;
//     Betra et SiPla, du Schicht-Detail (Wortlaut 247) ; le nom d'une
//     personne, de la colonne « abgerechnet als » (Wortlaut 245).
//     Wortlaut 254 : « la liste du materiel varie..elle n est pas fixe..il
//     s agit du materiel qui a ete planifier pour le chantier » et « les
//     sollwert sont les numero (nombre de materiel plannifier) ». A.4 et B.4
//     n'ont plus de lignes imprimées d'avance : une ligne par article
//     planifié, son SOLL est la quantité planifiée (`materialZeilen`).
//     Wortlaut 256 : l'annexe Personal range les personnes qui ont travaillé
//     sur les Schichten « de façon chronologique », par leur premier jour.
//
//  ⑤ UNE ENTREPRISE ÉTRANGÈRE INCONNUE EST À RENSEIGNER. `z.eigentum.firma`
//     vide et une mesure « fremd » ne donnent pas « Josan » : `B.2.1` reste
//     « zu ergänzen » et la liste le nomme.
//
//  ⑥ `FUNKTION & ANZAHL (MAX.)` EST UN MAXIMUM D'UN JOUR, PAS UN TOTAL DE
//     PÉRIODE, et une personne à deux fonctions compte UNE FOIS — le gabarit
//     écrit « (MAX.) » et la Zweitfunktion voyage jusqu'à l'annexe, pas
//     jusqu'au compte (17.09 : « la première seule pour le Lohn »).
//
//  ============================================================
//  QUEL GABARIT FAIT FOI. Deux pièces portent `JOS-QM-CL-BAU-001 | V1.0` et
//  ne portent pas les mêmes champs (D3 §0). Le concept tranche :
//  « Le PDF TEMPLATE_LEER fait foi sur le DOCX, et l'écran affiche quelle
//  version il suit. » `CHECKLISTE_VORLAGE_VERSION` et `CHECKLISTE_QUELLE`
//  portent cette réponse ; l'écran les montre, le PDF les imprime.
// ============================================================
import { clean } from "./format.js";
import { dayDate } from "./dates.js";
import { zusatzNormalisieren } from "./woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "./weekEinsaetzeCache.js";   // VITESSE 1218 : une fois par semaine et par état du monde (copies), même résultat
// La marque du Baustellenkasten (Wortlaut 254) : sa règle vit avec celle du
// jour, dans le contrat du Zusatz — une seule définition de « inconnu ».
import { kastenEigentumNormalisieren } from "../modules/einsatzsteuerung/zusatz.js";
import { funktionAnzeige } from "./funktionen.js";
import { psaFuer } from "./psa.js";
import { akteSchluessel, akteKandidaten } from "./akte.js";
import { baustellenRegister } from "../modules/projekte/logic.js";
import {
  postfachBaustellen, postfachLn, postfachMaterial, postfachEreignisse, postfachTeam,
} from "../modules/dateien/logic.js";
// 30.09.2026 · F1 (update 12, Wortlaut 219) — L'IST A ENFIN UNE SOURCE. La
// règle ② de cette fiche disait « l'IST vient des consommations confirmées,
// donc de l'update 12, qui n'existe pas ». Il existe : `istFuer` lit le FAIT
// CONFIRMÉ et rien d'autre — jamais une sortie de stock, jamais une arrivée.
// `modules/material/bewegung.js` n'importe que `lib/format.js` et
// `lib/atws.js` : aucune boucle ESM n'est créée par cette ligne.
import { istFuer, planBedarf, schichtBilanz, bewegungenLesen, istJeArtikel, gehoertZu } from "../modules/material/bewegung.js";
import { gewaehlterZeitraum, zeitraumKennung, zeitraumTage, zeitraeumeUeberlappen, ZEITRAUM_GEWAEHLT } from "./dokument/zeitraumKette.js";

const txt = (v) => clean(v);
const norm = (v) => txt(v).toLowerCase();
/** Le jour (AAAA-MM-JJ) d'une date du plan — `dayDate` la construit en heure locale. */
const lokalTag = (d) => (d instanceof Date && !isNaN(d) ? `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}` : null);
/** …et l'inverse : le jour choisi, en date locale comme celles du plan. */
const tagLokal = (t) => { const [y, m, d] = String(t).split("-").map(Number); return new Date(y, m - 1, d); };

// ------------------------------------------------------------
//  LE MODÈLE, SA VERSION, SA SOURCE.
// ------------------------------------------------------------
export const CHECKLISTE_VORLAGE = "baustellen-checkliste";
/** La version SUIVIE, et elle est dite : le PDF vierge, pas le DOCX. */
export const CHECKLISTE_VORLAGE_VERSION = "V1.0 · TEMPLATE_LEER";
export const CHECKLISTE_QUELLE = "Josan_Baustellen_Checkliste_TEMPLATE_LEER.pdf";
/** AUD-D18-005 (04.11.2026) : l'écran disait « Vorlage V1.0 · TEMPLATE_LEER » — le nom
 *  interne du fichier source. La référence du formulaire, elle, est imprimée sur l'original
 *  (dokument/original/checkliste.js) : c'est elle que l'écran montre ; la source passe en info-bulle. */
export const CHECKLISTE_FORMULAR_NR = "JOS-QM-CL-BAU-001";
export const checklisteVorlageAnzeige = () => `${CHECKLISTE_FORMULAR_NR} ${String(CHECKLISTE_VORLAGE_VERSION).split(" · ")[0]}`;
/** Le conflit de version, écrit une fois et montré par l'écran — il ne se
 *  tait pas, et il ne se tranche pas ici (D3 §6, point 8). */
export const CHECKLISTE_VERSIONSKONFLIKT =
  "Zwei Vorlagen tragen JOS-QM-CL-BAU-001 V1.0 mit verschiedenen Feldern. "
  + "Maßgeblich ist das leere PDF (zwei Seiten mit Personal-Anlage).";

/** Les numéros de ligne officiels des sections 1 à 3. Le PDF ne les imprime
 *  pas, le DOCX les confirme (D3 §0) : ils sont l'ADRESSE d'une ligne, et ils
 *  ne bougent pas.
 *
 *  30.09.2026 · Wortlaut 254 — LE MATÉRIEL N'A PLUS DE LIGNES FIXES. Les cinq
 *  lignes de A.4 et les huit de B.4 (FA, LA, PSA, deux « Weiteres Material » ;
 *  FA, LA, ATWS, TD, Sh 2, El 6, Erdungsgarnitur, PSA) imprimaient des cases
 *  pour du matériel que le chantier n'avait pas, et n'avaient pas de place
 *  pour celui qu'il avait. Proprietaire : « la liste du materiel varie..elle n est
 *  pas fixe ». A.4 et B.4 portent maintenant une ligne par article planifié,
 *  numérotée à la suite (`materialZeilen`). */
export const SEKTION_A = Object.freeze({
  a1: ["A.1.1", "A.1.2"],
  a2: ["A.2.1", "A.2.2", "A.2.3"],
  a3: ["A.3.1", "A.3.2", "A.3.3"],
});
export const SEKTION_B = Object.freeze({
  b1: ["B.1.1", "B.1.2"],
  b2: ["B.2.1", "B.2.2", "B.2.3"],
  b3: ["B.3.1", "B.3.2", "B.3.3"],
});
/** Les tables qui portent la colonne `OK`, donc une case par ligne. */
export const OK_TABELLEN = Object.freeze(["a1", "a2", "a3", "a4", "b1", "b2", "b3", "b4"]);
/** Les cases `OK` d'UNE Checkliste, comptées sur SES lignes : les seize des
 *  sections 1 à 3, plus une par ligne de matériel. Le gabarit en imprimait 29
 *  quel que soit le chantier ; le compte suit maintenant le plan (Wortlaut 254). */
export function okKaestenAnzahl(tabellen) {
  return OK_TABELLEN.reduce((s, k) => s + (Array.isArray(tabellen && tabellen[k]) ? tabellen[k].length : 0), 0);
}

/** La phrase que le PDF imprime sous les deux sections — la règle ① et la
 *  règle ② dites à celui qui reçoit la feuille, sur la feuille elle-même. */
export const CHECKLISTE_KASTEN_HINWEIS =
  "Ein leeres Kästchen ist kein OK. Die Spalte IST bleibt leer, solange der bestätigte Verbrauch nicht erfasst wird; eine Lagerausgabe ist kein Verbrauch.";

/** Le mot des cellules de la section qui NE S'APPLIQUE PAS (règle ④). Ni
 *  « zu ergänzen » — il n'y a rien à compléter —, ni un vide, qui se lirait
 *  comme un oubli : la section tombe, et la feuille le dit, cellule par
 *  cellule, sur l'écran comme sur le papier. */
export const ENTFAELLT = "entfällt";

/** À qui est l'Auftrag, tel que le Schicht-Detail le dit (règle ④). */
export const AUFTRAG = Object.freeze({
  JOSAN: "josan", FREMD: "fremd", UNBEKANNT: "unbekannt", GEMISCHT: "gemischt",
});

/** Les intitulés du gabarit, section par section. Le matériel n'en a plus :
 *  chaque ligne porte le nom de l'article planifié (Wortlaut 254). */
const A_LABEL = { "A.1.1": "FA", "A.1.2": "LA",
  "A.2.1": "Personal / Funktion", "A.2.2": "Baustelle / Standort", "A.2.3": "Ansprechpartner",
  "A.3.1": "Betra", "A.3.2": "Sipla", "A.3.3": "LN" };
const B_LABEL = { "B.1.1": "Tätigkeit / Leistung", "B.1.2": "Weitere Leistung",
  "B.2.1": "Disposition", "B.2.2": "Baustelle / Standort", "B.2.3": "Ansprechpartner",
  "B.3.1": "Betra", "B.3.2": "Sipla", "B.3.3": "LN" };

/** Le motif d'une table de matériel VIDE dans la section de l'Auftrag. Un
 *  seul littéral : l'écran le dit sous la table, la liste « zu ergänzen » le
 *  redit, et le dictionnaire n'a qu'une phrase à traduire. */
export const KEIN_MATERIAL_GEPLANT = "Im Wochenplan ist für diese A-Nummer kein Material geplant.";

/** Les états de l'annexe Personal. CODES ici, phrases allemandes à côté :
 *  `lib/` ne tire pas `i18n.js` (le démarrage est mesuré), et le document,
 *  lui, sort en allemand. L'écran fait passer ces libellés par `tt()`. */
export const PERSONAL_STATUS = Object.freeze({
  DURCHGEFUEHRT: "durchgefuehrt",
  NICHT_DURCHGEFUEHRT: "nicht_durchgefuehrt",
  GEPLANT_UNBESTAETIGT: "geplant_unbestaetigt",
  OFFEN: "offen",
});
export const PERSONAL_STATUS_LABEL = Object.freeze({
  durchgefuehrt: "durchgeführt",
  nicht_durchgefuehrt: "nicht durchgeführt",
  // « une ligne planifiée et non confirmée reste marquée comme telle »
  geplant_unbestaetigt: "geplant · nicht bestätigt",
  offen: "offen",
});

// ------------------------------------------------------------
//  ① LES KÄSTEN D'UNE GRAPPE.
//
//  `baustellenRegister` rend des grappes avec leurs `wochen[]`, mais pas
//  l'index de bloc : il fusionne à travers les semaines et perd volontairement
//  la position. `postfachBaustellen` rend des Kästen avec leur clé
//  `${tag}|${bi}` mais ne fusionne rien. On recoud les deux par les MÊMES clés
//  que le registre — nom, A-Nummer, Projekt-Nr, jamais le Kunde (F1 : « deux
//  chantiers du même Kunde ne fusionnent pas »).
// ------------------------------------------------------------

/** Les clés d'identité d'un Kasten du Postfach, dans l'alphabet de `akte.js`.
 *
 *  ATTENTION : le TITRE se relit ici du bloc et non de `kasten.title`.
 *  `postfachBaustellen` se rabat sur « Baustelle 3 » quand un bloc n'a aucun
 *  titre — un nom FABRIQUÉ, bon pour une liste, mortel pour une clé : deux
 *  chantiers anonymes de deux semaines tomberaient dans la même grappe. */
export function kastenSchluessel(kasten, week) {
  const keys = new Set();
  const b = week && week.blocks && week.blocks[kasten && kasten.bi];
  for (const t of (b && b.titles) || []) if (norm(t) && norm(t) !== "—") keys.add("n:" + norm(t));
  for (const a of (kasten && kasten.anrs) || []) if (norm(a)) keys.add("a:" + norm(a));
  for (const p of (kasten && kasten.pnrs) || []) if (norm(p)) keys.add("p:" + norm(p));
  return [...keys].sort();
}

/** Les Kästen (semaine + bloc) qui appartiennent à la grappe, dans l'ordre du
 *  temps. Une grappe sans clé ne rend RIEN — pas « tous les Kästen ». */
export function gruppenKaesten(weeks, gruppe) {
  const gesucht = new Set(akteSchluessel(gruppe));
  if (!gesucht.size) return [];
  const proTag = new Map();
  for (const w of weeks || []) if (w && w.tag) proTag.set(w.tag, w);
  return postfachBaustellen(weeks)
    .map((k) => ({ kasten: k, week: proTag.get(k.weekTag) || null }))
    .filter(({ kasten, week }) => week && kastenSchluessel(kasten, week).some((s) => gesucht.has(s)));
}

// ------------------------------------------------------------
//  ② LA FONCTION QUI MANQUAIT : LES VOLETS DE TOUTES LES SEMAINES.
// ------------------------------------------------------------
/**
 *  Le dossier d'une GRAPPE, recousu des dossiers hebdomadaires.
 *
 *  `quellen` porte les sidecars que les volets existants demandent déjà :
 *  `{ lnState, inventar, bewegungen, rueckgaben, stellungnahmen, durchStatus }`.
 *  Tous facultatifs ; `durchStatus(einsatz, week)` rend un code de
 *  `PERSONAL_STATUS` et remplace la lecture par défaut (plus bas).
 *
 *  Rend, et JAMAIS un `{}` de repli :
 *    kaesten[]      les Kästen de la grappe, semaine et bloc
 *    wochen[]       les tags de semaine, triés comme les Kästen
 *    zeitraum       { von, bis } — les jours réellement travaillés, ou null
 *    namen[]        les graphies du nom, la dominante en tête, jamais fondues
 *    kunde, anrs[], pnrs[], shareIds[], saps[]
 *    ln             { tage[], ohneLn, ohneRe, komplett } consolidé
 *    material[]     les lignes de plan de tous les Kästen, datées
 *    ereignisse[]   la timeline, la plus récente en tête
 *    team[]         les personnes, dédupliquées sur toute la grappe
 *    einsaetze[]    les Einsätze non annulés, avec leur semaine
 *    eigentum       { massnahme, personal, material, leistung, firmen[], tage[] }
 *    adressen[]     les adresses de Kasten, dédupliquées
 *    ansprech[]     les interlocuteurs de chantier vus au plan
 *    siplas[]       les références SiPla vues au Zusatz (update 2)
 *    betras[]       les Betra vues au Zusatz, dans l'ordre des jours (Wortlaut 247)
 *    anr            l'A-Nummer de la Checkliste quand la grappe est restreinte, sinon null
 *    ohneAnr[]      les jours travaillés SANS A-Nummer (grappe restreinte seulement)
 *    andereAnrs[]   les autres A-Nummern de la grappe, qui ont leur propre Checkliste
 *
 *  LA GRAPPE RESTREINTE (Wortlaut 246). `gruppe.nurAnr` ne garde que les jours
 *  dont la cellule porte CETTE A-Nummer : une A-Nummer est une Baustelle, sur
 *  un ou plusieurs jours, et elle a sa Checkliste. Le nom, le Kunde et les
 *  numéros se relisent alors DES JOURS retenus, pas du Kasten entier : un
 *  Kasten peut porter deux Aufträge. Sans `nurAnr`, rien ne change — l'Akte et
 *  la LNW-Vorbereitung lisent toujours le chantier entier.
 */
export function postfachDerGruppe(weeks, gruppe, quellen = null) {
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const paare = gruppenKaesten(weeks, gruppe);
  const nur = norm(gruppe && gruppe.nurAnr);
  // R35 · 27.10.2026 (Inhaber) — LE ZEITRAUM CHOISI de la Checkliste : un jour
  // hors de lui n'appartient pas à cette Checkliste, comme un jour d'une autre
  // A-Nummer. Sans choix, rien ne change (les jours réellement travaillés).
  const zr = gewaehlterZeitraum(gruppe && gruppe.zeitraum);
  const leer = {
    gruppe: gruppe || null, kaesten: [], wochen: [], zeitraum: null,
    namen: [], kunde: "", anrs: [], pnrs: [], shareIds: [], saps: [],
    ln: null, material: [], ereignisse: [], team: [], einsaetze: [],
    eigentum: null, adressen: [], ansprech: [], siplas: [],
    betras: [], anr: null, ohneAnr: [], andereAnrs: [],
    zeitraumGewaehlt: null, gearbeitet: null,
  };
  if (!paare.length) return leer;

  const namen = new Map(), anrs = new Set(), pnrs = new Set(), shareIds = new Set(), saps = new Set();
  const adressen = new Set(), ansprech = new Set(), siplas = new Set(), betras = new Set(), firmen = new Set();
  const kunden = new Map();
  const lnTage = [], material = [], ereignisse = [], einsaetze = [];
  const eigTage = [];
  const team = new Map();
  const genommen = [], ohneAnr = [], andere = new Set(), anrSchrift = new Map();
  let ohneLn = 0, ohneRe = 0, gearbeitet = 0;
  let von = null, bis = null;
  const zaehle = (m, k) => m.set(k, (m.get(k) || 0) + 1);

  for (const { kasten, week } of paare) {
    const bi = kasten.bi;
    const b = week.blocks[bi];
    const tagD = (d) => (b && b.days && b.days[d]) || {};
    // Ce jour appartient-il à la Checkliste ? Sans restriction, tous.
    const imZeitraum = (d) => !zr || ((t) => !!t && t >= zr.von && t <= zr.bis)(lokalTag(dayDate(week.monday, d)));
    const zaehlt = (d) => (!nur || norm(tagD(d).anr) === nur) && imZeitraum(d);

    if (nur) {
      // Le relevé se fait AVANT le tri : un jour d'une autre A-Nummer a sa
      // propre Checkliste ; un jour travaillé sans A-Nummer n'en a aucune, et
      // la liste « à compléter » le nommera plutôt que de le perdre en silence.
      for (let d = 0; d < 7; d++) {
        if (!imZeitraum(d)) continue;
        const D = tagD(d), a = norm(D.anr);
        if (a && a !== nur) andere.add(txt(D.anr));
        else if (!a && (txt(D.uhrzeit) || txt(D.kunde)) && txt(D.status) !== "Storniert") {
          ohneAnr.push({ weekTag: week.tag, bi, d, dd: dayDate(week.monday, d) });
        }
      }
      if (![0, 1, 2, 3, 4, 5, 6].some(zaehlt)) continue;
      for (let d = 0; d < 7; d++) {
        if (!zaehlt(d)) continue;
        const D = tagD(d);
        zaehle(anrSchrift, txt(D.anr));
        // Le titre du jour, ou celui du bloc quand le jour n'en porte pas —
        // la même règle que `weekEinsaetze` (« b.titles[d] || b.titles.find »).
        const t = txt((b && b.titles && (b.titles[d] || b.titles.find(Boolean))) || "");
        if (t && t !== "—") zaehle(namen, t);
        if (txt(D.pnr)) pnrs.add(txt(D.pnr));
        if (txt(D.shareId)) shareIds.add(txt(D.shareId));
        if (txt(D.sap)) saps.add(txt(D.sap));
        if (txt(D.kunde)) zaehle(kunden, txt(D.kunde));
      }
    } else {
      if (zr && ![0, 1, 2, 3, 4, 5, 6].some(zaehlt)) continue;
      for (const t of (b && b.titles) || []) if (txt(t) && txt(t) !== "—") zaehle(namen, txt(t));
      for (const a of kasten.anrs || []) if (txt(a)) anrs.add(txt(a));
      for (const p of kasten.pnrs || []) if (txt(p)) pnrs.add(txt(p));
      for (const s of kasten.shareIds || []) if (txt(s)) shareIds.add(txt(s));
      for (const s of kasten.saps || []) if (txt(s)) saps.add(txt(s));
      if (txt(kasten.kunde)) zaehle(kunden, txt(kasten.kunde));
    }
    genommen.push(kasten);
    if (txt(kasten.addr)) adressen.add(txt(kasten.addr));

    // --- volet LN, jour par jour, avec sa semaine en plus ---
    const ln = postfachLn(week, bi, q.lnState || {}, q.dokumente || null);
    for (const t of ln.tage) {
      if (!zaehlt(t.d)) continue;
      lnTage.push({ ...t, weekTag: week.tag, bi });
      if (t.storniert) continue;
      gearbeitet += 1;
      if (!t.ln) ohneLn += 1;
      if (!t.re) ohneRe += 1;
      if (t.dd instanceof Date && !isNaN(t.dd)) {
        if (!von || t.dd < von) von = t.dd;
        if (!bis || t.dd > bis) bis = t.dd;
      }
    }

    // --- volet matériel : les lignes de plan du Kasten ---
    for (const m of postfachMaterial(week, bi, {
      inventar: q.inventar || [], bewegungen: q.bewegungen || [], rueckgaben: q.rueckgaben || [],
    })) if (zaehlt(m.d)) material.push({ ...m, weekTag: week.tag, bi });

    // --- volet événements ---
    // Restreinte, la grappe ne garde que les événements DATÉS de ses jours ;
    // les Stellungnahmen, qui ne portent pas de jour, entrent une seule fois
    // après la boucle — pas une fois par Kasten.
    if (nur || zr) {
      const zeiten = new Set([0, 1, 2, 3, 4, 5, 6].filter(zaehlt).map((d) => dayDate(week.monday, d).getTime()));
      for (const e of postfachEreignisse(week, bi, [])) {
        if (e.dd && zeiten.has(e.dd.getTime())) ereignisse.push({ ...e, weekTag: week.tag, bi });
      }
    } else {
      for (const e of postfachEreignisse(week, bi, q.stellungnahmen || [])) {
        ereignisse.push({ ...e, weekTag: week.tag, bi });
      }
    }

    // --- Einsätze et équipe ---
    // Le NOM de chaque Einsatz est déjà celui de la colonne « abgerechnet
    // als », repli sur « gemeldet als » (weekEinsaetze : `name = ab || gm`) —
    // Wortlaut 245. L'annexe Personal et le compte des fonctions le lisent tel
    // quel ; aucun des deux ne relit la cellule.
    const alle = weekEinsaetze(week).filter((e) => e.block !== bi || zaehlt(e.tag));
    for (const e of alle) {
      if (e.block !== bi) continue;
      if (txt(e.status) === "Storniert") continue;   // n°116
      einsaetze.push({ ...e, week, monday: week.monday, datum: dayDate(week.monday, e.tag) });
      if (txt(e.ap)) ansprech.add(txt(e.ap));
    }
    // DEFAUT S046-3 — `postfachTeam` (dateien/logic.js) ne filtre que par
    // Kasten, et `alle` porte encore les Einsaetze STORNIERT. Une personne
    // dont le seul Einsatz est annule entrait donc dans l equipe de la
    // checkliste, alors que la boucle au-dessus l ecarte deja des Einsaetze.
    const nichtStorniert = alle.filter((e) => txt(e.status) !== "Storniert");
    for (const p of postfachTeam(week, bi, nichtStorniert)) if (!team.has(p.name)) team.set(p.name, p);

    // --- le Zusatz de chaque jour : propriété de la mesure, Betra et SiPla ---
    // La propriété du JOUR prime ; quand le Schicht-Detail ne tranche pas, le
    // Baustellenkasten parle pour ses jours de Schicht (Wortlaut 254). Un jour
    // sans Schicht n'hérite de rien : il n'a pas d'Auftrag à décider.
    const kastenEig = kastenEigentumNormalisieren(b && b.eigentum);
    for (let d = 0; d < 7; d++) {
      if (!zaehlt(d)) continue;
      const z = zusatzNormalisieren(tagD(d).z);
      if (z && txt(z.betra)) betras.add(txt(z.betra));
      if (z && txt(z.sipla)) siplas.add(txt(z.sipla));
      const eig = tagEigentum(z && z.eigentum, istSchichtTag(b, d) ? kastenEig : null);
      if (eig) {
        if (txt(eig.firma)) firmen.add(txt(eig.firma));
        eigTage.push({ weekTag: week.tag, bi, tag: d, datum: dayDate(week.monday, d), ...eig });
      }
    }
  }
  if (!genommen.length) return { ...leer, ohneAnr, andereAnrs: [...andere].sort() };
  if (nur || zr) {
    for (const e of postfachEreignisse(null, 0, q.stellungnahmen || [])) ereignisse.push(e);
  }

  const haeufigste = (m) => [...m.entries()].sort((a, c) => (c[1] - a[1]) || a[0].localeCompare(c[0])).map((x) => x[0]);
  const namenSortiert = haeufigste(namen);
  // DEFAUTS S046-4 et S046-5 — LE KUNDE LE PLUS FREQUENT, SANS HASARD.
  // Le tri ne portait que sur le COMPTE. Le tri etant stable, deux Kunden a
  // egalite se departageaient par l ordre d INSERTION, donc par l ordre de
  // lecture des semaines : le meme dossier rendait deux Kunden differents
  // selon le chemin. `haeufigste` departage par le nom, comme pour les noms
  // et les graphies d A-Nummer juste au-dessus.
  const kunde = haeufigste(kunden)[0] || "";
  // L'A-Nummer se garde dans SA graphie, celle que le plan écrit le plus.
  const anr = nur ? (haeufigste(anrSchrift)[0] || txt(gruppe.nurAnr)) : null;

  return {
    gruppe: gruppe || null,
    kaesten: genommen,
    wochen: [...new Set(genommen.map((k) => k.weekTag))],
    // Choisi, le Zeitraum EST celui de la Checkliste (ses deux jours, même
    // sans Schicht au bord) ; sinon, les jours réellement travaillés.
    zeitraum: zr ? { von: tagLokal(zr.von), bis: tagLokal(zr.bis) } : (von ? { von, bis: bis || von } : null),
    zeitraumGewaehlt: zr,
    gearbeitet: von ? { von, bis: bis || von } : null,
    namen: namenSortiert, kunde,
    anrs: nur ? [anr] : [...anrs].sort(),
    pnrs: [...pnrs].sort(), shareIds: [...shareIds].sort(), saps: [...saps].sort(),
    // Le volet LN reste UN objet, comme celui de la semaine : le recoudre en
    // liste ferait deux formes pour un seul volet.
    ln: { tage: lnTage, ohneLn, ohneRe, komplett: gearbeitet > 0 && ohneLn === 0 && ohneRe === 0 },
    material, ereignisse: ereignisse.sort((a, c) => ((c.dd && c.dd.getTime()) || 0) - ((a.dd && a.dd.getTime()) || 0)),
    team: [...team.values()].sort((a, c) => a.name.localeCompare(c.name)),
    einsaetze, adressen: [...adressen], ansprech: [...ansprech], siplas: [...siplas], betras: [...betras],
    eigentum: eigTage.length ? eigentumBuendeln(eigTage, [...firmen]) : null,
    durchStatus: typeof q.durchStatus === "function" ? q.durchStatus : null,
    anr, ohneAnr, andereAnrs: [...andere].sort(),
  };
}

/**
 *  LES A-NUMMERN D'UNE GRAPPE, pour le choix de l'écran (Wortlaut 246). Une
 *  A-Nummer est UNE Baustelle, sur un ou plusieurs jours : elle a sa
 *  Checkliste. La grappe, elle, se forme par le nom aussi — elle peut donc en
 *  porter plusieurs, et l'écran doit laisser choisir.
 *
 *  Rend `{ anrs: [{ anr, tage, von, bis, text }], vorgabe, ohneAnr }` :
 *    anrs     triées par leur premier jour ; `tage` compte les jours du plan ;
 *    vorgabe  l'A-Nummer que le geste désigne SANS AMBIGUÏTÉ : celle du jour
 *             quand on vient d'une Schicht (`tag`), sinon l'unique du Kasten
 *             cliqué, sinon l'unique de la grappe. `null` quand un humain doit
 *             choisir — on ne choisit pas à sa place ;
 *    ohneAnr  le nombre de jours travaillés qui n'en portent aucune.
 */
export function checklisteAnrWahl(weeks, gruppe, { baustelleKey = null, tag = null } = {}) {
  const proAnr = new Map();
  const imKasten = new Set();
  let ohneAnr = 0, amTag = null;
  for (const { kasten, week } of gruppenKaesten(weeks, gruppe)) {
    const b = week.blocks[kasten.bi];
    for (let d = 0; d < 7; d++) {
      const D = (b && b.days && b.days[d]) || {};
      const a = norm(D.anr);
      if (!a) {
        if ((txt(D.uhrzeit) || txt(D.kunde)) && txt(D.status) !== "Storniert") ohneAnr += 1;
        continue;
      }
      if (!proAnr.has(a)) proAnr.set(a, { anr: txt(D.anr), daten: [] });
      proAnr.get(a).daten.push(dayDate(week.monday, d));
      if (baustelleKey && kasten.key === baustelleKey) {
        imKasten.add(a);
        if (tag !== null && tag !== undefined && Number(tag) === d) amTag = a;
      }
    }
  }
  const anrs = [...proAnr.entries()].map(([schluessel, v]) => {
    const iv = datumsIntervalle(v.daten);
    const von = iv.spannen.length ? iv.spannen[0].von : null;
    const bis = iv.spannen.length ? iv.spannen[iv.spannen.length - 1].bis : null;
    const tage = new Set(v.daten.filter((d) => d instanceof Date && !isNaN(d))
      .map((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime())).size;
    return { schluessel, anr: v.anr, tage, von, bis, text: iv.text };
  }).sort((x, y) => ((x.von && x.von.getTime()) || 0) - ((y.von && y.von.getTime()) || 0)
    || x.anr.localeCompare(y.anr));
  const vorgabe = amTag || (imKasten.size === 1 ? [...imKasten][0] : null)
    || (anrs.length === 1 ? anrs[0].schluessel : null);
  return {
    anrs: anrs.map((a) => ({ anr: a.anr, tage: a.tage, von: a.von, bis: a.bis, text: a.text })),
    vorgabe: vorgabe ? proAnr.get(vorgabe).anr : null,
    ohneAnr,
  };
}

/** Le choix de section d'une A-Nummer (règle ④). `firma` n'est rendue que
 *  pour une Fremdfirma — jamais « Josan » là où le nom manque. */
export function auftragSektion(eigentum) {
  const m = txt(eigentum && eigentum.massnahme);
  const firma = ((eigentum && eigentum.firmen) || [])[0] || "";
  if (m === "josan") return { sektion: "A", auftrag: AUFTRAG.JOSAN, firma: "" };
  if (m === "fremd") return { sektion: "B", auftrag: AUFTRAG.FREMD, firma };
  if (m === "gemischt") return { sektion: null, auftrag: AUFTRAG.GEMISCHT, firma };
  return { sektion: null, auftrag: AUFTRAG.UNBEKANNT, firma };
}

/** Le jour porte-t-il une Schicht ? La MÊME condition que `weekEinsaetze` :
 *  un horaire, un Kunde, une A-Nummer ou un titre du jour. */
function istSchichtTag(b, d) {
  const D = (b && b.days && b.days[d]) || {};
  return !!(txt(D.uhrzeit) || txt(D.kunde) || txt(D.anr) || (b && b.titles && txt(b.titles[d])));
}

/**
 *  LA PROPRIÉTÉ D'UN JOUR.
 *
 *  01.10.2026 · Wortlaut 293 · Proprietaire : « si le eigentum der maßnahme est josan...tout doit
 *  aller chez josan ( personal , material , leistung usw..) si c est une
 *  fremdfirma tout es pour la fremdfirma..donc ce menu n a pas sa place ».
 *
 *  DEUX RÈGLES CHANGENT, et la clause de 254 qui faisait primer le jour tombe
 *  avec elles :
 *   · LE KASTEN DÉCIDE dès qu'il a tranché. Le menu du Schicht-Detail a
 *     disparu, donc plus personne ne peut corriger un jour à la main ; laisser
 *     un jour importé (« Maßnahme ist nicht von Josan ») battre le Kasten
 *     rendrait la marque du Kasten impuissante sur ce jour, sans un geste
 *     pour la reprendre. Le jour ne parle plus que quand le Kasten se tait.
 *   · LA MAßNAHME ENTRAÎNE LE RESTE. Personal, Material et Leistung prennent
 *     la valeur de la Maßnahme, quelle que soit leur ancienne valeur au jour.
 *
 *  `herkunft` dit d'où vient la Maßnahme (« kasten » ou « schicht ») : un
 *  écran qui la montre ne laisse pas croire que le jour a été décidé à la
 *  main. Rend `null` quand ni le jour ni le Kasten ne disent rien — l'absence
 *  reste une absence, jamais un objet vide.
 */
export function tagEigentum(tag, kasten) {
  const t = tag && typeof tag === "object" ? tag : null;
  const k = kasten && typeof kasten === "object" ? kasten : null;
  const mTag = txt(t && t.massnahme);
  const tagTrancht = !!mTag && mTag !== AUFTRAG.UNBEKANNT;
  const mKasten = txt(k && k.massnahme);
  const kastenTrancht = !!mKasten && mKasten !== AUFTRAG.UNBEKANNT;
  if (!kastenTrancht && !tagTrancht) return null;
  const m = kastenTrancht ? mKasten : mTag;
  const out = { massnahme: m, personal: m, material: m, leistung: m,
    herkunft: kastenTrancht ? "kasten" : "schicht" };
  // La firme : celle du Kasten d'abord quand c'est lui qui décide, sinon celle
  // du jour. Une firme ne s'écrit que pour une Fremdfirma — jamais à côté de
  // « Josan ».
  if (m === AUFTRAG.FREMD) {
    const firma = (kastenTrancht && txt(k.firma)) || txt(t && t.firma) || txt(k && k.firma);
    if (firma) out.firma = firma;
  }
  return out;
}

/** La propriété de la mesure, consolidée sur la grappe. Une valeur ne
 *  l'emporte que si elle est UNANIME parmi les jours qui se prononcent ;
 *  sinon la grappe est « gemischt », ce qui est un fait, pas un inconnu. */
export function eigentumBuendeln(tage, firmen = []) {
  const out = { firmen: [...new Set(firmen.filter(Boolean))], tage: tage.slice() };
  for (const f of ["massnahme", "personal", "material", "leistung"]) {
    const werte = new Set(tage.map((t) => txt(t[f])).filter((v) => v && v !== "unbekannt"));
    out[f] = werte.size === 0 ? "unbekannt" : werte.size === 1 ? [...werte][0] : "gemischt";
  }
  return out;
}

/** Y a-t-il quelque chose de FREMD dans cette grappe ? C'est ce qui rend la
 *  section B pertinente — et rien d'autre ne la rend pertinente. */
export const hatFremdes = (eig) => !!eig && ["massnahme", "personal", "material", "leistung"]
  .some((f) => eig[f] === "fremd" || eig[f] === "gemischt");

// ------------------------------------------------------------
//  ③ FUNKTION & ANZAHL (MAX.)
// ------------------------------------------------------------
/** La fonction affichable d'un Einsatz, ou le sigle BRUT de la Dispo quand
 *  aucun code ne se reconnaît. `weekEinsaetze` normalise (`normFunktion`) et
 *  rend « » pour un sigle inconnu : le sigle se relit donc de la cellule. Le
 *  faire disparaître serait faire disparaître le problème avec lui — D3 §3.1 :
 *  « écrire le sigle brut de la Dispo et le signaler ». */
export function rohFunktion(week, e) {
  const p = week && week.blocks && week.blocks[e.block] && week.blocks[e.block].pers
    && week.blocks[e.block].pers[e.pi];
  const pd = (p && p.perDay && p.perDay[e.tag]) || {};
  return txt(pd.funktion);
}

/**
 *  L'effectif MAXIMAL par fonction sur un même jour.
 *
 *  Une personne compte UNE FOIS par jour, sous sa PREMIÈRE fonction : la
 *  Zweitfunktion voyage jusqu'à l'annexe Personal, pas jusqu'à ce compte
 *  (« sans doubler les doubles fonctions »).
 *
 *  Rend `{ zeilen: [{ funktion, max, roh, unbekannt }], text, unbekannte[] }`.
 *  `text` est la chaîne du gabarit : « BED (1), HFE (2), Helfer (9) ».
 */
export function funktionAnzahlMax(bund) {
  const proTagFn = new Map();   // "wtag|d|fn" -> Set(noms)
  const rohFuer = new Map();    // fn -> sigle brut
  const unbekannte = new Set();
  for (const e of (bund && bund.einsaetze) || []) {
    const roh = rohFunktion(e.week, e);
    const fn = txt(e.funktion) || roh;
    if (!fn) continue;
    if (!txt(e.funktion) && roh) unbekannte.add(roh);
    rohFuer.set(fn, roh);
    const k = `${e.weekTag}|${e.tag}|${fn}`;
    if (!proTagFn.has(k)) proTagFn.set(k, new Set());
    proTagFn.get(k).add(e.name);
  }
  const max = new Map();
  for (const [k, namen] of proTagFn) {
    const fn = k.slice(k.indexOf("|", k.indexOf("|") + 1) + 1);
    max.set(fn, Math.max(max.get(fn) || 0, namen.size));
  }
  const zeilen = [...max.entries()]
    .map(([funktion, m]) => ({ funktion, max: m, roh: rohFuer.get(funktion) || "", unbekannt: unbekannte.has(funktion) }))
    .sort((a, b) => (b.max - a.max) || a.funktion.localeCompare(b.funktion));
  return {
    zeilen,
    text: zeilen.map((z) => `${z.funktion} (${z.max})`).join(", "),
    unbekannte: [...unbekannte],
  };
}

// ------------------------------------------------------------
//  ④ LES DATES DU GABARIT, ET LES INTERVALLES COMPRESSÉS.
// ------------------------------------------------------------
const zwei = (n) => String(n).padStart(2, "0");
/** « 13.08.2026 » — la forme longue de l'en-tête du gabarit. */
export const gabaritDatum = (d) =>
  d instanceof Date && !isNaN(d) ? `${zwei(d.getDate())}.${zwei(d.getMonth() + 1)}.${d.getFullYear()}` : "";
/** « 13.08. » — la forme courte de l'annexe, point final compris. */
export const gabaritTag = (d) =>
  d instanceof Date && !isNaN(d) ? `${zwei(d.getDate())}.${zwei(d.getMonth() + 1)}.` : "";

/**
 *  Les intervalles COMPRESSÉS d'une liste de dates : « 13.08. - 30.08.,
 *  07.09. - 10.09. ». C'est la forme que les 38 fiches emploient (D3 §2.1) :
 *  une seule cellule, plusieurs plages, les jours consécutifs regroupés.
 *  Un jour isolé s'écrit seul, jamais « 13.08. - 13.08. ».
 */
export function datumsIntervalle(daten) {
  const tage = [...new Set((daten || [])
    .filter((d) => d instanceof Date && !isNaN(d))
    .map((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()))].sort((a, b) => a - b);
  if (!tage.length) return { spannen: [], text: "" };
  const spannen = [];
  let a = tage[0], v = tage[0];
  for (let i = 1; i < tage.length; i++) {
    // DEFAUT JOSAN-V2-R01 — la suite des jours se mesurait en 86 400 000 ms.
    // Les bornes sont des minuits LOCAUX : au changement d heure de Berlin
    // l ecart entre deux jours consecutifs vaut 23 h (29.03) ou 25 h (25.10),
    // et la plage se coupait en deux. On compare donc au JOUR CIVIL suivant.
    const naechster = new Date(v);
    naechster.setDate(naechster.getDate() + 1);
    if (tage[i] === naechster.getTime()) { v = tage[i]; continue; }
    spannen.push({ von: new Date(a), bis: new Date(v) });
    a = tage[i]; v = tage[i];
  }
  spannen.push({ von: new Date(a), bis: new Date(v) });
  return {
    spannen,
    text: spannen
      .map((s) => (s.von.getTime() === s.bis.getTime() ? gabaritTag(s.von) : `${gabaritTag(s.von)} - ${gabaritTag(s.bis)}`))
      .join(", "),
  };
}

// ------------------------------------------------------------
//  ⑤ L'ANNEXE PERSONAL (page 2).
// ------------------------------------------------------------
/** L'état d'une ligne. Lecture par défaut, remplaçable par `quellen.durchStatus` :
 *  `weekEinsaetze` porte déjà `durchgefuehrt` (constat positif) et
 *  `unbestaetigt` (promesse due et absente). */
function standardStatus(e) {
  if (e.durchgefuehrt === true) return PERSONAL_STATUS.DURCHGEFUEHRT;
  if (e.unbestaetigt === true) return PERSONAL_STATUS.GEPLANT_UNBESTAETIGT;
  return PERSONAL_STATUS.OFFEN;
}

/**
 *  Page 2 : une ligne par PERSONNE et par HORAIRE, les dates compressées.
 *  « sans coupe au nombre de lignes imprimées » — aucune limite n'est posée
 *  ici, et le moteur PDF pagine ce qui dépasse.
 *
 *  Une ligne ne mêle pas deux états : deux jours de la même personne au même
 *  horaire dont l'un est confirmé et l'autre non font DEUX lignes. Fondre les
 *  deux ferait une ligne qui ment sur la moitié de ses dates.
 */
export function personalAnlage(bund) {
  const status = (bund && bund.durchStatus) || standardStatus;
  const zeilen = new Map();
  for (const e of (bund && bund.einsaetze) || []) {
    const roh = rohFunktion(e.week, e);
    const fn = funktionAnzeige(e.funktion, e.zweitfunktion) || roh;
    const uhr = txt(e.von) && txt(e.bis) ? `${txt(e.von)} - ${txt(e.bis)}`
      : txt(e.von) ? `Ab ${txt(e.von)}` : txt(e.uhrzeit);
    const st = status(e, e.week) || PERSONAL_STATUS.OFFEN;
    const k = `${fn}|${e.name}|${uhr}|${st}`;
    if (!zeilen.has(k)) {
      zeilen.set(k, { funktion: fn, rohFunktion: roh, unbekannteFunktion: !txt(e.funktion) && !!roh,
        mitarbeiter: e.name, uhrzeit: uhr, status: st, daten: [] });
    }
    if (e.datum) zeilen.get(k).daten.push(e.datum);
  }
  // 30.09.2026 · Wortlaut 256 — « PERSONAL-ANLAGE doit prendre les mitarbeiter
  // qui ont travailler sur le schicht de facon chronologik ». L'annexe se
  // rangeait par NOM : la personne arrivée le dernier jour paraissait avant
  // celle du premier. Elle se range maintenant par le PREMIER jour de chaque
  // ligne, puis par l'heure de début, puis par fonction et par nom — l'ordre
  // dans lequel le chantier a vu arriver ses gens. Une ligne sans date (plus
  // rien ne la date) passe en fin : elle ne se glisse pas en tête.
  const erster = (z) => (z.spannen.length ? z.spannen[0].von.getTime() : Number.MAX_SAFE_INTEGER);
  return [...zeilen.values()]
    .map((z) => {
      const iv = datumsIntervalle(z.daten);
      return { ...z, spannen: iv.spannen, einsatzdatum: iv.text, anz: 1,
        statusLabel: PERSONAL_STATUS_LABEL[z.status] || z.status };
    })
    .sort((a, b) => (erster(a) - erster(b))
      || a.uhrzeit.localeCompare(b.uhrzeit)
      || a.funktion.localeCompare(b.funktion) || a.mitarbeiter.localeCompare(b.mitarbeiter));
}

/** Le bloc `EINSATZDETAILS` : deux `BEZUG` seulement, ceux que les fiches
 *  réelles emploient (`Ansprechpartner` pré-imprimé, `Material / Leistung`
 *  ajouté à la main). On n'en invente pas un troisième (D3 §3.5). */
export function einsatzDetails(bund) {
  const out = [];
  for (const a of (bund && bund.ansprech) || []) out.push({ bezug: "Ansprechpartner", angabe: a, datum: null });
  for (const m of geplantesMaterial(bund)) {
    if (!txt(m.name)) continue;
    const menge = [txt(m.menge), txt(m.einheit)].filter(Boolean).join(" ");
    out.push({ bezug: "Material / Leistung", angabe: [menge, txt(m.name)].filter(Boolean).join(" "), datum: m.dd || null });
  }
  // La dotation PSA, par fonction. Elle n'a pas de DATE : c'est une exigence
  // permanente, pas un fait daté — et une date déduite serait un faux.
  for (const p of psaSollJeFunktion(bund)) {
    out.push({ bezug: "Material / Leistung", angabe: `PSA-Soll ${p.funktion}: ${p.stuecke.join(" | ")}`, datum: null });
  }
  return out;
}

// ------------------------------------------------------------
//  ⑥ LE MATÉRIEL : QUELLE LIGNE DU GABARIT. LA SECTION, C'EST L'AUFTRAG (④).
// ------------------------------------------------------------
/**
 *  LES LIGNES DE PLAN QUI COMPTENT ENCORE.
 *
 *  Le volet du Postfach rend AUSSI les positions des jours où personne n'est
 *  allé : il ne cache pas la ligne, il la marque `ohneAusgang` et écrit le mot
 *  brut du jour à la place du statut (n°259 — « le dossier ne tait plus
 *  l'annulation »). C'est juste POUR UN DOSSIER, et faux pour un SOLL :
 *  personne sur le chantier, donc rien ne sort du Lager, donc rien n'était dû.
 *  Sans cette porte, 600 m de FA d'un jour annulé seraient réclamés au
 *  Lagerist sur la feuille de contrôle.
 *
 *  La règle n'est pas réécrite ici : c'est `keinMaterialAusgang(dayStatus)`
 *  que le volet a déjà appliquée, et qui gouverne déjà quatre autres lecteurs
 *  (Wochenbilanz, `stornoMaterial`, la pré-saisie d'Ausgabe, la liste de
 *  pénurie). On lit son verdict, on n'en fabrique pas un second.
 */
export const geplantesMaterial = (bund) =>
  ((bund && bund.material) || []).filter((m) => m && !m.ohneAusgang);

export const MAT_SORTE = Object.freeze({
  FA: "fa", LA: "la", ATWS: "atws", TD: "td", SH2: "sh2", EL6: "el6",
  ERDUNG: "erdung", PSA: "psa", WEITERES: "weiteres",
});

/**
 *  La SORTE d'une ligne de matériel, au vocabulaire du gabarit.
 *
 *  `TD` se teste AVANT `ATWS` : « ATWS Zollner TD » porte les deux mots, et le
 *  gabarit en faisait deux lignes distinctes. Depuis le Wortlaut 254, la sorte
 *  ne choisit plus une ligne : elle RANGE les lignes planifiées dans l'ordre
 *  du gabarit (`materialZeilen`) — et un ordre inverse aurait encore rangé
 *  toutes les TD sous ATWS, en silence.
 *
 *  `LA` ne se devine PAS depuis `lf_signale` / `std-lf-set` : la clause 223 bis
 *  dit « LA = Langsamfahrstelle est cohérent avec le catalogue mais reste une
 *  lecture, à confirmer par la Dispo ». Seul le mot écrit fait foi.
 */
export function materialSorte(m) {
  const id = norm(m && m.artikelId), n = norm(m && m.name);
  if (/(^|[^a-z])psa([^a-z]|$)|warnkleidung|sicherheitsschuh|schutzhelm|schutzhandschuh|warnweste|gsm-?r|funkger/.test(n)) return MAT_SORTE.PSA;
  if (/(^|[^a-z])td([^a-z]|$)/.test(n) || /-td$/.test(id)) return MAT_SORTE.TD;
  if (id.startsWith("std-atws") || /atws/.test(n)) return MAT_SORTE.ATWS;
  if (id.startsWith("std-fa-") || /(^|[^a-z])fa([^a-z]|$)/.test(n)) return MAT_SORTE.FA;
  if (/(^|[^a-z])la([^a-z]|$)|langsamfahr/.test(n)) return MAT_SORTE.LA;
  if (id.startsWith("std-sh2") || /(^|[^a-z])sh\s*2([^a-z0-9]|$)/.test(n)) return MAT_SORTE.SH2;
  if (id.startsWith("std-el6") || /(^|[^a-z])el\s*6([^a-z0-9]|$)/.test(n)) return MAT_SORTE.EL6;
  if (id === "std-erdungsgarnitur" || /erdungsgarnitur|erdung/.test(n)) return MAT_SORTE.ERDUNG;
  return MAT_SORTE.WEITERES;
}

// ------------------------------------------------------------
//  DEFAUTS S046-7, S046-8 et S047-1 — LE SOLL D UN GROUPE DE LIGNES.
//
//  S046-7 : la quantite se lisait `Number(String(menge).replace(",", "."))`.
//  En allemand le point groupe les milliers : « 1.000 » rendait 1 — mille
//  metres de FA affiches « 1 m » —, et « 1.000,5 » rendait NaN, donc la ligne
//  comptait comme SANS quantite. Le point des milliers s ote quand une
//  virgule est la, ou quand le groupage est strict (1.000, 1.234).
//
//  S046-8 : `ohneMenge` ne servait qu a choisir entre `null` et le texte.
//  Des que d AUTRES lignes du meme article portaient une quantite, le SOLL se
//  lisait complet et les lignes sans quantite ne se signalaient plus nulle
//  part. Elles se comptent maintenant dans le texte.
//
//  S047-1 : les quantites s additionnaient en flottants et s imprimaient
//  telles quelles : 0,1 + 0,2 donnait « 0,30000000000000004 M ». La somme
//  s arrondit au millieme AVANT de s ecrire — trois decimales suffisent pour
//  des metres et des pieces, et aucune saisie de la maison n en porte plus.
// ------------------------------------------------------------
/** Un nombre de la saisie allemande, ou `null`. Meme regle que `zahlVon`
 *  (lnwMaterial.js, nachweis.js) : le point groupe les milliers. */
function sollMenge(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;   // K1-KLEIN 30.10 : un nombre n'est pas relu comme texte
  let t = txt(v);
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?[1-9]\d{0,2}(?:\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");   // audit 11.11 (mod-lib N1) : « 0.125 » reste un huitième (un groupe de milliers ne commence pas par 0 — règle de deZahl)
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Le SOLL d'un groupe de lignes : « 600 M », « 6 Stk », ou plusieurs unités
 *  côte à côte. Aucune conversion, aucune somme entre unités différentes —
 *  additionner des mètres et des pièces fabriquerait un nombre faux. */
export function sollText(zeilen) {
  const proEinheit = new Map();
  let ohneMenge = 0;
  for (const z of zeilen || []) {
    const menge = sollMenge(z.menge);
    if (menge === null) { ohneMenge += 1; continue; }
    const e = txt(z.einheit);
    proEinheit.set(e, (proEinheit.get(e) || 0) + menge);
  }
  const teile = [...proEinheit.entries()].map(([e, s]) => {
    const r = Math.round(s * 1000) / 1000;
    const n = Number.isInteger(r) ? String(r) : String(r).replace(".", ",");
    return e ? `${n} ${e}` : n;
  });
  if (!teile.length) return null;   // rien de prévu ≠ zéro
  // Les lignes sans quantite se DISENT : sans cela un SOLL partiel se lisait
  // complet, et personne ne savait qu il restait des lignes a completer.
  return ohneMenge
    ? `${teile.join(" · ")} + ${ohneMenge} ohne Menge (zu ergänzen)`
    : teile.join(" · ");
}

/** L'ordre des sortes, celui du gabarit : FA et LA d'abord, puis les sortes
 *  de l'ancienne section B, puis le reste. Il RANGE les lignes, il n'en crée
 *  plus aucune (Wortlaut 254). */
const SORTEN_REIHE = [MAT_SORTE.FA, MAT_SORTE.LA, MAT_SORTE.ATWS, MAT_SORTE.TD,
  MAT_SORTE.SH2, MAT_SORTE.EL6, MAT_SORTE.ERDUNG, MAT_SORTE.PSA, MAT_SORTE.WEITERES];

/**
 *  30.09.2026 · Wortlaut 254 — LE MATÉRIEL PLANIFIÉ, UNE LIGNE PAR ARTICLE.
 *
 *  « la liste du materiel varie..elle n est pas fixe..il s agit du materiel
 *  qui a ete planifier pour le chantier » ; « les sollwert sont les numero
 *  (nombre de materiel plannifier) ». Une ligne par article — celui du
 *  catalogue quand la ligne de plan le pointe (`artikelId`), sinon son nom —,
 *  et son SOLL est la quantité planifiée sur les jours de la Checkliste, unité
 *  par unité (`sollText`). Un article planifié sans quantité garde un SOLL
 *  `null` : « zu ergänzen », jamais un zéro. Les jours annulés ne comptent
 *  pas (`geplantesMaterial`).
 *
 *  Les lignes suivent l'ordre des sortes du gabarit, puis le nom, et se
 *  numérotent à la suite : `A.4.1`, `A.4.2`… Le nom est celui que le plan
 *  écrit en premier, dans l'ordre des jours.
 */
/**
 *  30.09.2026 · F1, UPDATE 12 — `verbrauchIndex` EST FACULTATIF, ET SON
 *  ABSENCE N'EST PAS UN ZÉRO.
 *
 *  Sans index, chaque `ist` reste `null` : exactement ce que la fiche faisait
 *  hier, et la liste « à compléter » dit toujours pourquoi. Avec l'index
 *  (`istJeArtikel(schichtBilanz(…))`, modules/material/bewegung.js), la
 *  cellule porte LE FAIT CONFIRMÉ — jamais la quantité sortie du Lager, qui
 *  n'est pas une consommation. Les clés de groupe sont les mêmes des deux
 *  côtés (article du catalogue quand il est pointé, sinon le nom) : aucun
 *  rapprochement par graphie, aucune conversion.
 */
export function materialZeilen(bund, prefix, verbrauchIndex = null) {
  const gruppen = new Map();
  for (const m of geplantesMaterial(bund)) {
    const name = txt(m.name);
    if (!name) continue;   // une ligne sans nom n'est pas encore une position
    const k = norm(m.artikelId) ? "a:" + norm(m.artikelId) : "n:" + norm(name);
    if (!gruppen.has(k)) {
      // `schluessel: k` — LA CLÉ STABLE, et elle est calculée UNE SEULE FOIS,
      // juste au-dessus. 22.10.2026 · A14 : le `nr` d'une ligne de matériel
      // est un numéro de POSITION (`.4.${i+1}`), tiré du plan après
      // regroupement et tri. Un matériel ajouté, retiré ou renommé décale les
      // suivants : une coche rangée sous « A.4.3 » migrerait silencieusement
      // sur un autre article — une attestation de contrôle sur une chose que
      // personne n'a contrôlée. La porte range donc sur CETTE clé, jamais sur
      // le numéro. Les seize points des sections 1 à 3 n'en ont pas besoin :
      // leurs `nr` viennent de tables de libellés fixes.
      gruppen.set(k, { schluessel: k, name, artikelId: txt(m.artikelId) || null, sorte: materialSorte(m), zeilen: [] });
    }
    gruppen.get(k).zeilen.push(m);
  }
  return [...gruppen.values()]
    .sort((a, b) => (SORTEN_REIHE.indexOf(a.sorte) - SORTEN_REIHE.indexOf(b.sorte))
      || a.name.localeCompare(b.name))
    .map((g, i) => ({ nr: `${prefix}.4.${i + 1}`, schluessel: g.schluessel, material: g.name, soll: sollText(g.zeilen),
      // `istFuer` rend toujours un objet ; sa valeur vaut `null` tant que
      // personne n'a confirmé. `null` ≠ `0`, et la cellule vide garde son
      // motif dans la liste « zu ergänzen ».
      ist: verbrauchIndex ? istFuer(verbrauchIndex, { artikelId: g.artikelId, name: g.name }).wert : null }));
}

/** La table de matériel d'une section qui ne se remplit pas : UNE ligne, qui
 *  dit « entfällt » (l'autre section porte le matériel) ou reste « zu
 *  ergänzen » (l'Auftrag n'est pas tranché). Le matériel planifié ne s'y
 *  recopie pas : il appartient à la section de l'Auftrag. */
function materialOhneInhalt(prefix, stand) {
  const entf = stand === SEKTION_STAND.ENTFAELLT;
  const w = entf ? ENTFAELLT : null;
  return [{ nr: `${prefix}.4`, material: "Material", soll: w, ist: w, ...(entf ? { entfaellt: true } : {}) }];
}

// ------------------------------------------------------------
//  ⑦ LE BROUILLON : LES CHAMPS, LES TABLES, ET CE QUI MANQUE.
// ------------------------------------------------------------
const feld = (wert, schicht, herkunft) =>
  (wert == null || wert === "" ? null : { wert: String(wert), schicht, herkunft: herkunft || null });

const manko = (f, label, pflicht, grund) => ({ feld: f, label, pflicht: !!pflicht, grund });

/** Les cinq champs d'en-tête, leur couche et leur provenance. */
function kopfFelder(bund, akte, fnMax) {
  const felder = {}, offen = [];
  const name = (bund.namen || [])[0] || "";
  if (name) felder.baustelle = feld(name, "plan", "Wochenplan · Titel des Kastens");
  else offen.push(manko("baustelle", "Baustelle / Bezeichnung", true,
    "Kein Kasten dieser Gruppe trägt einen Titel — Name bei der Disposition erfragen."));

  if (txt(akte)) felder.akte = feld(txt(akte), "beleg", "Aktenregister");
  else offen.push(manko("akte", "AKTE", true,
    "Für diese Gruppe ist noch keine Akte konsolidiert."));

  if (bund.zeitraum) {
    felder.zeitraum = feld(`${gabaritDatum(bund.zeitraum.von)} - ${gabaritDatum(bund.zeitraum.bis)}`,
      "plan", bund.zeitraumGewaehlt ? "Checkliste · gewählter Zeitraum" : "Wochenplan · gearbeitete Tage ohne Storno");
  } else {
    offen.push(manko("zeitraum", "Zeitraum", true,
      "Keine nicht stornierten Tage gefunden — ohne Zeitraum ist die Liste nicht prüfbar."));
  }

  const auftrag = [txt(bund.kunde), (bund.anrs || []).join(", ")].filter(Boolean).join(" ");
  if (txt(bund.kunde)) felder.auftraggeber = feld(auftrag, "plan", "Wochenplan · Kunde und A-Nummer");
  else offen.push(manko("auftraggeber", "Auftraggeber / Auftrag", true,
    "Kein Kunde im Plan — er wird nicht erfunden und nicht als „ohne Kunde“ gedruckt."));

  if (fnMax.text) felder.funktionAnzahl = feld(fnMax.text, "plan", "Wochenplan · Höchstzahl an einem Tag");
  else offen.push(manko("funktionAnzahl", "Funktion & Anzahl (max.)", false, "Keine Einsätze im Zeitraum."));
  for (const u of fnMax.unbekannte) {
    offen.push(manko("funktionAnzahl", `Funktion „${u}“`, false,
      "Dieses Kürzel der Disposition lässt sich keinem Funktionscode zuordnen — es steht roh da und wird nicht geraten."));
  }
  return { felder, offen };
}

/** L'état d'une section dans UNE Checkliste (règle ④) :
 *    aktiv      c'est la section de l'Auftrag : elle se remplit ;
 *    entfaellt  c'est l'autre : chaque cellule dit « entfällt » ;
 *    offen      l'Auftrag n'est pas tranché : rien ne se remplit, et la liste
 *               « à compléter » dit où trancher. */
export const SEKTION_STAND = Object.freeze({ AKTIV: "aktiv", ENTFAELLT: "entfaellt", OFFEN: "offen" });
const standVon = (sektion, sich) =>
  (!sektion ? SEKTION_STAND.OFFEN : sektion === sich ? SEKTION_STAND.AKTIV : SEKTION_STAND.ENTFAELLT);

/** Les lignes d'une section qui ne se remplit pas : les MÊMES numéros et les
 *  mêmes libellés du gabarit — une ligne absente serait un contrôle supprimé
 *  en silence —, et dans chaque cellule `entfällt` ou `null` selon l'état.
 *  Une ligne qui tombe le porte (`entfaellt: true`) : le PDF l'imprime
 *  atténuée, et jamais en gras. */
function zeilenOhneInhalt(labels, nummern, stand, mitSollIst) {
  const w = stand === SEKTION_STAND.ENTFAELLT ? ENTFAELLT : null;
  const markiert = stand === SEKTION_STAND.ENTFAELLT ? { entfaellt: true } : {};
  return nummern.map((nr) => (mitSollIst
    ? { nr, material: labels[nr], soll: w, ist: w, ...markiert }
    : { nr, position: labels[nr], angabe: w, ...markiert }));
}

/** A.2.1 — LE PERSONNEL PLANIFIÉ, MIS EN AVANT (Wortlaut 246 : « le materiel
 *  et le personnel planifier c'est lui qui est mis en exergue »). La ligne
 *  écrit les fonctions et leur maximum d'un jour, puis renvoie à l'annexe
 *  qui nomme chacun. Sans Einsatz, elle ne renvoie qu'à l'annexe — et
 *  l'annexe vide est un manque obligatoire, plus bas. */
const personalAngabe = (fnMax) =>
  (fnMax && fnMax.text ? `${fnMax.text} · Personal-Anlage` : "Personal-Anlage");

/** L'état du LN sur les jours de la Checkliste — un ÉTAT, pas un numéro. */
function lnStand(ln) {
  if (!ln || !ln.tage.length) return null;
  // F-PLAN-05 · seuls les jours NON stornierts portent un LN. Tous stornierts,
  // il n'y a aucun LN à attendre : l'état n'est pas « vollständig », il n'est pas.
  const zuLiefern = ln.tage.filter((t) => !t.storniert).length;
  if (!zuLiefern) return null;
  return ln.ohneLn > 0 ? `fehlt (${ln.ohneLn} von ${zuLiefern} Tagen)` : "vollständig";
}

/** Section A. Ses huit lignes de contrôle existent TOUJOURS, son matériel est
 *  celui du plan (Wortlaut 254). Elle ne se remplit que pour un Auftrag de
 *  JOSAN (règle ④). */
function sektionATabellen(bund, offen, stand, fnMax, doku, verbrauchIndex = null) {
  if (stand !== SEKTION_STAND.AKTIV) {
    return {
      a1: zeilenOhneInhalt(A_LABEL, SEKTION_A.a1, stand, false),
      a2: zeilenOhneInhalt(A_LABEL, SEKTION_A.a2, stand, false),
      a3: zeilenOhneInhalt(A_LABEL, SEKTION_A.a3, stand, false),
      a4: materialOhneInhalt("A", stand),
    };
  }
  const ap = (bund.ansprech || [])[0] || "";
  const standort = [(bund.namen || [])[0], (bund.adressen || [])[0]].filter(Boolean).join(" · ");

  const a1 = SEKTION_A.a1.map((nr) => ({ nr, position: A_LABEL[nr], angabe: null }));
  offen.push(manko("a1", "A.1 Leistungsumfang", false,
    "Die App führt den Leistungsumfang nicht in Metern — von Hand einzutragen, nicht aus dem Material abgeleitet."));

  const a2 = [
    // Le personnel planifié est MIS EN AVANT : le PDF l'imprime en gras.
    { nr: "A.2.1", position: A_LABEL["A.2.1"], angabe: personalAngabe(fnMax), hervorheben: ["angabe"] },
    { nr: "A.2.2", position: A_LABEL["A.2.2"], angabe: standort || null },
    { nr: "A.2.3", position: A_LABEL["A.2.3"], angabe: ap || null },
  ];
  if (!ap) offen.push(manko("a2", "A.2.3 Ansprechpartner", false,
    "Im Plan ist kein Ansprechpartner der Baustelle hinterlegt; der Dispo-Kontakt von JOSAN gehört nicht hierher."));

  const a3 = [
    { nr: "A.3.1", position: A_LABEL["A.3.1"], angabe: doku.betra },
    { nr: "A.3.2", position: A_LABEL["A.3.2"], angabe: doku.sipla },
    { nr: "A.3.3", position: A_LABEL["A.3.3"], angabe: doku.ln },
  ];

  // Le matériel planifié, une ligne par article (Wortlaut 254). Une table vide
  // n'est pas un oubli : le plan n'a rien prévu, et la liste le dit.
  const a4 = materialZeilen(bund, "A", verbrauchIndex);
  if (!a4.length) offen.push(manko("a4", "A.4 Material", false, KEIN_MATERIAL_GEPLANT));
  return { a1, a2, a3, a4 };
}

/**
 *  LE SOLL DE LA PSA, PAR FONCTION PRÉSENTE. `psaFuer` sait déjà unir les
 *  deux fonctions d'une même personne (Zweitfunktion, 17.09).
 *
 *  Rend une ligne par fonction — pas une union globale : l'équipement d'un SA
 *  n'est pas celui d'un ARB, et les fondre ferait réclamer au Lagerist un
 *  Sicherungsplan pour un aide.
 */
export function psaSollJeFunktion(bund) {
  const proFn = new Map();
  for (const e of (bund && bund.einsaetze) || []) {
    const fn = funktionAnzeige(txt(e.funktion), txt(e.zweitfunktion));
    if (!txt(e.funktion)) continue;
    if (!proFn.has(fn)) proFn.set(fn, new Set());
    for (const s of psaFuer(null, e.funktion, e.zweitfunktion)) proFn.get(fn).add(s);
  }
  return [...proFn.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([funktion, stuecke]) => ({ funktion, stuecke: [...stuecke].sort() }));
}

/** Section B. Huit lignes de contrôle, TOUJOURS, et le matériel du plan
 *  (Wortlaut 254). Elle ne se remplit que pour l'Auftrag d'une Fremdfirma
 *  (règle ④) — et alors TOUT le matériel planifié y entre : c'est l'Auftrag
 *  qui décide, plus la ligne. */
function sektionBTabellen(bund, offen, stand, auftrag, doku, verbrauchIndex = null) {
  if (stand !== SEKTION_STAND.AKTIV) {
    return {
      b1: zeilenOhneInhalt(B_LABEL, SEKTION_B.b1, stand, false),
      b2: zeilenOhneInhalt(B_LABEL, SEKTION_B.b2, stand, false),
      b3: zeilenOhneInhalt(B_LABEL, SEKTION_B.b3, stand, false),
      b4: materialOhneInhalt("B", stand),
    };
  }
  const firma = txt(auftrag && auftrag.firma);
  const standort = [(bund.namen || [])[0], (bund.adressen || [])[0]].filter(Boolean).join(" · ");

  const b1 = SEKTION_B.b1.map((nr) => ({ nr, position: B_LABEL[nr], angabe: null }));
  const b2 = [
    { nr: "B.2.1", position: B_LABEL["B.2.1"], angabe: firma || null },
    { nr: "B.2.2", position: B_LABEL["B.2.2"], angabe: standort || null },
    { nr: "B.2.3", position: B_LABEL["B.2.3"], angabe: null },
  ];
  const b3 = [
    { nr: "B.3.1", position: B_LABEL["B.3.1"], angabe: doku.betra },
    { nr: "B.3.2", position: B_LABEL["B.3.2"], angabe: doku.sipla },
    { nr: "B.3.3", position: B_LABEL["B.3.3"], angabe: doku.ln },
  ];
  const b4 = materialZeilen(bund, "B", verbrauchIndex);
  if (!b4.length) offen.push(manko("b4", "B.4 Material", false, KEIN_MATERIAL_GEPLANT));

  if (!firma) {
    offen.push(manko("b2", "B.2.1 Fremdfirma", true,
      "Eine Maßnahme dieser Gruppe ist als „nicht von Josan“ markiert, die Fremdfirma ist aber nicht benannt. Sie wird nicht mit „Josan“ gefüllt."));
  }
  offen.push(manko("b1", "B.1 Leistungsumfang", false,
    "Die App führt den Leistungsumfang nicht in Metern — von Hand einzutragen, nicht aus dem Material abgeleitet."));
  offen.push(manko("b2", "B.2.3 Ansprechpartner der Fremdfirma", false,
    "Der Ansprechpartner aus dem Plan gehört zum Auftraggeber von JOSAN, nicht zur Fremdfirma."));
  return { b1, b2, b3, b4 };
}

/**
 *  LE BROUILLON COMPLET. Rend ce que `neuesDokument` (ou `neueVersion`)
 *  attend : `{ vorlage, vorlageVersion, akte, anr, baustelle, sids, zeitraum,
 *  felder, tabellen, zuErgaenzen }`, plus, pour l'écran seulement, `bund`,
 *  `fnMax`, `personal`, `jahr`, `sektion`, `auftrag`, `firma`, `andereAnrs`.
 *
 *  `anr` est L'IDENTITÉ de la Checkliste (Wortlaut 246) : la porte en fait
 *  une chaîne par A-Nummer, jamais une par grappe.
 *
 *  Rien n'est écrit ici : la porte (`dokumentAblage`) en fait un document.
 */
export function checklisteEntwurf(bund, { akte = null, verbrauchIndex = null, sammelAnr = false } = {}) { // HOTFIX LN-ZEITRAUM 11.11 : `sammelAnr` = la Checkliste d'une PÉRIODE réglée sur la Baustelle (lnZeitraum.js) couvre toutes ses A-Nummern
  const offen = [];
  const fnMax = funktionAnzahlMax(bund);
  const { felder, offen: kopfOffen } = kopfFelder(bund, akte, fnMax);
  offen.push(...kopfOffen);

  // ⑦ UNE CHECKLISTE, UNE A-NUMMER. Aucune, ou plusieurs : la fiche ne sort pas.
  const anrs = (bund && bund.anrs) || [];
  if (!anrs.length) {
    offen.push(manko("anr", "A-Nummer", true,
      "Diese Baustelle trägt keine A-Nummer. Eine Checkliste entsteht nur für eine Baustelle mit eindeutiger A-Nummer — sie wird im Wochenplan am Tag der Schicht eingetragen."));
  } else if (anrs.length > 1 && sammelAnr) {
    offen.push(manko("anr", `A-Nummern im Zeitraum: ${anrs.join(", ")}`, false,
      "Für diese Baustelle ist ein LN-Zeitraum eingestellt: eine Checkliste umfasst alle A-Nummern des Zeitraums."));
  } else if (anrs.length > 1) {
    offen.push(manko("anr", `A-Nummer (${anrs.join(", ")})`, true,
      "Diese Auswahl umfasst mehrere A-Nummern. Je A-Nummer entsteht eine eigene Checkliste — die A-Nummer ist zu wählen."));
  }
  const ohneAnr = (bund && bund.ohneAnr) || [];
  if (ohneAnr.length) {
    offen.push(manko("anr", `Tage ohne A-Nummer: ${datumsIntervalle(ohneAnr.map((t) => t.dd)).text}`, false,
      "An diesen Tagen dieser Baustelle steht keine A-Nummer im Wochenplan. Sie gehören zu keiner Checkliste, bis die A-Nummer eingetragen ist."));
  }

  // ④ LA SECTION, C'EST L'AUFTRAG.
  const auftrag = auftragSektion(bund && bund.eigentum);
  // Wortlaut 254 : la marque se pose au Baustellenkasten du Wochenplan pour
  // tout le chantier, ou au Schicht-Detail pour un jour — le motif dit les deux.
  if (auftrag.auftrag === AUFTRAG.UNBEKANNT) {
    offen.push(manko("auftrag", "Eigentum der Maßnahme", true,
      "Im Baustellenkasten des Wochenplans ist nicht festgelegt, ob der Auftrag von JOSAN oder von einer Fremdfirma ist. Davon hängt ab, ob Abschnitt A oder B ausgefüllt wird, und es wird nicht geraten."));
  } else if (auftrag.auftrag === AUFTRAG.GEMISCHT) {
    offen.push(manko("auftrag", "Eigentum der Maßnahme", true,
      "Die importierten Tage dieser A-Nummer widersprechen sich: an einigen ist die Maßnahme von JOSAN, an anderen von einer Fremdfirma. Im Baustellenkasten des Wochenplans festlegen, wem die Maßnahme gehört; die Festlegung gilt für alle Tage."));
  }

  // La DOKUMENTATION est la même quelle que soit la section : Betra et SiPla
  // viennent du Schicht-Detail (Wortlaut 247), toutes celles des jours de la
  // Checkliste, dans l'ordre des jours — une seule aurait tu les autres.
  // Wortlaut 254 : le motif dit OÙ les poser, champ compris — « je t ai dit
  // que on doit pouvoir eintragen le betra dans le panel schichtsdetail ».
  const doku = {
    betra: ((bund && bund.betras) || []).join(", ") || null,
    sipla: ((bund && bund.siplas) || []).join(", ") || null,
    ln: lnStand(bund && bund.ln),
  };
  const s = auftrag.sektion;
  if (!doku.betra) {
    offen.push(manko("betra", s ? `${s}.3.1 Betra` : "Betra", false,
      "Keine Betra hinterlegt. Sie wird im Schicht-Detail einer Schicht dieser A-Nummer eingetragen: Abschnitt „Art der Arbeit“, Feld „Betra“."));
  }
  if (!doku.sipla) {
    offen.push(manko("sipla", s ? `${s}.3.2 Sipla` : "Sipla", false,
      "Keine SiPla hinterlegt. Sie wird im Schicht-Detail einer Schicht dieser A-Nummer eingetragen: Abschnitt „Art der Arbeit“, Feld „SiPla“."));
  }
  // La PSA n'a pas de quantité au plan : sa dotation par fonction part sous
  // EINSATZDETAILS (mesuré : elle déborde la colonne SOLL). La note ne se dit
  // que si le plan ne porte AUCUNE ligne de PSA — planifiée, elle a sa ligne.
  if (s && !geplantesMaterial(bund).some((m) => txt(m.name) && materialSorte(m) === MAT_SORTE.PSA)) {
    offen.push(manko(s === "A" ? "a4" : "b4", "PSA · SOLL", false,
      "Die App plant PSA nicht als Menge; psa.js ist ein Katalog von Vorgaben. Die Ausstattung je anwesender Funktion steht unter EINSATZDETAILS."));
  }

  const a = sektionATabellen(bund, offen, standVon(s, "A"), fnMax, doku, verbrauchIndex);
  const b = sektionBTabellen(bund, offen, standVon(s, "B"), auftrag, doku, verbrauchIndex);
  const personal = personalAnlage(bund);
  if (!personal.length) {
    offen.push(manko("personal", "Personal-Anlage", true,
      "Ohne Zeilen in der Anlage zeigt A.2.1 „Personal-Anlage“ auf nichts — die Liste geht so nicht hinaus."));
  }
  // ② L'IST VIENT DU FAIT CONFIRMÉ, ET LA FEUILLE DIT CE QUI LUI MANQUE.
  //
  // 30.09.2026 · F1 — la règle ② disait « cet update n'existe pas ». Il
  // existe (`modules/material/bewegung.js`), et la phrase serait devenue
  // fausse : ce n'est plus le PROCÉDÉ qui manque, c'est LA CONFIRMATION de
  // telle ligne. La note ne se dit donc plus d'office ; elle se dit quand une
  // ligne de matériel reste sans consommation confirmée, et elle NOMME ces
  // lignes. Une note posée sur une feuille complète apprendrait le contraire
  // de la vérité.
  const ohneIst = [...(a.a4 || []), ...(b.b4 || [])]
    .filter((z) => z && z.material && !z.entfaellt && z.soll !== ENTFAELLT && z.ist == null);
  if (ohneIst.length) {
    // LE MOTIF EST UNE PHRASE ENTIÈRE, ET LES NOMS VIENNENT APRÈS. Une phrase
    // coupée en morceaux autour de sa donnée ne se traduit pas : le balayage
    // des cinq langues ne verrait qu'un fragment, et un fragment traduit ne
    // fait pas une phrase (banc `u3-checkliste-charte-und-sprachen`).
    offen.push(manko("ist", `Spalte IST (${ohneIst.map((z) => z.nr).join(", ")})`, false,
      "Der IST-Wert kommt aus dem bestätigten Verbrauch; für dieses Material ist noch keiner erfasst — eine Lagerausgabe ist kein Verbrauch."
      + " " + ohneIst.map((z) => z.material).join(", ")));
  }
  // ① Les cases et les trois signatures : un geste humain, nommé. Le compte
  // est celui de CETTE feuille — ses lignes de matériel varient avec le plan.
  const okKaesten = okKaestenAnzahl({ ...a, ...b });
  offen.push(manko("ok", `OK-Kästchen (${okKaesten})`, false,
    "Kein Kästchen wird von der App gesetzt. OK bezeugt eine menschliche Prüfung vor Ort."));
  // Wortlaut 260 : on signe dans l'app ET sur le papier — jamais à la place de quelqu'un.
  offen.push(manko("unterschriften", "Unterschriften (Einsatzleitung, SA, Lagerist)", false,
    "Die App unterschreibt an niemandes Stelle: jede Zone unterschreibt ihre Person selbst, am abgelegten Dokument in der App oder auf dem Papier."));
  if ((bund.wochen || []).length > 1) {
    offen.push(manko("sa", "Sicherungsaufsicht (SA)", false,
      `Die Vorlage hat eine SA-Zeile, der Zeitraum umfasst ${bund.wochen.length} Wochen — mehrere SA lösen einander ab.`));
  }

  // F-PLAN-04 · une Spanne peut franchir le Nouvel An (30.12. → 02.01.) :
  // l'année de l'annexe lit SES DEUX BORNES, sinon le 02.01.2027 se lit 2026.
  const jahre = new Set((personal.flatMap((p) => p.spannen)).flatMap((x) => [x.von.getFullYear(), x.bis.getFullYear()]));
  return {
    vorlage: CHECKLISTE_VORLAGE,
    vorlageVersion: CHECKLISTE_VORLAGE_VERSION,
    akte: txt(akte) || null,
    anr: anrs.length === 1 ? anrs[0] : null,
    // La clé du Kasten sert à RETROUVER le document dans le dossier du
    // chantier ; l'identité, ce sont l'`id` et la `wurzel` (F4). On pose le
    // premier Kasten de la grappe : la fiche vit dans le dossier où elle est née.
    baustelle: (bund.kaesten || [])[0] ? bund.kaesten[0].key : null,
    sids: null,
    // R35 : un Zeitraum CHOISI se range tel quel (ses deux jours) — il nomme la chaîne.
    zeitraum: bund.zeitraumGewaehlt ? { ...bund.zeitraumGewaehlt, art: ZEITRAUM_GEWAEHLT }
      : bund.zeitraum ? { von: bund.zeitraum.von.toISOString(), bis: bund.zeitraum.bis.toISOString() } : null,
    felder,
    tabellen: {
      a1: a.a1, a2: a.a2, a3: a.a3, a4: a.a4,
      b1: b.b1, b2: b.b2, b3: b.b3, b4: b.b4,
      personal: personal.map((p) => ({
        funktion: p.funktion, mitarbeiter: p.mitarbeiter, einsatzdatum: p.einsatzdatum,
        uhrzeit: p.uhrzeit, anz: p.anz, status: p.statusLabel,
      })),
      einsatzdetails: einsatzDetails(bund).map((d) => ({
        bezug: d.bezug, angabe: d.angabe, datum: d.datum ? gabaritDatum(d.datum) : null,
      })),
    },
    zuErgaenzen: offen,
    // Pour l'écran, jamais pour le PDF.
    bund, fnMax, personal, jahr: jahre.size === 1 ? [...jahre][0] : null,
    sektion: s, auftrag: auftrag.auftrag, firma: auftrag.firma, fremd: s === "B",
    andereAnrs: (bund && bund.andereAnrs) || [], okKaesten,
  };
}

// ------------------------------------------------------------
//  ⑧ LE RAPPROCHEMENT À CONFIRMER.
//
//  R35 · 27.10.2026 — INHABER-ENTSCHEID : « la checklist, c'est par
//  Baustelle ». La Checkliste appartient à la BAUSTELLE (son Akte), JAMAIS à
//  un projet. L'état « kein Projekt zu dieser Baustelle » a disparu : il
//  s'affichait pour toute Baustelle de la production, où `state:projekte`
//  n'existe pas, et demandait une confirmation que personne n'avait à donner.
//  La Projekt-Nr vient de la Baustelle (l'Akte, puis le plan) ; un projet,
//  s'il existe, AJOUTE une information (son titre, sa Projekt-Nr à lui) et
//  passe devant à l'affichage. Il n'est jamais exigé.
// ------------------------------------------------------------
export const ABGLEICH = Object.freeze({
  OK: "ok", OHNE_AKTE: "ohne_akte", MEHRDEUTIG: "mehrdeutig",
});

/** Une Projekt-Nr comparable : casse, points et espaces ignorés (« 4711.02 » = « 4711 02 »). */
export const pnrNorm = (v) => norm(v).replace(/[.\s]+/g, "");

/**
 *  « Si l'identité est ambiguë, le rapprochement à confirmer est affiché. »
 *  On ne tranche rien : on RAPPORTE.
 *
 *  Rend `{ stand, akte, nummern, schluessel, pnrs, projekt }` :
 *    pnrs     les Projekt-Nr de la Baustelle — celles de l'Akte (ses clés
 *             `p:`), puis celles du plan, sans doublon (comparées par `pnrNorm`) ;
 *    projekt  le projet qui porte l'une d'elles (ou l'une des A-Nummern), ou
 *             `null` — une information en plus, jamais une condition.
 */
export function checklisteAbgleich(register, gruppe, projekte = null) {
  const schluessel = akteSchluessel(gruppe);
  const treffer = akteKandidaten(register, schluessel);
  const akte = treffer.length === 1 ? treffer[0] : null;
  const pnrs = [];
  const gesehen = new Set();
  const nimm = (p) => { const k = pnrNorm(p); if (k && !gesehen.has(k)) { gesehen.add(k); pnrs.push(txt(p)); } };
  for (const k of (akte && akte.schluessel) || []) if (String(k).startsWith("p:")) nimm(String(k).slice(2));
  for (const p of (gruppe && gruppe.pnrs) || []) nimm(p);
  const anrs = new Set(((gruppe && gruppe.anrs) || []).map(norm).filter(Boolean));
  let projekt = null;
  if (Array.isArray(projekte)) {
    projekt = projekte.find((p) => p && pnrNorm(p.pnr) && gesehen.has(pnrNorm(p.pnr)))
      || projekte.find((p) => p && ((p.anrs || []).some((a) => anrs.has(norm(a)))))
      || null;
  }
  const info = { schluessel, pnrs, projekt };
  if (treffer.length > 1) return { stand: ABGLEICH.MEHRDEUTIG, akte: null, nummern: treffer.map((e) => e.nummer), ...info };
  if (!akte) return { stand: ABGLEICH.OHNE_AKTE, akte: null, nummern: [], ...info };
  return { stand: ABGLEICH.OK, akte, nummern: [akte.nummer], ...info };
}

/** Ce que l'écran montre comme Projekt-Nr : celle d'un vrai projet d'abord,
 *  sinon celles de la Baustelle. `""` quand il n'y en a aucune. */
export function abgleichProjektText(abgleich) {
  if (!abgleich) return "";
  const p = abgleich.projekt;
  if (p && (txt(p.pnr) || txt(p.titel))) return [txt(p.pnr), txt(p.titel)].filter(Boolean).join(" · ");
  return (abgleich.pnrs || []).join(", ");
}

// ------------------------------------------------------------
//  R35 · 27.10.2026 — PLUSIEURS CHECKLISTEN PAR BAUSTELLE, UNE PAR ZEITRAUM.
//  « on doit pouvoir mettre le temps, le Zeitraum de cette checklist-là. »
//  Une chaîne = l'Akte (ou un Kasten de la grappe) + l'A-Nummer + le
//  Zeitraum (dokument/zeitraumKette.js). Les anciennes Checklisten, sans
//  Zeitraum choisi, sont la chaîne standard : les jours travaillés.
// ------------------------------------------------------------
/** Les chaînes de Checkliste d'une Baustelle et d'une A-Nummer, la plus
 *  ancienne d'abord : `[{ kennung, tage: {von,bis}|null, gewaehlt, dokumente[] }]`. */
export function checklistenZeitraeume(dokumente, { nummer = "", kaesten = [], anr = "" } = {}) {
  const k = new Set((kaesten || []).filter(Boolean));
  const nr = norm(anr);
  const ketten = new Map();
  for (const d of Array.isArray(dokumente) ? dokumente : []) {
    if (!d || d.vorlage !== CHECKLISTE_VORLAGE) continue;
    if (!((nummer && d.akte === nummer) || k.has(d.baustelle))) continue;
    if (norm(d.anr) !== nr) continue;
    const kennung = zeitraumKennung(d.zeitraum);
    if (!ketten.has(kennung)) ketten.set(kennung, []);
    ketten.get(kennung).push(d);
  }
  return [...ketten.entries()].map(([kennung, liste]) => {
    const sortiert = liste.sort((a, b) => (a.version || 1) - (b.version || 1));
    const letzte = sortiert[sortiert.length - 1];
    return { kennung, gewaehlt: kennung !== "", tage: zeitraumTage(letzte.zeitraum), dokumente: sortiert };
  }).sort((a, b) => String((a.tage && a.tage.von) || "").localeCompare(String((b.tage && b.tage.von) || "")) || a.kennung.localeCompare(b.kennung));
}

/** Les AUTRES chaînes dont le Zeitraum recouvre `tage` — un avertissement, jamais un refus. */
export function zeitraumUeberlappungen(ketten, zeitraum, tage) {
  const eigen = zeitraumKennung(zeitraum);
  return (ketten || []).filter((x) => x.kennung !== eigen && zeitraeumeUeberlappen(x.tage, tage));
}

/** La clé d'A-Nummer sous laquelle les coches d'UNE Checkliste se rangent :
 *  l'A-Nummer seule pour la chaîne standard (les coches d'avant restent les
 *  siennes), « A-Nummer@von|bis » pour un Zeitraum choisi. */
export function pruefAnr(anr, zeitraum) {
  const k = zeitraumKennung(zeitraum);
  return k && txt(anr) ? `${txt(anr)}@${k}` : anr;
}

/** Les grappes du registre, à plat — ce que l'écran liste. */
export function checklisteGrappen({ weeks = [] } = {}) {
  return baustellenRegister({ weeks }).flatMap(({ kunde, eintraege }) =>
    eintraege.map((e) => ({ ...e, kunde })));
}

// ------------------------------------------------------------
//  ⑨ LE GABARIT, DONNÉE PASSÉE AU MOTEUR PDF.
//
//  L'ordre, les titres et les colonnes sont ceux du PDF vierge, relevés
//  fragment par fragment (D3 §1). La colonne `OK` déclare `art: "kasten"` :
//  le moteur y dessine un carré VIDE au lieu d'un texte.
// ------------------------------------------------------------
const OK_SPALTE = { feld: "ok", label: "OK", art: "kasten", gewicht: 0.5 };
const posSpalten = (wertLabel) => [
  { feld: "nr", label: "Position", gewicht: 1 },
  { feld: "position", label: "", gewicht: 3.2 },
  { feld: "angabe", label: wertLabel, gewicht: 4 },
  OK_SPALTE,
];
const matSpalten = [
  { feld: "nr", label: "Material", gewicht: 1 },
  { feld: "material", label: "", gewicht: 4.4 },
  // Le SOLL vient du Wochenplan et il est MIS EN AVANT (Wortlaut 246) : le
  // moteur l'imprime en gras dès qu'il porte une valeur — jamais « zu ergänzen ».
  { feld: "soll", label: "SOLL", gewicht: 1.6, ausrichtung: "right", hervorheben: true },
  { feld: "ist", label: "IST", gewicht: 1.6, ausrichtung: "right" },
  OK_SPALTE,
];

/** @param jahr l'année à imprimer dans « EINSATZDATUM » ; `null` quand la
 *  grappe en couvre plusieurs ou aucune — on n'en déduit pas une. */
export function checklisteGabarit(jahr = null) {
  return {
    id: "Baustellen-Checkliste",
    version: CHECKLISTE_VORLAGE_VERSION,
    quelle: CHECKLISTE_QUELLE,
    titel: "BAUSTELLEN-CHECKLISTE",
    untertitel: "JOS-QM-CL-BAU-001",
    kopf: [
      { feld: "baustelle", label: "Baustelle" },
      { feld: "akte", label: "AKTE" },
      { feld: "zeitraum", label: "Zeitraum" },
      { feld: "auftraggeber", label: "Auftraggeber / Auftrag" },
      { feld: "funktionAnzahl", label: "Funktion & Anzahl (max.)" },
    ],
    abschnitte: [
      { art: "tabelle", titel: "A  VON JOSAN GMBH ZU ERLEDIGEN — A.1 LEISTUNGSUMFANG",
        tabelle: "a1", spalten: posSpalten("Angabe") },
      { art: "tabelle", titel: "A.2 PERSONAL", tabelle: "a2", spalten: posSpalten("Angabe") },
      { art: "tabelle", titel: "A.3 DOKUMENTATION", tabelle: "a3", spalten: posSpalten("Nr. / Stand") },
      { art: "tabelle", titel: "A.4 MATERIAL", tabelle: "a4", spalten: matSpalten },
      { art: "tabelle", titel: "B  VON FREMDEN BAUFIRMEN — B.1 LEISTUNGSUMFANG",
        tabelle: "b1", spalten: posSpalten("Angabe") },
      { art: "tabelle", titel: "B.2 PERSONAL", tabelle: "b2", spalten: posSpalten("Angabe") },
      { art: "tabelle", titel: "B.3 DOKUMENTATION", tabelle: "b3", spalten: posSpalten("Nr. / Stand") },
      { art: "tabelle", titel: "B.4 MATERIAL", tabelle: "b4", spalten: matSpalten },
      // UN SEUL LITTÉRAL, et c'est une règle et non un goût : le garde
      // `i18n.logik` lit les sources et ne ramasse que le PREMIER morceau
      // d'une concaténation. Coupée en deux, la phrase entrait au dictionnaire
      // amputée — traduite à moitié, donc fausse dans les quatre autres
      // langues, et personne ne l'aurait vu.
      { art: "hinweis", text: CHECKLISTE_KASTEN_HINWEIS },
      { art: "tabelle", titel: "PERSONAL-ANLAGE", tabelle: "personal", spalten: [
        // Le personnel planifié, mis en avant comme le matériel (Wortlaut 246).
        { feld: "funktion", label: "Funktion", gewicht: 2, hervorheben: true },
        { feld: "mitarbeiter", label: "Mitarbeiter", gewicht: 2.6, hervorheben: true },
        { feld: "einsatzdatum", label: jahr ? `Einsatzdatum ${jahr}` : "Einsatzdatum", gewicht: 3.4 },
        { feld: "uhrzeit", label: "Uhrzeit", gewicht: 1.8 },
        { feld: "anz", label: "Anz.", gewicht: 0.7, ausrichtung: "right" },
        { feld: "status", label: "Status", gewicht: 2.2 },
      ] },
      { art: "tabelle", titel: "EINSATZDETAILS", tabelle: "einsatzdetails", spalten: [
        { feld: "bezug", label: "Bezug", gewicht: 2 },
        { feld: "angabe", label: "Angabe", gewicht: 5 },
        { feld: "datum", label: "Datum", gewicht: 1.6 },
      ] },
    ],
    // 30.09.2026 · Wortlaut 260 — CHAQUE ZONE NOMME SA PERSONNE. L'Einsatzleitung
    // et le Lagerist signent depuis leur compte (profils `einsatzleiter` et
    // `material`) ; la SA, c'est la personne planifiée en SA (150, 175) sur les
    // Schichten de CETTE Checkliste, sous son nom « abgerechnet als ». Personne
    // ne signe la zone d'un autre, et le papier reste possible pour toutes.
    unterschriften: [
      { id: "einsatzleitung", label: "Einsatzleitung — Name, Datum / Ort, Unterschrift",
        recht: { art: "profil", drolen: ["einsatzleiter"] } },
      { id: "sa", label: "Sicherungsaufsicht (SA) — Name, Datum / Ort, Unterschrift",
        recht: { art: "funktion", codes: ["150", "175"] } },
      { id: "lagerist", label: "Lagerist — Name, Datum / Ort, Unterschrift",
        recht: { art: "profil", drolen: ["material"] } },
    ],
  };
}

export const CHECKLISTE_GABARIT = checklisteGabarit();

// ------------------------------------------------------------
//  27.10.2026 · CHECKLISTEN-PRÜFUNG — UNE COCHE APPARTIENT À SA CHECKLISTE.
//
//  Les contrôles (`pruefungen`, A14) vivent sur l'entrée de l'AKTE. Or une
//  AKTE couvre UNE grappe, et une grappe peut porter PLUSIEURS A-Nummern —
//  une Checkliste chacune (clause 246). Rangés sous la seule clé de ligne
//  (« A.1.1 », « n:fa … »), les points abgezeichnet sur la Checkliste de
//  l'A-Nummer X apparaissaient cochés, avec le nom et l'heure du contrôleur,
//  sur celle de l'A-Nummer Y : une attestation sur un chantier que personne
//  n'a contrôlé. La clé porte donc l'A-Nummer devant la clé de ligne.
//  Une coche ancienne, sans A-Nummer, ne vaut que pour une grappe qui n'en a
//  qu'une — c'est la seule où elle n'est pas ambiguë.
// ------------------------------------------------------------
const PRUEF_TRENNER = "::";

/** La clé sous laquelle la porte range le contrôle d'une ligne. */
export function pruefSchluessel(anr, schluessel) {
  const a = norm(anr), s = txt(schluessel);
  return a && s ? `${a}${PRUEF_TRENNER}${s}` : s;
}

/** Les contrôles d'UNE Checkliste (son A-Nummer), sous la clé de ligne que
 *  l'écran lit. `einzigeAnr` : la grappe ne porte que cette A-Nummer, les
 *  coches anciennes sans A-Nummer valent alors pour elle. */
export function pruefungenDerAnr(pruefungen, anr, { einzigeAnr = false } = {}) {
  if (!pruefungen || typeof pruefungen !== "object") return null;
  const a = norm(anr);
  const vorne = a ? a + PRUEF_TRENNER : null;
  const alt = {}, neu = {};
  for (const [k, v] of Object.entries(pruefungen)) {
    if (vorne && k.startsWith(vorne)) neu[k.slice(vorne.length)] = v;
    else if (!k.includes(PRUEF_TRENNER) && (einzigeAnr || !a)) alt[k] = v;
  }
  return { ...alt, ...neu };
}

// ============================================================
//  R34 · 27.10.2026 — L'IST DE LA CHECKLISTE, LU DU VERBRAUCH CONFIRMÉ.
//
//  `checklisteEntwurf(bund, { verbrauchIndex })` savait porter le fait
//  confirmé dans la colonne IST, mais aucun écran ne lui donnait l'index :
//  la colonne restait vide sur l'écran ET sur le PDF, même quand le
//  Verbrauch était confirmé au module Material. Ce helper bâtit l'index
//  avec les fonctions du module (planBedarf → schichtBilanz → istJeArtikel),
//  sans rien recalculer à côté.
//
//  UNE GRAPPE, PLUSIEURS SCHICHTEN. Un Verbrauch est rangé sous SA Schicht
//  (`sid`, ou Baustelle + jour, `gehoertZu`). La grappe d'une Checkliste
//  couvre plusieurs jours, parfois plusieurs titres de Kasten : on garde les
//  mouvements qui appartiennent à l'UNE de ses Schichten, puis on les range
//  sous une Schicht commune de la grappe, et `schichtBilanz` additionne —
//  une seule somme, la sienne.
// ============================================================
const GRAPPE_ORT = "checkliste-grappe";

/** `weeks` : les semaines du plan ; `material` : `{ bewegungen, verbrauch,
 *  inventar }` tels que `useMaterial()` les rend. `null` sans plan de matériel. */
export function verbrauchIndexFuer(bund, weeks, { bewegungen = [], verbrauch = [], inventar = [] } = {}) {
  const plan = geplantesMaterial(bund);
  if (!plan.length) return null;
  const wochen = new Map((Array.isArray(weeks) ? weeks : []).filter(Boolean).map((w) => [w.tag, w]));
  const schichten = [], tage = new Set();
  for (const m of plan) {
    const w = wochen.get(m.weekTag);
    const b = w && w.blocks && w.blocks[m.bi];
    const dd = w ? dayDate(w.monday, m.d) : null;
    if (!b || !dd || isNaN(dd)) continue;
    const titel = txt((b.titles && (b.titles[m.d] || b.titles.find(Boolean))) || "");
    const tag = `${dd.getFullYear()}-${String(dd.getMonth() + 1).padStart(2, "0")}-${String(dd.getDate()).padStart(2, "0")}`;
    const sid = txt(b.days && b.days[m.d] && b.days[m.d].sid) || null;
    schichten.push({ sid, baustelle: titel, tag });
    tage.add(tag);
  }
  if (!schichten.length) return null;
  const roh = [...(Array.isArray(bewegungen) ? bewegungen : []),
    ...(Array.isArray(verbrauch) ? verbrauch : []).map((v) => ({ ...v, typ: "verbrauch" }))];
  const eigene = [];
  for (const v of roh) {
    const s = v && schichten.find((x) => gehoertZu(v, x));
    if (!s) continue;
    const tag = txt(v.schicht && v.schicht.tag).slice(0, 10) || s.tag;
    eigene.push({ ...v, schicht: { baustelle: GRAPPE_ORT, tag } });
  }
  const bilanz = schichtBilanz({ bedarf: planBedarf(plan), bewegungen: bewegungenLesen(eigene).bewegungen,
    schicht: { baustelle: GRAPPE_ORT, tag: [...tage].sort()[0], tage: [...tage] }, inventar });
  return istJeArtikel(bilanz);
}


/** R34 — la source de l'IST, ou `null` tant que le magasin n'est pas LU
 *  (chargement, échec de lecture : `nichtErhalten` reste `null`). Une
 *  Checkliste recalculée sans le Verbrauch perdrait son IST, et le suivi en
 *  temps réel relierait une version sans IST puis une avec : une version de
 *  plus à chaque ouverture. On attend la lecture. */
export function istQuelle(mat) {
  if (!mat || mat.laedt || mat.nichtErhalten === null || !Array.isArray(mat.verbrauch)) return null;
  return { bewegungen: mat.bewegungen || [], verbrauch: mat.verbrauch, inventar: mat.inventar || [] };
}

/** R35 · 27.10.2026 — LE SUIVI EN TEMPS REEL N'ECRIT QUE SUR DES LECTURES FAITES.
 *  Mesure en production (« Lohr Am Main ») : quatre versions le meme jour,
 *  alternant « zu ergänzen » et « Entwurf ». Le premier rendu calcule le
 *  brouillon avec `aktenRegister === null` (lecture pas encore faite) : sans
 *  numero d'Akte, la liste est « zu ergänzen » et differe de la derniere
 *  version, d'ou une version ; le registre arrive, l'Akte revient, d'ou une
 *  autre. Deux versions par ouverture. Comme pour le Verbrauch (R34,
 *  `istQuelle`), on attend : le registre des Akten (`null` = pas lu) et le
 *  Verbrauch doivent etre lus avant tout suivi. */
export function checklisteNachfuehrBereit({ darf = false, live = null, kette = null, matQuelle = null, aktenRegister = null } = {}) {
  return !!(darf && live && Array.isArray(kette) && kette.length && matQuelle && aktenRegister !== null && aktenRegister !== undefined);
}
