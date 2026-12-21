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
/** train11 (demande de la propriétaire, 27.11.2026) : « Schulung » compte aussi comme SAISI sans texte — le statut
 *  suffit, aucune tâche n'est exigée. Règle de tous (clé design ou non) : logic.js tagErfasst la lit. Pas d'effet sur
 *  l'heure (une Schulung a ses heures : STATUS_OHNE_BERICHT reste la liste « sans heure »). */
export const STATUS_ERFASST_OHNE_TEXT = Object.freeze([...STATUS_OHNE_BERICHT, "schulung"]);
/** train11 : un jour à ces statuts n'est pas un jour de bureau — sous la clé design, Mein › Tag replie les zones de
 *  saisie (rien n'est effacé, un lien les rouvre). « Frei » n'y est pas (ordre : Urlaub, Krank, Schulung + Feiertag). */
export const STATUS_KEIN_ARBEITSTAG = Object.freeze(["urlaub", "krank", "schulung", "feiertag"]);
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
 *  migration du texte. Textfassung 2 (20261125400000) : le texte complet avec Wiederkehrende Aufgaben, Ziele,
 *  Zielgespräch, Vorschlag aus dem Cockpit et Abläufe, et le Widerspruch du Vorschlag sous « Deine Rechte ».
 *  20261125420000 (correctif (a), R1) : la phrase Aufbewahrung des Abläufe dit ce que 410000 + 420000 effacent (dossier
 *  et tâches de ses étapes) et ce qui reste (Verlauf de la App) — Textfassung RESTE 2 : 400000 n'est posée nulle part,
 *  le texte v2 n'a jamais été montré. 20261125430000 (G2c, R1 du verdict de 420000) : la même phrase dit que le Verlauf,
 *  et les rappels du Ablauf partent avec lui, la fin = sa dernière Bearbeitung (NIT2, comme le SQL), les avis gardent
 *  leur règle (6 mois, au plus 8 ; décision M8 : hors de l'autorisation « Verlauf 3 ans »), et ce qui peut rester (le
 *  rappel groupé : ce qu'il nomme (NIT10) ; 8 mois au plus dans la table, sans délai s'il est tombé dans le journal KV,
 *  verdict k97p de P2B R1) — Textfassung RESTE 2, même raison. Textfassung 3 (20261126210000, validée par la
 *  propriétaire le 26.11, docs/tagesbericht/ART13-TEXTFASSUNG-3.md) : « Wozu », « Wiederkehrende Aufgaben » et « Ziele »
 *  disent l'Aufgabe compacte (tagesbericht:kompakt) « je nach Einstellung » et le Geplant du jour — valable clé AN ET
 *  AUS, donc aucune bascule par clé. Textfassung 4 (20261126240000, validée par la propriétaire le 26.11) : un
 *  paragraphe neuf « Übergabe und Rückgabe » après « Wer sieht was » (Übergabe-Notiz, « Gelesen und übernommen »,
 *  Rückgabe-Notiz : 20261126230000), et la Vertretung voit aussi la Übergabe-Notiz — « je nach Einstellung » par
 *  « Sobald diese Funktionen eingeschaltet sind » : aucune bascule par clé. Textfassung 5 (20261128301000, décision de
 *  la propriétaire du 28.11) : un paragraphe neuf « Anhänge » après « Übergabe und Rückgabe » (quoi, pourquoi, qui lit,
 *  conservation comme le Bericht, « Entfernen » = effacement immédiat et définitif, Art. 17 : 20261128300000) — « Sobald
 *  diese Funktion eingeschaltet ist » : aucune bascule par clé. Textfassung 5, correction DSGVO2 (20261128413000, ordres de
 *  la propriétaire et du coordinateur du 28.11, AVANT toute confirmation : la clé tagesbericht:datenschutz est AUS,
 *  personne n'a vu ni confirmé la v5, et une confirmation ne stocke que les deux numéros) : le texte ne nomme plus
 *  ces champs retirés (Wozu, Ziele, Zielgespräch : ordre de la propriétaire, ne jamais les réintroduire) ; le Vermerk
 *  d'un Anhang entfernt dit « ohne Person — wann, wie viele Bytes, welche Art ; nie wer » (20261128411000). La
 *  Textfassung RESTE 5 (m9-art13-v5r2.test.js). */
export const HINWEIS_TEXT_FASSUNG = 5;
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
  "Wozu: Der Tagesbericht dokumentiert deine Büroarbeit je Funktion und Aufgabe (Erledigt; je nach Einstellung auch "
    + "Geplant je Aufgabe), was du für den Tag geplant hast („Geplant“ für den ganzen Tag), "
    + "deinen Tagesstatus und deine Uhrzeiten. Er dient der Abstimmung im Büro, der Planung und der Vertretung. "
    + "Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Durchführung des Arbeitsverhältnisses); für den Status „Krank“ "
    + "Art. 9 Abs. 2 lit. b DSGVO [Rechtsgrundlagen von der Geschäftsführung prüfen lassen]. "
    + "Die Stunden gehen in keine Lohnabrechnung.",
  "Wer sieht was: Du siehst deinen ganzen Bericht. Die Geschäftsführung und die Administration lesen alle Berichte. "
    + "Qualitätsmanagement, Geschäftsführung und Administration sehen außerdem in der Ansicht „Tagesbericht · Stand“ "
    + "(sobald sie eingeschaltet ist), an welchen Tagen dein Bericht noch fehlt — nur das Datum, nie Text, Status oder "
    + "Uhrzeit — und können dich daran erinnern. Wer deine Funktion vertritt, sieht, an welchen Tagen sie "
    + "zu vertreten ist, und deine Übergabe-Notiz — nie den Grund. Es gibt keine Weitergabe an Dritte außerhalb des Unternehmens, außer wie unten "
    + "zur KI beschrieben.",
  "Übergabe und Rückgabe: Sobald diese Funktionen eingeschaltet sind, kannst du für deine Vertretung eine "
    + "Übergabe-Notiz schreiben, die sie, die Geschäftsführung und die Administration lesen; wer dich vertritt, "
    + "bestätigt sie mit „Gelesen und übernommen“ (gespeichert wird, wer welche Fassung wann gelesen hat; du siehst "
    + "nur das Datum, die Geschäftsführung und die Administration sehen es je Funktion, ohne Person) und kann dir bei "
    + "deiner Rückkehr eine Rückgabe-Notiz von höchstens 500 Zeichen schreiben, die nur du liest, ohne Namen der "
    + "verfassenden Person. Nenne in diesen Notizen keinen Grund der Abwesenheit; sie stehen in „Meine Daten“ der "
    + "verfassenden Person und werden bis zum Ende des dritten Kalenderjahres nach dem letzten Tag der Abwesenheit "
    + "aufbewahrt; Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.",
  "Anhänge: Sobald diese Funktion eingeschaltet ist, kannst du an deinen Bericht eines Tages Dateien anhängen (PDF, "
    + "Foto, Word oder Excel; höchstens 10 MB je Datei und 10 je Tag). Gespeichert werden die Datei, ihr Name, Typ und "
    + "Größe und wann sie angehängt wurde. Sie dienen wie dein Bericht der Dokumentation deiner Büroarbeit und der "
    + "Abstimmung im Büro. Lesen können sie du, die Geschäftsführung und die Administration; wer dich vertritt, sieht "
    + "sie nie. Sie stehen in „Meine Daten“. Aufbewahrung: wie dein Bericht, bis zum Ende des dritten Kalenderjahres "
    + "nach dem Berichtstag; danach werden Datei und Angaben gelöscht. Mit „Entfernen“ kannst du einen Anhang jederzeit "
    + "zurückziehen: Datei und Angaben werden sofort und endgültig gelöscht (Art. 17 DSGVO); es bleibt nur ein Vermerk "
    + "ohne Inhalt und ohne Person — wann, wie viele Bytes und welche Art von Löschung, nie wer und nie der Dateiname. "
    + "Rechtsgrundlage: wie oben, "
    + "Art. 6 Abs. 1 lit. b DSGVO.",
  "Wie lange: Berichte (Texte, Status, Uhrzeiten, Änderungsvermerke) und Erinnerungen bis zum Ende des dritten "
    + "Kalenderjahres nach dem Berichtstag, danach werden sie gelöscht. Entwürfe auf deinem Gerät höchstens 14 Tage; "
    + "beim Abmelden werden sie sofort gelöscht. Vorschläge, die du nicht übernimmst, 90 Tage. Wenn du einen Text "
    + "änderst, wird der alte Text nicht aufbewahrt — nur, dass er geändert wurde.",
  "KI: Josan, der Assistent der App, kann dir einen Entwurf oder eine Formulierung vorschlagen. Dafür kann der "
    + "betreffende Text an das Sprachmodell eines Dienstleisters übermittelt werden [Anbieter und Vertrag nach "
    + "Art. 28 DSGVO — von der Geschäftsführung einzutragen]. Josan schlägt nur vor: Nichts wird ohne deine "
    + "Bestätigung übernommen. Status und Uhrzeiten setzt die KI nie, Lohndaten werden nie übermittelt. Es gibt keine "
    + "automatisierte Entscheidung über dich (Art. 22 DSGVO).",
  "Wiederkehrende Aufgaben: Sobald diese Funktion eingeschaltet ist, sucht die App in den Texten „Erledigt“ und "
    + "„Geplant“ einer Aufgabe der letzten 28 Tage nach Texten, die in einer Funktion an mindestens drei verschiedenen "
    + "Tagen vorkommen, und schlägt sie der Geschäftsführung als feste Aufgabe dieser Funktion vor. Das „Geplant“ für "
    + "den ganzen Tag gehört zu keiner Funktion und wird dafür nicht ausgewertet. Ausgewertet wird nur je "
    + "Funktion, nie je Person: Ein Vorschlag nennt keine Person und keinen Verfasser; stammt ein Text von weniger als "
    + "zwei Personen, zeigt er weder Tage noch Anzahl. Texte mit Beträgen oder Namen werden nie vorgeschlagen. Die "
    + "Vorschläge sehen nur die Geschäftsführung und die Administration; sie übernehmen einen Vorschlag als Aufgabe "
    + "oder lehnen ihn mit Grund ab. Gespeichert wird nur diese Entscheidung — mit Funktion, Grund und einem Prüfwert "
    + "des Textes, nie dem Text selbst und nie einer Person; sie wird nicht gelöscht, damit ein abgelehnter Vorschlag "
    + "nicht wiederkommt. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.",
  "Ziele: Sobald diese Funktion eingeschaltet ist, dienen Ziele der Steuerung der Arbeit und der Unterstützung, nicht "
    + "der Leistungsbeurteilung einzelner Personen. Die Geschäftsführung und die Administration setzen je Funktion und "
    + "Kalenderquartal ein Funktionsziel; Messpunkte tragen sie oder wer die Funktion innehat ein. Ein Entwicklungsziel "
    + "wird mit dir vereinbart und von der Geschäftsführung oder der Administration festgehalten; es hat kein Ergebnis "
    + "und keine Kennzahl, seinen Stand führst nur du, und lesen können es nur du, die Geschäftsführung und die "
    + "Administration. Die Geschäftsführung und die Administration "
    + "sehen Zählungen nur je Funktion und je ganzem Quartal, nie je Person; schreiben in einer Funktion weniger als "
    + "zwei Personen, erscheint keine eigene Zahl. Es gibt keine "
    + "Skala, keine Note, keine Rangfolge, keinen Vergleich zwischen Personen und keinen Bezug zur Vergütung. "
    + "Aufbewahrung: Ziele mit Meilensteinen und Messpunkten bis zum Ende des "
    + "dritten Kalenderjahres nach dem Ende ihres Zeitraums — ein Ziel, auf das ein noch aufbewahrter Bericht, ein noch "
    + "aufbewahrtes Ziel oder ein noch aufbewahrtes Zielgespräch verweist, bleibt so lange wie dieses. "
    + "Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.",
  "Zielgespräch: Sobald diese Funktion eingeschaltet ist, kann die Geschäftsführung mit dir ein Zielgespräch planen — "
    + "zur Unterstützung und gemeinsamen Planung, nicht zur Leistungsbeurteilung. Deine Vorbereitung (eigene Ziele, "
    + "„Meine Punkte“) bleibt privat, bis du sie für das Gespräch freigibst. Das Protokoll schreibt die "
    + "Geschäftsführung in fester Form (Rückblick, Unterstützung, Entwicklungsziele, Vereinbarungen) — "
    + "ohne Zahl, Note, Skala, Rangfolge oder Bezug zu einer Prämie. Du siehst es nach dem Abschluss und kannst es "
    + "innerhalb von 14 Tagen bestätigen — erst dann entstehen die vereinbarten Entwicklungsziele — oder eine "
    + "Stellungnahme schreiben, die unverändert angehängt bleibt. Ohne Antwort gilt es als „nicht bestätigt“, ohne "
    + "Folgen. Die Administration kann die Gespräche lesen. Die Geschäftsführung und die Administration sehen in einer "
    + "Übersicht je Person das letzte und das nächste Datum und den Stand — keine Zahl. Benachrichtigungen nennen "
    + "keinen Inhalt. Aufbewahrung: bis zum Ende des dritten Kalenderjahres nach dem Tag des Gesprächs, mit "
    + "Vorbereitung, Protokoll und Stellungnahme. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.",
  "Vorschlag aus dem Cockpit: Sobald diese Funktion eingeschaltet ist, kann dir die App beim Schreiben deines "
    + "Berichts einen Vorschlag zeigen, nur aus deinen eigenen Spuren: dein letzter Tag mit „Geplant“ (höchstens 14 "
    + "Tage zurück), die Zahl deiner eigenen Vorgänge des Tages im Verlauf der App (nur Anzahl und Art des Vorgangs aus "
    + "einer festen Liste — nie Inhalte, Namen oder Uhrzeiten, nie Lohn, Urlaub, Abwesenheit oder Zeiten) und die Zahl "
    + "deiner an dem Tag erledigten Josan-Aufträge. Das gilt nur für heute und die sieben Tage davor; an einem Tag mit "
    + "Status Urlaub, Krank oder Frei wird nichts gelesen. Der Vorschlag wird nur gezeigt: Nichts wird ohne deine "
    + "Bestätigung übernommen. Er folgt festen Regeln; kein Text geht an ein Sprachmodell. Nur du siehst den "
    + "Vorschlag; die Geschäftsführung und die Administration sehen weder den Vorschlag noch die Zahlen noch die Marke "
    + "„aus Vorschlag“. Gespeichert werden nur diese Marke an deinem Eintrag (sie wird mit dem Bericht gelöscht) und, "
    + "wenn du den Vorschlag abschaltest, diese Einstellung, bis du sie änderst. Mit „Vorschlag abschalten“ "
    + "widersprichst du (Art. 21 DSGVO): Dann wird für deinen Bericht nichts mehr aus dem Cockpit gelesen. "
    + "Rechtsgrundlage: wie von der Geschäftsführung oben unter „Wozu“ zu den Rechtsgrundlagen angegeben.",
  "Abläufe: Sobald diese Funktion eingeschaltet ist, kann die Geschäftsführung einen Ablauf über mehrere Funktionen "
    + "starten, zum Beispiel einen Monatsabschluss. Jeder Schritt wird eine Aufgabe bei der Person, die die Funktion an "
    + "diesem Tag trägt — auch bei einer Vertretung. Wer seinen Schritt erledigt, meldet das und gibt an die nächste "
    + "Funktion weiter; dabei wird festgehalten, wer weitergegeben hat. Wer in einem Ablauf seinen Schritt weitergibt, "
    + "sieht, wer die nächste Funktion heute trägt (auch eine Vertretung); ein Grund wird nie angezeigt. Die "
    + "Geschäftsführung und die Administration sehen die Träger der Funktionen ihrer Abläufe, höchstens sieben Tage "
    + "zurück und voraus. Ein Ablauf liest keine Lohndaten und verweist auf keine. Aufbewahrung: bis zum Ende des "
    + "dritten Kalenderjahres nach der letzten Bearbeitung des Ablaufs oder einer seiner Aufgaben; danach werden die "
    + "Angaben zum Ablauf, die Aufgaben seiner Schritte, die Einträge im Verlauf der App zu diesem Ablauf und seinen "
    + "Aufgaben und die Erinnerungen an diese Aufgaben gelöscht. Benachrichtigungen zu einem Ablauf und seinen Aufgaben "
    + "sowie die Einträge in der Verlaufstabelle der App löscht die App nach sechs Monaten, spätestens nach acht. "
    + "Bleiben kann nur eine Sammel-Erinnerung im Verlauf, die zugleich andere Aufgaben nennt; sie nennt die Kennung "
    + "der Aufgabe (mit dem Anlass des Ablaufs), wer die Erinnerung ausgelöst hat, und den Tag. In der Verlaufstabelle "
    + "wird sie spätestens nach acht Monaten gelöscht; liegt sie ausnahmsweise im älteren Verlaufsspeicher der App, "
    + "wird sie dort nicht nach einer festen Frist gelöscht. "
    + "Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.",
  "Deine Rechte: Auskunft (Art. 15) — unter „Meine Daten“; Berichtigung (Art. 16) — du änderst deinen Bericht "
    + "selbst; Löschung (Art. 17) — „Verlauf schwärzen“ unter „Meine Daten“ oder Antrag an die Geschäftsführung; "
    + "Einschränkung (Art. 18); Datenübertragbarkeit (Art. 20) — „Als Datei herunterladen“; Widerspruch (Art. 21), "
    + "beim Vorschlag aus dem Cockpit mit „Vorschlag abschalten“. "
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
