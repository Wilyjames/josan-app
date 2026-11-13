# Schalter `josan.deutsch_zuerst` (SMART-JA02, M2, 12.11.2026)

## Worum es geht
Plan `docs/PLAN-SMART-1112.md` §5 JA2. Die Handbücher des Hauses : 35 Hefte, 784 Abschnitte ; 17 Hefte sind
französisch (« Notice d'utilisation », « Notice générale », 546 Abschnitte), 18 deutsch (`mitarbeiter-de` und die
17 « Unterweisung … »). Die Suche ordnet nach Wörtern, nicht nach Sprache : « Wie weise ich ein Fahrzeug zu? »
zitierte drei Abschnitte der französischen Notice Fuhrpark, obwohl die Unterweisung Fuhrpark deutsch antwortet.
Die 546 französischen Abschnitte werden NICHT übersetzt (außer Reichweite) : der Assistent wählt, er schreibt nicht um.

## Schalter
- `app_config.read_from["josan.deutsch_zuerst"] = "ein"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → **AUS (Standard, Prod)** : `handbuchAntwort` antwortet Byte für Byte wie bisher.
- Client : `src/modules/assistent/kiFluss.js` (`DEUTSCH_ZUERST_SCHALTER`, `deutschZuerstAn`, gelesen über
  `readFromKarte`, `src/data/backendFlag.js`). Aufrufer : `AssistentFrage.jsx` gibt den Kontext (Profil) mit.
- Kein Server-Teil, keine Migration, keine Zeile in `src/lib` geändert (Index und Suche werden gelesen, wie sie sind).

## Was EIN ändert (nur bei einer deutschen Frage oder einem Profil auf Deutsch)
1. Gesucht wird in ALLEN Abschnitten (bisher nur die ersten sechs Treffer), mit demselben Filter der tragenden Wörter.
2. Antwortet ein deutscher Abschnitt : es wird NUR Deutsch zitiert — zuerst die Unterweisung des Profils
   (`unterweisung-<profil>`, der Mitarbeiter : `unterweisung-mitarbeiter`), dann `mitarbeiter-de`, dann die anderen
   deutschen Hefte ; bei gleichem Rang die Reihenfolge der Suche. Höchstens drei Abschnitte, wie bisher.
3. Antwortet nur ein französischer Abschnitt : er wird zitiert, und die Antwort sagt es als Hinweis :
   « Nur auf Französisch verfügbar: zu dieser Frage hat kein deutsches Handbuch einen Abschnitt. »
- Unverändert : französische Frage eines französisch eingestellten Profils, vom Faktenraum erkannte Fragen (kein
  Handbuch), der Stand der Hefte und der Vorbehalt « kann veraltet sein », die Tür « Öffnen und zeigen ».
- QM hat keine eigene Unterweisung im Index : für QM beginnt die Reihe bei `mitarbeiter-de`.

## Bank
- `src/modules/assistent/__tests__/handbuch-deutsch-zuerst.test.js` : 30 deutsche Fragen (16 Profile) ; EIN = 0 französische
  Zitate, wenn ein deutscher Abschnitt antwortet ; eigene Unterweisung zuerst ; « Nur auf Französisch verfügbar » ; AUS = gestern.
- `src/__tests__/josan-mass/josan-16.test.js` (SMART-JA01, Zweig `m2/smart-ja1-1112`) : Zahl « deutsch » in EIN.

## Einschalten / Zurück
- Ein : `setzeReadFrom("josan.deutsch_zuerst", "ein")` (System-Health) oder Eintrag in `app_config.read_from`.
- Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert.

## Entscheidung
Zeigt einen anderen Abschnitt, nimmt und schreibt nichts → Geste von A (Bascule), nach Bank grün.
