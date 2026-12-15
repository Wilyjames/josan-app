# Runbook · Schalter `hotfix:neue_baustelle_paar_1215` — „Neue Baustelle“: ein Team braucht einen gemeinsamen Tag

15.12.2026, HOTFIX (AUTO-LN im Auftrag von DOK ; externe Prüfung 15.12, Punkt 2, Priorität kritisch). **Geliefert AUS** — AUS = die Simulation „Neue Baustelle“ von heute, aufs Byte.

- Schlüssel: read_from["hotfix:neue_baustelle_paar_1215"] = "an". Nur im Browser gelesen (src/modules/zwillingRegler/q2/neueBaustellePaar.js). Keine Migration, kein Serveraufruf, kein Eintrag in ETAT-CIBLE.json.
- Rückweg: Schlüssel auf AUS — sofort die Rechnung von gestern (Summe der freien Tage); nichts zurückzuspielen.
- Der Fehler (AUS): „Aus freien Tagen deckbar“ zählte die freien Werktage jeder Person zusammen. Zwei SI am selben Tag, A nur Montag frei, B nur Dienstag frei: „2 deckbar, Rest 0“ — falsch, die beiden sind nie gemeinsam frei.
- Was AN ändert (Zwilling-Steuerung › Vergleich, Szenario „Neue Baustelle“): getrennt gezeigt werden die **freien Personentage** (einzeln, die Summe von gestern) und die **Tage, an denen das ganze Team frei ist** (mindestens so viele Personen der verlangten Funktion am selben Werktag frei, wie die Baustelle verlangt). Nur diese Tage decken: „Gemeinsam deckbar“ = min(Tage, gemeinsame Tage) × Personen. Unter dem Ergebnis steht je Szenario: die möglichen Tage mit Datum und wie viele frei sind, und was gebunden würde (Personen × Tage) — oder „an keinem Tag … gemeinsam frei“, dann kein Datum.
- Was AN NICHT ändert: es wird niemand eingeplant, nichts gespeichert; keine Namen, kein Lohn. Beauftragt, Geplant, Bestätigt und „Schichten ohne Person“ bleiben wie gestern.
- Bank: src/modules/zwillingRegler/q2/__tests__/neue-baustelle-paar-1215.test.js (Fall der Prüfung und Gegenprobe „beide Montag frei“: 1 möglicher Tag), UTC und Europe/Berlin.
