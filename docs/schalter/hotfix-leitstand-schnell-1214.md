# Runbook · Schalter `hotfix:leitstand_schnell_1214` — Leitstand schneller (gleiche Zahlen)

14.12.2026, HOTFIX (AUTO-RES im Auftrag von DOK). **Geliefert AUS** — AUS = der Leitstand von gestern, aufs Byte.

- Schlüssel: read_from["hotfix:leitstand_schnell_1214"] = "an". Nur im Browser gelesen (src/modules/zwillingRegler/leitstand/schnell.js). Keine Migration, kein Eintrag in ETAT-CIBLE.json.
- Rückweg: Schlüssel auf AUS — sofort der Leitstand von gestern; nichts zurückzuspielen.
- Was AN ändert (Cockpit › Lage › Leitstand, Geschäftsführung): die unabhängigen Lesungen laufen parallel (Wahrheit des Plans, Diagnose/Schalter-Fiche, Erreichbarkeit), die nachgeladenen Programmteile werden vorab geholt, die Zahlen erscheinen, ohne auf die zwei Schreibvorgänge der Historie zu warten (sie laufen danach, in derselben Reihenfolge), die Fakten-Prognose wird nur neu gerechnet, wenn sich Daten, Fälle oder Tag ändern, und übernimmt die schon gerechnete Woche statt sie ein zweites Mal zu rechnen, und die Fall-Liste der Lage behält ihre Referenz, solange ihr Inhalt gleich ist.
- Was AN NICHT ändert: keine Formel, keine Schwelle, keine Lesung mehr oder weniger — dieselben Zahlen (Bank: gleiches HTML AUS/AN, gleiches gelesenes Objekt).
- Bänke: src/modules/zwillingRegler/leitstand/__tests__/hotfix-schnell-1214/ (gleich.test.jsx, schnell-1214-browser.test.js), UTC und Europe/Berlin.
