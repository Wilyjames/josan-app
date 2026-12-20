# Runbook · Schalter `plan:krank_offen_hinweis_1130` — eine offene Krankmeldung erscheint im Plan als Hinweis

30.11.2026, M9 (Los L5-v2, Kreis C21 Krank). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS.

Befund : Der Plan sieht eine Abwesenheit erst, wenn sie GENEHMIGT ist (`abwesenheitInKraft`, `regeln.js:32` → `buildAbsences`, `lib/woche.js`). Wer sich heute früh krank meldet, steht bis zur Entscheidung im Plan als « frei » — die Einsatzleitung kann ihn einplanen, ohne es zu wissen.

Code : `src/modules/abwesenheit/krankOffenHinweis.js` (`KRANK_OFFEN_HINWEIS`, `krankOffenHinweisAn`, `krankOffenAm`, `krankOffenHinweis`, `KRANK_OFFEN_TEXT`). Bank : `src/__tests__/l5/krank-offen-hinweis.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : nichts.
- EIN (`"an"`) : an jedem Tag einer NICHT entschiedenen Krankmeldung (`eingereicht`, `in_pruefung`, `rueckfrage` — `abwesenheitUnentschieden`), von `von` bis `bis` (oder `von`), trägt die Zelle der Person im Wochenplan die Marke « Krankmeldung offen » (gelb).
- **Keine Sperre** : `regeln.js:32` bleibt, nur `genehmigt` schließt aus ; `isAbsent`, `abwesenheitAm` und die Planungstür sind unverändert (die Bank prüft es).
- Nur die Tatsache : kein Grund, keine Datei, keine Diagnose. Nur Typ `krank` : eine Krankmeldung, die der Server für Leser ohne Gesundheitsrecht als `abwesend` zeigt, bekommt keine Marke (sie würde die Gesundheit verraten).
- Ist der Tag schon als genehmigte Abwesenheit markiert, keine zweite Marke.

## App.jsx — NICHT gesetzt, als Patch geliefert
Die Zelle des Wochenplans lebt in `src/legacy/App.jsx` (PlanEdit, l.10845). Schicht KRANKOFFEN (`docs/tagesbericht/KRANKOFFEN-APP-PATCH.md`, nach L1PLAN in `src/modules/tagesbericht/__tests__/_patchStand.js`) : je EINE Ersetzung in l.404 (der Import am Ende des bestehenden Imports von `luSchalter.js`, vor dessen Kommentar) und l.10845 (die Marke neben `{a&&<span className="wchip red">{a}!</span>}`), keine Einfügung : App.jsx behält 22520 Zeilen (M9, 30.11 ; gestern : ein Import am Dateiende, 22521 Zeilen). Patch gegen origin/m3/train53 : `krankoffen-train53.patch` (Scratchpad der Koordination). Zellen-Bank : `src/__tests__/l5/krank-offen-app-zelle.test.jsx`. Ohne den Patch ist der Schalter wirkungslos.

## Warum nicht in ETAT-CIBLE.json
Nur im Client gelesen (t12 deckt genau die Wächter, die eine Migration liest).

## Einschalten
Erst den Patch setzen, dann :
```sql
update public.app_config set value = value || '{"plan:krank_offen_hinweis_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen : keine Marke mehr. Es wird nichts geschrieben.
