# Runbook · Schalter `hotfix:abdeckung_1214` — Abdeckung der nächsten Wochen: nie „einsetzbar 0“ aus einer ungelesenen Quelle

14.12.2026, HOTFIX (AUTO-PLAN im Auftrag von DOK). **Geliefert AUS** — AUS = die Karte von heute, aufs Byte.

- Schlüssel: read_from["hotfix:abdeckung_1214"] = "an". Nur im Browser gelesen (src/lib/hotfixAbdeckung1214.js, `hfAbdeckungAn()`). Keine Migration, kein Eintrag in ETAT-CIBLE.json.
- Rückweg: Schlüssel auf AUS — sofort die Karte von heute; nichts zurückzuspielen.

## Der Befund (Prod, 14.12)

„1 Woche nicht gedeckt — 192 Personentage fehlen“, KW 51 „Bedarf 192 · einsetzbar 0“, unsicher 0.

Ursache (im Bank nachgestellt, src/__tests__/hf-abdeckung-1214/abdeckung.test.jsx): unter einem Dispo-Profil, das medizinische
Nachweise nicht liest (`medizinVerdeckt`), fragt `maPlanbar` für jede Person und jeden kommenden Tag den Server
(`planbar_medizinisch`). Solange die Antwort fehlt, heißt es „Pflichtnachweis (wird geprüft)“ = planbar: false — und die
Bedarfsprognose zählte das als Ausschluss „Nachweis“, für die ganze Belegschaft. Die Karte wurde beim Eintreffen der
Antworten nicht neu gerechnet. Dominanter Ausschluss: `nachweis` (alle Personentage).

## Was AN ändert

- Ein Nein, dessen Gründe ALLE „nicht möglich“ sind (wird geprüft, Prüfung nicht möglich, Lesung der Verwaltung gefallen),
  schließt nicht mehr aus: die Person ist „unsicher“ (`UNSICHER.NACHWEIS_OFFEN`, „Nachweis noch nicht geprüft“) — weder
  einsetzbar noch fehlend. Ein echter Grund (fehlt, abgelaufen, nicht kontrolliert) schließt weiter aus.
- Nachweise nicht gelesen (Verwaltung lädt oder Lesefehler; `maDokumente`/`dokumentTypen` null) → unsicher, nicht mehr „gelesen und leer“.
- Belegschaft leer, obwohl der Plan Bedarf hat → Stammdaten „nicht gelesen“, Karte „nicht gemessen“.
- Die Karte rechnet neu, sobald der Server antwortet (`medizinAbonnieren`).
- Wörter der Eigentümerin (14.12): Titel „KW 51: 192 Schichttage noch nicht besetzt“; Untertitel „Was der Plan braucht,
  verglichen mit den Personen, die in der Woche arbeiten können.“; Zeile „Gebraucht: 192 Schichttage · Verfügbar: 0 Personen-Tage“,
  dann „Es fehlen: 121 × Sicherungsposten (SI), 55 × Sakra (SA) …“ (Name aus dem Funktionskatalog zuerst, Kürzel in Klammern).
  Gezählt wird nur die SICHERE Lücke (Bedarf − verfügbar − offen); „Warum?“ nennt die Ausschlüsse je Grund (häufigster zuerst).
- Kacheln sind Knöpfe (`verhalten/befundKnoepfe1214.jsx`, ganzer <button>, Fokus sichtbar, title sagt das Ziel, ≥ --tap):
  „Schichttage ohne Person“ und „Wochen mit Lücken“ öffnen die Woche im Plan (`oeffnen(w)`); „Personen ohne Rückmeldung
  zur Verfügbarkeit“ klappt die Liste der Personen auf (bei 0 gesperrt, title „Alle haben sich gemeldet“). Jede fehlende
  Funktion ist ein Knopf, der die Woche öffnet — einen Funktionsfilter des Plans kann die Karte nicht ansteuern.
  ZwillingBefund rendert diese Knöpfe nur, wenn ein Befund sie trägt (nur unter diesem Schlüssel): AUS aufs Byte gleich.
- Gleiche Wörter in den anderen Lesern der Prognose (AssistentPanel, Machbarkeit): „Nachweis noch nicht geprüft“.

## Was AN NICHT ändert

- Die Planungs-Sperre selbst (Wochenplan, Senden): unverändert — „wird geprüft“ bleibt dort gesperrt.
- `lib/zwilling/machbarkeit.js` (Projekt-Machbarkeit) zählt „wird geprüft“ weiter als Ausschluss (nicht Teil dieses Hotfix).

## Bänke

src/__tests__/hf-abdeckung-1214/abdeckung.test.jsx (16 Tests; auf ccb6a8debb 10/16 rot), UTC und Europe/Berlin.
