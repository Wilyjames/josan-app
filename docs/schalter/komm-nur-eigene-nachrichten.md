# Runbook · Schalter `komm:nur_eigene_nachrichten` — nur eigene Mitteilungen bearbeiten/löschen (A3-app-T5-03)

13.11.2026, M3.gf38 (T36 W3, Audit 3 App, MAJEUR). Nur Client, keine Migration.

Befund : In Kommunikation › Mitteilungen galt jede Büro-Nachricht als « eigene » (`mine = m.from === "dispo"`).
30 Minuten lang konnte jedes Büro-Profil die Nachricht eines ANDEREN Autors bearbeiten (der Name in `von` blieb) oder
löschen — auch eine Rundnachricht « 📢 An ALLE ». Die Notiz des Bildschirms sagt aber : « Eigene Nachrichten kannst du
30 Minuten lang bearbeiten oder löschen. »

Code : `src/modules/mitteilungen/eigeneNachricht.js` (`NUR_EIGENE_NACHRICHTEN`, `nurEigeneNachrichtenAn`,
`ichAlsAbsender`, `eigeneNachricht`), eine Zeile in `src/modules/mitteilungen/MsgsView.jsx` (`frisch`).
Bank : `src/__tests__/t36/w3-t5-03-nur-eigene-nachrichten.test.js` (beide Stellungen).

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute, bitgenau (E2 von MsgsView unverändert).
- EIN (`"an"`) : ✎ bearbeiten und 🗑 löschen erscheinen nur an Nachrichten, deren `von` der Absender der Sitzung ist —
  genau so berechnet wie beim Senden (`akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "Disposition"`).
  Nachrichten anderer Autoren bleiben lesbar, nur ohne Knöpfe. Keine Daten gelöscht, kein Serverrecht geändert.
- Grenze (erklärt) : nur der Bildschirm prüft ; der Server hat für state:msgs keine Autoren-Wache (außerhalb dieses
  Lots). Zwei Personen ohne Personennamen im selben Profil gelten als derselbe Absender (Profilname).

Das nimmt Profilen eine Handlung : deshalb AUS geliefert ; A schaltet nach Beweis.

## Einschalten
```sql
update public.app_config set value = value || '{"komm:nur_eigene_nachrichten": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst (vite, `?demo=…`, Überschreibung `v2:read_from`), dann Staging, dann Produktion.

## Rücksprung
```sql
update public.app_config set value = value - 'komm:nur_eigene_nachrichten' where key = 'read_from';
```

## Beweis
Als Einsatzleitung Kommunikation › Mitteilungen › Faden eines Mitarbeiters : eine weniger als 30 Minuten alte Nachricht
der Geschäftsführung — AUS : ✎/🗑 sichtbar ; EIN : keine Knöpfe. Die eigene Nachricht der Einsatzleitung : ✎/🗑 in
beiden Stellungen.
