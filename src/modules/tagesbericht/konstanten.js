// ============================================================
//  TAGESBERICHT — LES CONSTANTES COMMUNES (lot A, 24.11.2026, SUIVI 1065n).
//  Une seule liste, lue par la logique, les écrans, les styles et les bancs.
//  Les clés de statut sont CELLES DU SERVEUR (20261124210000_tagesbericht_basis.sql,
//  check de tagesbericht_tage.status) : les changer ici sans migration casse l'écriture.
//  Aucune donnée réelle : ni nom de personne, ni donnée du classeur.
// ============================================================

/** L'interrupteur du module : read_from["tagesbericht:modul"] === "an". Absent = AUS. */
export const TAGESBERICHT_SCHALTER = "tagesbericht:modul";

/** Le statut d'un jour : clé du serveur → libellé (celui du classeur). */
export const STATUS = Object.freeze([
  { key: "buero", label: "Büro" },
  { key: "einsatz", label: "Einsatz" },
  { key: "aussendienst", label: "Außendienst" },
  { key: "bereitschaft", label: "Bereitschaft" },
  { key: "schulung", label: "Schulung" },
  { key: "homeoffice", label: "Homeoffice" },
  { key: "urlaub", label: "Urlaub" },
  { key: "krank", label: "Krank" },
  { key: "frei", label: "Frei" },
  { key: "feiertag", label: "Feiertag" },
]);
export const STATUS_KEYS = Object.freeze(STATUS.map((s) => s.key));
export const statusLabel = (key) => (STATUS.find((s) => s.key === key) || { label: "" }).label;

/** Un jour à ces statuts compte comme saisi même sans texte (« rien à raconter »). */
export const STATUS_OHNE_BERICHT = Object.freeze(["urlaub", "krank", "frei"]);
/** Un remplaçant ne voit JAMAIS ces statuts d'un collègue : il voit « abwesend ». */
export const STATUS_PRIVAT = Object.freeze(["krank"]);

/** L'heure standard du bureau quand le serveur n'en rend pas (comme le classeur). */
export const STANDARDZEIT = Object.freeze({ von: "09:00", bis: "17:30" });
/** Les heures proposées : de 05:00 à 23:00, au quart d'heure (comme le classeur). */
export const ZEIT_VON_MIN = "05:00";
export const ZEIT_BIS_MAX = "23:00";
export const ZEIT_RASTER_MIN = 15;

/** Un jour écrit plus de N jours après sa date est « nachgetragen » (serveur : 7). */
export const NACHTRAG_TAGE = 7;
/** Les jours fériés suivent ce Land (comme le classeur : Rheinland-Pfalz). */
export const FEIERTAG_LAND = "RP";
/** Longueur maximale d'un champ (serveur : 20000 ; ordre du propriétaire 24.11 : saisie riche, texte avec petite syntaxe, jamais d'HTML). */
export const TEXT_MAX = 20000;
/** Période maximale d'une lecture (serveur : 400 jours). */
export const ZEITRAUM_MAX_TAGE = 400;

/** Les trois champs d'une tâche, dans l'ordre du classeur. */
export const FELDER = Object.freeze([
  { key: "erledigt", label: "Erledigt — was genau? Ergebnis?", hinweis: "Pro Thema konkret, mit Bezug und Ergebnis" },
  { key: "geplant", label: "Geplante Tätigkeiten", hinweis: "Was steht als Nächstes an? Bis wann?" },
  { key: "zielbezug", label: "Zielbezug & Hindernisse", hinweis: "Beitrag zu den Abteilungszielen · Was blockiert?" },
]);

/** Les couleurs de registre (celles du classeur). La valeur est un JETON de style, jamais un hex :
 *  src/styles/tagesbericht.js le traduit en couleur, clair et sombre. */
export const REGISTERFARBEN = Object.freeze([
  { key: "tuerkisblau", label: "Türkisblau" },
  { key: "bernstein", label: "Bernstein" },
  { key: "kupfer", label: "Kupfer" },
  { key: "rubin", label: "Rubin" },
  { key: "magenta", label: "Magenta" },
  { key: "amethyst", label: "Amethyst" },
  { key: "saphir", label: "Saphir" },
  { key: "smaragd", label: "Smaragd" },
  { key: "olivgruen", label: "Olivgrün" },
  { key: "himbeere", label: "Himbeere" },
  { key: "bronze", label: "Bronze" },
  { key: "schiefer", label: "Schiefer" },
]);

/** Les vues du rapport. */
export const ANSICHTEN = Object.freeze(["jahr", "monat", "kw", "tag"]);

/** Le leitmotiv de la Geschäftsführung (bandeau ; modifiable plus tard). */
export const LEITSATZ = "Ich werde Gespräche führen, bis wir gemeinsam unsere Ziele erreichen.";

// ---- B · Dialog (étape B, clé tagesbericht:dialog — 20261125220000_tagesbericht_dialog.sql) ----
/** La clé propre du dialogue : read_from["tagesbericht:dialog"] === "an", EN PLUS de tagesbericht:modul. Absente = AUS. */
export const DIALOG_SCHALTER = "tagesbericht:dialog";
/** Bornes du serveur (mêmes messages au serveur et en démo). */
export const DIALOG_TEXT_MAX = 2000;
export const DIALOG_NOTIZ_MAX = 280;
export const DIALOG_KORREKTUR_MIN = 15;
export const DIALOG_PUNKTE_MAX = 10;
export const DIALOG_PUNKT_ZURUECK_TAGE = 30;
export const DIALOG_VORAUS_TAGE = 14;
/** Période maximale d'une lecture du dialogue (serveur : 62 jours). */
export const DIALOG_ZEITRAUM_MAX_TAGE = 62;
/** Les arts d'un message de fil, et leur libellé. */
export const DIALOG_ARTEN = Object.freeze({
  rueckmeldung: "Rückmeldung", antwort: "Antwort", stellungnahme: "Stellungnahme", anliegen: "Braucht GF",
});
/** Les états d'une Weitergabe (verfallen est calculé, jamais écrit). */
export const WEITERGABE_STATUS = Object.freeze({
  angeboten: "angeboten", angenommen: "angenommen", abgelehnt: "abgelehnt", zurueckgezogen: "zurückgezogen", verfallen: "verfallen",
});
