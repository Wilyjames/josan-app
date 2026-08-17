# TEST-ULTIME — WORTLAUT COVERAGE

| clause/id | citation/source | TEST(s) | Kette(s) | Axe(s) | fonctions/nœuds | écran/preuve | dernier commit | état |
|---|---|---|---|---|---|---|---|---|
| 47.(6) — Distance Unterkunft AUTOMATIQUE | ANFORDERUNGEN-WORTLAUT.md:613 — « km calculés entre l'adresse du logement et celle de sa Baustelle (géocodage + distance routière estimée), bouton « berechnen », champ toujours éditable » | TEST 15 | — | — | `UnterkunftHaeuser#kmBerechnen`, `lib/geo.js#distanceKm`, `lib/baustellen-adresse.js#baustellenAdresse`, `unterkunftRepository.aendern` | Unterkunft → 🏠 Unterkünfte, carte `P-TEST49-Unterkunft` : bouton « 🌍 km berechnen » → `🌍 22.7 km` ; champ KM du formulaire Ändern éditable et pré-rempli à `22.7` | 486a63a | **COVERED** |
| 47.(3) — vérification d'adresses réelles (volet Baustellen) | ANFORDERUNGEN-WORTLAUT.md:607 — « ✓ vérifiée / ⚠ introuvable » | TEST 15 | — | — | `AdressePruefChip`, `lib/geo.js#adressePruefen` | Kraftstoff → Auswertung → 📍 Adressen : `Hauptstr. 12, 67059 Ludwigshafen` → « ✓ GEPRÜFT » | 486a63a | **COVERED** |

| TEST 27.b — « les jours inconfirmables sont **nommés** » | TEST-ULTIME-COMPLET.md:584 — « Chaque jour est traité individuellement dans le Verlauf ; les jours inconfirmables sont nommés. » | TEST 27 | — | — | `logic.js#nichtBestaetigbareTage`, `logic.js#faelligeVon`, `logic.js#selbstAntwortErlaubt`, `App.jsx` barre `.cbar`, `GanzeWocheLeiste` | vue MA `T4-MA-STORNO` : KW 32 « 🚫 Vorbei — die Einsatzleitung bestätigt: Mittwoch · Donnerstag » ; KW 33 « 🚫 Nicht bestätigbar: Montag · Dienstag · Samstag · Sonntag » ; KW 34 « (1) » + « 🚫 Nicht bestätigbar: Mittwoch » | commit n222 | **COVERED** |
| TEST 27.a — « chaque jour est traité **individuellement dans le Verlauf** » | TEST-ULTIME-COMPLET.md:584 (même phrase) | TEST 27 | — | — | `repository.wocheBestaetigen` → `details.schichten` → `VerlaufView#betroffenText` → `lib/verlauf.js#gedeckteTage` | Verlauf, entrée du 17.08 09:38 : « ✓✓ Donnerstag » — un jour annoncé, un jour écrit | commit n222 (re-joué) | **COVERED** |

États : `OPEN`, `COVERED`, `RESERVE`, `NOT_APPLICABLE` (motif obligatoire).

A15 ne ferme pas tant qu'une clause applicable reste `OPEN`.
