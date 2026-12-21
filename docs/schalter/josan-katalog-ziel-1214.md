# Runbook · Schalter `josan:katalog_ziel_1214` — Josan: jede Frage des Katalogs geht zu ihrem Leser

14.12.2026, Fiche nachgetragen von AUTO-LN (Konzept-Audit #391 : Schlüssel ohne Fiche). Code: Z1, 0ab7d1d462. In Produktion AN seit 14:13Z (DOK).

- Schlüssel: read_from["josan:katalog_ziel_1214"] = "an". Nur im Browser gelesen (src/lib/smart/katalogZiel1214.js, `KATALOG_ZIEL_SCHALTER`). Keine Migration, kein Eintrag in ETAT-CIBLE.json.
- Rückweg: Schlüssel auf AUS — sofort der Katalog und Josan von gestern, Bit für Bit; nichts zurückzuspielen.
- Was AN ändert: eine Frage aus „Was kann ich dich fragen?“ (wörtlich, ohne Groß-/Kleinschreibung und Satzzeichen) geht zu dem Leser, der in `KATALOG_ZIEL` für ihre Zeile steht — ein Bereich von Josan (das Recht bleibt das des Bereichs, `darfDomain`) oder eine der ursprünglichen Familien. „lesbar“ heißt: die Frage hat hier einen Leser. Eine Frage ohne Leser bleibt „noch nicht lesbar“ und steht mit Grund in `OHNE_LESER`. Lesestellen: src/lib/assistent/faktenraum.js (zielFuerText), src/lib/assistent/wissen/stellen.js, src/modules/smart/components/KatalogSchirm.jsx (Zahl „davon lesbar“).
- Was AN NICHT ändert: keine Aufträge (ein Auftrag wird vorbereitet, nicht gelesen) ; Lohn nur Art der Auffälligkeit und zuständige Rolle — nie eine Summe, ein Satz oder Zuschläge einer Person.
- Bank: src/__tests__/josan-katalog-ziel-1214/katalog-ziel.test.js.
