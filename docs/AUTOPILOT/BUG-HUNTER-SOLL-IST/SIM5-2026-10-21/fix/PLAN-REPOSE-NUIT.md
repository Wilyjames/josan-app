# Re-pose de nuit du lot CPU — la check-list

Écrite par le coordinateur cloud le 22.10.2026 vers 17 h 15, sur demande de la
coordination principale. **L'heure, et chaque geste de production, sont au mot
de le propriétaire.** Rien de cette liste ne part d'une session cloud : la pose, les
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
- ~17 h 30 : **le propriétaire retire lui-même le déclencheur `trg_90_app_state_signal`
  en production** (preuve avant/après au journal, entrée 17 h 35) : le chemin
  du signal tombe à +40 par 20 s. Le résidu (+3 368 par 20 s) est le relevé de
  20 s des onglets périmés encore sur `index-BOLsSWdi.js`, rechargés par
  l'équipe. Le staging garde son déclencheur tant que le propriétaire ne dit pas
  autrement (il est sous son gel).
- 17 h 15 : « la Bestätigung par l'Einsatzleiter ne fonctionne pas » en
  production, diagnostiqué pendant l'incident (candidats au journal) : la re-pose
  de nuit peut emporter les correctifs dont le rouge le justifie (voir
  « Ce que le train de nuit emporte »).
- ~19 h 05 : le train de ce soir se réduit au FANOUT SEUL (`9fc703d83`) :
  `877d188a0` (avec O2) portait 4 rouges hérités d'O2 (`lauf4/liens` 8 et 9,
  `f1` dokumentation, `S41` verwaltung). O2 part au train 2.
- **19 h 25, main de le propriétaire : `20261022000500` POSÉE EN PRODUCTION** —
  `app_state` est sortie de la publication temps réel (preuve avant/après au
  journal, 19 h 25). Le CPU de production était à 100 % depuis le 16.10 : le
  décodage des blobs d'`app_state` en était la moitié. Conséquence acceptée par
  le propriétaire : le client servi (`index-DDW1eYaE.js`) n'a plus de temps réel, il vit
  sur ses filets (20 s, 2 min) jusqu'à la pose du client corrigé. Au STAGING,
  `000500` n'est pas encore posée.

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
6. **Les personnes** : l'équipe de le propriétaire hors de l'app pendant la fenêtre, ou
   prévenue.

## Ce que le train de nuit emporte — ÉTAT AU 22.10, 19 h 30

**Train 1 (ce soir) = `9fc703d83`** (`cpu/signal-fanout`) : `cb164e08d` + le
correctif fanout, et RIEN d'autre. Rouge `d4c7c2444` (8/9) → vert `9fc703d83` ;
voisins `src/lib/__tests__` + gate-sweep + lauf4 : 408 fichiers, 5 448 verts.
Suite complète : fenêtre locale (verdict attendu vers 20 h). Pose au vert.

`sim5/repose-nuit` (`877d188a0`, avec O2) ne part PAS : il porte 4 rouges d'O2.

**Train 2 (demain), en préparation :**

| Morceau | Commits | État |
|---|---|---|
| base | `877d188a0` + gestes liens (`81ce8f8e1`, `823f88c5d`, `3500437b8`) | S41 et f1 fermés |
| chaîne LAUF 4 | à RELANCER par son outil sur la tête finale du train 2 | le relevé de `c3c3a710c` (fait sur l'intégration) laisse `liens` 8 rouge ici |
| conf2-version | `e6bbffcc5` rouge → `6b994012a` vert (`sim5/conf2-version` `d3ff1b470`) | voisins 471 fichiers, 5 866 verts ; seuls `liens` 8 et 9, préexistants |
| BESTAETIGUNG-RES-MUET | `6e07d3347` rouge → `92681184a` vert (`sim5-koordinateur`) | rouges restants tous préexistants sur la base |
| plan_woche | `20261022130000` (`65738bc88`) + 2 bancs (`df66b2d08`) | 22 verts ; au staging d'abord, au mot de le propriétaire |
| Doppelbelegung | O1, `sim5/korrektur-o1` | en cours (règle tranchée 18 h 35) |

**Toujours dehors :** le banc S010 d'O2 (`9bcfe7d7f`, rouge ouvert) — décision
de la coordination principale après la pose ; la règle Uhrzeit (`6772dc9c9`),
au seul mot de le propriétaire.

## La pose du train 1, dans l'ordre (coordination principale, 19 h 25)

1. `deploy:beide` du build de `9fc703d83` (vérifié, nom de l'`index-*.js` noté).
2. Preuve des octets servis sur les deux mondes (nom ET empreinte).
3. **Rejouer `20261021234500` sur les DEUX mondes** (table `app_state_signal` +
   déclencheur `trg_90_app_state_signal`, retiré à la main par le propriétaire vers
   17 h 30 en production et à 18 h au staging) : le client corrigé s'abonne au
   signal. Preuve : `pg_trigger` porte le déclencheur, `pg_publication_tables`
   porte `app_state_signal`. Entre les étapes 1 et 3, le nouveau client n'a pas
   de temps réel (filets 20 s / 2 min) : la fenêtre est la plus courte possible.
4. **`20261022000500` au STAGING** (déjà posée en production à 19 h 25).
5. Vérification : la fenêtre d'observation ci-dessous ; service worker : rien ne
   dit vrai pendant environ 4 minutes, les onglets ouverts gardent l'ancien
   client jusqu'à leur rechargement.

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
| l'écran (le propriétaire, un poste) | se synchronise en < 3 s | « plus rien ne marche » |

## Le retour arrière

1. La commande de l'étape 5, puis la preuve des octets.
2. Retirer de nouveau `trg_90_app_state_signal` (le geste de le propriétaire de 17 h 30,
   recopié ici par la fenêtre locale : `<À RECOPIER PAR LA COORDINATION
   PRINCIPALE>`) : l'ancien client n'en a pas besoin.
3. `000500` EST posée en production (19 h 25) : le retour à l'ancien client
   n'a de temps réel qu'avec la ré-inscription d'`app_state` dans la
   publication, AVANT ou EN MÊME TEMPS que le retour du client — sinon il vit
   sur ses filets, comme depuis 19 h 25 (état accepté par le propriétaire). Le SQL exact, à préparer par la fenêtre
   locale avant la fenêtre : `<À ÉCRIRE ET RELIRE AVANT LA FENÊTRE>`.
4. Relevé des compteurs jusqu'au retour au témoin.
5. Ligne au journal de la campagne : heure, build servi, cause.

## Ce que les lignes de mesure SIM5 font pendant la fenêtre

Aucune mesure : une mesure prise pendant la fenêtre ne dit rien de
l'application. Après la pose, chaque ligne relit son `build_servi` et rejoue ce
qui enjambe.
