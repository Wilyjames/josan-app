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
- ~17 h 30 : **Wilfrid retire lui-même le déclencheur `trg_90_app_state_signal`
  en production** (preuve avant/après au journal, entrée 17 h 35) : le chemin
  du signal tombe à +40 par 20 s. Le résidu (+3 368 par 20 s) est le relevé de
  20 s des onglets périmés encore sur `index-BOLsSWdi.js`, rechargés par
  l'équipe. Le staging garde son déclencheur tant que Wilfrid ne dit pas
  autrement (il est sous son gel).
- 17 h 15 : « la Bestätigung par l'Einsatzleiter ne fonctionne pas » en
  production, diagnostiqué pendant l'incident (candidats au journal) : la re-pose
  de nuit peut emporter les correctifs dont le rouge le justifie (voir
  « Ce que le train de nuit emporte »).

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

## Ce que le train de nuit emporte — ÉTAT AU 22.10, ~18 h 30

Base nommée par la coordination principale (« rien d'autre »). Tête poussée :
**`sim5/repose-nuit` = `877d188a0`** (manifeste sur la branche :
`docs/AUTOPILOT/CPU-2210/REPOSE-NUIT/MANIFESTE.md`).

| Morceau | Commits | État |
|---|---|---|
| base | `cb164e08d` | le lot CPU du 22.10 |
| fanout | `d4c7c2444` rouge → `9fc703d83` vert | 33/33 ; voisins 408 fichiers, 5 448 verts |
| O2 journal hors chaîne | `4d7821649` rouge → `5b0bbe54a` vert (cherry-pick) | dans le train |
| complément lot A | `f11bcce75`, re-posé sur `storage.js:735` | OBLIGATOIRE : O2 seul fait rougir 10 bancs |
| conf2-version | `e6bbffcc5` rouge → `dea0b4458` vert (`sim5/conf2-version`) | 3/3 ; voisins en cours ; n'entre qu'au feu de la coordination principale |

Bancs ciblés de `877d188a0` : 22 fichiers, 291 verts, 0 rouge.

**Laissés dehors :** le banc S010 d'O2 (`9bcfe7d7f`, rouge ouvert « nommé, non
traité ») ; le reste de `sim5/korrektur` et de `sim5/integration` ; les
`await` de relecture `bestaetigung` (O4, rouge pas encore poussé) ; la règle
Uhrzeit (`6772dc9c9`), au seul mot de Wilfrid.

La suite complète sur la tête exacte : fenêtre locale (~55 min). L'heure :
Wilfrid (« si tu es sûr que tout fonctionne, envoie à la prod »).

## La pose, dans l'ordre (ordre fixé par la coordination principale, 17 h 35)

0. **Rejouer `20261021234500`** (table `app_state_signal` + déclencheur
   `trg_90_app_state_signal`), retiré à la main par Wilfrid vers 17 h 30 : le
   client corrigé s'abonne au signal, il doit exister AVANT lui. Preuve :
   `pg_trigger` porte le déclencheur, `pg_publication_tables` porte
   `app_state_signal`. Tant que l'ancien client est servi, ce déclencheur ne
   sert à rien et coûte un changement de WAL par écriture : la fenêtre entre
   l'étape 0 et l'étape 1 est la plus courte possible.
1. `deploy:beide` du build vérifié (le client corrigé).
2. Preuve des octets servis sur les deux mondes (nom ET empreinte).
3. **`20261022000500` en fast-follow immédiat**, pré-approuvée par Wilfrid
   (elle sort `app_state` de la publication : tant qu'elle n'est pas posée, les
   deux tables sont publiées et chaque écriture fait deux changements évalués
   par abonné). Ne JAMAIS la poser tant que l'ancien client est servi (il
   perdrait son temps réel en silence).
4. Service worker : rien ne dit vrai pendant environ 4 minutes ; les onglets
   déjà ouverts gardent l'ancien client jusqu'à leur rechargement.
5. Si Wilfrid l'a voulu : re-vérifier la règle Uhrzeit (changer l'heure d'une
   Schicht ne redemande pas la Bestätigung) sur un poste, dans le même train.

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
2. Retirer de nouveau `trg_90_app_state_signal` (le geste de Wilfrid de 17 h 30,
   recopié ici par la fenêtre locale : `<À RECOPIER PAR LA COORDINATION
   PRINCIPALE>`) : l'ancien client n'en a pas besoin.
3. Si `000500` a été posée : la ré-inscription d'`app_state` dans la
   publication AVANT ou EN MÊME TEMPS que le retour du client (sinon l'ancien
   client n'a plus de temps réel). Le SQL exact, à préparer par la fenêtre
   locale avant la fenêtre : `<À ÉCRIRE ET RELIRE AVANT LA FENÊTRE>`.
4. Relevé des compteurs jusqu'au retour au témoin.
5. Ligne au journal de la campagne : heure, build servi, cause.

## Ce que les lignes de mesure SIM5 font pendant la fenêtre

Aucune mesure : une mesure prise pendant la fenêtre ne dit rien de
l'application. Après la pose, chaque ligne relit son `build_servi` et rejoue ce
qui enjambe.
