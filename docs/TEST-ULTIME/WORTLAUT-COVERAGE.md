# TEST-ULTIME — WORTLAUT COVERAGE

| clause/id | citation/source | TEST(s) | Kette(s) | Axe(s) | fonctions/nœuds | écran/preuve | dernier commit | état |
|---|---|---|---|---|---|---|---|---|
| 47.(6) — Distance Unterkunft AUTOMATIQUE | ANFORDERUNGEN-WORTLAUT.md:613 — « km calculés entre l'adresse du logement et celle de sa Baustelle (géocodage + distance routière estimée), bouton « berechnen », champ toujours éditable » | TEST 15 | — | — | `UnterkunftHaeuser#kmBerechnen`, `lib/geo.js#distanceKm`, `lib/baustellen-adresse.js#baustellenAdresse`, `unterkunftRepository.aendern` | Unterkunft → 🏠 Unterkünfte, carte `P-TEST49-Unterkunft` : bouton « 🌍 km berechnen » → `🌍 22.7 km` ; champ KM du formulaire Ändern éditable et pré-rempli à `22.7` | 486a63a | **COVERED** |
| 47.(3) — vérification d'adresses réelles (volet Baustellen) | ANFORDERUNGEN-WORTLAUT.md:607 — « ✓ vérifiée / ⚠ introuvable » | TEST 15 | — | — | `AdressePruefChip`, `lib/geo.js#adressePruefen` | Kraftstoff → Auswertung → 📍 Adressen : `Hauptstr. 12, 67059 Ludwigshafen` → « ✓ GEPRÜFT » | 486a63a | **COVERED** |

États : `OPEN`, `COVERED`, `RESERVE`, `NOT_APPLICABLE` (motif obligatoire).

A15 ne ferme pas tant qu'une clause applicable reste `OPEN`.
