# Schalter `zwilling:plan_wirkung_1213` (Z1, 13.12.2026 — Tabelle C, Zeile 202 ⑤)

## Worum es geht
Im Wochenplan der Einsatzsteuerung wird jede Zelle wie bisher **400 ms nach der Eingabe** gespeichert
(`updateWeek` → `wocheAendern` → Kontingent-Prüfung → `saveWeekDebounced`). Dieser Weg bleibt unverändert.

Mit dem Schalter AN erscheint direkt nach der Eingabe unten am Bildschirm der Hinweis **„Wirkung dieser Änderung“**:
- **Stunden**: geplante Wochenstunden der betroffenen Personen vorher → nachher (`weekAuslastung`, Ampel Ø 48 h);
- **Arbeitszeit (ArbZG)**: neue und weggefallene Hinweise der Eingabekarte (`arbzgMap`: über 10 Stunden am Tag,
  weniger als 11 Stunden Ruhe, Nachtarbeit);
- **Abdeckung**: was der Sollbesetzung der betroffenen Schichten fehlt, vorher → nachher (`sollAbgleich`);
- **LV**: geplante Stunden je Funktion auf Projekten mit LV-Stunden, und ob die Funktion im LV steht
  (Projektregeln `gehoertZuProjekt`, `fnCode`; die Projektliste wird erst gelesen, wenn der Hinweis erscheint).
- **„Rückgängig“** spielt den vorigen Wert über **denselben Weg** zurück (`updateWeek`, also dieselbe Prüfung und
  dieselbe Speicherung nach 400 ms). Eine Zelle, die inzwischen erneut geändert wurde, wird nicht überschrieben.
  Das Tippen eines Namens zählt als eine Änderung: „Rückgängig“ setzt den Wert vor dem ersten Buchstaben zurück.
- Am Telefon: vier kurze Angaben, Einzelheiten auf Wunsch. Escape oder „Schließen“ blendet den Hinweis aus.

Keine Lohnberechnung gelesen oder geändert, kein Betrag angezeigt.

## Schalter
- `app_config.read_from["zwilling:plan_wirkung_1213"] = "an"` → AN.
- fehlt / jeder andere Wert → AUS (Standard, Prod): `planWirkungMerken` kehrt sofort zurück — nichts gemerkt,
  nichts eingehängt, nichts geladen, nichts gelesen. Der Wochenplan ist der von gestern.
- Keine Migration. Client: `src/lib/planung/planWirkung.js` (Merken, Rückgängig, eigene Wurzel unter `<body>`),
  `src/modules/einsatzsteuerung/planWirkung/` (`wirkungRechnen.js` rein, `PlanWirkungBand.jsx`).
- App.jsx: zwei bestehende Zeilen, keine neue (Schicht Z1WIRKUNG, `docs/tagesbericht/Z1WIRKUNG-APP-PATCH.md`):
  l.525 (Import), l.2410 (`updateWeek` meldet die Änderung NACH `saveWeekDebounced`).

## Bank
`src/__tests__/l202-plan-wirkung-1213/plan-wirkung.test.jsx`; Schichten: `app-kopplung`, `erfassungs-stand`,
`tb-ersatz-bericht-tag`.
