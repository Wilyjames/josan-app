# Schalter `plan:treffpunkt_nur_uk_kraft` (HOTFIX-FLOTTE, 11.11.2026 — Bascule : le propriétaire)

## Worum es geht
Ordre de le propriétaire (11.11 ~12:05Z, point 5) : « SEULS le Unterkunft-Manager et le Tank-Manager peuvent modifier le
Treffpunkt. » Heute schreibt jeder, der den Wochenplan schreibt (`darfSchreiben("plan")`), das Feld `tp` eines Tages
(App.jsx:10717, Kasten « Treffpunkt »). Für die Einsatzleitung ist das ein RETRAIT de droit → hinter einem Schalter,
Standard AUS (règle permanente : aucun droit retiré sans interrupteur AUS).

## Schalter
- `app_config.read_from["plan:treffpunkt_nur_uk_kraft"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute**, byte-gleich im Verhalten.
- Client : `src/lib/treffpunktRecht.js` (`treffpunktDarf(drole)`, `TREFFPUNKT_SCHREIBER`), gelesen über
  `schalterAn` (`src/data/backendFlag.js`).
- App.jsx (Zeilen ERSETZT, 22520 bleibt) : l.169 Import ; l.9305 Tor `setDay` (Feld `tp` refusé sans droit) ;
  l.10717 Feld `readOnly` + Hinweis.

## Was EIN ändert
- Den Treffpunkt ändern nur noch : master, chefin, unterkunft, kraftstoff.
- Einsatzleitung, Teamleiter und alle anderen Plan-Schreiber : das Feld ist lesbar, aber schreibgeschützt ; die Tür
  `setDay(…,"tp",…)` lehnt ab.
- Unverändert : alle anderen Felder des Tages, das Kopieren des Treffpunkts in neue Schichten (Übernahme vom Kasten),
  das Leeren eines Tages.

## Was NICHT drin ist (ehrlich)
- **Kein Server-Tor.** Der Schalter schließt den Bildschirm ; der Server (`plan:week`) nimmt `tp` weiter von jedem
  Plan-Schreiber an. Ein Server-Tor wäre SQL neu (Nummer von M2/A, Antrag vorher).
- **unterkunft / kraftstoff schreiben den Plan heute nicht** (kraftstoff = nur die Spalte « mit Auto »). EIN gibt ihnen
  am Feld die Hand ; ob der Server ihre Schrift auf `tp` annimmt, ist auf Staging zu beweisen, BEVOR der Schalter in
  Prod auf « an » geht. Sonst sehen sie ein offenes Feld, dessen Schrift abgelehnt wird.

## Einschalten / Zurück
- Ein : `setzeReadFrom("plan:treffpunkt_nur_uk_kraft", "an")` (System-Health) oder Eintrag in `app_config.read_from`.
- Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert.

## Entscheidung
Nimmt der Einsatzleitung eine Schrift → **Bascule : le propriétaire**, nach Beweis auf Staging (Geste von A).
Bank : `src/__tests__/hotfix-flotte-1111/treffpunkt-schalter.test.js` (AUS = wie gestern für jedes Profil ; AN = nur die vier).
