# A.sante — paquet de lecture de la prod (santé serveur et données)

- `SANTE-PROD.md` : le rapport (T0, 06.11 21:46Z) ;
- `sorties/` : les sorties brutes, uniquement des comptes ;
- `SANTE-PROD.json` (v2) : le paquet à rejouer au T1.

`SANTE-PROD.json` : `{ id: "select …" }`, 42 requêtes, au format de `outils/lancer-ro.mjs`. Chaque entrée est UNE instruction SELECT/WITH, sans `;`, sans écriture, avec des sorties en comptages ou agrégats. Les clés KV sont masquées (uuid → `{uuid}`, e-mail → `{email}`, chiffres → `9`), et les motifs libres sont réduits à une catégorie `[A-Za-z0-9_.:-]` ou à « autre ».

| préfixe | thème |
|---|---|
| S | point de mesure ; interrupteurs app_config (valeurs courtes, comptées) |
| E | écritures en attente, fusions et champs écrasés (event_log `system.ausstand_*`, toutes actions), collisions serveur, corbeille, divergences |
| F | erreurs serveur : échecs de miroir, lectures divergentes, refus et échecs au journal, restaurations interrompues, pg_net, partition par défaut, volume du journal |
| C | pg_cron sur 24 h, motifs d'échec, jobs muets, horloges push_uhr et waechter_uhr, arriéré des `erinnerungen` |
| M | parité KV ↔ tables en SQL pur (logique kv4 lue dans `pg_proc.prosrc`, sans aucun appel de fonction de l'app), versions des miroirs, kv_zeilen |
| N | notifications (sans abonnement, en échec, retirées, coincées) et abonnements push |
| H | verrous, transactions, temp_bytes, plus grosses tables, lignes mortes, volume du KV |
| R | comptes et rôles (classe, Dispo/MA croisés, drôles hors vocabulaire de `roles.js`, profil sans auth…) |

v2, après T0 :
- M01 réécrite en SQL pur : au T0, l'EXECUTE des `kvs_*_paritaet` était retiré au rôle de lecture (400) ;
- F02 bornée à 30 jours (503 au T0) ;
- E*, N03 et R02 corrigées ;
- C05 ajoutée.

Détail : `SANTE-PROD.md` §9.

## Banc
```
node banc/bau.mjs <worktree> schema.tgz        # schéma complet : toutes les migrations + seed
node banc/banc.mjs schema.tgz SANTE-PROD.json  # forme, base vide, fautes injectées, aucune donnée perso en sortie,
                                               # M01 comparée domaine par domaine à la vraie fonction de parité
```
Vert sur a1f95e4a4 (prod, 580 migrations) et sur k3/deploy-t23 598374f7a (train 23, 587 migrations) : 42 requêtes, 0 échec. M01 donne les mêmes chiffres que la fonction sur 87 domaines ; 34 domaines sont marqués non mesurés.
