# Runbook · Schalter `material:rueckgabe_pruefung_glocke_1121` — « Material-Rückgabe prüfen » fällt mit der Entscheidung

21.11.2026, M8.material (Nacht 20→21.11, Ablösung 2). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS (Regel M6 01:13Z : das Los ZIEHT eine sichtbare Glocke ZURÜCK).

Befund : Der Mitarbeiter reicht eine Rückgabe mit Foto ein ; das Lager bekommt die Glocke « Material-Rückgabe prüfen … Foto prüfen und freigeben » (an `dispo:material`, wichtig, ohne eigene Kennung). Nach der Entscheidung (Freigabe oder Ablehnung) blieb die Glocke bei jedem Lager-Platz stehen : eine Aufforderung für eine schon entschiedene Rückgabe.

Code : `src/modules/material/repository.js` (Z. 32, 144, 1922, 2025 — Zeilenzahl unverändert) : `RG_PRUEFUNG_GLOCKE`, `rgPruefungGlockeAn`, `rgPruefungGlocke`, `rgPruefungGlockeWeg`.
Bänke : `src/__tests__/m8-nuit-1121/material-rueckgabe-pruefung-glocke-faellt.test.js` (beide Stellungen, stumme Tür, werfende Tür) ; `src/__tests__/m8-nuit-1121/material-rueckgabe-pruefung-glocke-pglite.test.js` (Server, alle Migrationen, Glocken-Weg der Produktion : Glocke vom Mitarbeiter-Konto, Rückzug vom Lager-Konto).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Glocke hat keine eigene Kennung und wird nie zurückgezogen.
- EIN (`"an"`) :
  - eine NEUE Rückgabe meldet sich mit der Kennung `mat-rg-pruefung:<Rückgabe-Id>` (auch die Rückgabe, die auf das Netz gewartet hat) ; Titel, Text, Priorität und Ziel bleiben gleich ;
  - die Entscheidung des Lagers (« Freigeben » / « Ablehnen ») zieht genau diese Glocke bei allen Lager-Plätzen zurück ;
  - der Rückzug läuft im HINTERGRUND : die Entscheidung wartet nie darauf (offline, totes Netz, Verweigerung).
- Glocken von vor dem Einschalten (ohne Kennung) : bleiben wie heute, kein Fehler.
- « Entscheidung ändern » (`rueckgabeNeuEntscheiden`) : unverändert, keine neue Aufforderung.
- Kein neues Recht, kein neuer Bildschirm, kein neuer Text.

## Einschalten
```sql
update public.app_config set value = value || '{"material:rueckgabe_pruefung_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Probe vor dem Einschalten in der Produktion
In Staging, mit einem Mitarbeiter-Konto und zwei Material-Konten :
1. der Mitarbeiter reicht zwei Rückgaben ein : beide Lager-Plätze sehen zwei Glocken « Material-Rückgabe prüfen » ;
2. ein Lager-Platz gibt die erste frei : bei beiden Plätzen bleibt nur die zweite Glocke ;
3. die zweite ablehnen (mit Grund) : keine Glocke « Material-Rückgabe prüfen » mehr ; der Mitarbeiter hat « Material-Rückgabe akzeptiert » und « Material-Rückgabe nicht akzeptiert ».

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : Glocken mit Kennung bleiben lesbar, sie werden nur nicht mehr zurückgezogen.
