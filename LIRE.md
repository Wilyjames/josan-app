# A.sante — paquet de lecture de la prod (santé serveur et données)

`SANTE-PROD.json` : `{ id: "select …" }`, 41 requêtes, au format de `outils/lancer-ro.mjs`. Chaque entrée est UNE instruction SELECT/WITH, sans `;`, sans écriture, avec des sorties en comptages ou agrégats. Les clés KV sont masquées (uuid → `{uuid}`, e-mail → `{email}`, chiffres → `9`), et les motifs libres sont réduits à une catégorie `[A-Za-z0-9_.:-]` ou à « autre ».

| préfixe | thème |
|---|---|
| S | point de mesure ; interrupteurs app_config (valeurs courtes, comptées) |
| E | écritures en attente, fusions et champs écrasés (event_log `system.ausstand_*`), collisions serveur, corbeille, divergences |
| F | erreurs serveur : échecs de miroir, lectures divergentes, refus et échecs au journal, restaurations interrompues, pg_net, partition par défaut, volume du journal |
| C | pg_cron sur 24 h, motifs d'échec, jobs muets, horloges push_uhr et waechter_uhr |
| M | parité KV ↔ tables : les 121 fonctions `kvs_*_paritaet` (STABLE, comptages) du registre `kv_spiegel_quellen`, versions des miroirs, kv_zeilen |
| N | notifications (sans abonnement, en échec, retirées, coincées) et abonnements push |
| H | verrous, transactions, temp_bytes, plus grosses tables, lignes mortes, volume du KV |
| R | comptes et rôles (sans rôle, rôle inconnu, droles hors enum, profil sans auth…) |

Risque connu : M01 appelle les fonctions `kvs_*_paritaet`, dont l'EXECUTE est retiré à public. Si la voie read-only n'a pas ce droit, M01 rend une erreur de droit. Les 40 autres requêtes ne lisent que des tables et des vues.

Angle mort : les erreurs CLIENT ne remontent jamais au serveur. `src/modules/diagnose/errorLog.js` les garde dans un ring buffer en localStorage (`diag:errors`). Seules les traces du journal (F03) sont lisibles.

## Banc
```
node banc/bau.mjs <worktree> schema.tgz        # schéma complet : toutes les migrations + seed
node banc/banc.mjs schema.tgz SANTE-PROD.json  # forme, base vide, fautes injectées, aucune donnée perso en sortie
```
Vert sur a1f95e4a4 (prod, 580 migrations) et sur k3/deploy-t23 598374f7a (train 23, 587 migrations) : 41 requêtes, 0 échec.
