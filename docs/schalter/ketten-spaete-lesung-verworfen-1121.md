# Runbook · Schalter `ketten:spaete_lesung_verworfen_1121` — eine verspätete Eröffnungs-Lesung überschreibt die Kette eines Geste nicht mehr

21.11.2026, M8.css-desktop (Nacht 20→21.11, n°229a, M6 ojns). Nur Client, keine Migration. Standard AUS.

Befund : `ErsatzKetteHost` liest beim Öffnen die Kette (`kettenRepository.holen`). Antwortet in dieser Zeit eine Geste (z. B. « Als Ersatz wählen », « Ja geben »), setzt `nachGeste` die Kette, die die Tür gerade zurückgegeben hat — danach kommt die früher gestartete Lesung zurück und setzt den ÄLTEREN Stand darüber. Das Fenster ist eng (Lesung langsamer als die Geste), aber gemessen : Bank `src/modules/ketten/__tests__/n229a-ersatzkette-course.test.jsx` (rot auf 726322de76).

Code : `src/modules/ketten/spaeteLesung.js` (`SPAETE_LESUNG_VERWORFEN`, `spaeteLesungVerworfenAn`) ; `src/modules/ketten/components/ErsatzKetteHost.jsx` : der Gesten-Riegel zählt jede gestartete Geste (`verrou.gesten`), die Eröffnungs-Lesung merkt sich den Zähler beim Start.
Bank : `src/modules/ketten/__tests__/n229a-ersatzkette-course.test.jsx` (beide Stellungen, offline, Demo-Speicher, erfundene Namen).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — der Zähler wird mitgezählt, aber nie gelesen.
- EIN (`"an"`) : ist seit dem Start der Eröffnungs-Lesung eine Geste losgegangen, wird die Antwort der Lesung verworfen ; die Kette der Geste bleibt stehen.
- Kein neues Recht, kein neuer Text, kein Schreibweg ändert sich ; die Tür sieht dieselben Aufrufe.

## Einschalten
```sql
update public.app_config set value = value || '{"ketten:spaete_lesung_verworfen_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : verworfen wird nur eine Lesung, die älter ist als die Geste.
