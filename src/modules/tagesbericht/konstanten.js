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

// ---- A+2 · Datenschutz (fiche TB.2 FICHE 2, clé tagesbericht:datenschutz) ----
/** La Fassung du Datenschutzhinweis PAR DÉFAUT. A+2b (20261125330000) : la Fassung en vigueur vient du serveur
 *  (tagesbericht_hinweis_fassung() lit tagesbericht_hinweis_angaben.fassung ; sans ligne = 1 = cette constante). Le
 *  client confirme la Fassung que le SERVEUR rend (Angaben, sinon Hinweis.aktuell) ; celle-ci ne sert qu'à défaut.
 *  Chaque changement d'un texte complet = une Fassung neuve = la carte revient chez chacun. */
export const HINWEIS_FASSUNG = 1;
/** A+2b r2 (verdict k97p, tranché par TB.2) : la version du TEXTE (HINWEIS_TEXT ci-dessous). La Fassung EFFECTIVE est le
 *  couple (fassung en base, HINWEIS_TEXT_FASSUNG) : une hausse de l'un OU de l'autre rend la carte due chez chacun, et
 *  « Verstanden » envoie et fait stocker le couple. Un lot qui change HINWEIS_TEXT (ex. la mention G2, décision n° 6 du
 *  propriétaire) monte cette constante ET, dans le même lot, une migration qui recrée tagesbericht_hinweis_textfassung()
 *  à la même valeur (banc hinweis-angaben-pglite ⑧bis) ; ordre de déploiement (A3) : le client d'abord, puis la
 *  migration du texte. */
export const HINWEIS_TEXT_FASSUNG = 1;
/** Le titre de la carte. */
export const HINWEIS_TITEL = "Datenschutzhinweis zum Tagesbericht";
/** Le texte (Art. 13 DSGVO), en TEXTE NU — jamais de HTML : un paragraphe par bloc séparé d'une ligne vide, chacun
 *  « Kopf: Text ». Les crochets sont des TROUS VISIBLES que la Geschäftsführung remplit (responsable, prestataire IA
 *  et contrat Art. 28, contrôle des bases légales, signature) : la clé ne passe pas « an » avant (décision du
 *  propriétaire 25.11). A+2b : la GF les remplit DANS L'APP (Tagesberichte Team · Stamm, HinweisAngaben.jsx) ;
 *  hinweisAngaben.js (hinweisTextMit) pose ses valeurs dans ce texte, un champ vide garde son trou. Aucun nom de personne. Le QM et la vue « Tagesbericht · Stand » y sont nommés (risque de la
 *  fiche : le texte d'hier ne les nommait pas). */
export const HINWEIS_TEXT = [
  "Verantwortlich: [Unternehmen, Anschrift, Kontakt — von der Geschäftsführung einzutragen].",
  "Wozu: Der Tagesbericht dokumentiert deine Büroarbeit je Funktion und Aufgabe (Erledigt, Geplant, Zielbezug & Hindernisse), "
    + "deinen Tagesstatus und deine Uhrzeiten. Er dient der Abstimmung im Büro, der Planung und der Vertretung. "
    + "Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Durchführung des Arbeitsverhältnisses); für den Status „Krank“ "
    + "Art. 9 Abs. 2 lit. b DSGVO [Rechtsgrundlagen von der Geschäftsführung prüfen lassen]. "
    + "Die Stunden gehen in keine Lohnabrechnung.",
  "Wer sieht was: Du siehst deinen ganzen Bericht. Die Geschäftsführung und die Administration lesen alle Berichte. "
    + "Qualitätsmanagement, Geschäftsführung und Administration sehen außerdem in der Ansicht „Tagesbericht · Stand“ "
    + "(sobald sie eingeschaltet ist), an welchen Tagen dein Bericht noch fehlt — nur das Datum, nie Text, Status oder "
    + "Uhrzeit — und können dich daran erinnern. Wer deine Funktion vertritt, sieht nur, an welchen Tagen sie zu "
    + "vertreten ist — nie den Grund. Es gibt keine Weitergabe an Dritte außerhalb des Unternehmens, außer wie unten "
    + "zur KI beschrieben.",
  "Wie lange: Berichte (Texte, Status, Uhrzeiten, Änderungsvermerke) und Erinnerungen bis zum Ende des dritten "
    + "Kalenderjahres nach dem Berichtstag, danach werden sie gelöscht. Entwürfe auf deinem Gerät höchstens 14 Tage; "
    + "beim Abmelden werden sie sofort gelöscht. Vorschläge, die du nicht übernimmst, 90 Tage. Wenn du einen Text "
    + "änderst, wird der alte Text nicht aufbewahrt — nur, dass er geändert wurde.",
  "KI: Josan, der Assistent der App, kann dir einen Entwurf oder eine Formulierung vorschlagen. Dafür kann der "
    + "betreffende Text an das Sprachmodell eines Dienstleisters übermittelt werden [Anbieter und Vertrag nach "
    + "Art. 28 DSGVO — von der Geschäftsführung einzutragen]. Josan schlägt nur vor: Nichts wird ohne deine "
    + "Bestätigung übernommen. Status und Uhrzeiten setzt die KI nie, Lohndaten werden nie übermittelt. Es gibt keine "
    + "automatisierte Entscheidung über dich (Art. 22 DSGVO).",
  "Deine Rechte: Auskunft (Art. 15) — unter „Meine Daten“; Berichtigung (Art. 16) — du änderst deinen Bericht "
    + "selbst; Löschung (Art. 17) — „Verlauf schwärzen“ unter „Meine Daten“ oder Antrag an die Geschäftsführung; "
    + "Einschränkung (Art. 18); Datenübertragbarkeit (Art. 20) — „Als Datei herunterladen“; Widerspruch (Art. 21). "
    + "Beschwerde bei der Aufsichtsbehörde (Art. 77): Der Landesbeauftragte für den Datenschutz und die "
    + "Informationsfreiheit Rheinland-Pfalz.",
  "[Unterschrift der Geschäftsführung und Datum — von der Geschäftsführung einzutragen]",
].join("\n\n");
/** Les durées de conservation (§0 Q5) : textes jusqu'à la fin de la 3e année ; propositions non reprises ;
 *  brouillons sur l'appareil (entwurfAblage.js, ENTWURF_TAGE). */
export const AUFBEWAHRUNG = Object.freeze({ textJahre: 3, vorschlagTage: 90, entwurfTage: 14 });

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
