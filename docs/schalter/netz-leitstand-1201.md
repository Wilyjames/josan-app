# `netz:leitstand_1201` — Schalter `netz:leitstand_1201` (Server) und `zwilling:leitstand_1201` (Client) — der Leitstand des Netzes

01.12.2026, M9 Lot C. Konzept Josan-Netz §9 (Schritt 7, « Le poste de pilotage »), Entscheidung Q-V der Inhaberin (30.11) :
die GF sieht alles, die Einsatzleitung den Planungsteil, jede Abteilung ihren Teil — **serverseitig gefiltert**.
Migration `20261201002000_netz_leitstand.sql` (eine neue Lesefunktion `public.netz_leitstand(p_stichtag date)`, keine
Tabelle, keine Daten, kein Recht auf ein bestehendes Objekt). Standard AUS (beide Schlüssel fehlen).

## Warum
Bisher gab es nur den « Netz-Stand » (läuft der Motor ?). Niemand sah, WO das Netz hängt : welcher Ablauf, welche
Funktion, welche Abteilung, und warum.

## Was die Funktion liefert (nur IDs und Zahlen, nie ein Name, ein Titel, ein Anlass-Text, eine Profil-ID)
- **Lebendes Netz** : jeder laufende Ablauf (Dossier `funktion_folge` aus `state:ketten`, Aufgaben aus
  `state:koordination`) grün (läuft), orange (verspätet) oder rot (blockiert), mit genau einem Grund ;
  jede Funktion mit ihrer Farbe.
- **4 Gründe**, in dieser Reihenfolge : `kein_traeger` (die Funktion des aktuellen Schritts hat an diesem Tag keinen
  Träger, Regel D1 über `tagesbericht_ablauf_traeger` — nur ja/nein) · `verspaetet` (Aufgabe offen, Frist vor dem Tag) ·
  `wartet_mensch` (Vorschritt erledigt, Aufgabe nicht gesetzt, kein Ja im Dossier) · `wartet_fakt` (Ja im Dossier, aber
  die Aufgabe ist nicht da : das erwartete Ereignis ist nicht beobachtet).
- **Blockaden auf 5 Ebenen** : Schritt, Ablauf, Funktion, Abteilung, Betrieb — jeweils NACH dem Filter gezählt.
- **Kennzahlen (90 Tage)** : echte Dauer in Werktagen RP (Erstellung → Erledigt) je Schritt und je Funktion, Anteil in
  der Frist, Engpässe (Top 5), Vorschläge des Netzes (offen / angenommen / verworfen / automatisch geschlossen =
  entschieden ohne Person ; 0, solange Stufe 3 zu ist).
- Stichtag : heute oder höchstens 7 Tage zurück (sonst 22023 ; keine Träger-Abfrage in die Ferne).
- Lohn, Urlaub, Zeitbefund, Stundenzettel : keine Tabelle wird gelesen. Abwesenheit : nur **mittelbar** — `kein_traeger`
  ruft `tagesbericht_ablauf_traeger` → `tagesbericht_traeger_am` (Vertretung, 20261125200000) → `tagesbericht_abwesend_am` ;
  zurück kommt nur ja/nein (Träger da oder nicht), nie Grund, Art oder Dauer der Abwesenheit, und kein Name.
  <!-- M9 (01.12) : Réserve R1 de M3 (hier : « Abwesenheit : keine Tabelle wird gelesen », faux) -->

## Wer sieht was (Q-V, keine neue Garde)
| Profil | Regel |
|---|---|
| alle | Schlüssel aus → **55000** (vor jedem anderen Lesen). Dann `tagesbericht_ablauf_konto()` : anon, ohne Profil, inaktiv, Mitarbeiter, Modul-/Ablauf-Schlüssel aus → **42501**. anon hat kein EXECUTE. |
| GF (`leitung` = `sonder.vollzugriff` : Geschäftsführung, Administrator) | alles |
| Einsatzleitung (Büro, `einsatzleiter` ∈ `aktuelle_rollen()`) | jedes Dossier, dessen Schritte eine Funktion der Einsatzleitung enthalten (Abteilung der Funktion = `rolle_aus_drole('disposition', tagesbericht_funktion_abteilungen.rolle)` = `einsatzleiter`), **ganz** ; dazu anderswo die Schritte der Funktionen ihrer weiteren Abteilungen |
| Abteilung (Büro, mindestens eine Funktion mit `rolle_aus_drole('disposition', rolle)` ∈ `aktuelle_rollen()`) | nur die Schritte dieser Funktionen (ein Dossier nur, wenn sein aktueller Schritt ihr gehört ; Kennzahlen nur ihre Schritte ; Vorschläge nur Abläufe, deren Vorlage einen Schritt von ihr hat) |
| anderes Büro-Konto (keine Funktion in seinen Abteilungen) | **42501** |

## Client
Abschnitt « Leitstand des Netzes » im Reiter « Abläufe » (Tagesberichte · Team, AblaufVerwaltung.jsx), unter den
Vorschlägen, statisch importiert (kein neuer Chunk). Client-Schlüssel `zwilling:leitstand_1201` : AUS = das Bild von
gestern, Byte für Byte, keine Anfrage. Ein Refus (55000, 42501) oder ein Fehler zeigt nichts. Hinweis : der Reiter
« Abläufe » ist heute nur für die Leitung gemountet ; Einsatzleitung und Abteilungen erreichen die RPC (gefiltert), ein
Büro-Bildschirm dafür ist nicht Teil dieses Lots.

## Einschalten
Erst wenn 20261201002000 in Prod liegt.
```sql
update public.app_config set value = value || '{"netz:leitstand_1201": "an", "zwilling:leitstand_1201": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'zwilling:leitstand_1201' - 'netz:leitstand_1201'` (nie DELETE). Vollständig : danach
`supabase/rollback/20261201002000_netz_leitstand_inverse.sql` — JAMAIS JOUÉ D'OFFICE ; verweigert (55000), solange
`netz:leitstand_1201` = "an" ; entfernt nur die Funktion.

## Bänke
- `src/modules/tagesbericht/__tests__/netz-leitstand-pglite.test.js` (ohne Migration 6 rot, mit 6/6 grün ; UTC und Berlin) :
  GF, Einsatzleitung, Fuhrpark, Verwaltung, Mitarbeiter, inaktiv, Büro ohne Funktion, anon — jeder sieht nur seinen Teil.
- `src/modules/tagesbericht/__tests__/netz-leitstand.test.jsx` (AUS = sha256 des Renderings von gestern ; AN = der Abschnitt),
  `netz-leitstand-laden.test.jsx` (Lesen beim Mounten, Refus ohne Fehler, Details mit einem Klick, AUS ohne Anfrage).
