# Runbook · Material-Rückgabe: enge Tür, Netz-Ausstand, Schalter `material:rueckgabe_nachholen`

> K1-BAU-MAT3, 31.10.2026, Zweig `fix/material-rueckgabe-pruefung` (Auflage L4 aus dem Deploy-Review).
> **Dieses Dokument schaltet nichts.** Umlegen darf nur der Deploy-Agent, und nur mit OK des Inhabers.
> Refs stehen hier nur als `<Staging-Ref>` / `<Prod-Ref>`. Token und Konten kommen aus der Umgebung und werden nie ausgegeben.

## 1. Der Schalterwert: genau `"an"`, alles andere ist AUS

| Wert in `app_config.read_from["material:rueckgabe_nachholen"]` | Wirkung |
|---|---|
| fehlt (Standard, Stand Prod) | **AUS** |
| `"an"` (genau so: Kleinbuchstaben, als JSON-Zeichenkette) | **AN** |
| `"ein"`, `"AN"`, `"An"`, `"on"`, `"true"`, `true`, `1`, `"aus"`, jeder andere Wert | **AUS** |

- Gelesen wird der Wert von `schalterAn()` in `src/data/backendFlag.js`. Die Funktion prüft auf Gleichheit mit `"an"`, ohne Umwandlung. Dieselbe Regel gilt für `dokumente:archiv`.
- **`"ein"` schaltet nichts ein.** Das Wort ist in keinem Leser vorgesehen, und es wird auch nichts umbenannt. Wer „ein“ meint, schreibt `"an"`.
- Die lokale Überschreibung `localStorage v2:read_from` (für Abnahmen) folgt derselben Regel.
- Der Browser liest `read_from` höchstens alle 5 Minuten neu. Ein Umlegen wirkt also ohne neues Deployment, aber mit bis zu 5 Minuten Verzug.

## 2. Was der Schalter tut, und was ohne ihn läuft

**Ohne Schalter (immer):**
- Die MA-Rückgabe geht über `material_rueckgabe_einreichen` (Migrationen `20261031151000` und `20261031151100`). Die Funktion hängt genau eine Rückgabe an und schreibt nie den ganzen Schlüssel.
- Die Tür setzt serverseitig: `0 < menge ≤ 100000`, endlich; Rückgabe kleiner als 8192 Zeichen; `notiz` höchstens 2000 Zeichen; in der Journal-Zeile `wer`, `maId` und `ts`. Für eine MA-Sitzung ist `maName` immer der eigene Name.
- **Netz-Ausstand (M2):** Scheitert eine Rückgabe am Netz, legt das Gerät sie in den Schlüssel `material:rueckgaben:ausstand:<konto-id>` (Gerätespeicher). Beim nächsten Öffnen des Materials oder beim Ereignis `online` geht sie über die Tür, auch ohne Schalter. Es ist die frische Eingabe des MA, kein Altbestand. Der ganze Schlüssel `state:material` wird dabei nie geschrieben. Einen echten Refus vermerkt das Gerät an der Zeile und wiederholt ihn nicht selbst. Gelöscht wird nichts.
- **Merker „gesendet“ (L2):** `material:rueckgaben:gesendet:<konto-id>`, höchstens 200 Einträge. Er wird auch bei AUS geschrieben (A5 des K4-Prüfers) und räumt sich selbst auf, sobald der Server-Stand die `id` trägt. Ein anderes Konto auf demselben Gerät sieht ihn nicht. Der frühere Schlüssel ohne Konto wird weder gelesen noch gelöscht.
- **Papierkorb (M1):** `ausstand:papierkorb` führt je Schlüssel eine Liste. Hat ein Schlüssel nur einen Eintrag, steht dort wie bisher das Objekt allein.
- Hinweis „Nicht gesendet — liegt nur auf diesem Gerät“: Er gilt für Rückgaben, die nur in der Warteschlange oder im Papierkorb geparkt sind. Hat der MA dieselbe Position seither erfolgreich neu eingereicht, verschwindet er (L3). Dafür müssen Artikel, Baustelle und MA gleich sein, die neue Rückgabe muss später sein und mindestens dieselbe Menge haben.

**Nur mit `"an"`:**
- Beim Öffnen holt das Gerät die **geparkten** Rückgaben über die Tür nach: aus der Warteschlange (`teil_verweigert`/`verweigert`) und aus dem Papierkorb („automatisch beiseitegelegt“, auch frühere Einträge derselben Liste). Die Tür ist idempotent je `id`. Hat der MA die Menge inzwischen selbst neu eingereicht, bleibt die alte geparkte liegen und wird als „überholt“ gezählt. Der geparkte Stand selbst wird nicht angefasst.

## 2a. « Draußen » und Grenzen: Server und Client (Migration `20261031151400`)
- **Draußen an einer Position** (Artikel × Baustelle), am Server gerechnet wie `artikelStand` (`src/modules/material/logic.js`, Schleife über `bewegungen`):
  - `verbrauch` und `defekt_erledigt` zählen nicht;
  - `rueckgabe`, `verlust` und `schaden` ziehen ab;
  - **jeder andere Typ zählt dazu**, so wie im Client;
  - Mengen liest der Server wie `mengeZahl` (Zahl oder Text, Tausenderpunkt, Komma).
- **Saldo eines MA** wie `meinMaterial`: `ausgabe` an ihn (Name oder `empfaengerId`) zählt dazu, `rueckgabe` durch ihn zieht ab.
- **Bewusst NICHT am Server:** die Abzüge aus dem Verbrauchs-Tiroir (`verbrauchSaldo`), die Verteilung auf Träger (`traegerAnteile`, `traegerBestand`) und das Register der QR-Einheiten. Diese Teile senken die Menge im Client nur. Der Server bleibt damit eine **Obergrenze**: Er sperrt nie, was der Client erlaubt, und lässt nichts darüber hinaus durch.
- **Einreichen** (Tür): Menge ≤ min(Saldo, draußen) − eigene Rückgaben „pruefung“ (22023).
- **Freigabe** (Trigger `trg_16_material_freigabe_grenze`): Die Summe je Position darf nicht über dem liegen, was vorher draußen war (23514).
  - Der Trigger steigt sofort aus, wenn `rueckgaben` gleich bleibt.
  - Bei UPDATE liest er `OLD`.
  - Gerechnet wird linear.
- **Wartende Rückgaben (M2):** Endgültig ist eine Absage nur bei 22023, 42501 oder 23514. Die Rückgabe bleibt dann als „nicht gesendet / abgelehnt“ auf dem Gerät und zählt nicht mehr „in Prüfung“. 401, 5xx und Zeitüberschreitung bleiben in der Liste und gehen erneut. Verlauf und Glocke des Lagers gehen erst nach dem Senden.
- **Einspielreihenfolge:** `20261031151000` → `151100` → `151200` → `151300` → `151400`, dann der Client, Schalter AUS.

## 3. Umlegen und Rückweg (nur Deploy-Agent, je Ref, Staging vor Prod)

Umlegen:
```sql
update public.app_config
   set value = coalesce(value, '{}'::jsonb) || '{"material:rueckgabe_nachholen":"an"}'::jsonb
 where key = 'read_from';
```
Rückweg (AUS = der Wert fehlt):
```sql
update public.app_config set value = value - 'material:rueckgabe_nachholen' where key = 'read_from';
```
Prüfen: `select value -> 'material:rueckgabe_nachholen' from public.app_config where key = 'read_from';` ergibt `"an"` oder `null`.

## 4. Bänke
- `src/__tests__/k1/material-rueckgabe-einreichen-pglite.test.js`: Tür, Schalter AUS/AN, Papierkorb, keine Dublette.
- `src/__tests__/k1/material-rueckgabe-grenzen-pglite.test.js`: M3/L1 unter RLS.
- `src/__tests__/k1/material-rueckgabe-ausstand-pglite.test.js`: M1, M2, L2, L3.
