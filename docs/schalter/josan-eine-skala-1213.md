# Schalter `josan:eine_skala_1213` (J2, 13.12.2026 — Tabelle C, Zeile 350, Konzept 14.2)

## Worum es geht
Konzept 14.2: eine einzige Skala der Selbstständigkeit — die Stufen des Netzes (0–3) und das „Ja“ der
Josan-Aufträge gehören auf dieselbe Skala. Der Regler zeigt diese Skala schon (`zwilling_autonomie_einheitlich`,
Reiter „Selbstständigkeit“): Stufe der Leitung, sonst Netz-Stufe (0 → 1, 1 → 2, 2 und 3 → 4), sonst Startwert —
unter der Grenze der Katalogzeile. Josan las für sein „Ja“ aber eine andere Zahl (`zwilling_autonomie_stufe`: Leitung
oder Startwert, ohne Netz). Derselbe Vorgang konnte im Netz „Auto“ sein und bei Josan nur „vorbereitet“ (Q5: „Ja der
Aufträge FEHLT“).

Mit dem Schalter AN:
- Josan liest die Zeile der einen Skala (neue Quelle `zwillingEineSkala`, über die bestehende Tür
  `leitstandPorten().autonomieEinheitlich()`), und entscheidet damit, ob ein Auftrag nach „Ja“ ausgeführt oder nur
  vorbereitet wird;
- die Prüfung im Entwurf sagt, woher die Stufe kommt: „von der Leitung“, „aus dem Netz · Netz 2 (Auto mit
  Einspruch)“, „Startwert“;
- der Entwurf der Handlungen (`handeln.js`) behält diese Prüfung (vorher ging sie dort verloren).
- Ist die eine Skala nicht lesbar (Leitstand-Schalter aus → 55000, Recht fehlt, Netzfehler): Josan liest wie bisher.

Nie ohne „Ja“: jeder Auftrag wartet weiter auf das Ja. Keine Lohnberechnung berührt.

## Schalter
- `app_config.read_from["josan:eine_skala_1213"] = "an"` → AN. Braucht `josan:voll_handeln_1213` und, damit die Skala
  gelesen wird, `zwilling:leitstand_voll_1213` (Server-Garde von `zwilling_autonomie_einheitlich`).
- fehlt / jeder andere Wert → AUS (Standard, Prod): Josan wie bisher, Zeichen für Zeichen.
- Keine Migration. Client: `src/lib/assistent/wissen/vollHandeln.js`, `src/modules/assistent/wissen/quellen-zwilling.js`,
  eine Zeile in `src/modules/assistent/handeln.js`.

## Bank
`src/lib/assistent/wissen/__tests__/eine-skala-1213.test.js`. Szene: `josan-voll.html?voll=1&skala=1`.

## Grenze (Tabelle C, Zeile 79 — Entscheidung Z1, 13.12.2026)
Q2 5.9 „Nach der Stufe handeln“: Bei Josan bleibt das „Ja“ immer. Die Stufe entscheidet nur, ob Josan einen Auftrag
**nach deinem Ja ausführt** (Stufe ≥ der nötigen Stufe) oder **nur vorbereitet** (darunter). Stufe 4 „Selbst in
Grenzen“ (ausführen ohne Ja, mit Einspruch) gilt nur für Ketten und Daueraufträge (und den Netz-Modus „Auto“), nie für
einen Josan-Auftrag. Grund: die Garde „0 Schreiben ohne Ja“ (`handeln-mit-ja`, `nachricht-vorab-1121`,
`plan-vorab-1121`, `a7-auftragkarte-entwurf-dl`, `eine-skala-1213`: `wartetAufJa === true`) wird nie umgangen.
Keine Variante „Auftrag → Dauerauftrag“.
