# `concept:ziel_hebel_klick_1214` — Runbook · Schalter `concept:ziel_hebel_klick_1214` — Hebel in „Mein Regelkreis“ öffnen ihr Fenster

14.12.2026, AUTO-LN im Auftrag von DOK (Konzept-Audit, Gruppe 4 : #237 #283 #289 #295 #301 #307 #313 #318 #325 #330). **Geliefert AUS** — AUS = die Karte der Produktion 46145857ee, aufs Byte.

- Schlüssel: read_from["concept:ziel_hebel_klick_1214"] = "an". Nur im Browser gelesen (src/modules/zwillingRegler/premium/hebelKlick.js). Keine Migration, kein Serveraufruf, kein Eintrag in ETAT-CIBLE.json.
- Rückweg: Schlüssel auf AUS — sofort die Karte von gestern (die Hebel wieder als stille Markierungen); nichts zurückzuspielen.
- Was AN ändert (Lage › Mein Regelkreis, Premium-Karte, alle Büro-Profile): jeder Hebel des Kapitels 11 ist ein Knopf, der das Fenster öffnet, in dem dieser Schritt gemacht wird (derselbe Weg wie „Öffnen“ bei den Aktionen). Die Zuordnung Hebel → Fenster steht in `HEBEL_VIEW` (Quelle: KATALOG-1213, Spalte Bildschirm).
- Was AN NICHT ändert: es wird nichts ausgeführt, nichts gespeichert, keine Autonomie-Messung geschrieben — der Knopf öffnet nur das Fenster. Ein Fenster, das nicht im Menü des Profils steht, wird nie geöffnet: der Knopf bleibt deaktiviert und sagt „Dieses Fenster ist nicht in deinem Menü.“ (heute ein Fall: Fuhrpark › „Arbeitsunfall als bearbeitet markieren“, das Verbandbuch liegt unter Büro › Medizinisch).
- Voraussetzung: zwilling:leitstand_voll_1213 und zwilling:premium_ueberall_1213 (die Premium-Karte). Ohne sie ändert der Schlüssel nichts.
- Bank: src/modules/zwillingRegler/premium/__tests__/ziel-hebel-klick-1214.test.jsx (AUS = Fixture der 15 Profile, gerendert auf 46145857ee vor der Änderung), UTC und Europe/Berlin.
