# josan:plan_updater_warten_1122

**Wo:** `app_config.read_from["josan:plan_updater_warten_1122"]` — nur der Wert `"an"` schaltet ein. Standard: **AUS**.
Nur Client (keine Migration, kein neuer Schreibweg) — kein Eintrag in ETAT-CIBLE.json.

## Der Fehler (22.11.2026, in Chromium gemessen)

Die Türen `planSchreiben` / `planZuruecknehmen` des Assistenten lesen ihr Merkmal (`gesetzt`, `angewandt`) direkt nach `updateWeek(…)`.
In App.jsx ist `updateWeek` ein `setData(d => …)`: der Mutator läuft im Updater von React. React ruft ihn nur dann sofort auf,
wenn die Komponente nichts Offenes hat. Direkt nach einem anderen Rendern derselben Komponente, oder wenn eine andere Änderung wartet,
ruft React ihn erst beim nächsten Rendern auf. Die Tür sagte dann
„Die Zeile ist seitdem belegt; es wurde nichts geschrieben." — und die Person wurde trotzdem eingeplant und gespeichert
(ohne Verlaufseintrag `schicht_zugewiesen`, ohne „Rückgängig").

## AN

Die Tür wartet, bis der Mutator gelaufen ist (höchstens 3 s), und liest erst dann ihr Merkmal.

- Mutator gelaufen und Zelle gesetzt → wie ein normaler Erfolg (Verlauf, „Rückgängig").
- Mutator gelaufen, Zeile wirklich belegt → „Die Zeile ist seitdem belegt…" wie bisher, nichts geschrieben.
- Mutator nie gelaufen (Woche nicht geladen, Sperre des Bildschirms) →
  „Der Plan hat die Änderung nicht angenommen (die Woche ist nicht geladen oder gesperrt); es wurde nichts geschrieben."

**AUS:** exakt das heutige Verhalten.

## Zusammenspiel

Unabhängig von `josan:plan_bestaetigt_1122` (n°1021), aber zusammen sinnvoll: erst wartet die Tür auf den Mutator, dann auf die Bestätigung des Servers.
Empfehlung: beide zusammen einschalten.

## Dateien

- `src/modules/assistent/planUpdaterWarten.js` (neu).
- `src/lib/assistent/planTuer.js`, `src/lib/assistent/planZurueck.js` — je 3 Zeilen.
- App.jsx, styles.js, roles.js: nicht berührt.

## Beweise

- `src/__tests__/hf-assistent-updater-1122/tuer-updater-spaeter-chromium.test.js` — echtes React in echtem Chromium, echte Tür; rot auf der Basis, grün mit dem Fix; ④ pinnt AUS.
- `src/modules/assistent/__tests__/plan-updater-warten-1122.test.js` — beide Türen mit einem verzögerten Wirt, ohne Browser.

## Einschalten / Ausschalten

```sql
-- EIN
update public.app_config set value = jsonb_set(value, '{josan:plan_updater_warten_1122}', '"an"') where key = 'read_from';
-- AUS (Rückweg)
update public.app_config set value = value - 'josan:plan_updater_warten_1122' where key = 'read_from';
```

## Bekannte Grenzen

- Läuft der Mutator zweimal (React rechnet neu) und die Zeile ist beim zweiten Mal belegt, bleibt das Merkmal vom ersten Lauf stehen — wie heute. Mit `josan:plan_bestaetigt_1122` fängt die Server-Bestätigung diesen Fall nicht ab (die Woche wird ohne die Zelle gespeichert); selten, nicht beobachtet.
- Nur die zwei Plan-Türen des Assistenten.
