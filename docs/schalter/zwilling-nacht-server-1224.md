# zwilling:nacht_server_1224 — Der Server probt morgen, auch ohne geöffnetes Gerät

**Clé** : `read_from["zwilling:nacht_server_1224"] = "an"` — **livrée AUS** (absente). Lue par la fonction de bord `zwilling-nacht` et par les portes de la migration 20261224015900.
Le résultat ne se garde que si `zwilling:nacht_probe_1224` et `zwilling:nacht_teilen_1224` sont « an ».

**Profil** : kein eigener Bildschirm. In der Lage steht morgens die Zeile « Für morgen liegen … Ersatzpläne bereit », wie heute, nur früher. Kein neues Recht.

**Retour / Rückweg** : clé absente ou ≠ « an » → la fonction ne lit que la carte des clés, l'horloge ne fait rien, l'app calcule comme aujourd'hui. SQL : `update public.app_config set value = value - 'zwilling:nacht_server_1224' where key = 'read_from';` Inverse de la migration : `supabase/rollback/20261224015900_zwilling_nacht_server_1224_inverse.sql`.

**Empfehlung: aus**, bis das Testprojekt gemessen ist. COORD décide après la mesure.

## Ce qu'elle fait
- Entre 02:10 et 03:40 (Berlin), une minute après l'autre : lire l'état une fois, puis jouer les pannes de demain par petites tranches (0,7 s de calcul au plus, puis la suivante).
- Elle garde ce qu'un bureau garde déjà : l'état de chaque panne et une empreinte. Aucun nom, aucun geste. Le plan est rejoué avant d'être proposé.
- Elle **n'écrit jamais dans le plan** et n'envoie rien.
- Une tranche tombée est rejouée une fois. Ensuite le jour est « fehler », et le premier bureau du matin calcule lui-même.

## La semaine (25.12.2026, migration 20261224017700)
- Avec `zwilling:nacht_woche_1224` « an », la même nuit joue demain, puis les six jours suivants, l'un après l'autre. La fonction de bord ne change pas.
- Un jour joué hier est refait aujourd'hui. Un jour tombé n'arrête pas les autres ; la phrase de la semaine n'apparaît que si les six jours sont là.
- L'écran lit des nombres par `zwilling_nacht_woche_lesen` (droit : Wochenplan). « In den 6 Tagen danach: … » est là avant le calcul de l'appareil.
- Mesuré au banc (monde inventé, paquet déployé, PGlite) : sept jours, 94 pannes, 18 appels (90 minutes disponibles), 0,33 s par appel en moyenne, 0,75 s au plus ; base : 133 requêtes, 0,45 s en tout ; plan identique avant et après.
- Preuve au projet de test : `prets/SMART3-NACHT-WOCHE-TEST-1225.sql`.

## Une tranche appelle la suivante (26.12.2026, migration 20261224023200, Z1)
- Avant : un appel par minute, 90 au plus par nuit. Une panne coûte plus cher quand le plan grandit, et il y a plus de pannes. Au banc (monde inventé, un processus neuf par appel), tranches par jour, celle de lecture comprise : 48 pannes = 3, 70 = 7, 96 = 11, 143 = 29, 191 = 69. Sept jours tenaient jusqu'à environ 105 pannes par jour.
- Un jour sans plan n'a que la tranche de lecture : 1.
- Maintenant : une tranche gardée appelle la suivante tout de suite, dans la même fenêtre, une à la fois, toujours 0,7 s de calcul. Le tic de la minute commence la nuit et la reprend si un appel est tombé.
- La fonction de bord ne change pas : rien à redéployer. Retour : l'inverse de 20261224023200 rend l'appel par minute.
- Preuve en plein jour au projet de test : le même `prets/SMART3-NACHT-WOCHE-TEST-1225.sql` ; la suite prend l'heure jugée par le tic.

## Données
- L'état lu porte des noms. Il reste dans une table fermée à tous, sans la paie, et il est effacé dès que le calcul est fini ou tombé.
- Les Zusagen ne sont pas lues : elles changent des phrases, pas le plan gardé.

## Mesurer (projet de test, clé service ou signature de la base : `prets/SMART3-MESSEN-NACHT-1224.sql`)
`{"messen": true}` : lit et calcule une tranche, n'écrit rien, rend des nombres (`ms`, `kb`, `pannen`). `"ab": 10` commence à la onzième panne. Le temps de processeur se lit dans le journal de la fonction.

## Mettre en place (COORD)
1. Migration 20261224015900. 2. `node scripts/zwilling-nacht-buendel-1224.mjs --pruefen`, puis déployer `zwilling-nacht` avec `--no-verify-jwt`. 3. Mesurer. 4. Secret `zwilling_nacht_secret` au Vault et `zwilling_nacht_uhr.edge_url`. 5. La clé.

## Standardwerte
Aucune valeur à régler.

Bancs : `src/__tests__/zwilling-nacht-1224/nacht-server-pglite.test.js`, `nacht-woche-pglite.test.js`, `nacht-kette-pglite.test.js`
