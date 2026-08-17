# TEST-ULTIME — EVENT TO EFFECT

| événement métier | geste écran | commande/handler | écriture | trigger/event | consommateur(s) | écran aval | preuve | état |
|---|---|---|---|---|---|---|---|---|

But : détecter la famille (iii) `déclencheur manquant`.

Un `useEffect` à l'ouverture d'un écran n'est pas automatiquement un déclencheur métier valable.

| Verwaltung crée une Schulung (Speichern) | `state:verwaltung.schulungen` | `kategorienAusDaten` (Schulungen→UP) | Nachweis ligne `UP` + damier + Lohnkosten ; Lohn-Monat chips/€ | JOUÉ 17.08 : P-TEST45-Schulung 12.08 → `Mi 12.08. UP 8 · 144,00 €` (TEST 45) |
| Date ajoutée à 🎌 FEIERTAGE (+ Feiertag) | `sd.zuschlaege.feiertage` | n223 : `kategorienAusDaten` émet la journée (Werktag, pas de jour travaillé) | Nachweis + Lohn-Monat + DATEV 1004 | JOUÉ 17.08 : 11.08 posé → 3 surfaces à 1143,00 € ; retiré → sol 0,00/88,00 |
| Antrag Urlaub/Krank genehmigt | `state:antraege` | `kategorienAusDaten` (Werktage) | mêmes 4 surfaces + règle n°64/n°104 via `kategorienLohn` | JOUÉ 17.08 : 3 Krank + 2 Urlaub de T14-MA-B (TEST 45 B1/B2) |
| Antrag genehmigt / Schulung / date 🎌 (mois QUELCONQUE) | découverte des mois `nachweis.js#kategorienVerlauf` (n225) | lecture pure (aucune écriture) | — | `maVerlauf` (module) · legacy `maWochen` · legacy `printLohnabrechnung` | Mitarbeiter-Verlauf (écran/CSV/PDF), Wochen-Verlauf legacy, Lohnabrechnung PDF | joué 17.08 : septembre découvert d'une Schulung seule (banc n225 KETTE) ; à l'écran, mois de fériés sans Einsatz visibles (144,00 € pièce sous sonde) — le déclencheur manquant de la famille (iii) n'existe pas ici : les surfaces recalculent à chaque rendu depuis les sources |
| Geste sur un réglage de paie (grille n°104, %-Sätze, Stundensätze, Pausen, Konfig, Zuschlag-Regeln, Feiertage — module ET legacy) | `logEreignis({domaene:"lohn", aktion, ref, vorher, nachher})` (n226 ; frappe libre via `spur` focus→blur) | écriture `state:eventlog` (sSeriell) | écran VERLAUF (`verlaufListe("lohn")`) : qui, quand, avant→après, sujet rendu (`ref`) | JOUÉ 17.08 (build Ces0J63c) : case Krank Vollzeit + « Standard » → 2 Einträge « bezahlt → unbezahlt » / « abweichend → Standard » ; le même filtre rendait 0 avant correctif. AVANT n226, ce déclencheur N'EXISTAIT PAS : 7 surcharges `urlaub:false` sans auteur (famille iii) |
