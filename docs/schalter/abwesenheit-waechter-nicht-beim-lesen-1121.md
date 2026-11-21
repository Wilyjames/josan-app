# Schalter `abwesenheit:waechter_nicht_beim_lesen_1121` — die AU-Wache schreibt nicht beim Lesen

M8 · NUIT 21.11.2026 · Befund M3 w3y5 / 1w33 (Sentinelle AbwesenheitWaechter, Staging : 12, dann 5 In-App-Glocken `au_fehlt` an Nicht-Test-Profile, 0 Push, 0 gelesen — jedes Mal nur eine LESENDE Admin-Sitzung auf der Verwaltung).

## Befund

- **Wer sendet** : `src/modules/abwesenheit/components/AbwesenheitWaechter.jsx`, `useEffect` (Fabrik `auMahnungen`, `modules/abwesenheit/logic.js`) → `notificationsRepository.sendeAlle` → `rpc/glocke_senden`. Ids `au-fehlt:<antragId>:<stufe>` (3/7/14 Tage ; Stufe 14 auch an `dispo:<rolle>`).
- **Wer zurückzieht** : derselbe Effekt, `notificationsRepository.raeumeAuf({ praefix: "au-fehlt:" … })` → `rpc/glocke_zurueckziehen`.
- **Auslöser** : montiert in der Dispo-Hauptleiste (`src/legacy/App.jsx`, Z. 5568), **ohne Tür**, für jede Ansicht — anders als `KraftstoffWaechter` / `UnterkunftWaechter` (`src/lib/waechterGate.js`). Jede Büro-Sitzung, die Anträge und Mitarbeiter lädt, wird zur Absenderin der fälligen Mahnungen.
- **Warum Lesen schreibt** : die Wache ist clientseitig und kennt weder Rolle noch Moment. Ein Rechte-Tor allein genügt nicht : master hält `schreiben.abwesenheit`.

## Diff (minimal)

- `src/lib/waechterGate.js` : `abwesenheitWaechterAktiv(drole, schreibRechte, ansicht)` + `auFehltNichtBeimLesenAn()` (= `schalterAn(K) === true` in try/catch).
- `src/legacy/App.jsx` Z. 466 (Import, selbe Zeile) und Z. 5568 (`aktiv={…}`, selbe Zeile) — 2 Zeilen ersetzt, keine eingefügt (22520).

## Zwei Stellungen

`app_config.read_from["abwesenheit:waechter_nicht_beim_lesen_1121"] = "an"` — **nur `"an"`**. Fehlt, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS.

| Zustand | Wer sendet/zieht `au_fehlt` |
|---|---|
| **AUS (Standard)** | wie gestern : jede Dispo-Sitzung, jede Ansicht |
| `"an"` | nur ein Profil mit `schreiben.abwesenheit` (Tabelle, sonst Standard), und nur wenn die gerenderte Ansicht `abwesenheiten` ist |

Folge unter AN : die Mahnungen kommen, sobald eine zuständige Person die Abwesenheiten öffnet — nicht mehr beim Lesen anderer Bildschirme. Wer statt dessen einen festen Absender (z. B. nur `verwaltung`) oder einen Server-Job will : Entscheidung der Inhaberin, nicht dieses Schalters.

## Einschalten / Zurück

Einschalten : `update public.app_config set value = value || '{"abwesenheit:waechter_nicht_beim_lesen_1121": "an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - 'abwesenheit:waechter_nicht_beim_lesen_1121' where key = 'read_from';`

## Bank

`src/__tests__/m8-nuit-1121/au-fehlt-nicht-beim-lesen.test.js` (5) : Karte (7 Werte) ; AUS = überall `true` ; AN = Admin auf Verwaltung stumm ; AN = Schreibprofile auf `abwesenheiten` aktiv, Teamleiter stumm ; Verdrahtung App.jsx. Ohne die Korrektur : rot (0/5).
