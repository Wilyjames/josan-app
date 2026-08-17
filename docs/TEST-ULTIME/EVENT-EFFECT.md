# TEST-ULTIME — EVENT TO EFFECT

| événement métier | geste écran | commande/handler | écriture | trigger/event | consommateur(s) | écran aval | preuve | état |
|---|---|---|---|---|---|---|---|---|

But : détecter la famille (iii) `déclencheur manquant`.

Un `useEffect` à l'ouverture d'un écran n'est pas automatiquement un déclencheur métier valable.

| Verwaltung crée une Schulung (Speichern) | `state:verwaltung.schulungen` | `kategorienAusDaten` (Schulungen→UP) | Nachweis ligne `UP` + damier + Lohnkosten ; Lohn-Monat chips/€ | JOUÉ 17.08 : P-TEST45-Schulung 12.08 → `Mi 12.08. UP 8 · 144,00 €` (TEST 45) |
| Date ajoutée à 🎌 FEIERTAGE (+ Feiertag) | `sd.zuschlaege.feiertage` | n223 : `kategorienAusDaten` émet la journée (Werktag, pas de jour travaillé) | Nachweis + Lohn-Monat + DATEV 1004 | JOUÉ 17.08 : 11.08 posé → 3 surfaces à 1143,00 € ; retiré → sol 0,00/88,00 |
| Antrag Urlaub/Krank genehmigt | `state:antraege` | `kategorienAusDaten` (Werktage) | mêmes 4 surfaces + règle n°64/n°104 via `kategorienLohn` | JOUÉ 17.08 : 3 Krank + 2 Urlaub de T14-MA-B (TEST 45 B1/B2) |
