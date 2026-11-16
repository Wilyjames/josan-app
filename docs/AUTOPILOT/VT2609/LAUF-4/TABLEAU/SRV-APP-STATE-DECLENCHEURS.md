# SRV-APP-STATE-DECLENCHEURS — point 9 de lenteur : les déclencheurs de app_state

Branche `coord/srv-app-state-declencheurs`, base `a1f95e4a4` (train 22). Migrations réservées :
20261107100000-109999 (jamais posées).

## Source de l'inventaire
Schéma reconstruit en pglite : les 580 migrations de `a1f95e4a4`, plus les 5 de `coord/hygiene-base`
(150300-150330, en prod depuis le 06.11 19:49Z). 0 erreur. Liste lue dans `pg_trigger`.
- Résultat : **53 déclencheurs**, 52 par ligne, 1 par instruction (`trg_39z`), 0 table de transition.
- C'est le K1 attendu par `coord/hygiene-controle`. Le « 52 dont 49 par ligne » des mesures date d'avant 150330.
- Sans clause WHEN, il en reste 6 : `ma_eigene`, `teilrecht`, `feldprojektion`, `signal`, `kv_zeilen_form_weg`, `schreib_quittung`.
  Les 3 `eventlog_stand` ont reçu une WHEN avec 150330 : ils ne sont pas à refaire.
- 7 autres ont une WHEN qui laisse passer presque toutes les clés (« tout sauf state:eventlog% »).
  Leur fonction sort pourtant dès la 1re ligne, sauf pour UNE clé.

## Ce que le lot peut gagner, et ce qu'il ne gagne pas
- Les ≈ 13 Go de blocs temporaires et les 116 Go de fichiers temporaires viennent des tables de transition.
  150330 les a supprimées, et le contrôle du 07.11 (K3/K4) le dira. Ce lot ne prétend rien là-dessus.
- Ce lot ôte des **appels de fonctions plpgsql inutiles** à chaque écriture de app_state :
  - le cadre plpgsql de chaque appel ;
  - la construction de NEW et OLD ;
  - des lectures de `app_state_ma_schalter` et des autres tables de règles, par ligne.
- Aucune des sorties retirées ne détoaste la valeur : le gain est du CPU par écriture, pas du temp.
- Une seule exception, optionnelle (O1 plus bas) : `listen_papierkorb` compare `new.value` et `old.value` AVANT de regarder si la clé est gardée.

## Inventaire (53)
Légende de la colonne « Proposé » :
- **=** : on garde tel quel ;
- **A** : WHEN resserrée sur la clé réelle. Équivalence exacte : la fonction sort sur `app_state_grundschluessel(key) <> X`, et `grundschluessel` ôte seulement `demo:`.
- **B** : WHEN sur la sortie « pas de JWT, ou service_role ». C'est la même expression que la 1re ligne de la fonction.

| # | Déclencheur | Événement | Fait | Utile quand | WHEN actuelle | Proposé |
|---|---|---|---|---|---|---|
| 1 | app_state_override_trg | AFTER I/U | recopie `schreibrechte` → `app_state_bereich_override` | clé (demo:)app:stammdaten | ≠ eventlog | **A** `new.key in ('app:stammdaten','demo:app:stammdaten')` |
| 2 | app_state_schreibrechte_garde_trg | BEFORE I/U | `schreibrechte` modifiable seulement avec rechte.write | idem | ≠ eventlog | **A** idem |
| 3 | trg_10_dokumentregel_wache | BEFORE I/U | règle de verrou des documents (dokumentregel.write) | clé app:stammdaten exacte | ≠ eventlog | **A** `new.key = 'app:stammdaten'` |
| 4 | trg_10_tankbeleg_freigabe | BEFORE I/U | cibles de libération des tickets | state:tankbelegzuordnung | clé | = |
| 5 | trg_11_tankbeleg_doppel | BEFORE I/U | doublons de tickets | state:fuelreq | clé | = |
| 6 | trg_12_lohn_zuschlaege_recht | BEFORE I/U | droit sur les majorations | lohnsaetze | clé | = |
| 7 | trg_14_plan_week_kopie_wache | BEFORE I/U | copie de semaine | plan:week:* | clé | = |
| 8 | trg_15_app_state_ma_eigene | BEFORE I/U | le compte MA écrit seulement ses propres entrées | session MA (JWT, pas service_role) | **aucune** | **B** (voir note 1) |
| 9 | trg_15_app_state_ma_tausch | BEFORE I/U | échanges de service du MA | (demo:)state:sonstige_antraege | ≠ eventlog | **A** |
| 10 | trg_15y_conf2_vorbei | BEFORE I/U | confirmation après la fin du service | state:conf2 | clé | = |
| 11 | trg_15z_app_state_ist_pruefung | BEFORE I/U | temps réel vérifié | (demo:)state:ist | ≠ eventlog | **A** |
| 12 | trg_16_app_state_teilrecht | BEFORE I/U | droits par partie (registre `app_state_teilrecht`) | JWT non service + clé inscrite | **aucune** | **B** |
| 13 | trg_16_material_freigabe_grenze | BEFORE I/U | plafond des retours de matériel | material | clé | = |
| 14 | trg_17_app_state_feldprojektion | BEFORE I/U | projection par champ (registre) | JWT non service, `auth.uid()` non nul, clé inscrite | **aucune** | **B** + `auth.uid() is not null` |
| 15 | trg_17_app_state_vorschuss | BEFORE I/U | décision d'avance sur salaire | (demo:)state:sonstige_antraege | ≠ eventlog | **A** (voir note 2) |
| 16-17 | trg_17_c15_e18_schreibluecken(+_weg) | BEFORE I/U, D | C15 E18 | plan:week, admin_reset_audit, koordination | clé | = |
| 18-19 | trg_17_c15_e21_entscheiden(+_weg) | BEFORE I/U, D | C15 E21 | antraege, abschluss | clé | = |
| 20 | trg_18_app_state_material_code | BEFORE I/U | code article unique | (demo:)state:material | ≠ eventlog | **A** |
| 21 | trg_18_app_state_nachtrag_entscheiden | BEFORE I/U | décision des avenants | nachtraege | clé | = |
| 22 | trg_19_app_state_dokumente_notbremse | BEFORE U(value)/D | frein des documents | dokumente | clé | = |
| 23 | trg_19_app_state_listen_wache | BEFORE U/D | interdit de rétrécir les listes (registre) | clé state:* inscrite | state:% | = (registre : pas de WHEN statique) |
| 24-26 | trg_20_lohnklaerung_nur_die_antwort(+_neu,_weg) | BEFORE U, I, D | réponse aux cas de paie | lohnklaerung | clé | = |
| 27-29 | trg_39_eventlog_stand_neu/upd/weg | AFTER I/U/D | marquage du compteur du journal | tranches vives | clé (150330) | = (hygiène) |
| 30 | trg_39z_eventlog_stand_nach | AFTER instruction | recomptage | marque posée | — | = (hygiène) |
| 31 | trg_41_d5_regeln | BEFORE I/U | règles D5 | fuhrpark, verwaltung | clé | = |
| 32 | trg_90_app_state_signal | AFTER I/U/D | écho temps réel `app_state_signal` | **toujours** (chaque écriture est un écho) | aucune | = (utile à chaque ligne) |
| 33 | trg_93_app_state_listen_papierkorb | AFTER U(value)/D | corbeille des entrées retirées | clé state:* inscrite | state:% | = ; **O1** facultatif |
| 34 | trg_93_dokumente_papierkorb | AFTER U(value)/D | corbeille des documents | dokumente | clé | = |
| 35-36 | trg_95_kv_spiegel(+_weg) | AFTER I/U(value), D | miroir des tables | liste de clés | clé | = |
| 37-38 | trg_96_kv_dateien_stand(+_weg) | AFTER | état des fichiers | file:/foto: | clé | = |
| 39-40 | trg_96_kv_lese_form(+_weg) | AFTER | forme de lecture | liste de clés | clé | = |
| 41 | trg_96_kv_zeilen_form | AFTER I/U | forme ligne par ligne (registre `kv_zeilen_domaenen`) | domaine inscrit et lies_zeile | ≠ demo | = (registre) |
| 42 | trg_96_kv_zeilen_form_weg | AFTER D | efface la forme | clé qui a une forme | aucune | = (DELETE rare, coût d'un index) |
| 43-44 | trg_97_archiv_marken(+_weg) | AFTER | marques d'archive | %eventlog_archiv% | clé | = |
| 45 | trg_97_chatindex_folgen | AFTER I/U(value) | index du chat | chat:konv: | clé | = |
| 46-47 | trg_97_dokumente_kopf_stand(+_weg) | AFTER | têtes des documents | dokumente | clé | = |
| 48 | trg_97_schreib_quittung | AFTER I/U | quittance d'écriture (`x-schreib-intent`) | en-tête présent | **aucune** | **C** `strpos(coalesce(current_setting('request.headers', true), ''), 'x-schreib-intent') > 0` |
| 49 | trg_97_u1_kv_zeilen_blob | AFTER I/U(value) | lignes `kv_zeilen` depuis le blob | domaine schreib_zeile=ein | ≠ demo | = (registre et interrupteur) |
| 50 | trg_97_u2_dokumente_zeilen_folgen | AFTER I/U(value) | lignes des documents | dokumente | clé | = |
| 51 | trg_98_d9_index_zeilen | AFTER I/U(value) | index fileindex/chatindex | ces 2 clés | clé | = |
| 52 | trg_98_realtime_kanal_melden | AFTER I/U(value) | canal temps réel | chat, anschlaege, sakrakanal | clé | = |
| 53 | trg_99_dokumente_blob_nachzug | BEFORE U | rattrapage du blob documents | dokumente | clé | = |

## Notes
1. **B est exact.** Le texte vient du corps des fonctions, mot pour mot : `coalesce(current_setting('request.jwt.claims', true), '')`, et `<> ''`, et `->> 'role'` différent de `'service_role'`.
   - `ma_eigene` sort par `app_state_ma_sitzung()`. Ses deux premières lignes sont ce même test.
   - La WHEN n'appelle **pas** `app_state_ma_sitzung` : elle est révoquée pour authenticated, et une WHEN s'évalue avec les droits de l'appelant.
   - Si le JSON des claims est cassé, le cast échoue dans la WHEN comme il échouait dans la fonction : même erreur.
2. **Vorschuss, une seule différence de sémantique.** Avec des claims non JSON, la fonction faisait le cast AVANT de lire la clé. Une écriture d'une AUTRE clé levait donc une erreur.
   - Avec A, elle passe. PostgREST pose toujours un JSON valide : cette différence ne se produit pas en pratique.
   - Si on la refuse, on garde « ≠ eventlog » pour le n° 15 seul.
3. **Pas de fusion.** Les paires `x` / `x_weg` existent parce qu'une WHEN ne peut pas lire `new` en DELETE. Les fusionner ne retire aucun appel.
   - Fusionner 1, 2 et 3 (même clé) est impossible pour 1 : il est AFTER, et 2 et 3 sont BEFORE.
   - Fusionner 2 et 3 changerait l'ordre des erreurs. Pas de gain une fois la WHEN posée.
4. **O1 (facultatif, à valider).** `app_state_listen_papierkorb` : on remonte le test du registre (`to_regclass`, puis `not exists … grundschluessel`) avant `new.value is not distinct from old.value`.
   - Les deux sorties rendent `null` : la sémantique ne change pas.
   - Gain : la comparaison de deux grandes valeurs de même longueur (state:msgs, conf2…) pour toutes les clés state:* non gardées.
   - Cela touche le CORPS d'une fonction. Je ne le fais que sur ton accord.

## Croisement avec les lots en vol
Aucune des 7 fonctions (A, B, C) ni aucun des 53 déclencheurs n'est redéfini par les branches suivantes :
- droits-fuites (120000-120510), dispoteam (140000, 140100, 150050, 150100, 150400) ;
- hotfix-schicht* (120600, 150200, 150500, 150600), mae (150700), glocke-zwei-masken (140300).

Je ne touche que des `create trigger` : aucun `create or replace function`, sauf O1.

Les lots en vol AJOUTENT des déclencheurs sur app_state :
- droits-fuites : `trg_13_notifv2_ohne_stueck`, avec une WHEN : correct.
- dispoteam 150400 : **`trg_00_dispomsgs_garde` BEFORE I/U/D SANS WHEN**. Sa fonction sort sauf pour `state:dispomsgs`.
  - C'est le même défaut que ce lot corrige. Je ne touche pas ce fichier.
  - Pour dispoteam (CORRIGÉ après la remarque R-b de C.rel-trig) : PostgreSQL REFUSE `old` dans la WHEN d'un déclencheur INSERT. Il faut donc TROIS déclencheurs (vérifié en pglite, renommage compris) :
    - INSERT : `WHEN (new.key = 'state:dispomsgs')` ;
    - UPDATE : `WHEN (new.key = 'state:dispomsgs' or old.key = 'state:dispomsgs')` ;
    - DELETE : `WHEN (old.key = 'state:dispomsgs')`.

## Effet sur le contrôle du 07.11 (`coord/hygiene-controle`, K1)
K1 attend `avec_when 46`. Après ce lot, total 53 et `avec_when` passe à 50 (8, 12, 14, 48).
Il faut donc l'une de deux choses :
- poser ce lot APRÈS la photo T1 du 07.11 ;
- ou mettre K1 à jour au train qui pose ce lot.

## Banc prévu (après ton accord)
- `src/__tests__/srv-app-state-declencheurs/` (pglite). On le joue deux fois : AVANT (sans 20261107100000), puis APRÈS.
- **Jeu d'écritures représentatif**, environ 30 instructions sous 4 identités : sans JWT, service_role, Dispo (einsatzleiter), MA. Les clés écrites :
  - state:msgs, conf2, ist, material, sonstige_antraege, dokumente ;
  - app:stammdaten, plan:week:*, chat:konv:*, file:*, demo:state:material, state:eventlog_tag_* ;
  - un DELETE ; un `request.headers` avec et sans x-schreib-intent.
  Le jeu contient aussi des écritures qui DOIVENT être refusées (MA hors de ses entrées, code matériel en double, schreibrechte sans droit).
- **Mêmes effets.** On compare AVANT et APRÈS :
  - l'issue de chaque instruction : réussie, ou code d'erreur et message ;
  - une empreinte md5 de chaque table publique touchée (app_state, app_state_signal, bereich_override, schreib_quittungen, kv_*, papierkorb…), sans les colonnes d'horodatage.
- **Moins d'exécutions.** Le compteur est `pg_stat_user_functions.calls` (`track_functions = 'pl'`, vérifié dans pglite), par fonction de déclencheur.
  - Banc ROUGE sur la base : il montre les appels inutiles. Exemple : les 7 fonctions A appelées pour state:msgs.
  - Banc VERT après la migration : ces appels tombent à 0 ; ceux qui sont utiles (clé visée, session MA) sont inchangés.
  - Je rendrai un tableau AVANT/APRÈS par fonction.
- **Idempotence.** Migration jouée deux fois (`drop trigger if exists` + `create trigger`) : même K1, même empreinte.
- **Mutants SQL.** De 3 à 6 par déclencheur touché : clé oubliée (demo:), `=` au lieu de `in`, B sans service_role, C sans coalesce, ordre de O1 inversé… Chacun doit faire rougir le banc.

## Ligne d'état
- 06.11 : RENDU-plan, inventaire seul, sans code. J'attends l'accord du coordinateur sur A, B, C, la note 2 et O1.
- 06.11 21:10Z : décisions prises en autonomie (§0 du PROTOCOLE).
  - Vorschuss n° 15 : NON touché, pour ne pas changer la sémantique avec des claims non JSON.
  - O1 : d'abord fait, puis RETIRÉ sur décision de B (21:18Z) : il touche le corps d'une fonction, hors de la portée « WHEN seulement ». Il reste une PISTE, voir la note 4.
  - B sans `auth.uid()` dans la WHEN (droits de l'appelant).
  - Migration 20261107100000 rédigée. Banc en cours : pas encore de verdict.
  - Partage avec B.ps01 : je garde la WHEN de ma_eigene, B.ps01 garde le corps. Il est prévenu par le bus.

## En tête du RENDU : contrôle K1 du 07.11
K1 (`coord/hygiene-controle`) attend `avec_when 46`. Après ce lot, il en attend **50**, pour le même total de 53.
- Ce lot se pose APRÈS la photo T1.
- Le fichier du contrôle appartient au lot hygiène : je ne le touche pas. A tranche à la pose.
- Sur la base a1f95e4a4, qui n'a pas encore 150330, le banc compte 52 déclencheurs, et 4 WHEN de plus après la migration.

## Livré (06.11, soir)
- Migration `20261107100000_srv_app_state_ausloeser_nur_wenn_noetig.sql` :
  - A, sur 6 déclencheurs (le n° 15 vorschuss n'est pas touché) ;
  - B, sur 3 déclencheurs ; C, sur 1. Aucun corps de fonction.
- Chaque déclencheur n'est refait QUE s'il existe déjà.
  - Cause : deux bancs voisins tombaient (s03 schreib-quittung ④, r32 feldprojektion « ROUGE sans la migration »).
  - Leur base sans la migration d'origine se voyait recréer le déclencheur, ou appeler une fonction absente. C'est corrigé dans la migration, sans toucher à leurs bancs.
- Banc : `src/__tests__/srv-app-state-declencheurs/` (pglite).
  - Le jeu : 40 écritures, sous 4 identités (sans JWT, service_role, Dispo, MA), avec 12 refus attendus.
  - ① Mêmes issues et même empreinte de toutes les tables publiques.
  - ② Par écriture et par fonction : APRÈS = AVANT quand l'appel est utile, 0 sinon. Les autres fonctions ont les mêmes appels.
  - ③ Migration rejouée deux fois : mêmes résultats.
  - ④ 44 mutants SQL, tous tués.
  - ROUGE : `SRV_TRIG_OHNE=1`, ② et la structure tombent.

### Appels des fonctions de déclencheur sur les 40 écritures (pg_stat_user_functions)
| Fonction | AVANT | APRÈS |
|---|---|---|
| app_state_dokumentregel_wache | 41 | 4 |
| app_state_schreibrechte_garde | 42 | 6 |
| app_state_override_uebernehmen | 25 | 4 |
| app_state_ma_tausch_garde | 38 | 2 |
| app_state_ist_pruefung_garde | 36 | 2 |
| app_state_material_code_garde | 32 | 1 |
| app_state_ma_eigene_garde | 38 | 14 |
| app_state_teilrecht_garde | 35 | 11 |
| app_state_feldprojektion_garde | 35 | 11 |
| schreib_quittung_setzen | 25 | 2 |
| **10 fonctions touchées** | **347** | **57** |
| **toutes les fonctions de déclencheur** | **575** | **285** |

- Ces chiffres valent pour le jeu du banc, où beaucoup d'écritures visent justement les clés gardées.
- En prod, la plupart des écritures ne visent aucune des 6 clés de A. Pour une écriture Dispo de state:msgs par exemple, il reste 0 appel sur 7 pour les fonctions A et C, et ma_eigene, teilrecht et feldprojektion restent appelées.

### Garde-fou pour les lots voisins
B.ps01, B.ln, B.lohndroits, B.notation et B.doku touchent des gardes d'app_state.
- Si l'un d'eux fait juger une AUTRE clé à l'une des 6 fonctions A, il doit élargir la WHEN de son déclencheur dans la même migration. Sinon, la nouvelle clé n'arrive jamais dans la fonction.
- Les B (ma_eigene, teilrecht, feldprojektion) ne filtrent aucune clé : seules les écritures sans JWT ou en service_role sont sautées, exactement comme la 1re ligne de ces fonctions.
- merge-tree sur les branches coord/* poussées : aucune ne touche ces fonctions ou ces déclencheurs.
  - Les conflits de serene-h3-t6b, mae-*, ma-erreichbarkeit et h2-* existent déjà avec a1f95e4a4. Ils ne concernent aucun fichier de ce lot.

## Verdict C.rel-trig (21:46Z) : ACCEPTÉ d181fd797
- M1, corrigé : `import process from "node:process"` dans les 2 fichiers du banc. `eslint` sur le dossier sort à 0.
- R-b, corrigé : WHEN de dispomsgs en 3 déclencheurs (voir plus haut), renvoyée à B.dispo.
- R-a, pour A à la pose : comparer en staging les 10 `pg_get_triggerdef` avant et après (K1 : avec_when 50).

## Étape 2 (A, 20261106T215748Z) : semis state:dispomsgs|nachrichten
- Train 23 (`dcccbfb32`) fusionné dans la branche, sans force-push (merge `bdcd8fd9f`).
  - Sur t23, `_matrix-aus-dem-code.js` dérive la paire, mais rien ne la sème : josan-v2-001 ⑥ est ROUGE (EXIT=1, il manque seulement cette paire).
- Migration `20261107100100_srv_schreibmatrix_dispomsgs_nachrichten.sql`. Elle sème :
  - la paire dans `app_state_schreibmatrix` ;
  - le standard « nachrichten » (les 15 profils, = roles.js) dans `app_state_bereich_standard`.
  - C'est le contenu de 150400 ④bis (dispoteam), avec `on conflict do nothing` : les deux commutent.
- Banc `schreibmatrix-dispomsgs-pglite.test.js` : ① et ② semis = code et roles.js, ③ rejouable, ④ 6 mutants tués.
  - ROUGE avec `SRV_MATRIX_OHNE=1` : EXIT=1. VERT : EXIT=0.
  - josan-v2-001 : 12/12 avec la migration.
- droits-fuites : aucun objet touché.
  - Bancs-gardes sur ce17d6730 + d772bf88e + mes 2 migrations (+ sondes t5) : EXIT=0, 15 fichiers, 201/201.
  - La fusion git de ma branche avec droits-fuites heurte le TRAIN 23 (echtzeitKarte.js, lohn/repository.js), pas mon lot : droits-fuites n'est pas dans t23. À arbitrer au train 24, côté droits-fuites.
- Voisins de la matrice (16 bancs qui lisent `app_state_schreibmatrix` ou `bereich_standard`) : EXIT=0, 275/275.
- B.dispo est prévenu par le bus.

## Lot A.sante 222215Z §1 : kv_paritaet_lesen (20261107100200)
- La porte : `public.kv_paritaet_lesen()`, stable, security definer, `search_path = public, pg_temp`. Elle rend `{ domaene: { kv, tabelle, fehlt, ueberzaehlig, abweichend } }`, des entiers seulement.
  - Chaque `kvs_*_paritaet` du registre est appelée dans son propre bloc. Une erreur donne `{ fehler: sqlstate }`.
  - Une clé absente de la fonction est absente de la sortie.
- Droits : revoke de public, anon, authenticated et service_role. grant execute au seul `supabase_read_only_user`, confirmé par A (lancer-ro, 22:47Z).
- Banc `kv-paritaet-lesen-pglite.test.js`, sur le schéma t23 :
  - (a) 121 domaines sous le rôle read-only ;
  - (b) chaque domaine = l'appel direct ;
  - (c) un écart injecté dans ist_zeiten donne ist.abweichend = 1 ;
  - (d) des entiers seulement ;
  - (e) authenticated, anon et service_role : 42501 ;
  - (f) une fonction en erreur donne 22012, une fonction absente 42883, et les autres domaines restent intacts ;
  - (g) rejouable ;
  - (h) 9 mutants, tous tués.
  - ROUGE : EXIT=1 (7 échecs). VERT : EXIT=0 (8/8).
  - Le décor rejoue les droits par défaut de la plateforme (execute accordé à anon, authenticated et service_role sur toute fonction neuve). Sans eux, le mutant « revoke sans service_role » survivait.
- Défaut trouvé en jouant les voisins, et corrigé dans 20261107100000 :
  - la table Probe de LOT B (`dokumente_wache_probe`) copie les BEFORE UPDATE d'app_state ;
  - les nouvelles WHEN la désalignaient : `dokumente_probe_paritaet` signalait 8 déclencheurs manquants et 8 en trop ;
  - la migration rejoue maintenant `dokumente_probe_wachen_angleichen()` à la fin, comme 20261104095000.
- Voisins : registre de parité, probe LOT B, matrice, josan-v2-001 et mes 3 bancs. EXIT=0, 44 fichiers, 663/663.
- droits-fuites : aucun objet touché. Bancs-gardes sur ce17d6730 + d772bf88e + mes 3 migrations : EXIT=0, 193/193.
