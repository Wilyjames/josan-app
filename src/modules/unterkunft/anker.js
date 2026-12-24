// ============================================================
//  LES ANCRES DU MODULE UNTERKUNFT — clause 311, le 01.10.2026.
//
//  POURQUOI CE FICHIER NAÎT MAINTENANT. L'étalon du redessin interdit de
//  déplacer et de renommer une ancre, et il demande que le compte des ancres
//  soit le même avant et après. Or deux écrans de ce module n'en portaient
//  AUCUNE (`UnterkunftUebersicht`, `UnterkunftHaeuser`) et le conteneur une
//  seule : sur ces écrans, cette preuve était vide de sens, et une recette ne
//  pouvait viser que des classes. Le tour de campagne qui a échoué sur
//  `.uk-karte` et `.uk-empty` dit ce que ça coûte.
//
//  Poser des ancres est permis — c'est les DÉPLACER et les RENOMMER qui est
//  interdit. Elles sont donc posées avant le redessin, dans leur propre
//  commit, et déclarées ici.
//
//  CE FICHIER EST A PART pour la raison de `pflichten/anker.js` :
//  `react-refresh/only-export-components` refuse qu'un fichier de composant
//  exporte autre chose qu'un composant. Le registre des écrans
//  (`scripts/v10/register-schirme-p5.mjs`) et le banc CITENT ces listes — une
//  seule liste, deux lecteurs.
//
//  ET ELLES SE TIENNENT A LA MAIN. Les dériver du JSX à l'exécution rendrait
//  le registre toujours « juste » et ne garderait plus rien : un renommage
//  passerait en silence. La liste EST le contrat ; le banc
//  `k311-les-ancres-du-module` croise les deux sens (toute ancre déclarée est
//  peinte, toute ancre peinte est déclarée).
//
//  LA FORME D'UN NOM : `unterkunft.<écran>.<zone ou geste>`, en minuscules,
//  un point sépare les mots. Un point ne se lit JAMAIS comme une classe : une
//  ancre se cite par son attribut (`[data-anker="…"]`), jamais par un
//  sélecteur de classe (mémoire de la maison, `_kaskade.js`).
//
//  L'écran de la décision garde son préfixe historique `unterkunft-entscheidung`
//  (tiret), et les onglets `unterkunft.seg-<nom>` la forme de leur aîné
//  `unterkunft.seg-entscheidung` : renommer l'un ou l'autre serait précisément
//  ce que l'étalon interdit.
// ============================================================

/** L'écran de la décision (F2, clause 224, concept du 30.09). */
export const UNTERKUNFT_ENTSCHEIDUNG_ANKER = Object.freeze([
  "unterkunft-entscheidung",
  "unterkunft-entscheidung.bilanz",
  "unterkunft-entscheidung.fall",
  "unterkunft-entscheidung.fall.aktion",
  "unterkunft-entscheidung.fall.angebot.fix",
  "unterkunft-entscheidung.fall.angebot.geprueft", "unterkunft-entscheidung.fall.anreise-vorabend", "unterkunft-entscheidung.fall.abreise-folgetag", "unterkunft-entscheidung.fall.als-unterkunft",   // M1.ba-01 12.11 · T42
  "unterkunft-entscheidung.fall.angebot.gesamt",
  "unterkunft-entscheidung.fall.angebot.haus",
  "unterkunft-entscheidung.fall.angebot.kapazitaet",
  "unterkunft-entscheidung.fall.angebot.lien",
  "unterkunft-entscheidung.fall.angebot.lokal",
  "unterkunft-entscheidung.fall.angebot.name",
  "unterkunft-entscheidung.fall.angebot.preis",
  "unterkunft-entscheidung.fall.angebot.quelle",
  "unterkunft-entscheidung.fall.angebot.storno",
  "unterkunft-entscheidung.fall.angebot.storno-bedingungen",
  "unterkunft-entscheidung.fall.bekannt",
  "unterkunft-entscheidung.fall.bekannt.uebernehmen",
  "unterkunft-entscheidung.fall.bilanz",
  "unterkunft-entscheidung.fall.dringlichkeit",
  "unterkunft-entscheidung.fall.entfernung",
  "unterkunft-entscheidung.fall.ersparnis",
  "unterkunft-entscheidung.fall.fahrlast",
  "unterkunft-entscheidung.fall.fahrt",
  "unterkunft-entscheidung.fall.fahrt-grund",
  "unterkunft-entscheidung.fall.fehler",
  "unterkunft-entscheidung.fall.festgehalten",
  "unterkunft-entscheidung.fall.festhalten",
  "unterkunft-entscheidung.fall.grenze",
  "unterkunft-entscheidung.fall.grund",
  "unterkunft-entscheidung.fall.manuell",
  "unterkunft-entscheidung.fall.mehr",
  "unterkunft-entscheidung.fall.messen",
  "unterkunft-entscheidung.fall.motiv",
  "unterkunft-entscheidung.fall.naechte",
  "unterkunft-entscheidung.fall.nur-lesen",
  "unterkunft-entscheidung.fall.rueckblick",
  "unterkunft-entscheidung.fall.rueckblick.speichern",
  "unterkunft-entscheidung.fall.schritt",
  "unterkunft-entscheidung.fall.schritt.weiter",
  "unterkunft-entscheidung.fall.schritt.zurueck",
  "unterkunft-entscheidung.fall.stand",
  "unterkunft-entscheidung.fall.start-unterkunft",
  "unterkunft-entscheidung.fall.suche",
  "unterkunft-entscheidung.fall.suche.fiche",
  "unterkunft-entscheidung.fall.tankgeld",
  "unterkunft-entscheidung.fall.unterkunft",
  "unterkunft-entscheidung.fall.standardwert",
  "unterkunft-entscheidung.fall.verbund",
  "unterkunft-entscheidung.fall.zuordnen",
  "unterkunft-entscheidung.fall.zuruecknehmen",
  "unterkunft-entscheidung.kandidat-neu",
  "unterkunft-entscheidung.kandidat-neu.anlegen",
  "unterkunft-entscheidung.leer",
  "unterkunft-entscheidung.liste",
  "unterkunft-entscheidung.mehr",   // perf 03.11 : « Mehr anzeigen », la page suivante des cas
  "unterkunft-entscheidung.parameter",
  "unterkunft-entscheidung.parameter.bestaetigen",
  "unterkunft-entscheidung.parameter.bestaetigen.grund",
  "unterkunft-entscheidung.parameter.fehler",
  // 07.10.2026 — le geste qui ouvre l'éditeur des paramètres de la sélection.
  "unterkunft-entscheidung.parameter.bearbeiten",
  "unterkunft-entscheidung.regel-fehlt",
  // CONCEPT §8 — la reevaluation ciblee, avec son historique et ce qui ne
  // se compare pas. Mon propre banc des ancres les a reclamees : elles
  // etaient peintes et non declarees, et c est exactement ce qu il garde.
  "unterkunft-entscheidung.fall.neubewertung",
  "unterkunft-entscheidung.fall.neubewertung.historie",
  "unterkunft-entscheidung.fall.neubewertung.ungeprueft",
  // WORTLAUT 322 — le bandeau du dernier tour automatique : son heure, ce
  // qu il a lu, et ce qu il a ecarte avec ses causes. Sans lui, un ecran sans
  // candidat ne disait pas si la machine s etait abstenue ou n avait pas
  // tourne.
  "unterkunft-entscheidung.pruefung-lauf",
  "unterkunft-entscheidung.pruefung-lauf.uebergangen",
  "unterkunft-entscheidung.regel-kraftstoff",
]);

/** Ses ancres composées à l'exécution : le préfixe est déclaré, la valeur
 *  naît avec sa ligne. Une ancre littérale écrite ici viserait dans le vide. */
export const UNTERKUNFT_ENTSCHEIDUNG_GABARIT = Object.freeze([
  { praefix: "unterkunft-entscheidung.fall.rueckblick.", was: "une valeur composée à l'exécution" },
  { praefix: "unterkunft-entscheidung.fall.suche.", was: "une valeur composée à l'exécution" },
  { praefix: "unterkunft-entscheidung.fall.wahl.", was: "une valeur composée à l'exécution" },
  { praefix: "unterkunft-entscheidung.filter.", was: "une valeur composée à l'exécution" },
  { praefix: "unterkunft-entscheidung.parameter.", was: "une valeur composée à l'exécution" },
]);

/** La vue d'ensemble : les quatre chiffres-clés, les trois panneaux, et ses
 *  DEUX gestes.
 *
 *  Les gestes ont été ancrés dans un second temps, et la raison vaut d'être
 *  écrite : une recette qui dit « cliquer la ligne d'alerte » sans pouvoir la
 *  NOMMER n'est pas jouable. Un écran se mesure par ses zones ET par ses
 *  gestes. */
export const UNTERKUNFT_UEBERSICHT_ANKER = Object.freeze([
  // Le geste : la ligne d'alerte mène à la maison concernée. Elle porte son
  // ancre dans ses DEUX états — ouvrable (role="button") ou simple texte —
  // pour que la garde « aucune ligne d'alerte muette » reste mesurable.
  "unterkunft.uebersicht.alarm",
  "unterkunft.uebersicht.nachfassen.geste", // « ⏰ Noch aktuell » : une question, pas une résiliation
  "unterkunft.uebersicht.kennzahl.fristen", // les contrats dont l'échéance approche
  "unterkunft.uebersicht.kennzahl.kapazitaet", // places occupées sur places totales
  "unterkunft.uebersicht.kennzahl.leerstand", // ce qui est payé et inhabité
  "unterkunft.uebersicht.kennzahl.miete", // le loyer du mois, tous logements
  "unterkunft.uebersicht.kennzahlen", // la rangée des quatre chiffres-clés
  "unterkunft.uebersicht.leer", // l'état vide : aucun logement enregistré
  "unterkunft.uebersicht.nachfassen", // les occupations à relancer
  "unterkunft.uebersicht.nicht-gelesen", // une des quatre listes n'est pas lue : la phrase dit laquelle
  "unterkunft.uebersicht.optimierung", // le panneau de ce qui peut être économisé
  "unterkunft.uebersicht.verluste", // coûte pour rien, loyers ouverts, échéances
]);

/** Les logements : la liste des cartes, les six gestes d'une carte, les trois
 *  gestes qui enregistrent, et la porte de création. */
export const UNTERKUNFT_HAEUSER_ANKER = Object.freeze([
  "unterkunft.haeuser", // l'écran entier
  "unterkunft.haeuser.fokus", // la ligne « ouvert depuis la vue d'ensemble »
  "unterkunft.haeuser.karte", // la carte d'un logement, une par logement
  "unterkunft.haeuser.leer", // l'état vide
  "unterkunft.haeuser.neu", // le bloc de création
  "unterkunft.haeuser.neu.anlegen", // le geste qui crée
  // LES SIX GESTES D'UNE CARTE. Ils n'existent que pour qui a le droit
  // d'écrire (A1, 03.09) : leur absence est un FAIT à mesurer, pas un manque.
  "unterkunft.haeuser.karte.aendern", // ✏️ corriger ce qui a été saisi (n°176)
  "unterkunft.haeuser.karte.einquartieren", // + loger quelqu'un
  "unterkunft.haeuser.karte.miete", // R34 · U3 : le loyer convenu, et depuis quand
  "unterkunft.haeuser.karte.aufenthalt-entfernen", // R34 : un séjour à venir se retire (pas d Auszug)
  "unterkunft.haeuser.karte.belegung-vorlaeufig", // R34 : séjour posé, pas encore relu
  "unterkunft.haeuser.karte.zahlung", // 💶 saisir un paiement (propose le RESTE, S54)
  "unterkunft.haeuser.karte.km", // 🌍 calculer la distance au chantier
  "unterkunft.haeuser.karte.status", // le statut se DÉCIDE (concept §5A)
  "unterkunft.haeuser.karte.loeschen", // supprimer, en nommant la maison (n°124)
  // ET LES TROIS GESTES QUI ÉCRIVENT VRAIMENT, dans leur formulaire.
  "unterkunft.haeuser.aendern.speichern", "unterkunft.haeuser.aendern.vertrag-gesperrt", // R35 U4″ : bail vivant — loyer / von / bis verrouillés
  "unterkunft.haeuser.belegen.speichern",
  "unterkunft.haeuser.zahlung.speichern",
]);

/** Les onglets du module (cinq, plus Woche et Baustellen-Adressen depuis le 30.10, Bedarf depuis le 31.10), par où chaque écran s'ouvre. */
export const UNTERKUNFT_SEG_ANKER = Object.freeze([
  "unterkunft.seg-entscheidung", // l'onglet Entscheidung (atterrissage, décision 51)
  "unterkunft.seg-haeuser", // l'onglet Unterkünfte
  "unterkunft.seg-uebersicht", // l'onglet Übersicht
  "unterkunft.seg-vertraege", // l'onglet Verträge & Zahlungen
  "unterkunft.seg-zuordnungen", // l'onglet Baustellen
  "unterkunft.seg-woche", // K1 30.10 : l'onglet Woche (KW für KW)
  "unterkunft.seg-adressen", // K1 30.10 : l'onglet Baustellen-Adressen (panneau central)
  "unterkunft.seg-bedarf", // r363.6 K1-UNTERKUNFT-NAVI : l'onglet Bedarf (Arbeitssicht du Unterkunft-Manager)
  "unterkunft.seg-postfach", // M2.reste-non-fait 12.11 (Wortlaut 525) : l'onglet Postfach, EN QUEUE, AUS postfach:unterkunft
]);

/** LES ANCRES INVITÉES — posées dans mes écrans par un composant d un AUTRE
 *  module, et peintes depuis mon fichier.
 *
 *  02.10 : le socle (S6) a posé la carte « Erfahrung » sur l écran de la
 *  décision. Son ancre vit donc dans mon fichier sans m appartenir. La ranger
 *  dans la liste du module aurait menti deux fois : le registre aurait promis
 *  une prise qui n est pas de lui, et la règle « chaque ancre commence par le
 *  nom du module » serait tombée. Elle est NOMMÉE ici à la place : le banc ne
 *  la compte pas pour mienne, et il ne la laisse pas passer en silence non
 *  plus. Si la carte déménage, ce nom doit sortir.
 */
export const UNTERKUNFT_GAST_ANKER = Object.freeze([
  "erfahrung.wirt",
]);
