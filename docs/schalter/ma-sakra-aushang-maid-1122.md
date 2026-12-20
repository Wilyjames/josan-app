# Schalter `read_from["ma:sakra_aushang_maid_1122"]` — Sakra-Leser der Aushänge nach maId

M3.w5, 22.11.2026 (n°1038, Befund M3.w3). Bank: `src/__tests__/m3-w5-1122/sakra-aushang-maid.test.jsx` (ROT auf 444f0ee967, dann GRÜN). Code: `src/modules/maHeute/sakraAushangMaId.js`. Leser: `src/legacy/App.jsx` (3 Ersetzungen: `heuteQuellen.istSakra`, `MaAnschlaege` in Heute, `MaAnschlaege` im Team/BrettAlsKanal), `src/modules/maHeute/components/TeamRestZaehler.jsx` (Sakra-Kanal-Zähler und Brett-Leser).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute, Byte für Byte: `istSakra(data,name)` — nach dem **Namen**. Ein Homonym B (gleicher Name wie ein Sakra, andere Fiche) liest die Aushänge als « Sakra » und bekommt den Sakra-Kanal im Team-Rest gezählt. |
| `"an"` | `istSakraRolle(data,name,me.id)` (`lib/sakraMaId.js`, n°457): Sakra nur, wenn eine MEINER Zellen (`istMeineSchicht`, Regel des Plans) eine `traegtLn`-Funktion trägt. |

**Abhängigkeit:** `istSakraRolle` richtet nur nach maId, wenn auch `ma:sakra_maid_1121` = `"an"` (in Prod so) und die Sitzung eine maId trägt; sonst nach dem Namen wie AUS.

## Wirkung unter AN — ein Sichtbarkeitsentzug (darum der eigene AUS-Schalter)
Unter « an » **verliert das Homonym B eine Sichtbarkeit, die es nie hätte haben dürfen**: es liest die Aushänge nicht mehr als Sakra (an Sakras gerichtete Aushänge, Lesequittung als Sakra) und der Sakra-Kanal zählt nicht mehr in seiner Team-Pastille. Der echte Sakra A behält alles. Deshalb NICHT unter `ma:sakra_maid_1121` (bereits an): dort wäre der Entzug ohne Schalter gekommen.

Kein Recht in der Datenbank, kein Schreiben, kein Server geändert. App.jsx bleibt bei 22520 Zeilen (nur Ersetzungen; der Import hängt an der bestehenden Zeile von `lib/sakraMaId.js`).

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"ma:sakra_aushang_maid_1122":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'ma:sakra_aushang_maid_1122' where key = 'read_from';
```
