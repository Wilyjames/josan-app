# Runbook · Schalter `ma:nachreichen_unklar_1130` — « Datei nachreichen » auch bei einem Nachweis « unklar » / « ungültig »

30.11.2026, M9 (Los L5-v2, Kreis C40 « Personal-Dokumente »). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS.

Befund : Die Verwaltung prüft einen Nachweis (`dokumentPruefen` : geprüft / unklar / ungültig, mit Grund). Seit ba-04 liest der Mitarbeiter in « Meine Nachweise » den Befund und den Grund — aber er hatte keinen Knopf, um eine bessere Datei zu schicken. « Datei nachreichen » gab es nur für eine Zeile, die ohne Netz ohne Datei gegangen war.

Code : `src/modules/ma-profil/nachweisStand.js`, am Dateiende (`NACHREICHEN_UNKLAR`, `nachreichenUnklarAn`, `dateiNachreichenMoeglich`, `nachreichenZiel`) ; in `src/modules/ma-profil/ProfilMaquette.jsx` der Import (Zeile 27), die Bedingung des Knopfs (Zeile 593), die des Dateifelds (Zeile 617) und der Weg der Datei (Zeilen 303 und 305). Zeilenzahl unverändert.
Bank : `src/__tests__/l5/nachreichen-unklar.test.jsx`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute — kein Knopf auf einem geprüften Nachweis ; die Datei einer Zeile ohne Netz geht wie bisher (`qualisDateiNachgereicht`).
- EIN (`"an"`) : eine Zeile, deren Prüfung `unklar` oder `ungültig` sagt, zeigt « Datei nachreichen ». Nicht bei « geprüft », nicht bei « noch nicht geprüft ».
- Die Datei geht als NEUER Nachweis (neue Id, gleiche Bezeichnung und gleiches Ablaufdatum, `nachgereichtFuer` = die geprüfte Akte). Grund : die geprüfte Zeile stammt aus der Akte (`ausDokument`) und wird nie in `state:qualis` geschrieben (`qualisZumSchreiben`, App.jsx) — die Datei dort abzulegen, verlöre sie still. Der neue Nachweis erscheint in « Eingereichte Nachweise » der Verwaltung und wird mit dem bestehenden Griff übernommen ; der Befund des alten bleibt, wie er ist.
- Die Glocke « Nachweis: Datei nachgereicht » folgt unter IHREM Schlüssel `verwaltung:nachweis_eingang_glocke_1130` (L5) — Id `nachweis-eingereicht:<neue Id>`, nennt nie die Bezeichnung.
- Kein neues Recht.

## Warum nicht in ETAT-CIBLE.json
Nur im Client gelesen (t12 deckt genau die Wächter, die eine Migration liest).

## Einschalten
```sql
update public.app_config set value = value || '{"ma:nachreichen_unklar_1130": "an"}'::jsonb where key = 'read_from';
```
Sinnvoll zusammen mit `verwaltung:nachweis_eingang_glocke_1130`, damit die Verwaltung die neue Datei auch erfährt.

## Rücksprung
Eintrag entfernen. Schon nachgereichte Nachweise bleiben als eingereichte Nachweise stehen.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`ProfilMaquette`).
