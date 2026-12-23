// ============================================================
//  fix:klartext_1223 (23.12.2026, section G point 13 de DEMANDES-CHEF-1223) — AUCUN MOT D'INFORMATIQUE SOUS LES YEUX DU BUREAU.
//  « Server », « Kennung », « Cache », « JSON », « Browser », « Durchlauf » : personne au bureau ne dit ça. Une table, texte exact → phrase qui dit
//  quoi, où, et qui fait quoi maintenant. Appliquée au seul endroit où passe tout texte de l'app : tt() et ttSatz() (src/i18n.js).
//  AUS (clé absente ou ≠ « an ») : klartext(s) === s, toujours. Un texte hors de la table ne coûte qu'une recherche dans une Map.
//  Les écrans du Zwilling ne sont pas ici : leur liste est dans la fiche de C2-NICHT-GELESEN (compte 4). « Fassung » d'un document et « Share-ID » restent : le bureau les dit.
//  PUR. Fiche : docs/schalter/fix-klartext-1223.md
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const KLARTEXT_1223 = "fix:klartext_1223";
export const KLARTEXT = new Map(Object.entries({
  // Verbindung und Speichern
  "Keine Verbindung zum Server": "Keine Verbindung",
  "Eingabe vom Server abgelehnt": "Eingabe nicht angenommen",
  "Eingaben vom Server abgelehnt": "Eingaben nicht angenommen",
  "Vom Server abgelehnt": "Nicht angenommen",
  "Vom Server gelesen.": "Gerade frisch gelesen.",
  "vom Server bestätigt": "gespeichert und bestätigt",
  "am Server": "laufen immer",
  "Am Server steht seit": "Gespeichert ist seit",
  "Am Server steht": "Gespeichert ist",
  "Vom Server noch nicht bestätigt: die Unterschrift liegt auf diesem Gerät und wird automatisch gesendet. Die Uhrzeit ist die Ihrer Unterschrift.": "Noch nicht gesendet: Die Unterschrift liegt auf diesem Gerät und geht von allein hinaus, sobald es Verbindung hat. Die Uhrzeit bleibt die Ihrer Unterschrift.",
  "Die Erfassungen jetzt an den Server übertragen.": "Die Eingaben von diesem Gerät jetzt senden.",
  "Schicht ist auf dem Server noch nicht gespeichert": "Schicht ist noch nicht gespeichert",
  "Schichten sind auf dem Server noch nicht gespeichert": "Schichten sind noch nicht gespeichert",
  "AZK-Aufbau NICHT gespeichert — der Server hat die Änderung nicht übernommen. Bitte Admin informieren.": "Der Aufbau des Arbeitszeitkontos ist NICHT gespeichert. Bitte die Administration informieren.",
  "Bitte erneut zurückgeben — der Server hat diese Rückgabe nie erhalten.": "Bitte noch einmal zurückgeben: Diese Rückgabe ist nicht angekommen.",
  "Server noch nicht zurückgesetzt — bitte melden": "Noch nicht überall zurückgesetzt. Bitte der Administration melden.",
  "Einladung an den E-Mail-Server übergeben. Bitte auch den Spam-Ordner prüfen.": "Die Einladung ist per E-Mail unterwegs. Bitte auch im Spam-Ordner nachsehen.",
  "Unterwegs · Vor Ort · Feierabend — vom Mitarbeiter gemeldet, vom Server mit Uhrzeit versehen.": "Unterwegs · Vor Ort · Feierabend: Der Mitarbeiter meldet es, die App schreibt die Uhrzeit dazu.",
  "Vom Server vorbereitet": "Von der App vorbereitet",
  "Mit der Unterschrift wird diese Fassung eingefroren. Datum und Uhrzeit setzt der Server.": "Mit der Unterschrift lässt sich diese Fassung nicht mehr ändern. Datum und Uhrzeit setzt die App.",
  "Nur lesen — dein Profil darf die Stundensätze sehen, aber nicht ändern. Die Felder sind gesperrt, weil der Server jede Eingabe hier ablehnen würde.": "Nur lesen: Dein Profil darf die Stundensätze sehen, aber nicht ändern.",
  // Konten und Rechte
  "Am Server ist dieses Konto mit keiner Personalakte verknüpft (Glocke, eigene Daten).": "Dieses Konto gehört noch zu keiner Personalakte. Die Person sieht deshalb keine eigenen Daten und bekommt keine Meldungen.",
  "die Personalakte ist am Server noch nicht angelegt; die Verknüpfung folgt, sobald sie dort ankommt.": "Die Personalakte wird noch angelegt. Danach wird das Konto von allein damit verbunden.",
  "Der Server lehnt dieses Passwort als zu schwach ab — bitte ein längeres Passwort mit Buchstaben, Ziffern und Zeichen wählen.": "Dieses Passwort ist zu schwach. Bitte ein längeres wählen, mit Buchstaben, Ziffern und Zeichen.",
  "Standard aus dem Code (Server-Tabelle nicht geladen) — Änderungen erst nach dem Laden möglich.": "Gezeigt sind die üblichen Rechte: Die eingestellten sind noch nicht gelesen. Ändern geht erst danach.",
  "Server-Tabelle nicht geladen": "Die eingestellten Rechte sind nicht gelesen",
  "Ohne Serverprüfung: ein Entzug blendet nur die Oberfläche aus.": "Achtung: Wer dieses Recht verliert, sieht nur den Knopf nicht mehr. Gesperrt ist die Sache damit noch nicht.",
  "bitte unten begründen (für Teamleitung/GF/Administrator sichtbar).": "bitte unten begründen (sichtbar für Teamleitung, Geschäftsführung und Administration).",
  "Diese Kennung steht nicht in den Stammdaten — Name und Benachrichtigungen fehlen.": "Diese Person steht nicht in den Stammdaten. Deshalb fehlt der Name, und sie bekommt keine Meldung.",
  "Unterkunft freigegeben — Mitarbeiter-ID fehlt": "Unterkunft freigegeben. Die Person ist in den Stammdaten nicht zu finden.",
  "Nicht zugeordnet — gleicher Name, ohne Mitarbeiter-ID": "Nicht zugeordnet: Der Name passt, aber die Person ist nicht eindeutig",
  "Diese Einträge werden weder bezahlt noch abgezogen, bis die Mitarbeiter-ID gesetzt ist.": "Diese Einträge zählen erst, wenn sie einer Person zugeordnet sind.",
  // Gerät und Browser
  "App-Cache leeren und neu laden?": "Die App auf diesem Gerät neu laden?",
  "App-Cache leeren & neu laden": "App neu laden",
  "Deine Daten in der Datenbank bleiben erhalten.": "Deine Daten bleiben erhalten.",
  "Der App-Cache ist nicht zugänglich — nichts gelöscht, die Seite wurde nicht neu geladen.": "Neu laden ging nicht. Es wurde nichts gelöscht.",
  "Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "Der Speicher auf diesem Gerät ist voll. An deinem Passwort liegt es NICHT. Bitte die Administration informieren.",
  "Im Browser blockiert": "Auf diesem Gerät ausgeschaltet",
  "Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.": "Meldungen sind auf diesem Gerät ausgeschaltet. Bitte in den Einstellungen des Geräts für diese Seite erlauben.",
  "Im Browser blockiert — in den Browser-Einstellungen erlauben.": "Auf diesem Gerät ausgeschaltet. Bitte in den Einstellungen des Geräts für diese Seite erlauben.",
  "Kopieren ist in diesem Browser nicht möglich.": "Kopieren geht auf diesem Gerät nicht. Bitte den Text von Hand markieren.",
  "Überwachung ohne offenen Browser": "Was die App auch ohne euch prüft",
  "Was läuft ohne offenen Browser?": "Was läuft, wenn niemand die App offen hat?",
  "nur mit offenem Browser": "nur, wenn jemand die App offen hat",
  "Am Server geprüft, auch ohne offenen Browser": "Wird immer geprüft, auch wenn niemand die App offen hat",
  "Bereich nach dem Namen des Server-Jobs. Ob ein Job wirklich läuft, sagt nur seine letzte Ausführung.": "Ob eine Prüfung wirklich läuft, zeigt nur der Zeitpunkt, an dem sie zuletzt lief.",
  // Dateien
  "FÜHRERSCHEIN-DATENBANK": "FÜHRERSCHEINE",
  "Rechnungsausgang-Datenbank entfernen?": "Die geladene Liste der Ausgangsrechnungen entfernen?",
  "Dieser Schritt ist unwiderruflich — die Datenbank muss neu hochgeladen werden.": "Das lässt sich nicht zurücknehmen. Danach muss die Liste neu hochgeladen werden.",
  "JSON-Manifest mit Prüfsummen und PDF-Fassung herunterladen": "Verzeichnis der Nachweise herunterladen, dazu das PDF",
  "Das Manifest ist gespeichert; die PDF-Fassung konnte nicht erzeugt werden.": "Das Verzeichnis ist gespeichert. Das PDF ließ sich nicht erstellen.",
  "Die Nachweise des Kastens im Zeitraum mit Prüfsummen, Deckung und Mängelverzeichnis zusammenstellen": "Alle Nachweise dieser Baustelle im Zeitraum zusammenstellen, mit einer Liste, was fehlt",
  "Die verfügbaren Nachweise dieser Akte mit ihren Prüfsummen und einem Mängelverzeichnis zusammenstellen — als PDF zum Lesen und als Manifest (JSON) zum Nachrechnen": "Alle Nachweise dieser Akte zusammenstellen, mit einer Liste, was fehlt: als PDF zum Lesen und als Datei zum Nachprüfen",
  "Kein gültiges JSON": "Diese Datei ist kein Leistungsverzeichnis, das die App lesen kann",
  "LV importieren (JSON)": "Leistungsverzeichnis einlesen",
  "JSON-Datei(en) wählen": "Datei wählen",
  "… oder JSON einfügen (ein LV oder eine Liste)": "… oder den Inhalt der Datei hier einfügen",
  "— Standard (Supabase) —": "— wie üblich, von der App —",
  "LEXOFFICE — API-SCHLÜSSEL": "LEXOFFICE — ZUGANG",
  "Neuer API-Schlüssel": "Neuer Zugangsschlüssel aus Lexoffice",
  // Entscheidungen, Lage, Wochenplan
  "Die Quelle dieser Regel hat in diesem Durchlauf nicht geantwortet.": "Diese Angabe war gerade nicht zu lesen. Die App versucht es gleich noch einmal.",
  "Dieser Fakt trägt keine gültige Kennung — es wurde keine Aufgabe erstellt.": "Daraus ließ sich keine Aufgabe machen. Bitte die Seite neu laden und noch einmal versuchen.",
  "Dieselbe Meldung wie in der Glocke (gleiche Schicht-Kennung).": "Dieselbe Meldung wie in der Glocke, zur selben Schicht.",
  "Dieselbe Kennung wie in der Lage": "Derselbe Fall wie in der Lage",
  "Tippe ein Verdikt an: Grund, Quellen, und dieselbe Kennung wie in der Lage.": "Tippe auf ein Ergebnis: Du siehst den Grund und woher die App es weiß.",
  "Was entschieden wurde, wann, und was der Ausführer der Vernetzung daraus gemacht hat.": "Was entschieden wurde, wann, und was die App danach getan hat.",
  "Ein bestätigter LNW-Typ gilt für alle Leistungsnachweise dieses Kunden: sie folgen beim nächsten Durchgang des Wochenplans.": "Ein bestätigter Typ gilt für alle Leistungsnachweise dieses Kunden. Die App stellt sie beim nächsten Lesen des Wochenplans um.",
  "ohne Kennung": "nicht zugeordnet",
  // Verwaltung, Unterkunft
  "Der Typ wandert in den Papierkorb — er behält seine Kennung, kann mit Grund zurückgeholt werden, und die bereits erfassten Dokumente finden ihn dann wieder.": "Der Typ kommt in den Papierkorb. Du kannst ihn mit Grund zurückholen, dann gehören die schon erfassten Dokumente wieder dazu.",
  "Diese Person trägt bereits jede Funktion des Katalogs.": "Diese Person hat schon alle Funktionen aus der Liste.",
  "Keine dieser Funktionen steht im Katalog": "Keine dieser Funktionen steht in der Liste der Funktionen",
  "Parameter bearbeiten": "Werte ändern",
  "Parameter gespeichert.": "Werte gespeichert.",
  "Die Parameter wurden nicht gespeichert.": "Die Werte wurden nicht gespeichert.",
  "Fahrtkostenregel fehlt (Parameter): ohne sie rechnet die Liste nur mit echten Tank-Anfragen und der Entfernung.": "Die Regel für Fahrtkosten fehlt. Bis sie eingetragen ist, rechnet die Liste nur mit echten Tankanfragen und der Entfernung.",
}));

let bis = 0, wert = false;
/** Clé relue au plus une fois par seconde (comme titelV2_1222.js). */
export function klartextAn(jetzt = Date.now()) { if (jetzt >= bis) { bis = jetzt + 1000; try { wert = schalterAn(KLARTEXT_1223) === true; } catch { wert = false; } } return wert; }
export function _klartextZuruecksetzen() { bis = 0; }
/** La phrase simple si elle est dans la table et que la clé est « an » ; sinon le texte tel quel. */
export function klartext(s) { return typeof s === "string" && KLARTEXT.has(s) && klartextAn() ? KLARTEXT.get(s) : s; }
