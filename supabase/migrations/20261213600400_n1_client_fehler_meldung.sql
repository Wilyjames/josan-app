-- =============================================================================
-- N1 (13.12.2026, lot réseau) — LE COMPTEUR DES REFUS GARDE AUSSI LEUR MESSAGE.
-- Le 23514 du 07.12 (serveur-1213 §2) n'avait que (jour, cible, sqlstate, n) : sans message, impossible de savoir
-- quel garde avait refusé. Désormais le compteur garde, par (jour, cible, sqlstate), le DERNIER message vu :
--   · nettoyé PAR LE SERVEUR (client_fehler_meldung_saeubern, miroir exact de src/lib/fehlerZaehler.js) : première
--     ligne ; e-mail, uuid, texte entre guillemets, nombre et montant retirés ; puis LISTE BLANCHE : seuls restent les
--     mots écrits par le code dans les messages de refus (2479 mots, générés depuis les migrations < 20261213600400 par
--     scripts/n1-fehler-wortschatz.mjs) — tout autre mot (un nom, une valeur) devient « … » ; 120 signes au plus ;
--   · seulement pour un vrai SQLSTATE (pas « netz » / « timeout_client ») ;
--   · lecture : client_fehler_meldungen(p_tage) (neuve, même droit config.write que client_fehler_uebersicht, qui
--     reste telle quelle) ; la carte Diagnose joint les deux.
-- Additive : une colonne nullable, une fonction neuve ; client_fehler_zaehlen remplacée (même entrée, même sortie,
-- « m » facultatif par entrée) ; client_fehler_meldungen neuve. Inverse : supabase/rollback/ (le corps d'avant de
-- client_fehler_zaehlen, le droit de client_fehler_meldungen retiré ; la colonne et ses messages restent).
-- =============================================================================

alter table public.client_fehler_zaehler add column if not exists meldung text;
do $c$
begin
  if not exists (select 1 from pg_constraint where conname = 'client_fehler_zaehler_meldung_laenge') then
    alter table public.client_fehler_zaehler add constraint client_fehler_zaehler_meldung_laenge
      check (meldung is null or char_length(meldung) between 1 and 120);
  end if;
end
$c$;
comment on column public.client_fehler_zaehler.meldung is
  'N1 (13.12) : le dernier message de refus vu pour (tag, ziel, sqlstate), nettoyé par client_fehler_meldung_saeubern (aucune valeur citée, aucun nombre, 120 signes).';

create or replace function public.client_fehler_meldung_saeubern(p text)
returns text
language plpgsql
immutable
set search_path = pg_catalog, pg_temp
as $$
declare
  -- MIROIR EXACT de src/lib/fehlerZaehler.js (meldungSaeubern) — banc d'égalité. LISTE BLANCHE = src/lib/fehlerWortschatz.js
  -- (générée par scripts/n1-fehler-wortschatz.mjs depuis les messages de refus des migrations < 20261213600400) :
  -- les mots écrits par le code ; tout autre mot (un nom, une valeur) devient « … ».
  c_wort constant text[] := array[
    'A', 'AAAA', 'AU', 'AUD', 'AUS', 'Abfrage', 'Abgelehnt', 'Abgelehnter', 'Abgesagte', 'Abgesagter', 'Abgleich', 'Ablauf',
    'Ablaufs', 'Ablehnen', 'Ablehnung', 'Ablehnungsgrund', 'Abläufe', 'Abos', 'Absage', 'Absagen', 'Absender', 'Abteilung', 'Abteilungen', 'Abteilungs',
    'Abweichung', 'Abwesenheit', 'Abwesenheitstag', 'Account', 'Administration', 'Administrator', 'Akte', 'Aktion', 'Alle', 'Alles', 'Am', 'An',
    'Anfang', 'Anfrage', 'Angabe', 'Angaben', 'Angebot', 'Angenommene', 'Angenommener', 'Anhang', 'Anheften', 'Anhänge', 'Annahme', 'Antrag',
    'Antragsteller', 'Antwort', 'Antworten', 'Anwenden', 'Anzahl', 'App', 'ArbZG', 'Arbeitsunfall', 'Arbeitsunfähig', 'Arbeitszeitregelung', 'Archiv', 'Archivierter',
    'Array', 'Art', 'Artikel', 'Artikelname', 'Assistent', 'Audioformat', 'Auf', 'Aufbewahrung', 'Aufgabe', 'Aufgaben', 'Aufheben', 'Aufrechnung',
    'Aufruf', 'Auftrag', 'Aufträge', 'Augen', 'Ausfallmeldung', 'Ausgabe', 'Ausgabedatum', 'Ausgeschaltet', 'Auskunft', 'Auslöser', 'Ausnahme', 'Auswahl',
    'Automatik', 'B', 'BACK', 'BG', 'Baustelle', 'Baustellen', 'Baustellenname', 'Bautagebuch', 'Bearbeiten', 'Bearbeitung', 'Bearbeitungs', 'Bedingungen',
    'Befund', 'Befähigungen', 'Begründung', 'Behinderung', 'Behinderungen', 'Beleg', 'Belege', 'Belegs', 'Berechtigung', 'Bereich', 'Bereinigen', 'Bericht',
    'Berlin', 'Beschreibung', 'Besonderheit', 'Bestätigen', 'Bestätigung', 'Bestätigungen', 'Betrag', 'Betriebstabelle', 'Bewegung', 'Bewegungen', 'Bezeichnung', 'Bezug',
    'Bezüge', 'Bild', 'Bildschirm', 'Bis', 'Bitte', 'Blob', 'Block', 'Buchstabe', 'Buchstaben', 'Büro', 'Büros', 'C',
    'Chat', 'Chats', 'Check', 'Checkliste', 'Clients', 'Cockpit', 'Code', 'D', 'DELETE', 'DISPO', 'DOCX', 'DOK',
    'DROITS', 'Das', 'Datei', 'Dateien', 'Dateigröße', 'Dateiname', 'Dateityp', 'Daten', 'Datenschutz', 'Datenschutzhinweis', 'Datenschutzhinweises', 'Datum',
    'Dauerauftrag', 'Daueraufträge', 'Delta', 'Den', 'Der', 'Details', 'Die', 'Dienst', 'Diese', 'Diesen', 'Dieser', 'Dieses',
    'Differenz', 'Direktnachricht', 'Dispo', 'Disposition', 'Divergenz', 'Doch', 'Dokument', 'Dokumentation', 'Dokumente', 'Dokumenttyp', 'Dokumenttyps', 'Domaene',
    'Domäne', 'Doppel', 'Dossier', 'Dringend', 'Du', 'E', 'EIN', 'EXECUTE', 'EXT', 'Echtbetrieb', 'Eigene', 'Eigentümerin',
    'Ein', 'Eindeutigkeit', 'Eine', 'Einen', 'Einfrieren', 'Eingabe', 'Eingang', 'Eingangsdatum', 'Einsatz', 'Einsatzleiter', 'Einsatzleitung', 'Einsatzplanung',
    'Einschalten', 'Einstellung', 'Einstellungen', 'Einstufung', 'Eintraege', 'Eintrag', 'Eintrags', 'Einträge', 'Element', 'Elemente', 'Emoji', 'Empfang',
    'Empfänger', 'Endbedingung', 'Endbedingungen', 'Ende', 'Endung', 'Entfernen', 'Entscheidung', 'Entwicklungsziel', 'Entwicklungsziele', 'Entwicklungszielen', 'Entwurf', 'Ereignis',
    'Ereignisse', 'Erfassung', 'Ergebnis', 'Erhaltene', 'Erinnerung', 'Erlaubt', 'Erledigt', 'Ersetzen', 'Ersetzte', 'Erst', 'Erste', 'Erwähnung',
    'Erwähnungen', 'Es', 'Eskalation', 'Eskalationskette', 'Eskalationsketten', 'Export', 'F', 'FILEINDEX', 'FUITES', 'Faden', 'Fahren', 'Fahrgemeinschaft',
    'Fahrt', 'Fahrzeug', 'Fahrzeugkosten', 'Fakt', 'Fall', 'Fallnummer', 'Familie', 'Familien', 'Farbe', 'Fassung', 'Favoriten', 'Fehler',
    'Feierabend', 'Feld', 'Fensters', 'Fiche', 'Fiches', 'Folge', 'Form', 'Format', 'Fortsetzen', 'Foto', 'Fotos', 'Frage',
    'Fragen', 'Frei', 'Freigabe', 'Freigaben', 'Freigegebener', 'Fremdschlüssel', 'Frist', 'Fristen', 'Fuer', 'Fuhrpark', 'Funktion', 'Funktionen',
    'Funktionsziel', 'Fälle', 'Fälligkeit', 'Fälligkeitstag', 'Führerschein', 'Führerscheine', 'Führerscheinnummern', 'Für', 'G', 'GEAENDERT', 'GF', 'Ganzen',
    'Garde', 'Geber', 'Geld', 'Gelesen', 'Geplant', 'Gerät', 'Gesamt', 'Geschwärzt', 'Geschäftsführung', 'Gespräch', 'Gesprächstermin', 'Gesten',
    'Gesundheitsangaben', 'Gezählt', 'Glied', 'Glocke', 'Glocken', 'Greffe', 'Grenze', 'Großbuchstabe', 'Grund', 'Grundeinstellung', 'Gruppe', 'Gruppen',
    'Gruppenname', 'Gruppennamen', 'Gruppentyp', 'Größe', 'Gültig', 'H', 'HEIC', 'HH', 'Hand', 'Hauptprofil', 'Hauptverantwortliche', 'Herkunft',
    'Heute', 'Hex', 'Hier', 'Hilfe', 'Hindernis', 'Hindernisse', 'Hochladen', 'Höchstens', 'Höchstlast', 'ID', 'IMMUTABLE', 'INZWISCHEN',
    'IST', 'Id', 'Identität', 'Ids', 'Ihres', 'Im', 'In', 'Inhaberin', 'Inhalt', 'Inzwischen', 'Ist', 'JJJJ',
    'JPEG', 'JPG', 'JSON', 'Ja', 'Jahr', 'Jeder', 'Journal', 'K', 'KI', 'KV', 'Kalender', 'Kalenderwoche',
    'Kanal', 'Kaskade', 'Katalog', 'Katalogs', 'Katalogzeile', 'Kategorie', 'Kein', 'Keine', 'Kennung', 'Kennzahl', 'Kennzeichnung', 'Kette',
    'Ketten', 'Klick', 'Klärung', 'Klärungsfall', 'Klärungsfälle', 'Ko', 'Kolleg', 'Kollege', 'Kollegen', 'Kollision', 'Kommentar', 'Kompakt',
    'Kontakt', 'Konten', 'Konto', 'Kontobuchung', 'Kontos', 'Kontrolle', 'Konversation', 'Kopf', 'Kopie', 'Korrektur', 'Kostenfelder', 'Kraftstoff',
    'Krankmeldung', 'Kunde', 'Körper', 'Körperteil', 'L', 'LN', 'LOT', 'Lage', 'Lager', 'Lauf', 'Le', 'Leerzeichen',
    'Leistung', 'Leistungsnachweis', 'Leistungsnachweise', 'Leistungszeitraum', 'Leitstand', 'Leitung', 'Leitungs', 'Lernvorschläge', 'Lesebestätigung', 'Lesequelle', 'Lesestand', 'Lesezugriff',
    'Lexoffice', 'Linie', 'Link', 'Liste', 'Listen', 'Loeschlauf', 'Loeschung', 'Lohn', 'Lohnabrechnung', 'Lohnabzug', 'Lohnbuchhaltung', 'Lohnbüro',
    'Lohnbüros', 'Lohnfreigabe', 'Lohnmanager', 'Lohnmonat', 'Lohns', 'Los', 'Lot', 'Löschen', 'M', 'MA', 'MB', 'MM',
    'Ma', 'Mail', 'Mal', 'Management', 'Manager', 'Mangel', 'Marke', 'Markieren', 'Markierung', 'Markierungen', 'Material', 'Materialabholung',
    'Materialverwaltung', 'Maßnahme', 'Mehr', 'Mehrere', 'Mehrleistung', 'Meilenstein', 'Meilensteine', 'Meilensteinen', 'Mein', 'Meine', 'Meldung', 'Meldungen',
    'Meldungs', 'Menge', 'Mensch', 'Messart', 'Messpunkt', 'Messpunkte', 'Messung', 'Mietvorgang', 'Migration', 'Mindestens', 'Minute', 'Minuten',
    'Mitarbeiter', 'Mitarbeiterakte', 'Mitarbeiterfiche', 'Mitarbeiterkonto', 'Mitarbeiterkontos', 'Mitglied', 'Mitglieder', 'Mitteilung', 'Modell', 'Modus', 'Momentaufnahme', 'Monat',
    'Monate', 'Monatsabschluss', 'Motiv', 'Motor', 'Muster', 'Mängel', 'NEU', 'NUR', 'Nachkommastellen', 'Nachnamen', 'Nachricht', 'Nachrichten',
    'Nachtrag', 'Nachträge', 'Nachträgen', 'Nachträgliche', 'Nachweis', 'Nachweise', 'Nachweisen', 'Name', 'Namen', 'Namensauflösung', 'Nein', 'Netz',
    'Netzes', 'Nicht', 'Nichts', 'Noch', 'Notbremse', 'Note', 'Noten', 'Notenpunkt', 'Notenvorschlag', 'Notiz', 'Notizen', 'Nr',
    'Nummer', 'Nur', 'OCR', 'Objekt', 'Ohne', 'On', 'Ort', 'PAIE', 'PDF', 'PNG', 'PSA', 'PT',
    'Paar', 'Paare', 'Panne', 'Papier', 'Papierkorb', 'Paritaet', 'Parität', 'Partner', 'Pause', 'Person', 'Personal', 'Personalakte',
    'Personen', 'Pflicht', 'Pfropfen', 'Plan', 'Plansperre', 'Planung', 'Platz', 'Plätze', 'Plätzen', 'Priorität', 'Probe', 'Profil',
    'Profilbild', 'Profile', 'Projekt', 'Projektierung', 'Projektmanager', 'Projekts', 'Protokoll', 'Protokolle', 'Protokolleintrag', 'Prüfer', 'Prüfsumme', 'Prüfung',
    'Prüfzeile', 'Punkt', 'Punkte', 'Purge', 'Push', 'Q', 'Qualitätsmanagement', 'Qualitätsmanager', 'Quartal', 'Quelle', 'R', 'RE',
    'REFUSE', 'REGEL', 'ROLLBACK', 'RP', 'RPC', 'Rang', 'Reaktion', 'Rechnung', 'Rechnungs', 'Recht', 'Rechte', 'Rechts',
    'Rechtsgrundlage', 'Regel', 'Regeln', 'Regler', 'Reihe', 'Reihenfolge', 'Relais', 'Reprise', 'Reset', 'Richtigstellung', 'Richtung', 'Rien',
    'Rolle', 'Ruhe', 'Ruhezeit', 'Ruhezeiten', 'Rückblick', 'Rückforderung', 'Rückfrage', 'Rückgabe', 'Rückgabemenge', 'Rückgaben', 'Rückmeldung', 'Rückmeldungen',
    'Rücknahme', 'Rücksprung', 'Rückzahlung', 'S', 'SAISIE', 'SCHLANK', 'SELECT', 'SHA', 'SRV', 'Sachverhalt', 'Sakra', 'Saldo',
    'Sammelmeldung', 'Satz', 'Schaden', 'Scheibe', 'Schicht', 'Schichten', 'Schichts', 'Schließen', 'Schluessel', 'Schlüssel', 'Schon', 'Schreibbereich',
    'Schreibrecht', 'Schreibrechte', 'Schritt', 'Schritte', 'Schrittes', 'Schritts', 'Schutz', 'Schwelle', 'Schwellen', 'Schwärzen', 'Seite', 'Selbstständigkeit',
    'Server', 'Sicherung', 'Sicherungen', 'Sicherungs', 'Sie', 'Signal', 'Signale', 'Signals', 'Signaltyp', 'Simulation', 'Simulieren', 'Sitzung',
    'Sitzungen', 'So', 'Soll', 'Sonstiges', 'Spalte', 'Spalten', 'Spec', 'Speicher', 'Speichern', 'Sperre', 'Sperrregel', 'Spiegel',
    'Sprachnachricht', 'Sprachnachrichten', 'Stamm', 'Stammdaten', 'Stammsatz', 'Stand', 'Standardstufen', 'Standardzeit', 'Startwert', 'Status', 'Stelle', 'Stellungnahme',
    'Stellvertretend', 'Stellvertretender', 'Stellvertretendes', 'Steuerung', 'Stichtag', 'Stopp', 'Stornierte', 'Storno', 'Stufe', 'Stufen', 'Stunden', 'Stundenkette',
    'Stundenlöhne', 'Stück', 'Stückzahl', 'Summe', 'Szenario', 'T', 'TT', 'Tabelle', 'Tabellen', 'Tag', 'Tage', 'Tagen',
    'Tages', 'Tagesbericht', 'Tags', 'Tankbeleg', 'Tankbelege', 'Tankbelegs', 'Tatsache', 'Tausch', 'Team', 'Technische', 'Teil', 'Teilannahme',
    'Teilbeleg', 'Teilbelege', 'Teilbelegen', 'Teilbelegs', 'Teile', 'Teilnehmer', 'Teils', 'Telefon', 'Temperatur', 'Termin', 'Termine', 'Termins',
    'Testen', 'Testlauf', 'Testmodus', 'Text', 'Texte', 'Textfassung', 'Thema', 'Titel', 'Toleranz', 'Transaktion', 'Träger', 'Typ',
    'Typen', 'TÜV', 'Tür', 'UNVOLLSTÄNDIG', 'UTC', 'UUID', 'Uhr', 'Uhrzeit', 'Umbenennung', 'Umfrage', 'Umfragen', 'Umweg',
    'Unbekannt', 'Unbekannte', 'Unbekannter', 'Unbekanntes', 'Unfall', 'Unfallanzeige', 'Unfallmeldung', 'Ungültige', 'Ungültiger', 'Ungültiges', 'Unterhaltung', 'Unterschriebene',
    'Unterschrift', 'Unterstützung', 'Urlaub', 'Urlaubskürzung', 'Urlaubstage', 'V', 'Veraltete', 'Verbandbuch', 'Verbandbuchs', 'Verbindung', 'Verbindungen', 'Vereinbarungen',
    'Vergangenheit', 'Verknüpfung', 'Verkürzen', 'Verlauf', 'Verlaufs', 'Verlaufseintrag', 'Verlust', 'Verlustmeldung', 'Verlusts', 'Vermerk', 'Versand', 'Verschieben',
    'Version', 'Versionen', 'Verteilung', 'Vertrag', 'Vertretung', 'Vertretungs', 'Vertretungszeitraum', 'Verwalter', 'Verwaltung', 'Verzeichnis', 'Vier', 'Vollzugriff',
    'Von', 'Vor', 'Voraus', 'Vorbereitung', 'Vordruck', 'Vorgänge', 'Vormonats', 'Vorschlag', 'Vorschlagen', 'Vorschlags', 'Vorschläge', 'Vorschuss',
    'W', 'WAISE', 'Wache', 'Wachen', 'Wann', 'Wartezeit', 'Warum', 'Was', 'WebP', 'Weiteres', 'Weitergabe', 'Weitergeben',
    'Weiterleitung', 'Welcher', 'Wellenform', 'Werksreset', 'Werkstatt', 'Werktag', 'Werktagen', 'Wert', 'Wetter', 'WhatsApp', 'Widerruf', 'Wiedereröffnung',
    'Wiederherstellen', 'Wiederherstellung', 'Wird', 'Woche', 'Wochen', 'Wochenbestätigung', 'Wochenende', 'Wochenkontingent', 'Wochenplan', 'Wochentag', 'Wochenvorrat', 'Worum',
    'XLSX', 'Z', 'Zahl', 'Zeichen', 'Zeiger', 'Zeile', 'Zeilen', 'Zeilenumbruch', 'Zeit', 'Zeitbefund', 'Zeiten', 'Zeiterfassung',
    'Zeitpunkt', 'Zeitraum', 'Zeitraums', 'Zerlegung', 'Ziel', 'Zielart', 'Zielbezug', 'Ziele', 'Zielgespräch', 'Zielgespräche', 'Ziels', 'Zielwert',
    'Zitat', 'Zitierte', 'Zone', 'Zu', 'Zuerst', 'Zugang', 'Zugriff', 'Zugriffsprotokoll', 'Zukunft', 'Zuordnung', 'Zuordnungen', 'Zurück',
    'Zurückgezogen', 'Zurücknehmen', 'Zurücksetzen', 'Zurückziehen', 'Zuschlagssätze', 'Zustand', 'Zustell', 'Zuweisung', 'Zwei', 'Zweifel', 'Zwilling', 'Zwillings',
    'Zählung', 'a', 'ab', 'abdeckung', 'aber', 'abgebrochen', 'abgelaufen', 'abgelehnt', 'abgelehnte', 'abgelehnten', 'abgelehnter', 'abgesagt',
    'abgeschaltet', 'abgeschlossen', 'abgeschlossene', 'abgewiesen', 'abgleich', 'abgleichen', 'ablauf', 'ablegen', 'ablehnen', 'abord', 'abos', 'abrechnen',
    'abrechnet', 'absagen', 'abschließen', 'abschluesse', 'absent', 'absente', 'absentes', 'absents', 'abzug', 'accepte', 'acceptee', 'actions',
    'actives', 'admin', 'admise', 'adresse', 'agr', 'aides', 'ailleurs', 'ainsi', 'ajout', 'akte', 'akten', 'aktion',
    'aktiv', 'aktive', 'aktiven', 'aktiver', 'aktives', 'aktuell', 'aktuelle', 'akzeptierter', 'alle', 'allem', 'alles', 'allumer',
    'als', 'alt', 'alte', 'am', 'an', 'ancrage', 'ancre', 'andere', 'anderem', 'anderen', 'anderes', 'angaben',
    'angeben', 'angefordert', 'angeheftet', 'angeheftete', 'angekommen', 'angelegt', 'angemeldet', 'angemeldeten', 'angenommen', 'angenommener', 'angewendet', 'angleichen',
    'anhaenge', 'anhaengen', 'anhang', 'anheben', 'anheften', 'anhängen', 'anlegen', 'annehmen', 'annul', 'anon', 'ansicht', 'antraege',
    'antrag', 'anwendbar', 'anwenden', 'anzeige', 'app', 'appel', 'appels', 'apr', 'arbeit', 'arbeitsunfaelle', 'arbzg', 'archiv',
    'archive', 'archivieren', 'archiviert', 'arm', 'arr', 'array', 'art', 'attendu', 'attendue', 'au', 'aucun', 'aucune',
    'aud', 'audit', 'auf', 'aufbewahrung', 'aufgabe', 'aufgaben', 'aufgehoben', 'aufheben', 'aufraeumen', 'aufrufe', 'auftrag', 'auftragsbuch',
    'augen', 'aujourd', 'aus', 'ausfuehrbar', 'ausgabe', 'ausgangsdokumente', 'ausgefallen', 'ausgeführter', 'ausgeschaltet', 'auskunft', 'auslagern', 'ausloesen',
    'ausloeser', 'ausnahme', 'ausschließlich', 'aussperren', 'auteur', 'authenticated', 'automatisch', 'außer', 'außerhalb', 'avant', 'avec', 'avis',
    'b', 'ba', 'backfill', 'bauen', 'baustelle', 'beanspruchen', 'beantragen', 'beantragt', 'beantworten', 'beantwortet', 'bearbeiten', 'bearbeitet',
    'beenden', 'beendet', 'beginnen', 'beginnt', 'begonnen', 'begründen', 'behält', 'bei', 'beide', 'beides', 'beim', 'bekanntes',
    'bekommen', 'bekommt', 'belegt', 'benachrichtige', 'benennt', 'berechtigt', 'bereit', 'bereits', 'beschreiben', 'beschädigt', 'besetzt', 'bestaetigt',
    'bestand', 'bestehende', 'bestehenden', 'bestätigen', 'bestätigt', 'betrieb', 'betriebsdaten', 'bewegungen', 'bg', 'bigint', 'bilan', 'bis',
    'bitte', 'bleiben', 'bleibt', 'blob', 'bloc', 'bloecke', 'boucle', 'boug', 'braucht', 'brett', 'bs', 'buchen',
    'buchstabe', 'bucht', 'buendel', 'buero', 'bzw', 'bündeln', 'c', 'cart', 'cascade', 'cascades', 'catalogue', 'ce',
    'celle', 'celui', 'cesserait', 'chaine', 'chang', 'change', 'chantier', 'chat', 'ches', 'cinq', 'cl', 'claration',
    'classe', 'clause', 'cle', 'clean', 'cleanj', 'client', 'clos', 'close', 'co', 'cockpit', 'code', 'colonnes',
    'comme', 'commencer', 'compte', 'conf', 'config', 'confirm', 'contrainte', 'convertit', 'corps', 'correction', 'corriger', 'cpu',
    'cras', 'crit', 'criture', 'crivent', 'd', 'dafür', 'danach', 'daneben', 'dann', 'dans', 'darf', 'das',
    'date', 'datei', 'dateien', 'datiert', 'datum', 'dauerauftrag', 'davor', 'dazu', 'db', 'de', 'deaktiviert', 'declencheur',
    'dein', 'deine', 'deinen', 'dem', 'demand', 'den', 'depassee', 'der', 'dernier', 'derselbe', 'derselben', 'des',
    'desselben', 'deux', 'devaient', 'devait', 'dical', 'dicat', 'dich', 'die', 'diese', 'diesem', 'diesen', 'dieser',
    'dieses', 'differe', 'digest', 'digitaler', 'dir', 'dire', 'direkt', 'dispara', 'dispo', 'dispomsgs', 'divergenz', 'dix',
    'doch', 'document', 'does', 'doit', 'doivent', 'dokument', 'dokumentationen', 'dokumente', 'domaine', 'donne', 'doppel', 'doppelbeleg',
    'doppelt', 'doppelte', 'dort', 'dossiers', 'double', 'doublent', 'draußen', 'droits', 'drole', 'drossel', 'dsgvo', 'du',
    'dual', 'durch', 'durchspielen', 'dürfen', 'e', 'echt', 'echtbetrieb', 'ecrit', 'edge', 'efface', 'eigen', 'eigene',
    'eigenen', 'ein', 'einblenden', 'eindeutig', 'eine', 'einem', 'einen', 'einer', 'eines', 'einfacher', 'eingang', 'eingeben',
    'eingeordnet', 'eingeplant', 'eingereicht', 'eingereichte', 'eingereichten', 'eingereichter', 'eingerichtet', 'eingeschaltet', 'eingeschraenkte', 'eingestuft', 'eingetragen', 'einmal',
    'einmalig', 'einreichen', 'einsaetze', 'einsatzleitung', 'einschalten', 'einstellbar', 'einstellbaren', 'einstellen', 'eintraege', 'eintrag', 'eintragen', 'einzelne',
    'einzelnen', 'element', 'else', 'empfaenger', 'empfang', 'empfangBestaetigt', 'en', 'encore', 'end', 'ende', 'endete', 'endgueltig',
    'endgültig', 'entfernen', 'entfernt', 'entier', 'entierement', 'entr', 'entre', 'entrer', 'entscheid', 'entscheiden', 'entscheidet', 'entscheidung',
    'entscheidungen', 'entschieden', 'entschiedener', 'entspricht', 'entwicklungsziele', 'entzogen', 'enveloppe', 'envoy', 'er', 'ereignisse', 'erfassen', 'erfasst',
    'erforderlich', 'erfuellt', 'ergaenzen', 'ergänzen', 'ergänzt', 'erhalten', 'erinnern', 'erinnert', 'erinnerung', 'erklaeren', 'erlaubt', 'erledigt',
    'erneut', 'erreicht', 'ersetzen', 'erst', 'erstattet', 'ersten', 'erteilen', 'erwartet', 'erwartete', 'erweitert', 'erzwungen', 'eröffnet',
    'es', 'eskalation', 'essai', 'est', 'et', 'etat', 'ete', 'etre', 'event', 'eventlog', 'exactement', 'exclues',
    'executables', 'exige', 'exist', 'existe', 'existiert', 'export', 'exportiert', 'f', 'faellige', 'fahrzeugId', 'fahrzeuge', 'fait',
    'fakten', 'falsche', 'false', 'famille', 'fasst', 'faux', 'fehlen', 'fehler', 'fehlgeschlagen', 'fehlt', 'feiertage', 'feld',
    'felder', 'fenetre', 'fenster', 'ferait', 'ferm', 'fest', 'feste', 'fevrier', 'fiche', 'fiches', 'fichier', 'fielen',
    'file', 'fileindex', 'fin', 'final', 'findet', 'finit', 'fixes', 'flotte', 'foi', 'fois', 'fokus', 'folgen',
    'folgt', 'fonction', 'form', 'forme', 'fortgeschrieben', 'fortsetzen', 'fragen', 'fragt', 'frei', 'freigabe', 'freigebbar', 'freigeben',
    'freigegeben', 'freigegebenen', 'freigegebener', 'freigeschaltet', 'fremde', 'fremden', 'fremdes', 'frist', 'fristen', 'from', 'frontend', 'frühestens',
    'fs', 'fuelreq', 'fuer', 'fuhrpark', 'fuites', 'funktion', 'funktionen', 'funktions', 'fusion', 'fz', 'fzteam', 'fügt',
    'führen', 'führt', 'füllt', 'für', 'g', 'ganz', 'ganze', 'ganzen', 'ganzer', 'gard', 'garde', 'gardee',
    'geaendert', 'geben', 'gebucht', 'gedaechtnis', 'gefunden', 'geführt', 'gegeben', 'gegebene', 'geht', 'gehören', 'gehört', 'geld',
    'geleert', 'geleistet', 'gelesen', 'gelesene', 'geloescht', 'geltend', 'geltende', 'gelöscht', 'gemeinsame', 'gemeldet', 'gemeldete', 'gemessen',
    'gemessene', 'gemessener', 'genau', 'genehmigt', 'genehmigte', 'genehmigten', 'genutzt', 'gepfropft', 'geplant', 'geplante', 'geprueft', 'geprüft',
    'geprüfte', 'geprüften', 'geprüfter', 'gerade', 'geraet', 'geschickt', 'geschlossen', 'geschlossenAm', 'geschlossenVon', 'geschrieben', 'geschützt', 'geschützte',
    'gesendet', 'gesetzt', 'gespeichert', 'gespeicherten', 'gesperrt', 'gesperrte', 'geste', 'geteilter', 'gewählt', 'gezielt', 'gezogen', 'geändert',
    'geöffnet', 'gf', 'gibt', 'gilt', 'gle', 'gleich', 'gleiche', 'gleicht', 'gleichzeitig', 'glocke', 'greff', 'greffe',
    'grenze', 'groß', 'grund', 'gruppe', 'größer', 'gültig', 'gültige', 'h', 'haben', 'haengt', 'halt', 'handfahrt',
    'hast', 'hat', 'haupt', 'hausfeiertage', 'hebt', 'heissen', 'heißt', 'her', 'herkunft', 'herstellen', 'heute', 'heutigen',
    'hf', 'hier', 'hinter', 'hinweis', 'hinzu', 'hinzugefügt', 'hiver', 'hoch', 'hochgeladen', 'hochgeladener', 'hochladen', 'hors',
    'hui', 'hält', 'hängt', 'höchstens', 'höher', 'höhere', 'ici', 'id', 'ids', 'if', 'ihn', 'ihr',
    'ihre', 'ihrer', 'il', 'illisible', 'im', 'in', 'inconnu', 'inconnue', 'index', 'informieren', 'innen', 'innerhalb',
    'ins', 'inscrit', 'int', 'interrupteur', 'introuvable', 'introuvables', 'invalide', 'inzwischen', 'is', 'ist', 'j', 'ja',
    'jamais', 'janein', 'je', 'jede', 'jeder', 'jedes', 'jenes', 'jetzt', 'josan', 'jour', 'journal', 'jours',
    'js', 'jsonb', 'juste', 'jährlich', 'kanaele', 'kanal', 'kann', 'kannst', 'karte', 'kaskade', 'kaskaden', 'katalog',
    'kategorie', 'kein', 'keine', 'keinem', 'keinen', 'keiner', 'kennt', 'kern', 'kette', 'key', 'kfzKosten', 'ki',
    'klassierte', 'klären', 'knopf', 'kollegen', 'kollision', 'kommen', 'kommt', 'konfig', 'konstate', 'kontingent', 'konto', 'kopie',
    'kopiert', 'korrektur', 'korrigierbar', 'korrigierbarer', 'korrigieren', 'korrigiert', 'kosten', 'kraftstoff', 'kurz', 'kv', 'kvl', 'kvs',
    'können', 'künftige', 'l', 'la', 'laden', 'lag', 'lage', 'laiss', 'laisse', 'lang', 'lauf', 'laufen',
    'laufende', 'laut', 'le', 'lebende', 'lebendes', 'lecture', 'leer', 'leeren', 'leerer', 'legt', 'lehnt', 'leitung',
    'lernen', 'les', 'lesbar', 'lese', 'lesematrix', 'lesen', 'lesend', 'letzte', 'letzten', 'letzter', 'leur', 'lexoffice',
    'liegen', 'liegt', 'lies', 'liest', 'lieu', 'ligne', 'lignes', 'lisible', 'liste', 'lit', 'ln', 'lns',
    'lnw', 'loeschen', 'log', 'lohn', 'lohnfreigabe', 'lohnkosten', 'lohnmonat', 'lohnsaetze', 'longue', 'lot', 'lourd', 'lu',
    'lue', 'lundi', 'lädt', 'lässt', 'läuft', 'löschen', 'löscht', 'lösen', 'm', 'ma', 'maDokumente', 'maId',
    'macht', 'mail', 'main', 'manquante', 'manquantes', 'manque', 'manuelle', 'marke', 'marken', 'markiert', 'markierte', 'marque',
    'marquee', 'masque', 'mat', 'material', 'matrice', 'md', 'med', 'medizinisch', 'medizinischZugriffe', 'medizinische', 'medizinischen', 'medizinischer',
    'mehr', 'mehreren', 'mehrfach', 'meilensteine', 'mein', 'meine', 'melde', 'melden', 'meldet', 'meldungen', 'meldungs', 'menge',
    'merge', 'messpunkt', 'messung', 'miete', 'migrations', 'mindest', 'mindestens', 'minuit', 'mischen', 'mit', 'mitarbeiter', 'mixte',
    'modifi', 'modul', 'modus', 'moi', 'mois', 'mon', 'monat', 'monatlich', 'montag', 'montagVonWeekTag', 'morgen', 'mot',
    'moteur', 'motif', 'motifs', 'motiv', 'motor', 'multiple', 'multiples', 'muss', 'möglich', 'müssen', 'n', 'nach',
    'nachführbar', 'nachgeführt', 'nachreichen', 'nachricht', 'nachtraeglich', 'nachtrag', 'nachträglich', 'nachziehen', 'name', 'namens', 'nature', 'ne',
    'negativ', 'nein', 'nennt', 'netz', 'neu', 'neue', 'neuen', 'neuer', 'neues', 'neuve', 'ni', 'nicht',
    'nichts', 'nie', 'niedrig', 'nimmt', 'noch', 'nom', 'nombre', 'nomm', 'noms', 'non', 'norm', 'normal',
    'normaler', 'norme', 'not', 'notation', 'notif', 'notification', 'notifications', 'notifstatus', 'nu', 'nue', 'null', 'nummer',
    'nur', 'nutzung', 'nächste', 'nötig', 'objekt', 'objet', 'obligatoire', 'observation', 'oder', 'oeffnen', 'offen', 'offene',
    'offenen', 'offenes', 'oft', 'ohne', 'oit', 'ont', 'op', 'ordnet', 'ou', 'ouvert', 'ouverte', 'p',
    'paie', 'papierkorb', 'par', 'paration', 'paritaet', 'part', 'partie', 'partition', 'pas', 'pass', 'passage', 'passen',
    'passer', 'passiert', 'passt', 'pause', 'pendance', 'pendant', 'per', 'perdre', 'perdu', 'permis', 'permises', 'person',
    'personalkosten', 'personen', 'peut', 'pfad', 'pflegt', 'pflichten', 'photo', 'plafond', 'plan', 'planbar', 'planifiables', 'plant',
    'plausibel', 'plus', 'plusieurs', 'policies', 'policy', 'ponse', 'porte', 'portent', 'porter', 'pos', 'pose', 'poser',
    'position', 'postes', 'postfach', 'pour', 'pr', 'presence', 'pro', 'probe', 'profil', 'profondeur', 'projekt', 'projektierung',
    'projektion', 'propositions', 'pruefen', 'pruefer', 'pruefung', 'prüfbar', 'prüfen', 'prüft', 'pu', 'public', 'publication', 'publie',
    'purge', 'push', 'q', 'qe', 'qr', 'qu', 'quartalsweise', 'que', 'quel', 'quelle', 'qui', 'quittung',
    'r', 'rabat', 'racine', 'radar', 're', 'read', 'realtime', 'recevoir', 'rechnen', 'rechnungen', 'recht', 'rechte',
    'reconnu', 'reference', 'refs', 'refus', 'regel', 'regeln', 'regelung', 'registre', 'reglage', 'regler', 'reicht', 'reine',
    'rejeu', 'rejouer', 'relire', 'rend', 'renomme', 'reouverture', 'repli', 'repond', 'repondent', 'reprendre', 'requ', 'reset',
    'reste', 'restent', 'rester', 'retire', 'retiree', 'retirer', 'rev', 'revoir', 'rg', 'ri', 'richtigstellungen', 'rien',
    'role', 'roles', 'rolle', 'rollen', 'rp', 'rueckblick', 'rueckfrageAntwortAm', 'rueckfuellen', 'rueckgabe', 'rueckweg', 'ruft', 's',
    'sa', 'sachverhalt', 'sactiv', 'sagen', 'saisie', 'sakra', 'sans', 'satz', 'schaden', 'schalten', 'schalter', 'scharf',
    'schicht', 'schichten', 'schickt', 'schliessen', 'schließt', 'schluessel', 'schlägt', 'schneller', 'schon', 'schreib', 'schreibbar', 'schreiben',
    'schreibt', 'schriftliche', 'schriftlichen', 'schritt', 'schritte', 'schrumpfen', 'schulungen', 'schutz', 'schwaerzen', 'schwelle', 'schwärzen', 'sd',
    'se', 'sein', 'seinem', 'seinen', 'seit', 'seite', 'selbst', 'select', 'semaine', 'semence', 'sence', 'senden',
    'senken', 'senkt', 'sens', 'sent', 'sente', 'sentinelle', 'sept', 'server', 'serveur', 'service', 'ses', 'session',
    'setzen', 'setzt', 'seul', 'seule', 'seulement', 'sha', 'sich', 'sicherung', 'sicht', 'sie', 'sieht', 'signal',
    'signatur', 'signiert', 'simulieren', 'sind', 'six', 'smart', 'so', 'sobald', 'solange', 'solcher', 'soll', 'somme',
    'son', 'sonde', 'sonder', 'sonst', 'sonstige', 'sont', 'sort', 'sortable', 'sortie', 'sortir', 'source', 'sous',
    'spalten', 'spec', 'speichern', 'spiegel', 'später', 'spätestens', 'staffelstab', 'stammdaten', 'stand', 'state', 'statt', 'status',
    'stehen', 'steht', 'stellt', 'stellvertretend', 'stellvertretende', 'stellvertretenden', 'stellvertretender', 'steuert', 'steuerung', 'still', 'stillgelegt', 'stimmt',
    'storniert', 'stueck', 'stufe', 'stufen', 'stuft', 'suit', 'supabase', 'suppression', 'sur', 't', 'tabelle', 'tabellen',
    'table', 'tableau', 'tables', 'tag', 'tage', 'tagesbericht', 'tankbeleg', 'tat', 'tausch', 'taux', 'te', 'team',
    'teil', 'teilbar', 'teile', 'teilweise', 'tel', 'tenir', 'tenue', 'termine', 'terrain', 'testmodus', 'text', 'texte',
    'textfassung', 'ticken', 'tient', 'tirage', 'traeger', 'traegt', 'tragen', 'traitement', 'tre', 'trg', 'trocken', 'trois',
    'trop', 'trouv', 'true', 'trägt', 'type', 'tägliche', 'uebergabe', 'uebergabeAm', 'uebergaben', 'ueberlappung', 'uebernahme', 'uebernommen',
    'ueberschrieben', 'uebersicht', 'uhr', 'uk', 'um', 'umbenennen', 'umfang', 'umfragen', 'umgelegt', 'umgeschrieben', 'umschalten', 'umzug',
    'un', 'unbekannt', 'unbekannte', 'unbekannten', 'unbekannter', 'unbekanntes', 'und', 'une', 'unerwartete', 'ungueltig', 'ungültig', 'ungültige',
    'unique', 'unlesbar', 'unleserlich', 'unmöglich', 'unter', 'unterkunft', 'unterschreiben', 'unterschrieben', 'unterschriebenen', 'unterstuetzung', 'unveraendert', 'unveränderlich',
    'unverändert', 'unvollstaendig', 'unvollständig', 'update', 'upsert', 'urgence', 'urlaub', 'uuid', 'v', 'valeur', 'valeurs', 'validieren',
    've', 'veraltet', 'verantwortlich', 'verantwortliche', 'verantwortung', 'verborgen', 'verborgenen', 'verboten', 'verbunden', 'verdeckt', 'verf', 'verfallen',
    'verfolgen', 'verfolgten', 'verfügbar', 'vergangene', 'vergangenen', 'vergeben', 'vergibt', 'verknüpfen', 'verlangt', 'verlauf', 'verletzt', 'verloren',
    'verlust', 'verlängern', 'vermerkt', 'versand', 'verschiebt', 'verschiebung', 'verschieden', 'verschiedene', 'verschoben', 'verschwinden', 'version', 'versioniert',
    'verstellt', 'verteilung', 'vertrag', 'vertreten', 'vertretung', 'vertritt', 'vertrittst', 'verwaltung', 'verweigert', 'verwendbar', 'verwenden', 'verworfen',
    'verändert', 'vide', 'viel', 'viele', 'vier', 'viser', 'vivante', 'voll', 'volle', 'vollen', 'vollständig', 'vollzugriff',
    'vom', 'von', 'vor', 'voraus', 'voraussetzung', 'vorbei', 'vorgang', 'vorgesehen', 'vorhanden', 'vorher', 'vorlaeufig', 'vorrat',
    'vorschlaege', 'vorschlag', 'vorschuss', 'vorversionen', 'w', 'wa', 'wache', 'wachen', 'waechter', 'waere', 'wahr', 'war',
    'wartende', 'wartet', 'warum', 'was', 'wechselt', 'weder', 'week', 'weg', 'weist', 'weit', 'weitergeben', 'weitergegeben',
    'welcher', 'wenig', 'wenn', 'wer', 'werden', 'werksreset', 'werkstatt', 'werkstattTermin', 'whatsapp', 'where', 'widerrufen', 'wieder',
    'wiedergeoeffnetGrund', 'wiederherstellbar', 'wiederherstellen', 'wird', 'woche', 'wochen', 'woerterbuch', 'woran', 'write', 'wurde', 'wurden', 'wählbar',
    'wählen', 'wöchentlich', 'würde', 'würden', 'würdest', 'z', 'zaehlen', 'zahl', 'zehn', 'zeichnen', 'zeile', 'zeilen',
    'zeit', 'zeitbefund', 'zeitbefunde', 'zeitpunkt', 'ziehen', 'ziel', 'ziele', 'zielgespraech', 'zielgespraeche', 'zu', 'zuerst', 'zugang',
    'zugelassen', 'zugeordnet', 'zugeordnete', 'zum', 'zuordnen', 'zur', 'zurueck', 'zurueckgestellt', 'zuruecknehmen', 'zuruecksetzen', 'zurück', 'zurückgebucht',
    'zurückgenommen', 'zurückgesetzt', 'zurückgezogen', 'zurückgezogene', 'zurücknehmen', 'zurücksetzen', 'zurückziehen', 'zurückzusetzen', 'zusammen', 'zuschlaege', 'zuständig', 'zuständige',
    'zuweisen', 'zuweisungen', 'zwei', 'zweimal', 'zweiten', 'zwilling', 'zwischen', 'zählen', 'zählt', 'Änderung', 'Änderungen', 'Über',
    'Übergabe', 'Übergaben', 'Übernahme', 'Übernehmen', 'Übersicht', 'Übung', 'änderbar', 'ändern', 'ändert', 'öffnen', 'öffnet', 'über',
    'überein', 'übergeben', 'übernimmt', 'übernommen', 'übernommene', 'übernommener', 'überschneidet', 'überschreiben', 'überschreiten', 'überschrieben'
  ];
  v_roh text;
  v_aus text;
begin
  if p is null then return null; end if;
  v_roh := split_part(p, E'\n', 1);
  v_roh := regexp_replace(v_roh, '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+', '…', 'g');
  v_roh := regexp_replace(v_roh, '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}', '#', 'g');
  v_roh := regexp_replace(v_roh, '„[^“”"]*[“”"]|"[^"]*"|«[^»]*»|''[^'']*''', '„…“', 'g');
  v_roh := regexp_replace(v_roh, '[0-9]+([.,][0-9]+)*', '#', 'g');
  v_roh := regexp_replace(v_roh, '[ \t\f\v\r ]*€', '', 'g');
  select string_agg(case when exists (select 1 from regexp_matches(x.t, '[A-Za-zÄÖÜäöüß]+', 'g') m(w)
                                       where not (m.w[1] = any (c_wort))) then '…' else x.t end, ' ' order by x.o)
    into v_aus
    from regexp_split_to_table(v_roh, '[ \t\f\v\r ]+') with ordinality x(t, o)
   where x.t <> '';
  v_aus := btrim(left(btrim(regexp_replace(coalesce(v_aus, ''), '…( …)+', '…', 'g')), 120));
  return case when v_aus in ('', '…') then null else v_aus end;
end;
$$;

create or replace function public.client_fehler_zaehlen(p_eintraege jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag      date := (now() at time zone 'Europe/Berlin')::date;
  v_min      timestamptz := date_trunc('minute', now());
  v_takt     int;
  v_frei     int;
  v_gezaehlt int := 0;
  v_verworfen int := 0;
begin
  if auth.uid() is null then
    raise exception 'client_fehler_zaehlen: nicht angemeldet' using errcode = '42501';
  end if;
  if coalesce((select c.value ->> 'diag:fehler_zaehler' from public.app_config c where c.key = 'read_from'), 'aus') <> 'an' then
    return jsonb_build_object('ok', true, 'zaehler', 'aus', 'gezaehlt', 0, 'verworfen', 0);
  end if;
  if p_eintraege is null or jsonb_typeof(p_eintraege) <> 'array' then
    raise exception 'client_fehler_zaehlen: ein Array erwartet' using errcode = '22023';
  end if;
  if jsonb_array_length(p_eintraege) > 50 then
    raise exception 'client_fehler_zaehlen: höchstens 50 Einträge je Aufruf' using errcode = '22023';
  end if;

  -- Débit global, sans identité
  -- la place de cette minute (0..1439) se recycle : une autre minute stockée → n repart de 1 (aucune suppression)
  insert into public.client_fehler_takt as d (platz, minute, n)
  values ((extract(epoch from v_min)::bigint / 60 % 1440)::smallint, v_min, 1)
  on conflict (platz) do update
    set minute = excluded.minute,
        n = case when d.minute = excluded.minute then d.n + 1 else 1 end
  returning d.n into v_takt;
  if v_takt > 600 then
    return jsonb_build_object('ok', true, 'zaehler', 'gedrosselt', 'gezaehlt', 0, 'verworfen', jsonb_array_length(p_eintraege));
  end if;

  v_frei := greatest(1000 - (select count(*) from public.client_fehler_zaehler z where z.tag = v_tag), 0);
  with roh as (
    select t.e, t.ord from jsonb_array_elements(p_eintraege) with ordinality t(e, ord)
  ), gueltig as (
    select r.ord,
           public.client_fehler_ziel_pruefen(case when jsonb_typeof(r.e -> 'ziel') = 'string' then r.e ->> 'ziel' end) ziel,
           r.e ->> 'sqlstate' sqlstate,
           case when (r.e ->> 'k') ~ '^[0-9]{1,6}$' then least(greatest((r.e ->> 'k')::int, 1), 100) else 1 end k,
           case when jsonb_typeof(r.e -> 'm') = 'string' and (r.e ->> 'sqlstate') ~ '^[0-9A-Z]{5}$'
                then public.client_fehler_meldung_saeubern(left(r.e ->> 'm', 400)) end m
      from roh r
     where jsonb_typeof(r.e) = 'object'
       and ((r.e ->> 'sqlstate') ~ '^[0-9A-Z]{5}$' or (r.e ->> 'sqlstate') in ('netz', 'timeout_client'))
  ), kumuliert as (
    select g.*, sum(g.k) over (order by g.ord) kum from gueltig g
  ), los as (   -- au plus 1 000 par appel : l'entrée qui passe la borne est rognée, les suivantes écartées
    select ord, ziel, sqlstate, least(k, 1000 - (kum - k))::int k, m from kumuliert where kum - k < 1000
  ), g as (
    select l.ziel, l.sqlstate, sum(l.k)::bigint k, count(*)::int zeilen,
           (array_agg(l.m order by l.ord desc) filter (where l.m is not null))[1] m,
           exists (select 1 from public.client_fehler_zaehler z
                    where z.tag = v_tag and z.ziel = l.ziel and z.sqlstate = l.sqlstate) da
      from los l group by l.ziel, l.sqlstate
  ), zugelassen as (
    select ziel, sqlstate, k, m from g where da
    union all
    select ziel, sqlstate, k, m from (select ziel, sqlstate, k, m from g where not da order by ziel, sqlstate limit v_frei) neu
  ), ins as (
    insert into public.client_fehler_zaehler as z (tag, ziel, sqlstate, n, meldung)
    select v_tag, ziel, sqlstate, least(k, 1000000000), m from zugelassen
    on conflict (tag, ziel, sqlstate) do update
      set n = least(z.n + excluded.n, 1000000000),
          meldung = coalesce(excluded.meldung, z.meldung)
    returning 1
  )
  select coalesce((select sum(k) from zugelassen), 0)::int,
         jsonb_array_length(p_eintraege) - coalesce((select sum(zeilen) from g), 0)::int
    into v_gezaehlt, v_verworfen;
  return jsonb_build_object('ok', true, 'zaehler', 'an', 'gezaehlt', v_gezaehlt, 'verworfen', v_verworfen);
end;
$$;

create or replace function public.client_fehler_meldungen(p_tage int default 7)
returns table (tag date, ziel text, sqlstate text, meldung text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_tage int := least(greatest(coalesce(p_tage, 7), 1), 90);
begin
  if auth.uid() is null or not public.authorize('config.write') then
    raise exception 'client_fehler_meldungen: nur Administration und Geschäftsführung' using errcode = '42501';
  end if;
  return query
    select z.tag, z.ziel, z.sqlstate, z.meldung
      from public.client_fehler_zaehler z
     where z.tag > (now() at time zone 'Europe/Berlin')::date - v_tage and z.meldung is not null
     order by z.tag desc, z.ziel, z.sqlstate
     limit 2000;
end;
$$;

revoke all on function public.client_fehler_meldung_saeubern(text) from public, anon, authenticated;
grant execute on function public.client_fehler_meldung_saeubern(text) to service_role;
revoke all on function public.client_fehler_zaehlen(jsonb) from public, anon, authenticated;
grant execute on function public.client_fehler_zaehlen(jsonb) to authenticated, service_role;
revoke all on function public.client_fehler_meldungen(int) from public, anon, authenticated;
grant execute on function public.client_fehler_meldungen(int) to authenticated, service_role;
comment on function public.client_fehler_zaehlen(jsonb) is
  'Client-Fehler-Zähler (30.11) : bis zu 50 Einträge {ziel, sqlstate, k, m?}, nur bei read_from["diag:fehler_zaehler"] = "an". N1 (13.12) : m = Meldung, serverseitig gesäubert.';
