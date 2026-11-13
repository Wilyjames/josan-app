# Schalter `read_from["material:stueck_familien"]` — ein einziger Richter für ganze Stückzahlen (bus …tid4)

M1.ba-21, 13.11.2026 (Zug 37). Keine Migration. Nur Frontend.
Code: `src/modules/material/stueckJuge.js` (Schalter), `materialName.js` (`stueckGanzFehlerEinheit`), `logic.js` (`mengeGanzFehler`), `repository.js` (lädt `stueckJuge.js`).
Bank: `src/modules/material/__tests__/ba21-stueck-juge-un-seul.test.js` (ohne den Fix rot, mit dem Fix grün).

## Gemessen auf der Prod (ee18deeb2c)

Zwei Richter leben nebeneinander (Spruch A …2zfy hat §17.22 und P034-02 zusammengelegt, aber nur für Stück):

| Einheit, Menge 1,5 | fünf Türen (Ausgabe, Rückgabe, Transfer, Verlust, Verbrauch) | Bestandskorrektur (bestandStreng) |
|---|---|---|
| Stück, Stk | abgelehnt | abgelehnt |
| Stck, pcs, Stücke | abgelehnt | **angenommen** |
| Paar, Satz, Set | **angenommen** | abgelehnt |
| Meter, kg | angenommen | angenommen |

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | Genau wie heute (Tabelle oben). |
| `"an"` | Ein Richter für alle: die Familientabelle (Stck, pcs, Stücke …) **und** Paar, Satz, Set. 1,5 Paar wird an allen fünf Türen und auf dem Bildschirm abgelehnt; die Bestandskorrektur kennt Stck, pcs, Stücke. Meter und kg behalten ihre Nachkommastellen. Der genaue Rest eines alten halben Stücks (vor der Regel geschrieben) geht weiter in einem Zug zurück (`stueckRestFehler`). Ein Artikel ohne Einheit wird in der Bestandskorrektur weiterhin nicht beurteilt (n394 ③). |

Es wird nichts geschrieben und nichts gelöscht: Der Schalter lehnt nur neue halbe Paare/Sätze ab.

## Umlegen (A, nach dem Beweis)

`read_from["material:stueck_familien"] = "an"` in `app_config`. Der Cache liest alle 5 Minuten neu; kein Deploy nötig. Lokaler Test: `v2:read_from` im Browser.

## Zurück

Wert entfernen (oder auf etwas anderes als `"an"` setzen).
