# Schalter `ln:kopf_alle_baustellen_1223` — der LN-Kopf nennt alle seine Baustellen

23.12.2026 · A6-LEITUNG, Entscheid COORD4: ein LN je Projektnummer bleibt, sein Kopf nennt beide Baustellen.
Client `src/lib/lnwPlanEingaben.js` (`kopfBaustellen`). Keine Migration, keine Zeile, keine Stunde anders.

- AUS (Standard, kein Eintrag): stehen zwei Baustellen mit derselben Projektnummer auf einem LN, nennt der Kopf nur eine.
- EIN: „Probeheim Strecke / Testdorf BÜ“. Jede Baustelle steht einmal da, zuerst die von gestern. Ein LN mit einer Baustelle bleibt gleich.
- Wirkung beim Einschalten: eine offene Vorbereitung mit mehreren Baustellen bekommt beim nächsten Nachführen eine neue Version,
  weil ihr Kopf sich ändert. Am besten zusammen mit `ln:monat_je_blatt_1223` einschalten: dann entsteht nur eine neue Version, nicht zwei.

Ein: `update public.app_config set value = value || '{"ln:kopf_alle_baustellen_1223": "an"}'::jsonb where key = 'read_from';`
Zurück: `update public.app_config set value = value - 'ln:kopf_alle_baustellen_1223' where key = 'read_from';`

Beweis: `npx vitest run src/__tests__/a6-leitung-1223/lot12-ln-kopf.test.js`
