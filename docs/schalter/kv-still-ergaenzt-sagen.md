# Schalter `kv.still_ergaenzt_sagen` (M2.chef-serveur-2, 11.11.2026)

## Worum es geht
trg_17 `app_state_feldprojektion_garde()` (Branche `still_ergaenzt`, 20261028020000:489) : für eine Clé mit
`still_ergaenzt = true` (heute **nur `app:stammdaten`**) geht ein Schreiben, das NUR Schlüssel hinzufügt, die
außerhalb der Gruppen der Sitzung liegen, **ohne etwas zu schreiben** durch : Version +1, Antwort « ok ».
Gewollt für die Normalisierung (`normSd`, `src/lib/lohn.js:930` : `chefTel ""`, `psa {}`, `zielStunden 40`,
`kombinationen[].aktiv true` …). Lügend für echte Daten (azkModus, kundenStammdaten, eine Baustellenadresse,
`verbrauch` von wem, der die Gruppe kraftstoff nicht hält, ein neuer Schlüssel) : still verloren.

## Schalter
- `app_config.read_from["kv.still_ergaenzt_sagen"] = "ein"` → EIN.
- fehlt / `aus` / jeder andere Wert (auch `EIN`, `true`) → AUS (Standard) : Wort für Wort wie heute.

## Was EIN ändert (Migration `20261111429960_still_ergaenzt_sagen.sql`)
In der still-Branche listet `app_state_still_ergaenzt_sagen(gk, alt, neu)` die Ergänzungen (Pfad, Wert ; gleiche
Paarung wie `app_state_feld_nur_ergaenzt` : Objekte je Schlüssel, Listen je `id`) :
- **still geduldet (wie heute)** : Wert LEER (`null`, `""`, `[]`, `{}`, oder Objekt/Liste aus lauter Leerem — `0` und
  `false` sind NICHT leer) **oder** gleich dem normSd-Standard dieses Pfads (`app_state_still_normwerte` :
  kunden-Standard, verbrauch 8, preis 2, fuelBudget 0, zielStunden 40, istToleranz 15, urlaubTage 25, pausenregel,
  `kombinationen[].aktiv` true — von der Bank gegen `normSd` selbst geprüft).
- **sonst** : `42501`, Meldung « Keine Berechtigung — nicht gespeichert, gehört nicht zum eigenen Schreibbereich:
  <Pfade> (app:stammdaten) », `hint = 'feld_nicht_erlaubt'`, `detail` = JSON-Liste der Pfade (nie Werte).
In beiden Fällen wird nichts geschrieben (wie heute) ; neu ist nur, dass es GESAGT wird.
Mechanik : eine Zeile in trg_17 gepfropft (pg_get_functiondef + replace, Motiv genau 1 Mal, Marke
`/* 20261111429960 still_ergaenzt_sagen */`). Kein neuer Trigger, keine Tabelle, keine Zeile in
`app_state_feldprojektion` / `app_state_feldgruppe` / `role_permissions`.

## Wer sieht was sich ändert (Rechte der Prod, `supabase/baseline/rollenrechte-produktion.json`)
Gemessen (Bank ①/②), Gruppen der Sitzung für `app:stammdaten` :

| Rolle | hält | heute (AUS) still verloren | unter EIN |
|---|---|---|---|
| lohn | lohn, vertragsstunden | azkModus*, kundenStammdaten, chefTel, verbrauch, Baustellenadresse, neuer Schlüssel | 42501 gesagt |
| kraftstoff | kraftstoff | azkModus, kundenStammdaten, chefTel, Baustellenadresse, neuer Schlüssel | 42501 gesagt |
| unterkunft | baustellen_adresse | azkModus, kundenStammdaten, chefTel, verbrauch, neuer Schlüssel | 42501 gesagt |
| teamleiter, einsatzleiter, verwaltung | stamm (… ohne kraftstoff) | verbrauch / verbrauchBus (Gruppe kraftstoff) | 42501 gesagt |
| master, chefin | ganz | — | unverändert |
| fahrgemeinschaft, statistiker, projektmanager, fuhrpark, material, lnb, qm, ma | — | (schon 42501 bzw. trg_15) | unverändert |

\* mit 429600 (L21) schreibt der Lohn azkModus & Co. wirklich (beide Stellungen) — er fällt aus der Liste.
Normalisierung (normSd-Blob ohne Eingabe) : bleibt für alle still (N1 unterkunft ; N2 kombinationen ohne `aktiv` :
teamleiter, einsatzleiter, lohn, kraftstoff, unterkunft). Niemand verliert ein Schreibrecht : was EIN ablehnt,
wurde schon heute nicht gespeichert.

## Bänke
- `src/__tests__/zero-still-ergaenzt-1111/still-ergaenzt-sagen-pglite.test.js` : ① Messung AUS (gefroren) ;
  ② EIN (24 Lügen gesagt, 23 mit L21 ; 6 Normalisierungen still ; alle anderen Zellen = AUS) ; ③ Katalog = normSd ;
  ④ L21 ; ⑤ Rejeu (Client : `istVerweigert` → « verweigert », nicht automatisch neu gesendet), rejouable, Motiv ;
  ⑥ zurück AUS ; ⑦ Rollback.
- unverändert grün : w4 r32-feldprojektion-*, zero-p059-1-1111/*, zero-gf-c-12-1111, m02, c-eventlog, s2, lot-l-sicherheit.

## Einschalten
1. **Nicht einschalten, bevor 20261111429960 liegt** (Staging, dann Prod). Besser nach 429600 (L21), sonst bekommt
   die Lohnbuchhaltung für ihre Lohn-Einstellungen 42501 statt eines stillen « ok » (ehrlich, aber störend).
2. `setzeReadFrom("kv.still_ergaenzt_sagen", "ein")` oder Eintrag in `app_config.read_from`.

## Beobachten
- Client : Bandeau « verweigert » (storage.js `HALTEGRUENDE`), Konsole `[storage]`, Meldungen der Rollen oben.
- Server : die still-Branche hat **kein eigenes Journal** und hinterlässt keine Spur des verworfenen Inhalts (der
  Wert bleibt der alte ; ob die Zeilen-Trigger die unveränderte Zeile mitzählen, ist nicht gemessen) — eine
  Zählung des HEUTIGEN Verlusts ist daher nicht möglich. Unter EIN sieht man die 42501 nur in den Logs von PostgREST /
  Supabase (Status 403, Hint `feld_nicht_erlaubt`). Lesend nachprüfbar ist nur der Ist-Stand der Clé, z. B. ob die
  Normalform-Felder schon im Blob liegen (dann trifft die Normalisierung die still-Branche nicht) :
  `select k, value::jsonb ? k as da from public.app_state, unnest(array['chefTel','psa','zielStunden','istToleranz','urlaubTage','verbrauch','preis','fuelBudget','pausenregel']) k where key = 'app:stammdaten';`

## Zurück
- sofort : `update public.app_config set value = value - 'kv.still_ergaenzt_sagen' where key = 'read_from';`
- ganz : die markierte Zeile aus dem Körper von `app_state_feldprojektion_garde()` entfernen (pg_get_functiondef +
  replace, siehe Bank ⑦), dann `drop function` der fünf Funktionen `app_state_still_*` (Liste im Kopf der Migration).

## Offen (nicht dieser Schalter)
- Gemischtes Schreiben (eigenes Feld geändert UND fremdes hinzugefügt) : die Projektion schreibt den eigenen Teil
  und verwirft den fremden still (gewollt seit R3.2, Bank L21 ④) — unverändert.
- Pfade, die `app_state_eigen_schreiben` vor dem Trigger zurücksetzt (`ohne` : z. B. `mitarbeiter[*fremd].geburtstag`
  ohne personal.select) : « ok », v+0, nichts geschrieben — andere Mechanik, unverändert.
