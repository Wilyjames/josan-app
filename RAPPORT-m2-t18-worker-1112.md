# RAPPORT M2.t-serveur — T18 (C) Worker de sauvegarde, v3 PAR TABLE (branche m2/t18-worker-1112)

Rien n'est déployé. Base : 401800 v3 (m2/t18-sicherung-1112). Migrations dans l'ordre : 401800 → 401810 (rôle
sicherung_robot, md5 33d42fe4, définitive) → **401820** (export par table, numéro CONFIRMÉ par A.mig 15:04Z,
md5 1b46223b ; relecture du contenu demandée à A.mig, bus 90zc). Elles doivent COMMUTER avec les 4313xx
(A.mig croise les paires ; pas de db push).

## Ce que fait la nuit (workers/sicherung/src/tabellen.js)
1. La clé PUBLIQUE est contrôlée, puis la photo du jour (sicherung_taeglich).
2. Si le jour a déjà son manifeste sur R2 → rejeu : on revérifie, on ne réexporte rien.
3. Sinon, dans UNE transaction REPEATABLE READ READ ONLY :
   - le plan (sicherung_export_plan), puis chaque table par tranches ≤ 4 Mo (sicherung_export_scheibe, bornée EN SQL) ;
   - chaque tranche = un segment gzip + AES-256-GCM (AAD lauf|nr|tabelle) ;
   - R2 multipart, parties égales de 8 Mio ; en cas de panne, abort.
4. Relecture en flux, SHA-256 de chaque segment ; ENSUITE le manifeste (en clair, sans donnée).
5. La mensuelle est recopiée en flux, puis relue.
6. La preuve envoyée à la base = SHA-256 du manifeste relu (sicherung_nacht_abschluss).

Bornes et alarmes (manifeste `warnungen` + journal du Worker, la nuit est prouvée quand même) :
| borne | valeur | effet |
|---|---|---|
| GRENZE (une ligne) | 16 Mo | arrêt AVANT tout envoi |
| WARNUNG (une ligne) | 10 Mo | alarme (prod : 6,35 Mo, app_state) |
| PLAN_LANG | 3 min | alarme T18_PLAN_LANG (plan_ms au manifeste) |
| TABELLE_GROSS | 256 Mo par table | alarme T18_TABELLE_GROSS |
| TX_LANG | 10 min | alarme T18_TX_LANG (tx_ms au manifeste) |
| statement_timeout du robot | 5 min | 401820 (remplace le 10 min de 401810) |
| idle_in_transaction_session_timeout du robot | 20 min | 401820 |

## Remarques de chef-serveur-2 (relayées par M2, 15:44Z) — traitées SANS renuméroter
1. **md5 du plan sur une table entière.** Le plan fait, pour chaque table, `md5(string_agg(… order by …))`. C'est le
   même calcul que sicherung_tabelle_fingerabdruck, que la restauration relit. La table entière devient donc UNE
   valeur en mémoire du serveur (limite Postgres : 1 Go par valeur), avec un tri. Prod : la plus grosse table,
   app_state, fait 70,8 Mo, loin de la limite.
   - Dans le code : alarme **T18_TABELLE_GROSS** au-delà de 256 Mo par table (banc ⑫).
   - Pour plus tard, une empreinte par tranche (sans tri global) demanderait un autre calcul de vérification à la
     restauration. C'est donc un changement de format : il faut une décision de M2.
2. **Timeout de 5 min.** Il vaut pour chaque requête : chaque tranche, mais aussi le PLAN, qui calcule les md5 de
   toutes les tables (environ 193 Mo) en une seule requête. Si le plan dépasse 5 min, la nuit s'arrête AVANT tout
   envoi, sans preuve. Le journal le montre en échec.
   - Dans le code : le plan mesure sa durée (plan_ms), alarme **T18_PLAN_LANG** au-delà de 3 min, donc avant les 5 min
     (banc ⑪).
   - Mesure prod : M2 la fera hors des heures d'usage.
   - Remède possible si besoin, NON fait : un plan par table (une requête par table) au lieu d'un plan global.
3. **Transaction longue qui retient le VACUUM la nuit.** La transaction REPEATABLE READ garde son instantané du plan
   jusqu'à la fin de l'envoi R2. Pendant ce temps, le VACUUM ne peut pas nettoyer les lignes mortes plus récentes.
   À 01:17 UTC, l'app est presque sans écriture, donc l'effet est faible. La transaction est bornée par le timeout
   « idle in transaction » de 20 min entre deux requêtes.
   - Dans le code : sa durée est mesurée (tx_ms au manifeste), alarme **T18_TX_LANG** au-delà de 10 min (banc ⑫).
   - Remède possible si besoin, NON fait : fermer la transaction après la DERNIÈRE tranche lue, avant l'envoi de la
     dernière partie. Le gain serait faible, car l'envoi se fait au fil des tranches.

## Bancs
- src/__tests__/t18/t18-worker-tabellen-pglite.test.js : 12/12. Le paquet v3 est ÉGAL à sicherung_export_buendel,
  ligne pour ligne ; il couvre aussi le rejeu, l'altération, l'AAD, la panne avec abort, les droits du robot, les
  fichiers, la mémoire (espion JSON.parse) et les alarmes ⑩ ⑪ ⑫.
- T18 + m02 : 36/36. Mutants : 3 tués, 1 équivalent (le compte des lignes ne peut pas changer dans un instantané RR).

## DÉCLARÉ
- t18-worker-nacht ⑦ : la liste attendue des fonctions du robot passe de 3 à 5 (+ plan, scheibe). Rien de retiré.
- GRENZE d'une ligne : 24 → 16 Mo (avis mémoire de chef-serveur-2).
- t18-worker-tabellen ⑧ (« migration en lecture seule ») accepte seulement les deux lignes `alter role sicherung_robot set`.
- nacht.js (v2, paquet entier) reste dans le dépôt avec son banc, mais n'est plus appelé par index.js.

## POINT D'ARRÊT
En attente du OUI d'A.mig sur le CONTENU de 401820 (bus 90zc). Ensuite : libre.
