# Runbook · Schalter `qm:erklaerung_glocke_faellt_1121` — « Deine Erklärung ist gefragt » fällt mit der Antwort

21.11.2026, M8.material (Nacht 20→21.11, Ablösung 2). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS (Regel M6 01:13Z : das Los ZIEHT eine sichtbare Glocke ZURÜCK).

Befund : Das Qualitätsmanagement fordert bei einer Nichtkonformität eine Erklärung an ; der Mitarbeiter bekommt die Glocke « Deine Erklärung ist gefragt » (wichtig, Kennung `nk-erklaerung:<Id>`). Zieht das QM die Frage zurück, fällt die Glocke. Antwortet der Mitarbeiter (« Erklärung senden »), bekommt das QM « Erklärung eingegangen » — die Aufforderung blieb aber beim Mitarbeiter stehen, für eine schon gegebene Antwort.

Code : `src/lib/audit/nichtkonformitaeten.js` (Z. 59 : `NK_ERKLAERUNG_GLOCKE_SCHALTER`, `nkErklaerungGlockeWeg` ; `erklaerungAbgeben` — Zeilenzahl unverändert).
Bänke : `src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js` (Zeuge der Karten, Zeuge der Identität unter AUS, beide Stellungen, abgelehnte Antwort, stumme Tür) ; `src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-rueckzug-pglite.test.js` (Server : Glocke vom Büro-Konto, Rückzug vom Mitarbeiter-Konto).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Aufforderung bleibt nach der Antwort stehen. Die Tür gibt dann das URSPRÜNGLICHE Versprechen selbst zurück (kein `.then` dazwischen ; Zeuge der Identität in der Bank). Der Schlüssel wird beim Aufruf gelesen.
- EIN (`"an"`) : eine ANGENOMMENE Antwort des Mitarbeiters zieht seine Glocke « Deine Erklärung ist gefragt » zurück. Der Rückzug läuft im HINTERGRUND : das Senden der Erklärung wartet nie darauf (offline, totes Netz, Verweigerung). Eine abgelehnte Antwort (leer, falsche Person) zieht nichts zurück.
- « Erklärung eingegangen » an das QM : unverändert. Kein neues Recht, kein neuer Bildschirm, kein neuer Text.

## Einschalten
```sql
update public.app_config set value = value || '{"qm:erklaerung_glocke_faellt_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Probe vor dem Einschalten in der Produktion
In Staging, mit einem QM-Konto und einem Mitarbeiter-Konto :
1. das QM fordert eine Erklärung an : der Mitarbeiter hat die Glocke « Deine Erklärung ist gefragt » ;
2. der Mitarbeiter sendet seine Erklärung : die Glocke ist weg ; das QM hat « Erklärung eingegangen ».

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren.
