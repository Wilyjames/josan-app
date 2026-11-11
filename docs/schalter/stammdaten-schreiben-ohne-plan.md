# Schalter `stammdaten.schreiben_ohne_plan` (A.u-roles, 11.11.2026 — Bascule : A)

## Worum es geht
Parcours 029 / 030 : die Einsatzleitung öffnet Stammdaten und liest « Sie können hier ändern: Parameter, Mitarbeiter ».
`src/lib/roles.js` l.279 sagt dagegen (Wilfrid, §0 bis) : « le einsatzleiter doit pouvoir voir les stammdaten » — LECTURE ;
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

## Was NOCH FEHLT, bevor EIN etwas bewirkt
1. **Verdrahtung** (eine Zeile außerhalb von roles.js, Eigentümer von `src/data/backendFlag.js` oder des App-Starts) :
   `setRollenSchalter(readFromKarte)`. Ohne sie bleibt der Schalter AUS, egal was in `read_from` steht.
2. **Server** : `app_state_feldgruppe` nimmt die Schrift der Einsatzleitung weiter an. EIN ist deshalb nur die Sicht am
   Bildschirm. Für die strenge Regel braucht es eine NEUE Migration (Bereich A 20261111400000–409999, noch nicht geschrieben,
   Nummer beim Chef anfragen), hinter demselben Schalter, Staging zuerst.

## Einschalten / Zurück
- Ein : `setzeReadFrom("stammdaten.schreiben_ohne_plan", "ein")` (System-Health) oder Eintrag in `app_config.read_from`.
- Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert.

## Entscheidung
Nimmt einem Profil eine Schrift → Geste von A (Delegation 11.11), nach Beweis auf Staging. Empfehlung : erst nach Punkt 1 und 2.
Bank : `src/__tests__/u-roles-1111/stamm-schreiben-ohne-plan-schalter.test.js`.
