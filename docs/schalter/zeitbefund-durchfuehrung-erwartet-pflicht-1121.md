# Runbook · Schalter `zeitbefund:durchfuehrung_erwartet_pflicht_1121` — kein Durchführungs-Befund aus der Zeiterfassung ohne den gesehenen Stand (n°237 a) ; dazu `gesehen` an `antwortDurchIstzeit` (n°237 b, unter `lohn:ist_schritte_schreiben_1117`)

21.11.2026, M8.material (Nacht 20→21.11, DURCH-1, n°237). Ja von M3 zum Codieren (Bus ulyq). Nur Client, keine Migration, kein Recht geändert, keine Lohnzeile geschrieben. Standard AUS.

Befund (DURCH-1, Bus 6qtd) : Die Zeiterfassung (`zeitbefundRepository.durchfuehrungSetzen`, repository.js l.663) prüfte den Stand, den der Bildschirm zeigte (`erwartet`, REV-ZB-19), nur wenn der Aufrufer ihn mitgab ; ohne ihn überschrieb der Befund den eines Kollegen — und dieser Befund steuert den Lohn. Die nachgeholte Bestätigung der Lohnbuchhaltung (`istSchritte` → `antwortDurchIstzeit`) schickte gar keinen Stand : eine Absage des Mitarbeiters, die nach dem Lesen kam, wurde stellvertretend mit « bestätigt » überschrieben.

## (a) Schalter `zeitbefund:durchfuehrung_erwartet_pflicht_1121`
Code : `src/modules/zeitbefund/durchfuehrungErwartet.js` ; in `src/modules/zeitbefund/repository.js` zwei Ersetzungen (Import l.73, Prüfung am Anfang von l.663) — 1567 Zeilen wie vorher.
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : wie heute, Byte für Byte.
- EIN (`"an"`) : ohne `erwartet` lehnt `durchfuehrungSetzen` ab (« Ohne den gesehenen Stand wird keine Durchführung gesetzt — bitte neu ansehen. »), nichts wird geschrieben.
- Alle Aufrufer der App geben `erwartet` schon mit : Zeiterfassung.jsx (die Zeile : der Stand, den die Zeile zeigt ; der ganze Kasten über `kastenDurchfuehrungAuftrag` : « offen »). Der dynamische Weg in App.jsx (`zeitbefundRepository[a.befehl]`) trägt nur `melden`, `qualifizieren`, `istSetzen`. Die Bank prüft das an der Quelle. Für die App ändert das Einschalten also nichts Sichtbares ; es schließt die Tür für künftige Aufrufer ohne Stand.
- Der Schalter bleibt, weil M3 keine neue Ablehnung ohne Schalter erlaubt und Aufrufer außerhalb der App (Bänke, Werkzeuge) noch ohne `erwartet` rufen.

## (b) `gesehen` an `antwortDurchIstzeit` — kein neuer Schalter
Code : `src/modules/bestaetigung/istzeitGesehen.js` ; `istzeitTor.js` l.19 und l.25, `istSchritte.js` l.53 (Ersetzungen, keine Zeile verschoben).
- Die Tür existiert nur unter `lohn:ist_schritte_schreiben_1117` (AUS, Ausnahme n°253 : diese Nacht kein Einschalten). AUS : die Tür lehnt wie heute jeden ab.
- Unter dieser Taste : `istSchritteNachholen` gibt den ROHEN Stand mit, den es auf seinem Abzug von `state:conf2` gelesen hat ; die Tür liest in ihrer Warteschlange neu und lehnt ab (« Die Bestätigung wurde inzwischen gesetzt — nichts wurde geändert ; bitte neu ansehen. »), wenn sich die Schicht seither geändert hat. Ohne `gesehen` urteilt die Tür nicht (wie heute).

## Grenzen
- Die beiden neuen Sätze sind noch nicht in den sechs Sprachen (tt fällt auf Deutsch zurück) ; kein Bildschirm der App erreicht sie heute.
- Der Ist-Weg selbst (`istSetzen`) ist nicht betroffen.

## Einschalten (nur a)
```sql
update public.app_config set value = value || '{"zeitbefund:durchfuehrung_erwartet_pflicht_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : abgelehnt wurde nur, was nicht geschrieben wurde.
