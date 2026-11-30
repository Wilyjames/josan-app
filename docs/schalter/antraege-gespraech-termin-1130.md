# Runbook · Schalter `antraege:gespraech_termin_1130` — ein genehmigtes Gespräch bekommt einen Termin oder eine Aufgabe

30.11.2026, M9 (Los L5-v2, Kreis C24 « Mitarbeitergespräch »). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS.

Befund : Ein Gespräch wird genehmigt (`abwesenheitTor.entscheiden`, `genehmigt`), der Mitarbeiter liest « genehmigt » — und dann nichts : weder Termin noch Aufgabe, niemand hat den Auftrag, das Gespräch anzusetzen (INVENTAIRE C24).

Code : `src/modules/abwesenheit/gespraechTermin.js` (`GESPRAECH_TERMIN`, `gespraechTerminAn`, `gespraechTerminId`, `gespraechBeginn`, `gespraechAufgabe`, `gespraechFolge`, `gespraechTerminNach`) ; in `src/modules/abwesenheit/repository.js` ein Import am Ende der Zeile 54 und der Aufruf auf der Zeile 187 (Rückgabe der Tür ; `ok` unverändert). Zeilenzahl unverändert, App.jsx nicht berührt.
Bank : `src/__tests__/l5/gespraech-termin-pglite.test.js` (PGlite, alle Migrationen).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte ; nichts wird geladen.
- EIN (`"an"`) : nach einer GELUNGENEN Genehmigung eines `gespraech` (nicht beim zweiten Klick, nicht bei `abgelehnt`, nie bei einem anderen Typ), im Hintergrund :
  1. **Termin**, wenn der Antrag einen Zeitpunkt (`termin` mit Zeitzone, oder `von` + `uhrzeit`, in Berlin gelesen) UND das Profil des Antragstellers (`profilId`) trägt : ein Termin « Gespräch » im Zweier-Faden (`terminFaden`, Regel der App) über die BESTEHENDE Tür `public.dispo_chat_termin_anlegen` (20261108240400 ; authenticated ; der Server prüft Mitgliedschaft, Zeitfenster, Quote). Feste Id `gs-<Antrag-Id>` : ein Wiederholen erzeugt kein Duplikat (der Server gibt dem Absender dieselbe Id zurück).
  2. **Sonst eine Aufgabe (C43)** beim entscheidenden Profil der Sitzung : « Gespräch vereinbaren — <Name> », `quelle: selbst` (eigene Aufgabe, keine Frist erzwungen), Sendeschlüssel `gespraech:<Antrag-Id>` (ein Wiederholen = dieselbe Aufgabe, `todoSpeichern`). Das Thema wird NIE kopiert. Ohne Sitzungsprofil unter den Koordinationsrollen : nichts.
- Kein neues Recht, keine neue Tür.

## Grenze der Tür (aus der Migration gelesen)
`dispo_chat_termin_anlegen` schreibt nur in einen Dispo-Faden (`dispo:dm:` zweier aktiver Dispo-Mitglieder, `dispo:gruppe`, `team:gruppe:`). Ein Mitarbeiter kann im `dispo:dm:` nicht Partner sein (42501, « partenaire non Dispo », Bank team-dispo-k7) ; `ma_chat_termin_anlegen` verlangt ein MA-Konto. Für einen Gespräch-Antrag eines Mitarbeiters gibt es also HEUTE keinen Termin-Weg — die Aufgabe ist die Folge. Und das Formular des Gesprächs hat heute kein Datumsfeld (« Thema / Wunschtermin », freier Text) : der Termin-Weg ist bereit, er öffnet sich nur für einen Antrag mit beidem. Ein Termin beim MA verlangt eine neue Server-Tür (Entscheid der Eigentümerin).

## Warum nicht in ETAT-CIBLE.json
Nur im Client gelesen (t12 deckt genau die Wächter, die eine Migration liest).

## Einschalten
```sql
update public.app_config set value = value || '{"antraege:gespraech_termin_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen. Angelegte Termine und Aufgaben bleiben (sie gehören zu einem genehmigten Gespräch) ; der Termin wird im Faden abgesagt, die Aufgabe erledigt oder gelöscht wie jede andere.
