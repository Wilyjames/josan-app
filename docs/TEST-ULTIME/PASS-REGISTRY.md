# TEST-ULTIME — PASS REGISTRY

Le verdict métier reste `PASS-JOUE`. La colonne `fraîcheur` décide seulement si une preuve antérieure peut être réutilisée.

| unité | type | verdict | fraîcheur | commit | build | profils | fonctions/nœuds | fingerprint | preuve écran | mesuré le |
|---|---|---|---|---|---|---|---|---|---|---|
| TEST 15 · clause « km d'une Unterkunft vers sa Baustelle » | TEST | **PASS-JOUE** | `FRESH` | 486a63a | `index-BRCHcUYw.js` | Disposition | `UnterkunftHaeuser#kmBerechnen`, `lib/geo.js#distanceKm`, `lib/baustellen-adresse.js#baustellenAdresse`, `unterkunftRepository.aendern`, carte Unterkunft, formulaire Ändern | `stammdaten.baustellenAdr` (0/14 adressés) · `P-TEST49-Unterkunft` = Bahnhofstr. 12, 67346 Speyer / Baustelle `T12-C` | Unterkunft → 🏠 Unterkünfte : refus nommé sans adresse, `🌍 22.7 km` avec, persistant après rechargement, `input.value="22.7"` dans Ändern | 2026-08-17 |
| TEST 15 · clause « une adresse introuvable est nommée » | TEST | **PASS-JOUE** | `VALID` | — (joué le 16.08) | — | Disposition | compteur `unbekannt` distinct de `ohne Startadresse` | corps de section TEST 15 du 16.08 (« 31× UNBEKANNT ») | Adressen erfassen / Planungsqualität | 2026-08-16 |

| TEST 27 · clause « les jours inconfirmables sont nommés » | TEST | **PASS-JOUE** | `FRESH` | commit n222 | `index-ByWO_mDG.js` | Administrator → vue MA `T4-MA-STORNO` | `logic.js#faelligeVon`, `logic.js#nichtBestaetigbareTage`, `logic.js#selbstAntwortErlaubt`, `hooks.js#wocheBestaetigen`, `App.jsx` barre `.cbar`, `GanzeWocheLeiste`, `repository.wocheBestaetigen`, `lib/verlauf.js#gedeckteTage` | KW 32 = 2 Schichten passées `offen` (05.08, 06.08) · KW 33 = 4 Einsätze non comptants · KW 34 = Mi 19.08 STORNIERT + Do 20.08 offen | KW 32 « 🚫 Vorbei — die Einsatzleitung bestätigt: Mittwoch · Donnerstag » · KW 33 « 🚫 Nicht bestätigbar: Montag · Dienstag · Samstag · Sonntag » · KW 34 « Wochenplan bestätigen (1) » + « 🚫 Nicht bestätigbar: Mittwoch » ; clic → Do « ✓ bestätigt » et Verlauf « ✓✓ Donnerstag » | 2026-08-17 |
| TEST 27 · clause « chaque jour est traité individuellement dans le Verlauf » | TEST | **PASS-JOUE** | `FRESH` | commit n222 (re-joué) | `index-ByWO_mDG.js` | Administrator → vue MA `T4-MA-STORNO` | `repository.wocheBestaetigen` → `details.schichten` → `VerlaufView#betroffenText` → `gedeckteTage` | entrée écrite le 17.08 à 09:38, `tag: 17.08-23.08.26` | Verlauf : « ✓✓ Donnerstag » sur l'entrée neuve — le lecteur du n°192 tient sur une écriture postérieure au correctif | 2026-08-17 |
| TEST 43 · GRUNDLOHN ET FUNKTIONSZUSATZ | TEST | **PASS-JOUE** | `VALID` | 3435265 | — | Disposition | corps de section TEST 43 du ledger A (zéro défaut) | backfill de registre le 17.08 : la section existe et est close, seule la ligne d'index manquait | ledger A § TEST 43 | 2026-08-16 |

Valeurs de fraîcheur : `FRESH`, `VALID`, `STALE`, `RESERVE`.

Un PASS absent de ce registre ne peut pas être sauté uniquement parce qu'une conversation passée disait qu'il était fait.
