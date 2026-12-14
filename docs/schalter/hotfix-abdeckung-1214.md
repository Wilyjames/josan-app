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
- Beschriftung mit Einheit: „Bedarf 192 Personentage · einsetzbar 0 Personentage“; „Personentage fehlen“ zählt nur das
  SICHERE Defizit (Bedarf − einsetzbar − unsicher); „Warum?“ nennt die Ausschlüsse je Grund (dominanter zuerst) und die
  unsicheren je Grund.
- Gleiche Wörter in den anderen Lesern der Prognose (AssistentPanel, Machbarkeit): „Nachweis noch nicht geprüft“.

## Was AN NICHT ändert

- Die Planungs-Sperre selbst (Wochenplan, Senden): unverändert — „wird geprüft“ bleibt dort gesperrt.
- `lib/zwilling/machbarkeit.js` (Projekt-Machbarkeit) zählt „wird geprüft“ weiter als Ausschluss (nicht Teil dieses Hotfix).

## Bänke

src/__tests__/hf-abdeckung-1214/abdeckung.test.jsx (13 Tests; vor dem Fix 7 rot), UTC und Europe/Berlin.
