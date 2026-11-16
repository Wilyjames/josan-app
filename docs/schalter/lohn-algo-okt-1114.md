# Interrupteur `lohn:algo_okt_1114` — P1 P21, train 41 (14.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:algo_okt_1114"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `algoOktAn()` (src/lib/lohnSchalter1114.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M4 allume, au train 43.** Ordre : staging d'abord, puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Les heures Büro sont calculées sans la date, donc avec l'ancienne règle de pause. Une Schulung d'un seul samedi ou dimanche n'est pas comptée. Un Feiertag avant l'Eintritt ou après l'Austritt est compté. | Les heures Büro suivent la règle de pause DU JOUR (buero.js `eintragen` et `korrigieren`, bueroPlausi.js `bueroNetto`). Une Schulung d'un seul jour de week-end compte (nachweis.js). Un Feiertag hors Eintritt/Austritt n'est pas compté. | **Montant de paie** | `lohn-algo-okt-app-korrekturen` (AN et AUS), `lohn-algo-okt-optionen`, `lohn-algo-okt-stundenzettel-regel` |

Retour en arrière : supprimer l'entrée (ou la mettre à autre chose que `"an"`). L'effet est immédiat, sans aucune donnée à reprendre.
