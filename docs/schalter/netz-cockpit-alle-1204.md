# `netz:cockpit_alle_1204` — Schalter `netz:cockpit_alle_1204` — « Das Cockpit für alle » (Einsatzleitung und jede Abteilung, nur lesen)

04.12.2026, M10-A10 (Los T11, Branche `m10/a-t11-1204`). Schlüssel **Server UND Client** (`read_from`). Standard AUS
(Schlüssel fehlt). Nur « an » schaltet ein; fehlt, « aus », « AN », « true », Karte unlesbar: AUS.
Konzept des Zwillings, « Le pilotage » → « Le cockpit (pour tout le monde) »; Entscheidung Q-V (30.11): die GF sieht alles,
die Einsatzleitung den Planungsteil, jede Abteilung ihren Teil — **serverseitig gefiltert**.

## AUS
- Server: `netz_cockpit_teil()` antwortet **55000** vor jeder anderen Lesung. Keine Tabelle, keine bestehende Funktion neu
  definiert, kein Recht auf ein bestehendes Objekt geändert.
- Client: « Mein Tagesbericht » → « Meine Ablauf-Schritte » wie gestern, **Byte für Byte** (Banc
  `netz-t11-1204-aus.test.jsx`, md5 gegen die Basis `ecb654f141`, 13 Renderings, inkl. QV-2 an/aus); kein neuer Aufruf.

## AN
- Ort: « Mein Tagesbericht » → unter « Meine Ablauf-Schritte » (`MeineAblaufSchritte.jsx`, eine Bedingung), für ein
  Büro-Profil **außerhalb** der Leitung (`istProfil` und nicht `istAdmin`; die Leitung hat das ganze Cockpit unter
  « Tagesberichte · Team »). Ersetzt dort « Mein Teil des Netzes » (QV-2) an derselben festen Stelle.
- **Eine** Lesung nach dem ersten Zeichnen: `netz_cockpit_teil()` (Migration `20261204201100`) und der Stamm (nur
  Funktionsnamen). Der Server ruft die Richter von gestern **unverändert** auf: `netz_leitstand()` (Filter und Ablehnungen:
  55000 `netz:leitstand_1201` aus, 42501 anonym / ohne Profil / inaktiv / Mitarbeiter / Büro ohne Funktion),
  `tagesbericht_netz_vorschlaege_lesen()` (nur wenn `netz:qv_vorschlaege_1203` « an », sonst `null` = « nicht gelesen »),
  `netz_echt_status()` (unlesbar: `null`). « Heute erledigt » und « n von m Schritten » mit denselben Profil-Ausdrücken
  (`aktuelle_rollen`, `rolle_aus_drole`, `tagesbericht_funktion_abteilungen`).
- Zeigt: den Satz des Netzes (« Das Netz arbeitet automatisch » / « … es fragt die Geschäftsführung vorher » / « … macht gerade
  nichts von allein » / « nicht lesbar »), drei Zahlen (Heute erledigt · Wartet auf dich = meine offenen Schritte ·
  Probleme), « Probleme » und « Läuft gerade » (je höchstens 8, mit Balken n/m), die Vorschläge, die auf die GF warten
  (Art + Ablauf in Worten), den Anteil in der Frist. **Kein Knopf, kein Link, keine Geste der Leitung, nichts geschrieben.**
- Antwort ohne Namen, Titel, Anlass, Personen-ID, Dossier-Schlüssel (nur Ablauf-/Funktions-IDs und Zahlen).
- Büro ohne Funktion (42501): nichts. 55000 / Netz / unlesbar: « Cockpit: nicht gelesen. », nie « in Ordnung ».

## Kontrolle
- `netz-t11-1204-pglite.test.js` A①–A⑨ (echte Datenbank, Produktionsrechte), `netz-t11-1204.test.jsx` ①②⑥,
  `netz-t11-1204-aus.test.jsx`.
- Nach dem Einschalten: als Einsatzleitung und als eine Abteilung « Mein Tagesbericht » öffnen — nur der eigene Teil,
  kein Knopf; als GF: unverändert.

## Rückweg
- Schlüssel auf « aus » (oder entfernen): sofort die App von gestern.
- Inverse `supabase/rollback/20261204201100_netz_cockpit_teil_inverse.sql` (nie automatisch; verweigert 55000, solange
  der Schlüssel « an » ist): entfernt die zwei Funktionen des Loses. Keine Daten.

## Abhängigkeiten
`tagesbericht:netz` (Client), `netz:leitstand_1201` (Server, in Produktion an). Vorschläge nur mit `netz:qv_vorschlaege_1203`.
