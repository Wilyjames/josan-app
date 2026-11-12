# Schalter `stammdaten.schreiben_ohne_plan` (A.u-roles, 11.11.2026 — Bascule : A)

## Worum es geht
Parcours 029 / 030 : die Einsatzleitung öffnet Stammdaten und liest « Sie können hier ändern: Parameter, Mitarbeiter ».
`src/lib/roles.js` l.279 sagt dagegen (le propriétaire, §0 bis) : « le einsatzleiter doit pouvoir voir les stammdaten » — LECTURE ;
die Schrift des Registers bleibt beim Bereich « verwaltung ». Ursache : `stammGruppeDarf` (roles.js l.966) gab die Gruppen
`stamm` (Parameter) und `mitarbeiter` jedem Profil, das den Bereich `plan` schreibt — Spiegel dessen, was der Server annimmt.

## Schalter
- `app_config.read_from["stammdaten.schreiben_ohne_plan"] = "ein"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar / kein Leser gesetzt → AUS (Standard, Prod) : `stammGruppeDarf` antwortet
  für jedes Profil und jede Gruppe wie bisher (Bank, Fall « AUS = gestern »).
- Client : `src/lib/roles.js` (`STAMM_OHNE_PLAN`, `rollenSchalterAn`, `setRollenSchalter`). roles.js liest `read_from` nicht
  selbst (backendFlag → storage → verlauf → roles wäre ein Import-Kreis) : der Leser wird von außen gesetzt.

## Was EIN ändert
- Der Bereich `plan` allein öffnet `stamm` und `mitarbeiter` nicht mehr ; es zählen `verwaltung`, `stammdaten_import`
  und (für `mitarbeiter`) das Recht `mitarbeiter.write`.
- Mit den Standardrechten betrifft das GENAU EIN Profil : die Einsatzleitung. Sie liest Stammdaten weiter (Menü `stamm`
  unverändert) ; « + Mitarbeiter », Parameter, Telefon/Adresse und die LN-Korrekturgründe (`ln/korrekturGrund.js`, Gruppe
  `stamm`) werden ihr am Bildschirm nicht mehr angeboten.
- Unverändert : Administrator, Geschäftsführung, Verwaltung, Teamleiter (`mitarbeiter.write`), die Gruppen `email`,
  `funktionen`, `kraftstoff`, alle Menüs, der Wochenplan selbst.
- Der Schalter nimmt nur, er gibt nie (Bank).

## Stand der Teile (11.11)
1. **Verdrahtung** : FERTIG — `src/data/backendFlag.js` l.20 `setRollenSchalter(readFromKarte)` (Bank
   `u-roles-1111/stamm-schalter-verdrahtung.test.js`).
2. **Server** : Migration `supabase/migrations/20261111400200_stammdaten_schreiben_ohne_plan.sql` (Bereich A, Nummer von A).
   `app_state_feld_halt` überspringt unter EIN den Bereich `plan` für `stamm` / `mitarbeiter` von `app:stammdaten` ; AUS = Fassung
   20261029181000 Wort für Wort. Kein DROP, kein DELETE, keine Zeile der Tabelle geändert. Bank
   `u-roles-1111/stamm-ohne-plan-server-pglite.test.js` : AUS = wie vorher (16 Rollen × alle Schlüssel) ; EIN = Server und Client
   verlieren dieselben zwei Paare (einsatzleiter|stamm, einsatzleiter|mitarbeiter) ; Wert entfernt = zurück.
   Manifest : `supabase/baseline/manifest-abweichungen.json` → `ausstehend["20261111400200"]`.

**DER SCHALTER WIRD NICHT EINGESCHALTET, BEVOR 20261111400200 GELEGT IST** (Staging, dann Prod — Geste von A).
Sonst schließt EIN nur den Bildschirm, und der Server nimmt die Schrift der Einsatzleitung weiter an.

## Einschalten / Zurück
- Ein : `setzeReadFrom("stammdaten.schreiben_ohne_plan", "ein")` (System-Health) oder Eintrag in `app_config.read_from`.
- Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert.

## Entscheidung
Nimmt einem Profil eine Schrift → Geste von A (Delegation 11.11), nach Beweis auf Staging. Erst nach Pose von 20261111400200 auf Staging, Bank grün, dann Prod.
Bank : `src/__tests__/u-roles-1111/stamm-schreiben-ohne-plan-schalter.test.js`.
