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

## Données
- L'état lu porte des noms. Il reste dans une table fermée à tous, sans la paie, et il est effacé dès que le calcul est fini ou tombé.
- Les Zusagen ne sont pas lues : elles changent des phrases, pas le plan gardé.

## Mesurer (projet de test, clé service ou signature de la base : `prets/SMART3-MESSEN-NACHT-1224.sql`)
`{"messen": true}` : lit et calcule une tranche, n'écrit rien, rend des nombres (`ms`, `kb`, `pannen`). `"ab": 10` commence à la onzième panne. Le temps de processeur se lit dans le journal de la fonction.

## Mettre en place (COORD)
1. Migration 20261224015900. 2. `node scripts/zwilling-nacht-buendel-1224.mjs --pruefen`, puis déployer `zwilling-nacht` avec `--no-verify-jwt`. 3. Mesurer. 4. Secret `zwilling_nacht_secret` au Vault et `zwilling_nacht_uhr.edge_url`. 5. La clé.

## Standardwerte
Aucune valeur à régler.

Banc : `src/__tests__/zwilling-nacht-1224/nacht-server-pglite.test.js`
