# TEST-ULTIME — PASS REGISTRY

Le verdict métier reste `PASS-JOUE`. La colonne `fraîcheur` décide seulement si une preuve antérieure peut être réutilisée.

| unité | type | verdict | fraîcheur | commit | build | profils | fonctions/nœuds | fingerprint | preuve écran | mesuré le |
|---|---|---|---|---|---|---|---|---|---|---|
| TEST 15 · clause « km d'une Unterkunft vers sa Baustelle » | TEST | **PASS-JOUE** | `FRESH` | 486a63a | `index-BRCHcUYw.js` | Disposition | `UnterkunftHaeuser#kmBerechnen`, `lib/geo.js#distanceKm`, `lib/baustellen-adresse.js#baustellenAdresse`, `unterkunftRepository.aendern`, carte Unterkunft, formulaire Ändern | `stammdaten.baustellenAdr` (0/14 adressés) · `P-TEST49-Unterkunft` = Bahnhofstr. 12, 67346 Speyer / Baustelle `T12-C` | Unterkunft → 🏠 Unterkünfte : refus nommé sans adresse, `🌍 22.7 km` avec, persistant après rechargement, `input.value="22.7"` dans Ändern | 2026-08-17 |
| TEST 15 · clause « une adresse introuvable est nommée » | TEST | **PASS-JOUE** | `VALID` | — (joué le 16.08) | — | Disposition | compteur `unbekannt` distinct de `ohne Startadresse` | corps de section TEST 15 du 16.08 (« 31× UNBEKANNT ») | Adressen erfassen / Planungsqualität | 2026-08-16 |

Valeurs de fraîcheur : `FRESH`, `VALID`, `STALE`, `RESERVE`.

Un PASS absent de ce registre ne peut pas être sauté uniquement parce qu'une conversation passée disait qu'il était fait.
