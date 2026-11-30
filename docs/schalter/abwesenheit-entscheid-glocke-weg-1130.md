# Runbook · Schalter `abwesenheit:entscheid_glocke_weg_1130` — die Entscheidung über eine Abwesenheit nimmt die Glocken « Neu: … » zurück

30.11.2026, M9 (Los L5-v2, Kreis C20 Urlaub / C21 Krank). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS.

Befund : Ein Büro entscheidet einen Abwesenheitsantrag (`abwesenheitTor.entscheiden`, `genehmigt` / `abgelehnt`). Die Glocken « Neu: Urlaubsantrag », « Neu: Krankmeldung » … (`antrag:<id>`, `antrag:<id>:lohn`, `antrag:<id>:gf`, `antrag:<id>:p:<profil>`) blieben bei jedem Büro stehen, bis jemand von Hand « Erledigte aufräumen » drückte (`notifications/aufraeumen.js:284`, `abwesenheitFakten`).

Code : `src/modules/abwesenheit/rueckzugGlocke.js`, am Dateiende (`ENTSCHEID_GLOCKE_WEG`, `entscheidGlockeWegAn`, `entscheidGlockenWeg`, `entscheidGlockenWegNach`) — derselbe Weg wie der Rückzug durch den Mitarbeiter (`antragGlockenIds`, `zurueckziehenAlle`). In `src/modules/abwesenheit/repository.js` ein Import am Ende der Zeile 54 und der Aufruf auf der Zeile 187 (Rückgabe der Tür ; `ok` unverändert). Zeilenzahl unverändert, App.jsx nicht berührt.
Bank : `src/__tests__/l5/entscheid-glocke-weg.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte.
- EIN (`"an"`) : nach einer GELUNGENEN Entscheidung (nicht beim zweiten Klick ohne Wirkung, nicht wenn der Schreiber scheitert) werden im Hintergrund die Glocken des Zyklus dieses einen Antrags zurückgezogen (alle Profile). Eine Entscheidung über einen anderen Antrag berührt sie nicht.
- Dieselbe Regel wie der Besen : eine GENEHMIGTE Krankmeldung, deren Zeitraum noch läuft (bis ≥ heute, Berliner Tag), behält ihre Glocke (« man muss ihn noch ersetzen », aufraeumen.js:282). Jede andere Genehmigung und jede Ablehnung nimmt sie zurück.
- `storniert` (Rücknahme einer genehmigten Abwesenheit) ist keine Entscheidung im Sinne dieses Schalters ; der Besen bleibt dafür zuständig.
- Keine neue Glocke, kein neues Recht (`glocke_zurueckziehen` erlaubt das einem Büro mit Rechten schon heute, der Besen tut es).

## Warum nicht in ETAT-CIBLE.json
Wie `abwesenheit:rueckzug_glocke_1130` : ETAT-CIBLE.json deckt genau die Wächter, die eine Migration liest (t12) ; dieser Schlüssel wird nur im Client gelesen.

## Einschalten
```sql
update public.app_config set value = value || '{"abwesenheit:entscheid_glocke_weg_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen. Zurückgezogene Glocken kommen nicht wieder (ihr Antrag ist entschieden) ; der Besen bleibt wie bisher.
