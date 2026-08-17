# TEST-ULTIME — IMPACT GRAPH

Construire et maintenir ce graphe depuis le code réel et les preuves jouées. Ne pas inventer d'arêtes.

## Nœuds

| node_id | type | module/fait | source | état |
|---|---|---|---|---|
| `geo.distanceKm` | fonction | `src/lib/geo.js` — géocodage + distance routière | export lu dans le code, appelé à l'écran le 17.08 | ACTIF |
| `geo.adressePruefen` | fonction | `src/lib/geo.js` — contrôle d'existence OSM | idem | ACTIF |
| `baustellenAdresse` | fonction | `src/lib/baustellen-adresse.js` — carnet → adresse, **sans repli sur le nom** (n°175) | `src/lib/baustellen-adresse.js:24` | ACTIF |
| `sd.baustellenAdr` | fait | carnet d'adresses des chantiers (Stammdaten) | `App.jsx:5955` (écriture), `App.jsx:6059` (écran 📍 Adressen) | ACTIF |
| `unterkunft.entfernungKm` | fait | distance logement → chantier | `unterkunft/repository.js:44` | ACTIF |
| `UnterkunftHaeuser.kmBerechnen` | fonction | garde métier avant l'appel géo | `UnterkunftHaeuser.jsx:149` | ACTIF |
| `ecran.UnterkunftKarte` | écran | carte Unterkunft, ligne `🌍 … km` | `UnterkunftHaeuser.jsx:266` | ACTIF |
| `ecran.UnterkunftAendern` | écran | formulaire Ändern, champ KM | `UnterkunftHaeuser.jsx:85`, `felderVon` l.117 | ACTIF |

## Arêtes

| from | relation | to | preuve | dernier commit |
|---|---|---|---|---|
| `ecran.📍Adressen` | `WRITES` | `sd.baustellenAdr` | posé puis retiré à l'écran le 17.08, table relue à chaque fois (1/14 puis 0/14) | 486a63a |
| `sd.baustellenAdr` | `READS` | `baustellenAdresse` | `UnterkunftHaeuser.jsx:153` | 486a63a |
| `baustellenAdresse` | `CALLS` | `geo.distanceKm` | `UnterkunftHaeuser.jsx:155` ; joué : sans adresse → l'appel **n'a pas lieu**, refus nommé | 486a63a |
| `geo.distanceKm` | `WRITES` | `unterkunft.entfernungKm` | `UnterkunftHaeuser.jsx:335` via `unterkunftRepository.aendern` ; joué : 22.7 | 486a63a |
| `unterkunft.entfernungKm` | `DISPLAYS` | `ecran.UnterkunftKarte` | `🌍 22.7 km` lu à l'écran, survit au rechargement complet | 486a63a |
| `unterkunft.entfernungKm` | `DISPLAYS` | `ecran.UnterkunftAendern` | `input.value = "22.7"` lu en valeur de champ | 486a63a |
| `sd.baustellenAdr` | `AFFECTS_TEST` | TEST 15 | la clause finale ne se joue qu'avec le carnet renseigné | 486a63a |
| `unterkunft.entfernungKm` | `AFFECTS_INVARIANT` | SINGLE_SOURCE | une seule autorité d'écriture + saisie manuelle assumée | 486a63a |

| `bestaetigung/logic.js#selbstAntwortErlaubt` | `CALLS` | `logic.js#faelligeVon` | l'autorité « ce que le clic confirmera » est bâtie dessus (`logic.js`) | n222 |
| `logic.js#faelligeVon` | `READS` | `hooks.js#wocheBestaetigen` | l'acte n'envoie au repository que ce filtre (`hooks.js:66`) | n222 |
| `logic.js#faelligeVon` | `DISPLAYS` | `App.jsx` barre `.cbar` (compteur) | `App.jsx:8718` — le « (N) » du bouton | n222 |
| `logic.js#faelligeVon` | `DISPLAYS` | `GanzeWocheLeiste` (`anzahl`) | `App.jsx:8567` — bandeau « N Schichten warten auf deine Antwort » | n222 |
| `logic.js#nichtBestaetigbareTage` | `DISPLAYS` | `App.jsx` barre `.cbar` (jours nommés) | `App.jsx` — « 🚫 Vorbei … » / « 🚫 Nicht bestätigbar … » | n222 |
| `hooks.js#wocheBestaetigen` | `WRITES` | `repository.wocheBestaetigen` → `state:conf2` + Verlauf `woche_bestaetigt` | `repository.js:135-158` | n222 |
| `repository.wocheBestaetigen` | `READS` | `lib/verlauf.js#gedeckteTage` → `VerlaufView#betroffenText` | `details.schichten` est la source des « ✓✓ <jour> » (n°192) | n222 |
| `logic.js#faelligeVon` | `AFFECTS_INVARIANT` | SINGLE_SOURCE | un seul moteur pour le nombre annoncé et le nombre agi | n222 |
| `logic.js#nichtBestaetigbareTage` | `AFFECTS_TEST` | TEST 27 (clause 2) | preuve écran KW 32 / KW 33 / KW 34 | n222 |

**Arête volontairement ABSENTE** : `nichtBestaetigbareTage` → boutons `✓ Bestätigen` /
`✕ Ablehnen` des cartes de jour. Vérifié : ces boutons sont rendus par
`SchichtBestaetigung.jsx` et gouvernés par la règle de la COMMANDE
(`schichtBestaetigen`), pas par la barre. Le correctif n°222 ne les touche pas
et ne prétend pas les couvrir — la question « un refus de confirmation
individuelle rétroactive dit-il son motif ? » reste à sa propre unité.

**Arête volontairement ABSENTE** : `unterkunft.entfernungKm` → `optimierungsVorschlaege`.
Vérifié dans `unterkunft/logic.js:897` : l'optimisation appelle `dist(a.u.adresse,
z.u.adresse)` — une distance **entre deux logements**, et son propre
`entfernungKm` (l.905) est celui de la proposition, pas celui de l'Unterkunft.
Aucun consommateur ne relie les deux. L'arête n'est pas tracée « par sécurité ».

Relations usuelles :
`CALLS`, `WRITES`, `EMITS`, `READS`, `DISPLAYS`, `AFFECTS_TEST`, `AFFECTS_KETTE`, `AFFECTS_AXIS`, `AFFECTS_INVARIANT`.

## Règle d'invalidation

Après un code change :
1. identifier les fichiers/fonctions réellement modifiés ;
2. partir de leurs nœuds ;
3. suivre les arêtes vers les consommateurs et unités de preuve ;
4. marquer les PASS atteints `STALE` dans PASS-REGISTRY ;
5. ajouter la file minimale dans RETEST-QUEUE ;
6. ne pas invalider ce qui n'est pas relié sans justification.

| `nachweis.kategorienAusDaten` | fonction | LE pont des catégories (Antraege/Schulungen/Büro/**Feiertage 🎌**) | `nachweis.js` — n223 : l'écrivain Feiertag vit ici, filtre Werktag + jour travaillé (`einsatzTageVon`) | ACTIF |
| `lohn.kategorienLohn` | fonction | AUTORITÉ « quelles heures de catégorie se paient, à quel taux » (nu) | `src/lib/lohn.js` — n224 | ACTIF |
| `sd.zuschlaege.feiertage` | fait | liste 🎌 des dates fériées | écrivain : legacy « Zuschläge & Feiertage » ; lecteurs : `zuschlaegeFuer` (FZ heures travaillées) ET `kategorienAusDaten` (journées chômées) — DEUX effets distincts, documentés | ACTIF |
| `logic.KATEGORIE_LOHNART` | fait | table stable 1001 UP · 1002 Krank · 1003 Urlaub · 1004 Feiertag | exportée, lue par datevZeilen (module) et le DATEV legacy | ACTIF |

| `sd.zuschlaege.feiertage` | `READS` | `kategorienAusDaten` | joué : 2026-08-11 posé → ligne `Di 11.08. Feiertag 8` ; retiré → disparue | commit T45 |
| `kategorienAusDaten` | `READS` | `lohn.kategorienLohn` → `berechneLohnMonat` (kategorienJeMa) | joué : ABW. BEZ. 1008,00 €, Brutto 1143,00 € | commit T45 |
| `lohn.kategorienLohn` | `READS` | `nachweisMonat` (Lohnkosten kategorien + Grundlohn) | joué : 63,5 h × 18 = 1143,00 € | commit T45 |
| `berechneLohnMonat` | `WRITES` | `datevZeilen`/`csvMonat` (colonne AbwesenheitBezahlt, Lohnarten 1001..1004) | bancs n224 + écran | commit T45 |
| `berechneLohnMonat` | `DISPLAYS` | legacy `LohnMonatView` rows/CSV/DATEV — non : le legacy recalcule via LE MÊME couple kategorienAusDaten+kategorienLohn | joué : legacy 1143,00 € = module | commit T45 |
| `lohn.kategorienLohn` | `AFFECTS_INVARIANT` | MONEY + SINGLE_SOURCE | trois surfaces au même euro | commit T45 |
| `kategorienAusDaten` | `AFFECTS_TEST` | TEST 45 (+ TEST 43/44 revalidés VALID) | re-mesures du 17.08 | commit T45 |

**Arête volontairement ABSENTE** : `kategorienLohn` → `maVerlauf`/legacy `maWochen`.
Les surfaces Verlauf n'appellent PAS encore l'autorité — c'est le défaut n225,
OUVERT, nommé au ledger A. L'arête sera tracée quand le fil existera.
