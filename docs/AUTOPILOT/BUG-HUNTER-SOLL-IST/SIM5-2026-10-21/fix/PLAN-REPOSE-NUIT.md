# Re-pose de nuit du lot CPU — la check-list

Écrite par le coordinateur cloud le 22.10.2026 vers 17 h 15, sur demande de la
coordination principale. **L'heure, et chaque geste de production, sont au mot
de Wilfrid.** Rien de cette liste ne part d'une session cloud : la pose, les
migrations et toute requête vers la production restent à la fenêtre locale.

## Ce qui s'est passé le 22.10 (pour ne pas le revivre)

- 15 h 40 staging, 15 h 50 production : `index-BOLsSWdi.js` (sha posé
  `15945679a`, code `cb164e08d`). Le client s'abonne à `app_state_signal` au
  lieu d'`app_state`.
- Mesure en production (delta `pg_stat_statements` sur 30 s) : **+6 991
  lectures de la valeur d'`app_state` (233/s) pour +105 écritures (3,5/s)**,
  +7 644 `set_config` PostgREST, quasi zéro rollback, des timeouts de connexion
  (SQL 544). Ce n'était pas une boucle d'écriture, c'était une relecture en
  éventail : `ABW-CPU-SIGNAL-FANOUT`.
- ~16 h 20 : retour arrière, les deux mondes resservent `index-DDW1eYaE.js`
  (f7c4044bd). La migration `20261022000500` n'a pas été posée.

## Préalables — tous verts avant la fenêtre

1. **Le correctif** `cpu/signal-fanout` (base `cb164e08d`) :
   - le banc `src/lib/__tests__/cpu-2210-signal-fanout.test.js` VERT (rouge
     d'abord : d4c7c2444, 8 sur 9) ;
   - `wortlaut-531-cloche-synchronisation` vert (il épingle le collecteur dans
     App.jsx) ;
   - `src/lib/__tests__`, `src/__tests__/gate-sweep`, `src/__tests__/lauf4`
     verts ;
   - App.jsx : six lignes REMPLACÉES (114, 1807, 1809, 1813, 1814, 1840),
     22 162 lignes avant et après, aucune citée par le LAUF 4.
   - Les sorties sont dans `docs/AUTOPILOT/CPU-2210/ABW-CPU-SIGNAL-FANOUT/` sur
     la branche.
2. **La suite complète** sur la tête de pose (`--maxWorkers=1`, machine calme,
   verdict lu au JOURNAL de la suite, jamais au code de sortie d'un `| tail`).
3. **Le build propre** depuis un worktree détaché, et le nom de l'`index-*.js`
   noté avant la pose.
4. **Les compteurs de référence relevés AVANT** (production, en lecture, à la
   main de la fenêtre locale) : `pg_stat_statements` (calls de la lecture de
   valeur d'`app_state`, des écritures, `set_config`, `realtime.list_changes`),
   `pg_stat_database` (`xact_commit`, `xact_rollback`), `pg_stat_user_tables`
   (`n_tup_ins`/`n_tup_upd` d'`app_state` et d'`app_state_signal`), et le
   nombre de connexions. Deux relevés à 30 s d'écart : c'est le témoin.
5. **Le rollback prêt** : la commande exacte jouée le 22.10 vers 16 h 20 pour
   resservir `index-DDW1eYaE.js` sur les deux mondes, recopiée ICI par la
   fenêtre locale avant la fenêtre (le coordinateur cloud ne l'a pas vue :
   `<À RECOPIER PAR LA COORDINATION PRINCIPALE>`), avec sa preuve de lecture
   (nom du bundle servi des deux côtés, empreinte des octets).
6. **Les personnes** : l'équipe de Wilfrid hors de l'app pendant la fenêtre, ou
   prévenue.

## La pose, dans l'ordre

1. `deploy:beide` du build vérifié.
2. Preuve des octets servis sur les deux mondes (nom ET empreinte).
3. **`20261022000500` en fast-follow immédiat**, pré-approuvée par Wilfrid
   (elle sort `app_state` de la publication : tant qu'elle n'est pas posée, les
   deux tables sont publiées et chaque écriture fait deux changements évalués
   par abonné). Ne JAMAIS la poser tant que l'ancien client est servi (il
   perdrait son temps réel en silence).
4. Service worker : rien ne dit vrai pendant environ 4 minutes ; les onglets
   déjà ouverts gardent l'ancien client jusqu'à leur rechargement.

## La fenêtre d'observation (30 min, compteurs sous les yeux)

Un relevé toutes les 60 s, comparé au témoin de l'étape 4 :

| Compteur | Attendu | Retour arrière si |
|---|---|---|
| lectures de valeur d'`app_state` /s | de l'ordre des écritures × onglets VISIBLES, pas × K | > 10 × le témoin, ou > 50/s soutenu 3 min |
| `xact_commit` /s | proche du témoin | > 5 × le témoin 3 min de suite |
| écritures d'`app_state` /s | inchangées | — (une hausse dit une boucle d'écriture : retour arrière immédiat) |
| `xact_rollback` /s | ~0 | > 1/s soutenu |
| timeouts de connexion (SQL 544), erreurs 5xx PostgREST | 0 | le premier |
| connexions actives | ~témoin | > 2 × témoin |
| l'écran (Wilfrid, un poste) | se synchronise en < 3 s | « plus rien ne marche » |

## Le retour arrière

1. La commande de l'étape 5, puis la preuve des octets.
2. Si `000500` a été posée : la ré-inscription d'`app_state` dans la
   publication AVANT ou EN MÊME TEMPS que le retour du client (sinon l'ancien
   client n'a plus de temps réel). Le SQL exact, à préparer par la fenêtre
   locale avant la fenêtre : `<À ÉCRIRE ET RELIRE AVANT LA FENÊTRE>`.
3. Relevé des compteurs jusqu'au retour au témoin.
4. Ligne au journal de la campagne : heure, build servi, cause.

## Ce que les lignes de mesure SIM5 font pendant la fenêtre

Aucune mesure : une mesure prise pendant la fenêtre ne dit rien de
l'application. Après la pose, chaque ligne relit son `build_servi` et rejoue ce
qui enjambe.
