# INVENTAIRE ATTENDU — le schéma Supabase tel que les SOURCES du dépôt le posent

**Tête lue : `pose-deux-lignees` 6cea6e7b5** (la tête posée en production le 24.10.2026 à 15h03 UTC).
**Dossier réel des migrations : `supabase/migrations/`** — 151 fichiers `.sql`, plus
`supabase/nur-staging/` (1 fichier, **jumeau seulement**) et `supabase/seed.sql` (semis, hors migration).

Ce document ne mesure RIEN. Il dit ce que les sources **exigent**, chaque ligne citée
`chemin:ligne` de la migration qui l'établit. La mesure appartient aux sondes
([`AUDIT-SONDES.sql`](AUDIT-SONDES.sql)) et à la fenêtre POSE, seule à exécuter.

> **Le registre n'est pas une preuve.** `supabase_migrations.schema_migrations` ne dit pas
> ce qui est appliqué : l'outil de la maison pose par l'API sans rien y inscrire
> (`docs/AUTOPILOT/REPRISE-2026-10-01/memoire/migrations-le-registre-ment.md`).
> Tout verdict se prend sur l'**EFFET** dans `pg_catalog` / `information_schema`,
> jamais sur le registre. Les sondes 01–03 lisent le registre pour la **dette de
> registre**, pas pour le verdict.

## 0. Les chiffres

| | attendu 24.10 (`6cea6e7b5`) | **recalé 25.10** (`origin/pose-train12` `23e1e03b`) |
|---|---:|---:|
| fichiers de migration (`supabase/migrations/*.sql`) | 151 | **156** |
| fichier **jumeau seulement** (`supabase/nur-staging/`) | 1 | 1 |
| tables `public` | 233 | 233 |
| tables avec RLS active | 231 | 231 |
| colonnes (toutes) | 3031 | **3032** |
| **colonnes clefs** = ajoutées APRÈS la naissance de leur table | 434 (sur 49 tables) | **435 (sur 50 tables)** |
| fonctions / RPC `public` | 280 | **282** |
| policies RLS | 386 | 386 |
| triggers (non internes) | 202 | 202 |
| types énumérés | 103 | 103 |
| vues | 6 | 6 |
| index nommés | 363 | **364** |

La colonne de droite est celle qui vaut pour toute mesure jouée à partir du 25.10 ;
le détail de chaque écart de nombre est au **§0 bis**, avec le fichier qui le pose.

État net : une table supprimée plus loin ne figure pas, une policy redéposée est citée
à sa **dernière** pose, une colonne renommée porte son **nom final**.

## 0 bis. RECALAGE DU 25.10.2026 — cinq migrations de plus, et trois attendus qui basculent

Cet inventaire a été écrit le 24.10 sur `pose-deux-lignees 6cea6e7b5`. Les trains 11 et
12 ont été posés depuis. **Référence de ce recalage : `origin/pose-train12` `23e1e03b`**
(la tête que le brief nomme, `5dacd70bd`, en est l'ancêtre direct — vérifié par
`git merge-base --is-ancestor`).

### Les cinq migrations venues depuis `da24137a7`

Diff nominatif `da24137a7 → origin/pose-train12` sur `supabase/migrations/` : **cinq
ajouts, zéro retrait, zéro modification**.

| version | fichier | nature | ce qu'elle change pour l'attendu |
|---|---|---|---|
| `20261024180000` | `…_semis_antraege_suit_le_code.sql` | **données** (1 `update`) | `app_state_schreibmatrix` : `state:antraege` et `state:qualis` passent de `abwesenheit` à `antraege`. **Aucun DDL.** |
| `20261024181000` | `…_semis_antraege_la_troisieme_paire.sql` | **données** (1 `update`) | `app_state_schreibmatrix` : `state:statistik` passe de `abwesenheit` à `antraege`. **Aucun DDL.** |
| `20261024182000` | `…_la_porte_abwesenheit_revient.sql` | **données** (1 `insert … on conflict do nothing`) | `app_state_schreibmatrix` : la paire `(state:antraege, abwesenheit)` est réinsérée. **+1 ligne nette. Aucun DDL.** |
| `20261024220000` | `…_w477_rueckfall_app_state_funktionen.sql` | **droits** (`revoke`/`grant` en boucle) | les 7 fonctions `app_state_*` : `execute` retiré à `public` et `anon`, accordé à `authenticated` et `service_role`. **Aucun DDL, aucune donnée.** |
| `20261024230000` | `…_t11_divergenz_gezielt_aufheben.sql` | **DDL** | **la seule qui déplace un nombre du §0** — voir ci-dessous. |

### Ce que `20261024230000` change, objet par objet

C'est le fichier qui était au §10.1 comme « écrit, jamais appliqué ». **Il est posé.**
Il a aussi été **renuméroté** : `20261024120000` → `20261024230000` (commit `fa86ec7d`,
« après la w477 posée (220000), sinon l'outil la saute en silence »).

| objet | nature | effet sur le §0 |
|---|---|---|
| `divergenz_marken.quelle` | colonne `text` (`add column if not exists`) | colonnes 3031 → **3032** ; colonnes clefs 434/49 tables → **435/50 tables** (`divergenz_marken` n'avait aucune colonne clef avant) |
| `divergenz_marken_offen_quelle_idx` | index partiel (`where aufgehoben_am is null`) | index 363 → **364** |
| `divergenz_setzen(text,text,text,jsonb,jsonb)` | `drop` puis `create` — signature changée | **±0** (une sortie, une entrée) |
| `divergenz_marke_aufheben(uuid,text,text)` | RPC **neuve** | fonctions **+1** |
| `divergenz_quelle_aufheben(text,text,text)` | RPC **neuve** | fonctions **+1** |
| `divergenz_aufheben(text,text)` | **`drop`** (l'ancienne forme non bornée) | **±0**, remplacée ci-dessous |
| `divergenz_aufheben(text,text,integer)` | `create` — forme **bornée** | **±0** |

→ fonctions 280 → **282**. Aucune table, policy, trigger, énumération ni vue n'est
touchée : 233 / 386 / 202 / 103 / 6 **ne bougent pas**.

### La collision de version, TRANCHÉE

Le §1 signalait trois fichiers portant `20261024120000` et nommait le point à trancher.
**Il a été tranché à la source**, exactement comme le §1 le proposait : `t11_divergenz`
porte maintenant `20261024230000`, donc après les deux migrations du 24.10 midi et après
la w477 de 22 h. Reste `20261024120000_t10_divergenz_gezielt_aufheben.sql` sur
`origin/t10-divergenz-orphelines` — ancêtre, **toujours à ne pas poser**.

### Les trois attendus qui BASCULENT

| sonde | attendu le 24.10 | **attendu à partir du 25.10** |
|---|---|---|
| **25** `divergenz_marken.quelle` | 0 ligne (train 11 dehors) | **UNE ligne**, `text` — 0 ligne est maintenant l'écart |
| **26** les portes de levée | « une seule ligne » (**comptage faux**, voir ci-dessous) | **CINQ lignes**, et `divergenz_aufheben(text,text)` **absente** |
| **28** l'index partiel | 0 ligne | **UNE ligne** — 0 ligne est maintenant l'écart |

### Un attendu qui NE bascule PAS, et c'est une dette à nommer

La **sonde 29** attendait « UNE ligne après le train 11 » pour
`('material','teamleiter')`. **Elle en attend encore ZÉRO.** Balayage des 156 migrations
de `origin/pose-train12` : les seules qui écrivent `app_state_bereich_standard` sont les
cinq déjà citées au §10.2 plus `20261024182000` (qui ne la nomme qu'en commentaire).
**L'`insert` Q5 n'a jamais été écrit** — et c'est désormais le comportement **voulu**
(voir l'encadré ci-dessous). Les comptes de la matrice restent **175 lignes / 17
teamleiter**, et les sondes 22 et 23 gardent leur attendu du 24.10.

**Cet attendu a été REFAIT depuis les sources, tuple par tuple** (et non repris de la
note du 24.10, qui citait des numéros de ligne) : les six migrations qui écrivent
`app_state_bereich_standard` ont été dépouillées, leurs `insert` dédupliqués comme le
fait `on conflict do nothing`, et le `delete` du 24.10 appliqué. Résultat :

| | dérivé des sources, 25.10 |
|---|---:|
| lignes nettes | **175** |
| domaines distincts | **35** |
| lignes `drole='teamleiter'` | **17** |
| `('material','teamleiter')` présent | **non** |

> ⚠ **UNE RÉSERVE À TRANCHER, ET JE NE LA TAIS PAS.** La coordination rapporte, en
> réfutant ma dette `material`, une matrice serveur à « **35 domaines, 105 lignes** ».
> **Les 35 domaines concordent exactement ; les 105 lignes, non** — les sources en
> dérivent **175**, et 175 − 105 = 70. Deux lectures possibles, et je n'ai pas de quoi
> choisir depuis cette fenêtre : soit les 105 comptent autre chose (`app_state_schreibmatrix`,
> ou un `count` filtré, ou 35 domaines × 3 rôles = 105), soit **70 lignes de droits
> d'écriture manquent réellement en base**, ce qui serait un écart majeur et non
> l'absence d'écart annoncée. **La sonde 22 rend ce nombre en clair** : son premier
> relevé tranche. En attendant, l'attendu reste **175**, parce qu'il est dérivé des
> sources et vérifiable, et le 105 est consigné comme **non réconcilié**.

> ⚠ **CE QUE J'EN AVAIS CONCLU ÉTAIT FAUX, ET LA MESURE L'A RÉFUTÉ DES DEUX CÔTÉS.**
> J'écrivais ici que `MATERIAL_SCHREIBT` nomme le Teamleiter côté code (commit
> `12b30f83e`) alors que la matrice serveur ne le nomme pas — « l'écran offre une
> écriture que le réseau refuse ». **Il n'en est rien.** Sur la tête posée,
> `src/lib/roles.js` porte `MATERIAL_SCHREIBT=["master","chefin","einsatzleiter",`
> `"material"]` — **le Teamleiter n'y est pas**, et la ligne dit pourquoi en propre :
> « *24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : le Teamleiter PERD l'écriture ici* ».
> Le commit `12b30f83e` du lot T11 avait **rendu** `material` au Teamleiter en effaçant
> cette ligne ; l'ordre du 24.10 l'a révisé, et la ligne de `roles.js` est désormais la
> trace écrite de cet ordre.
>
> **L'absence de `('material','teamleiter')` dans la matrice serveur est donc CONFORME**
> — code et serveur disent la même chose. Verdict : *conforme, ordre du 24.10*.
>
> **Mon erreur, à sa racine :** j'ai cru la citation de commit que le §10.2 portait, au
> lieu d'aller lire `roles.js` **sur la tête posée**. C'est la même leçon que pour w477,
> un cran plus loin : non seulement un message de commit date de son écriture, mais
> **une note d'inventaire qui cite un commit en hérite la date**. La source vivante est
> le fichier sur la tête, pas la note qui en parle.

### Une erreur de l'inventaire du 24.10, corrigée ici

L'attendu de la **sonde 26** était faux **avant même toute mesure**. Son filtre est
`proname like 'divergenz%'` : il rend toutes les fonctions du préfixe, pas seulement les
portes de levée. L'attendu « UNE SEULE ligne » oubliait `divergenz_offen` et
`divergenz_setzen`, présentes depuis le 12.09 et listées au §4 de ce même document
(l. 954-955). Un relevé à trois lignes aurait été lu comme un écart : **un faux rouge,
corrigé avant la mesure et non après.**

### Deux trous de couverture des 38 sondes, nommés

1. **`app_state_schreibmatrix` n'est comptée par aucune sonde.** Trois des cinq
   migrations neuves n'écrivent que cette table (+1 ligne nette, trois paires
   déplacées). Les sondes 22 et 23 comptent `app_state_bereich_standard`, pas celle-ci.
   Les sondes 06 et 36 verront la table et ses colonnes, **jamais son contenu**.
2. ~~**Aucune sonde n'empreinte les droits d'EXÉCUTION de `authenticated`.**~~
   **COMBLÉ : c'est la SONDE 39.** Le trou était réel — la sonde 32 n'empreinte que les
   droits de **table**, la sonde 34 ne regarde que `anon`, et le correctif w477 accorde
   `execute` à `authenticated`. La coordination a confirmé le point aveugle et l'a fait
   mesurer. **Attendu, mesuré le 25.10 sur les deux mondes : 219 droits, identiques des
   deux côtés, 0 fonction encore ouverte à `public`**, empreinte
   `e81c4b7f4a8ca53862f0743db85f8091`.
   ⚠ **Réserve sur cette empreinte seule** : un md5 dépend du format exact de la ligne
   agrégée, et la requête de la poseuse n'est pas celle écrite dans `AUDIT-SONDES.sql`.
   Les deux **nombres** (219 · 0) sont indépendants du format et valent comme attendu ;
   l'empreinte se réancre au premier relevé de la sonde telle qu'elle est écrite.

### W477 : ~~l'attendu n'est pas le même dans les deux mondes~~ — **0 PARTOUT**

> **CORRIGÉ PAR LA MESURE DU 25.10.** J'avais écrit ici que la sonde 34 devait
> attendre **0 ligne au jumeau et SEPT en production**, parce que `20261024220000`
> était posée « au staging seulement ». **C'est faux.** Mesure des deux mondes :
> **0 ligne des deux côtés**, empreinte des droits `109bf6c5…` identique. Le
> correctif a été posé **en production le 24.10 à 20 h 45 UTC**, sur le mot direct
> de le propriétaire.
>
> **D'où venait mon erreur, et elle se retient :** du message du commit `73690aba`,
> « POSEE AU STAGING SEULEMENT ». Il était **vrai à l'heure où il a été écrit**, et
> périmé quelques heures plus tard. **Un message de commit date de son écriture :**
> il dit ce qui était vrai à cette minute, jamais ce qui est vrai aujourd'hui. Seule
> une mesure dit l'état d'un monde — et cela valait pour mon propre attendu, pas
> seulement pour le registre des migrations.

**Attendu de la sonde 34 : 0 ligne, dans les deux mondes.** Les sept fonctions
`app_state_*` restent le contrôle que l'en-tête du correctif demande de rejouer
(`…w477_rueckfall…sql:52`).

### La MESURE du 25.10 — ce qu'elle a rendu, et ce qu'elle a corrigé ici

Les deux mondes ont été mesurés le 25.10 par la **poseuse** (seule porteuse des jetons ;
cette fenêtre n'en avait aucun, et l'a déclaré plutôt que de contourner).

**Verdict d'ensemble : les deux mondes portent le MÊME schéma et le MÊME code.**

**Le seul écart réel, et il est sans conséquence** — `tankbeleg_zuordnungen` porte **cinq
colonnes de plus au jumeau** : `akteur_name`, `baustelle_text`, `freigegeben_von_name`,
`zr_von`, `zr_bis`. **Aucune n'est nommée par le code produit sur cette table.** Le sens
de l'écart est le bon : le jumeau en a plus, la production a tout ce que le code demande.
Rien à poser, rien à retirer. C'est la sonde 36 (empreinte du schéma) qui le rend.

**Quatre listes nominatives recalées sur la tête posée** (point ④ de la coordination) :
sans elles, les sondes auraient annoncé « inconnus des sources » des objets que le train
12 a légitimement posés — **des faux rouges, pas des écarts**.

| sonde | objet ajouté à la liste des sources |
|---|---|
| **03** | les cinq versions `20261024180000`…`230000` (déjà faites plus haut) |
| **09 / 10** | `divergenz_marke_aufheben`, `divergenz_quelle_aufheben` |
| **16** | `divergenz_marken.quelle` |
| **20** | `divergenz_marken_offen_quelle_idx` |

**Deux sondes étaient cassées, pas les mondes** (point ② de la coordination) :

* **sonde 37**, empreinte des corps de fonction — **jamais verte par construction**. Les
  61 corps « différents » ne diffèrent **que par des retours chariot** (`\r`). Témoin
  `kv_ts(p text)` : empreintes brutes différentes, empreintes sans `\r` **identiques des
  deux côtés** (`07324fc2…`). Correctif : `replace(corps, chr(13), '')` avant le `md5`.
* **sonde 21**, qui calculait aussi un `md5(pg_get_functiondef(…))`, **portait le même
  défaut** et n'avait pas été signalée. Corrigée du même geste. Un faux rouge coûte aussi
  cher qu'un faux vert, et celui-ci était permanent.

**Une réserve maintenue, et elle ne se desserre pas** — la **sonde 13** a été **refusée
par le lecteur** : elle porte les mots `insert`, `update`, `delete` comme **données**
(ce sont les valeurs de `cmd` dans `pg_policies` qu'elle compare). La garde qui refuse
une requête portant ces mots ne se desserre pas pour autant : **c'est la garde qui a
raison d'être stricte**, et c'est à la sonde de se faire lire autrement si elle doit
l'être. Elle reste donc **non jouée**, et son relevé le dit.

### Ce que ce recalage NE fait pas

Il ne re-déroule pas les §1 à §9 ligne à ligne. Les listes nominatives de tables,
policies, triggers, énumérations, vues et index y restent **exactes** : les cinq
migrations neuves n'en ajoutent ni n'en retirent aucun membre, sauf les deux RPC et
l'index nommés ci-dessus. Les trois nombres qui bougent sont ceux du §0, colonne de
droite.

## 1. Les 151 migrations, dans l'ordre de pose

> **Recalé 25.10 :** cette liste porte les **151** du 24.10. Les **cinq** de plus sont au
> §0 bis ; le dépôt en compte donc **156**. Les sondes 01, 02, 03 et 04 ont été recalées
> en conséquence dans `AUDIT-SONDES.sql`.

| n° | version | fichier |
|---:|---|---|
| 1 | `20260717000000` | `supabase/migrations/20260717000000_baseline_dev.sql` |
| 2 | `20260717000001` | `supabase/migrations/20260717000001_enums.sql` |
| 3 | `20260717000002` | `supabase/migrations/20260717000002_tables_kern.sql` |
| 4 | `20260717000003` | `supabase/migrations/20260717000003_event_log.sql` |
| 5 | `20260717000004` | `supabase/migrations/20260717000004_triggers_planung.sql` |
| 6 | `20260717000005` | `supabase/migrations/20260717000005_rls.sql` |
| 7 | `20260717100000` | `supabase/migrations/20260717100000_p2_notifications_tables.sql` |
| 8 | `20260717100001` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql` |
| 9 | `20260717100002` | `supabase/migrations/20260717100002_p2_notification_triggers.sql` |
| 10 | `20260717200000` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql` |
| 11 | `20260717200001` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql` |
| 12 | `20260717200002` | `supabase/migrations/20260717200002_p3_kraftstoff_rpcs.sql` |
| 13 | `20260717300000` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql` |
| 14 | `20260717300001` | `supabase/migrations/20260717300001_p4_ln_re_rpcs.sql` |
| 15 | `20260717300002` | `supabase/migrations/20260717300002_p4_ln_re_triggers.sql` |
| 16 | `20260717350000` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql` |
| 17 | `20260717360000` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql` |
| 18 | `20260718400000` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql` |
| 19 | `20260718500000` | `supabase/migrations/20260718500000_p6_chat_schicht.sql` |
| 20 | `20260718700000` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql` |
| 21 | `20260718990000` | `supabase/migrations/20260718990000_seed_config.sql` |
| 22 | `20260718991000` | `supabase/migrations/20260718991000_auth_hook_user_role.sql` |
| 23 | `20260719000000` | `supabase/migrations/20260719000000_p8_profiles_droles.sql` |
| 24 | `20260724100000` | `supabase/migrations/20260724100000_p9a_notifications_ziel_quelle.sql` |
| 25 | `20260724110000` | `supabase/migrations/20260724110000_p9b_realtime_publikation.sql` |
| 26 | `20260724120000` | `supabase/migrations/20260724120000_p9c_profiles_rolle_v1_v2.sql` |
| 27 | `20260724130000` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql` |
| 28 | `20260724140000` | `supabase/migrations/20260724140000_p9e_flip_chat_tables.sql` |
| 29 | `20260724150000` | `supabase/migrations/20260724150000_p9f_auth_hook_rls_zugriff.sql` |
| 30 | `20260724160000` | `supabase/migrations/20260724160000_p9g_jwt_multi_rollen.sql` |
| 31 | `20260724170000` | `supabase/migrations/20260724170000_p9h_spaltenrechte_multi_rollen.sql` |
| 32 | `20260724180000` | `supabase/migrations/20260724180000_p9i_rolle_v2_automatisch.sql` |
| 33 | `20260724190000` | `supabase/migrations/20260724190000_p9j_flip_planung_kraftstoff.sql` |
| 34 | `20260724200000` | `supabase/migrations/20260724200000_p9k_ln_v2kv_sidecar.sql` |
| 35 | `20260724210000` | `supabase/migrations/20260724210000_p9l_ln_zustaendigkeit.sql` |
| 36 | `20260724220000` | `supabase/migrations/20260724220000_p9m_pruefung_sakra_regel.sql` |
| 37 | `20260724230000` | `supabase/migrations/20260724230000_p9n_rollback_lesequelle_kv.sql` |
| 38 | `20260724240000` | `supabase/migrations/20260724240000_p9o_pruefung_rollback.sql` |
| 39 | `20260724250000` | `supabase/migrations/20260724250000_p9p_rollback_funktionen.sql` |
| 40 | `20260806000000` | `supabase/migrations/20260806000000_app_state_version_cas.sql` |
| 41 | `20260807000000` | `supabase/migrations/20260807000000_app_state_rls.sql` |
| 42 | `20260809000000` | `supabase/migrations/20260809000000_rolle_unterkunft_fg_pm.sql` |
| 43 | `20260809000100` | `supabase/migrations/20260809000100_rolle_zuordnung_drei_neue.sql` |
| 44 | `20260813120000` | `supabase/migrations/20260813120000_app_state_lohn_rollen.sql` |
| 45 | `20260827120000` | `supabase/migrations/20260827120000_anon_grants_widerrufen.sql` |
| 46 | `20260827140000` | `supabase/migrations/20260827140000_anon_execute_widerrufen.sql` |
| 47 | `20260828070000` | `supabase/migrations/20260828070000_n370_lohnsaetze_geburt.sql` |
| 48 | `20260828100000` | `supabase/migrations/20260828100000_n389_rolle_folgt_drole.sql` |
| 49 | `20260828110000` | `supabase/migrations/20260828110000_n388_geisterpolicy_authenticated_all.sql` |
| 50 | `20260828120000` | `supabase/migrations/20260828120000_n370_lohnsaetze_geste4_blob_raeumen.sql` |
| 51 | `20260902140000` | `supabase/migrations/20260902140000_n403_personalakte.sql` |
| 52 | `20260902180000` | `supabase/migrations/20260902180000_n403_suite_schreibrecht.sql` |
| 53 | `20260902190000` | `supabase/migrations/20260902190000_q23_lohn_lesen_einsatzleitung.sql` |
| 54 | `20260903031700` | `supabase/migrations/20260903031700_rolle_aus_drole_drei_profile.sql` |
| 55 | `20260903090000` | `supabase/migrations/20260903090000_q13_drei_profile_rechte.sql` |
| 56 | `20260903091000` | `supabase/migrations/20260903091000_q15_lohnsatz_select.sql` |
| 57 | `20260903092000` | `supabase/migrations/20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql` |
| 58 | `20260904120000` | `supabase/migrations/20260904120000_r7_kosten_zuordnung_zuruecksetzen.sql` |
| 59 | `20260905093000` | `supabase/migrations/20260905093000_s35_dokumentregel_serverseitig.sql` |
| 60 | `20260905130000` | `supabase/migrations/20260905130000_s37_sonstiger_antrag_typ_sonstige.sql` |
| 61 | `20260905150000` | `supabase/migrations/20260905150000_e20_noten_vorschlag_vor_der_note.sql` |
| 62 | `20260906235500` | `supabase/migrations/20260906235500_admin_speicher_statistik.sql` |
| 63 | `20260907100000` | `supabase/migrations/20260907100000_dokument_kategorie_aufenthalt_arbeit.sql` |
| 64 | `20260911100000` | `supabase/migrations/20260911100000_pruefungsschein_pro_funktion.sql` |
| 65 | `20260912070000` | `supabase/migrations/20260912070000_audit_rls_zwei_tische_und_authenticated.sql` |
| 66 | `20260912120000` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql` |
| 67 | `20260912130000` | `supabase/migrations/20260912130000_demo_praefix_umgeht_lohn_und_personal_nicht_mehr.sql` |
| 68 | `20260912135000` | `supabase/migrations/20260912135000_reprise_hilfen_als_array_und_objekt.sql` |
| 69 | `20260912140000` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql` |
| 70 | `20260912150000` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql` |
| 71 | `20260912160000` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql` |
| 72 | `20260912170000` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql` |
| 73 | `20260912180000` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql` |
| 74 | `20260912190000` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql` |
| 75 | `20260912200000` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql` |
| 76 | `20260912210000` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql` |
| 77 | `20260912220000` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql` |
| 78 | `20260912230000` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql` |
| 79 | `20260912240000` | `supabase/migrations/20260912240000_geo_route_und_anzeige_je_zeile.sql` |
| 80 | `20260912250000` | `supabase/migrations/20260912250000_fuenf_tische_ohne_politik_werden_geschlossen.sql` |
| 81 | `20260912260000` | `supabase/migrations/20260912260000_die_uebernahme_gehoert_nicht_den_benutzern.sql` |
| 82 | `20260912270000` | `supabase/migrations/20260912270000_k1_tabellenklassen_und_bestand.sql` |
| 83 | `20260912280000` | `supabase/migrations/20260912280000_k2_divergenzmarke.sql` |
| 84 | `20260912290000` | `supabase/migrations/20260912290000_k3_sicherung_der_tabellen.sql` |
| 85 | `20260912300000` | `supabase/migrations/20260912300000_eine_baustelle_ist_ihr_name.sql` |
| 86 | `20260912310000` | `supabase/migrations/20260912310000_zwei_tische_wechseln_die_klasse.sql` |
| 87 | `20260912320000` | `supabase/migrations/20260912320000_k4b_die_gesten_erreichen_den_browser.sql` |
| 88 | `20260912330000` | `supabase/migrations/20260912330000_k4_werksreset_erreicht_die_tabellen.sql` |
| 89 | `20260912340000` | `supabase/migrations/20260912340000_k4c_die_zwei_neuen_tische_bekommen_ihre_klasse.sql` |
| 90 | `20260912350000` | `supabase/migrations/20260912350000_k5_abschluesse_folgen_ihrer_materie.sql` |
| 91 | `20260912360000` | `supabase/migrations/20260912360000_k6_die_kaskade_erreicht_die_tabellen.sql` |
| 92 | `20260912370000` | `supabase/migrations/20260912370000_k4d_der_werksreset_zerstoert_nicht_was_er_schuetzen_soll.sql` |
| 93 | `20260912380000` | `supabase/migrations/20260912380000_k3b_die_wiederherstellung_zerstoert_auch_nichts.sql` |
| 94 | `20260912390000` | `supabase/migrations/20260912390000_k6b_die_kaskade_sucht_wo_die_daten_wirklich_sind.sql` |
| 95 | `20260912400000` | `supabase/migrations/20260912400000_k6c_die_kaskade_konnte_die_tabellen_nie_erreichen.sql` |
| 96 | `20260913100000` | `supabase/migrations/20260913100000_jeder_sieht_seine_eigene_unterweisung.sql` |
| 97 | `20260913110000` | `supabase/migrations/20260913110000_nur_der_master_setzt_den_hausstandard.sql` |
| 98 | `20260913160000` | `supabase/migrations/20260913160000_statistiker_projektmanager_lohn_select.sql` |
| 99 | `20260913170000` | `supabase/migrations/20260913170000_die_vierzehn_prozesstabellen_bekommen_ihre_klasse.sql` |
| 100 | `20260924070000` | `supabase/migrations/20260924070000_lohnklaerung_antwort_der_einsatzleitung.sql` |
| 101 | `20260924100000` | `supabase/migrations/20260924100000_jeder_sieht_seine_eigene_lohnabrechnung.sql` |
| 102 | `20260925090000` | `supabase/migrations/20260925090000_push_kette_zustellung.sql` |
| 103 | `20260925090100` | `supabase/migrations/20260925090100_push_kette_die_uhr.sql` |
| 104 | `20260929001000` | `supabase/migrations/20260929001000_presence_ist_ein_antrag_klasse_betrieb.sql` |
| 105 | `20260929002000` | `supabase/migrations/20260929002000_akten_tabelle_und_klasse.sql` |
| 106 | `20260929003000` | `supabase/migrations/20260929003000_zehn_ausgetretene_in_der_mitarbeitertabelle.sql` |
| 107 | `20260929004000` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql` |
| 108 | `20260929005000` | `supabase/migrations/20260929005000_seed_doppel_nach_dem_deversement.sql` |
| 109 | `20260929010000` | `supabase/migrations/20260929010000_ausgangsdokumente_tabelle_und_klasse.sql` |
| 110 | `20260929011000` | `supabase/migrations/20260929011000_zeitbefunde_tabelle_und_klasse.sql` |
| 111 | `20260930120000` | `supabase/migrations/20260930120000_ln_postfach_abschluesse.sql` |
| 112 | `20261001010000` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql` |
| 113 | `20261001120000` | `supabase/migrations/20261001120000_qm1_rolle_qualitaetsmanagement.sql` |
| 114 | `20261001120100` | `supabase/migrations/20261001120100_qm1_rolle_aus_drole_qualitaetsmanagement.sql` |
| 115 | `20261001120200` | `supabase/migrations/20261001120200_qm1_lohn_lesen_qualitaetsmanagement.sql` |
| 116 | `20261001180000` | `supabase/migrations/20261001180000_dokumentkatalog_tabelle_und_klasse.sql` |
| 117 | `20261007050000` | `supabase/migrations/20261007050000_woerterbuch_der_maison_nur_administrator.sql` |
| 118 | `20261008100000` | `supabase/migrations/20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql` |
| 119 | `20261008110000` | `supabase/migrations/20261008110000_w477_anon_fuehrt_keine_funktion_mehr_aus.sql` |
| 120 | `20261008120000` | `supabase/migrations/20261008120000_w477_register_luegt_nicht_mehr.sql` |
| 121 | `20261009150000` | `supabase/migrations/20261009150000_lohnkosten_ohne_die_ganze_paie.sql` |
| 122 | `20261010100000` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql` |
| 123 | `20261010110000` | `supabase/migrations/20261010110000_w532_glocke_tabellen.sql` |
| 124 | `20261010120000` | `supabase/migrations/20261010120000_w532_glocke_uebernahme.sql` |
| 125 | `20261010130000` | `supabase/migrations/20261010130000_w532_stammdaten_fiche.sql` |
| 126 | `20261010140000` | `supabase/migrations/20261010140000_w532_stammdaten_fichen_lesen.sql` |
| 127 | `20261010150000` | `supabase/migrations/20261010150000_w532_lohnsaetze.sql` |
| 128 | `20261011140000` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql` |
| 129 | `20261014170000` | `supabase/migrations/20261014170000_urgence_1410_mitarbeiter_liest_und_server_adressiert.sql` |
| 130 | `20261016090000` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql` |
| 131 | `20261016091000` | `supabase/migrations/20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql` |
| 132 | `20261016150000` | `supabase/migrations/20261016150000_bugs947_konto_loeschen_setzt_autor_frei.sql` |
| 133 | `20261016170000` | `supabase/migrations/20261016170000_bugs947_002_override_delete_mit_where.sql` |
| 134 | `20261018110000` | `supabase/migrations/20261018110000_train4_lnb_in_sakra_standard.sql` |
| 135 | `20261021225500` | `supabase/migrations/20261021225500_cpu_2110_kein_40001_mehr.sql` |
| 136 | `20261021234500` | `supabase/migrations/20261021234500_cpu_2110_app_state_signal.sql` |
| 137 | `20261021235000` | `supabase/migrations/20261021235000_cpu_2110_notifications_eine_policy.sql` |
| 138 | `20261022000500` | `supabase/migrations/20261022000500_cpu_2110_app_state_verlaesst_die_publikation.sql` |
| 139 | `20261022130000` | `supabase/migrations/20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql` |
| 140 | `20261022220000` | `supabase/migrations/20261022220000_sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt.sql` |
| 141 | `20261022221000` | `supabase/migrations/20261022221000_sim5_push_uhr_ticken_ohne_stau.sql` |
| 142 | `20261022223000` | `supabase/migrations/20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql` |
| 143 | `20261022224000` | `supabase/migrations/20261022224000_sim5_push_probe_geht_sofort.sql` |
| 144 | `20261022233000` | `supabase/migrations/20261022233000_istzeiten_azk_sonderfall_schreibmatrix.sql` |
| 145 | `20261023000000` | `supabase/migrations/20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql` |
| 146 | `20261023001500` | `supabase/migrations/20261023001500_sim5_o6_nachfassen_in_der_rechtematrix.sql` |
| 147 | `20261023002000` | `supabase/migrations/20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql` |
| 148 | `20261023030000` | `supabase/migrations/20261023030000_sim5_app_state_key_pattern_idx.sql` |
| 149 | `20261023040000` | `supabase/migrations/20261023040000_sim5_schreibrechte_garde_escalade.sql` |
| 150 | `20261024120000` | `supabase/migrations/20261024120000_sim5_teamleiter_nur_lesen_standard.sql` |
| 151 | `20261024150000` | `supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql` |

### ⚠ Collision de version — trois fichiers portent `20261024120000`

| fichier | où | état |
|---|---|---|
| `20261024120000_sim5_teamleiter_nur_lesen_standard.sql` | tête posée | **POSÉE** 24.10 |
| `20261024120000_t11_divergenz_gezielt_aufheben.sql` | `origin/t11-divergenz-orphelines` | **PAS POSÉE**, arrive au train 11 |
| `20261024120000_t10_divergenz_gezielt_aufheben.sql` | `origin/t10-divergenz-orphelines` | ancêtre du précédent, **à ne pas poser** |

Trois fichiers, une seule version. Si la pose passe un jour par `supabase db push`,
le registre ne pourra en nommer qu'un. **Point à trancher avant le train 11** :
renuméroter `t11_divergenz` (p. ex. `20261024160000`) pour qu'il tombe APRÈS les deux
migrations du 24.10 déjà posées.

### Les deux migrations du jour déjà posées

| version | ce qu'elle établit | source |
|---|---|---|
| `20261024120000` | **aucun DDL** — un `delete` de 6 lignes de `app_state_bereich_standard` pour `drole='teamleiter'` (`plan, material, nachtrag, abwesenheit, notation, projekte`) | `supabase/migrations/20261024120000_sim5_teamleiter_nur_lesen_standard.sql:35` |
| `20261024150000` | la RPC `kraftstoff_anfrage_einreichen` reprend corps et signature (tolérance de trajet) | `supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql:43` |

Registres symétriques vérifiés par d2, empreinte de corps `4d4de458ca2bc1cf7fe202b6c0f33165`
— **donnée, non re-mesurée ici** : aucune mesure n'appartient à cette fenêtre.

## 2. Tables et RLS (233)

| table | née en | RLS active en |
|---|---|---|
| `agg_kosten_baustelle` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:52` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:473` |
| `agg_kraftstoff` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:273` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:471` |
| `agg_ma_stunden` | `supabase/migrations/20260717000002_tables_kern.sql:325` | `supabase/migrations/20260717000005_rls.sql:249` |
| `akten` | `supabase/migrations/20260929002000_akten_tabelle_und_klasse.sql:28` | `supabase/migrations/20260929002000_akten_tabelle_und_klasse.sql:45` |
| `anschlaege` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:417` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1129` |
| `anschlag_lesungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:445` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1130` |
| `ansprechpartner` | `supabase/migrations/20260717000002_tables_kern.sql:134` | `supabase/migrations/20260717000005_rls.sql:239` |
| `anwesenheit_befunde` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:551` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:707` |
| `anwesenheit_selbstmeldungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:590` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:708` |
| `anzeige_standard` | `supabase/migrations/20260912240000_geo_route_und_anzeige_je_zeile.sql:73` | `supabase/migrations/20260912240000_geo_route_und_anzeige_je_zeile.sql:87` |
| `app_config` | `supabase/migrations/20260717000002_tables_kern.sql:15` | `supabase/migrations/20260717000005_rls.sql:234` |
| `app_state` | `supabase/migrations/20260717000000_baseline_dev.sql:97` | `supabase/migrations/20260807000000_app_state_rls.sql:36` |
| `app_state_bereich_override` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:164` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:700` |
| `app_state_bereich_standard` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:153` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:699` |
| `app_state_dispo_profil` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:144` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:698` |
| `app_state_lesematrix` | `supabase/migrations/20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql:74` | `supabase/migrations/20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql:92` |
| `app_state_matrix_schalter` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:187` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:702` |
| `app_state_schreibmatrix` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:176` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:701` |
| `app_state_signal` | `supabase/migrations/20261021234500_cpu_2110_app_state_signal.sql:74` | `supabase/migrations/20261021234500_cpu_2110_app_state_signal.sql:83` |
| `ausgangsdokumente` | `supabase/migrations/20260929010000_ausgangsdokumente_tabelle_und_klasse.sql:46` | `supabase/migrations/20260929010000_ausgangsdokumente_tabelle_und_klasse.sql:84` |
| `barem_gewichte` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1007` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1214` |
| `bareme` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:989` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1213` |
| `baustellen` | `supabase/migrations/20260717000002_tables_kern.sql:118` | `supabase/migrations/20260717000005_rls.sql:238` |
| `baustellen_fotos` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:506` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:650` |
| `baustellen_hinweise` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:487` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1131` |
| `baustellen_loeschlaeufe` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:341` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1127` |
| `baustellen_loeschungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:372` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1128` |
| `bericht_anlagen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:844` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1206` |
| `bericht_kennzahlen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:858` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1207` |
| `berichte` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:805` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1205` |
| `bestaetigung_erinnerungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:384` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:663` |
| `buero_abschluss_verlauf` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:717` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:912` |
| `buero_konditionen` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:657` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:910` |
| `buero_monatsabschluss` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:690` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:911` |
| `buero_zeiten` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:584` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:909` |
| `checkin_korrekturen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:815` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1013` |
| `checkins` | `supabase/migrations/20260717000002_tables_kern.sql:270` | `supabase/migrations/20260717000005_rls.sql:245` |
| `datei_bearbeitung` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:551` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:651` |
| `dateien` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:76` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:273` |
| `datencenter_ansicht` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:627` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1198` |
| `datencenter_dokument_overlay` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:605` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1197` |
| `distanz_matrix` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1020` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1215` |
| `divergenz_marken` | `supabase/migrations/20260912280000_k2_divergenzmarke.sql:9` | `supabase/migrations/20260912280000_k2_divergenzmarke.sql:25` |
| `dokument_archiv` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:574` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:652` |
| `dokument_typen` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:105` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:820` |
| `dokumentation_gliederung` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:551` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1194` |
| `dokumentation_nummernkreise` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:560` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1195` |
| `dokumentation_schwellen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:588` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1196` |
| `dokumentationen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:518` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1193` |
| `dokumentkatalog` | `supabase/migrations/20261001180000_dokumentkatalog_tabelle_und_klasse.sql:26` | `supabase/migrations/20261001180000_dokumentkatalog_tabelle_und_klasse.sql:40` |
| `dokumentregister` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:69` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:164` |
| `dokumentregister_zeiger` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:114` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:165` |
| `durchfuehrung_befunde` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:416` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:704` |
| `einsatz_kontrollen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:465` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:705` |
| `erinnerungen` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:92` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:272` |
| `event_idempotenz` | `supabase/migrations/20260717000003_event_log.sql:45` | `supabase/migrations/20260717000005_rls.sql:252` |
| `event_log` | `supabase/migrations/20260717000003_event_log.sql:22` | `supabase/migrations/20260717000005_rls.sql:251` |
| `event_log_default` | `(hors dépôt)` | `supabase/migrations/20260717000003_event_log.sql:241` |
| `fahrgemeinschaft_fahrt_mitfahrer` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:392` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:770` |
| `fahrgemeinschaft_fahrten` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:353` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:769` |
| `fahrgemeinschaft_probleme` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:560` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:775` |
| `fahrgemeinschaft_regeln` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:545` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:774` |
| `fahrgemeinschaft_teilnehmer` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:467` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:772` |
| `fahrgemeinschaft_vorschlaege` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:509` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:773` |
| `fahrgemeinschaften` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:416` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:771` |
| `fahrzeug_anfragen` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:130` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:180` |
| `fahrzeug_dokumente` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:113` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:179` |
| `fahrzeug_ereignisse` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:199` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:276` |
| `fahrzeug_kosten` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:213` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:277` |
| `fahrzeug_protokolle` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:71` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:178` |
| `fahrzeug_versicherungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:590` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:698` |
| `fahrzeug_zuordnungen` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:155` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:275` |
| `fahrzeuge` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:124` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:274` |
| `finanz_ausgaben` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:536` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1132` |
| `fuehrerscheine` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:54` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:177` |
| `geo_cache` | `supabase/migrations/20260717000002_tables_kern.sql:338` | `supabase/migrations/20260717000005_rls.sql:250` |
| `interne_post` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:300` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:646` |
| `interne_post_empfaenger` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:315` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:647` |
| `ist_zeiten` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:500` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:706` |
| `kaskade_zweige` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:257` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1125` |
| `kaskaden` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:231` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1124` |
| `konversation_teilnehmer` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:85` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:370` |
| `konversationen` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:62` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:369` |
| `kosten_positionen` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:306` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:823` |
| `kosten_zuordnungen` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:100` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:474` |
| `kostenmodell_saetze` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:556` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1133` |
| `kraftstoff_anfragen` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:75` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:465` |
| `kraftstoff_belegverluste` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:293` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:694` |
| `kraftstoff_lohnabzuege` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:244` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:693` |
| `kraftstoff_nachrichten` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:185` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:691` |
| `kraftstoff_rueckzahlungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:209` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:692` |
| `kraftstoff_tageskosten` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:404` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:697` |
| `kraftstoff_transaktionen` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:133` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:467` |
| `kraftstoff_umwege` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:117` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:466` |
| `kraftstoff_wochen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:383` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:696` |
| `kunden_katalog_preise` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:266` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1186` |
| `leistungsnachweise` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:79` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:219` |
| `ln_ablehnungen` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:129` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:221` |
| `ln_ablehnungsgruende` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:108` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:220` |
| `ln_anfrage_empfaenger` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:342` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:747` |
| `ln_anfrage_mahnungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:357` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:748` |
| `ln_anfragen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:315` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:746` |
| `ln_baustellen` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:75` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:567` |
| `ln_dateien` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:219` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:743` |
| `ln_entscheidungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:243` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:744` |
| `ln_klaerung_dateien` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:405` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:750` |
| `ln_klaerungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:376` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:749` |
| `ln_postfach_abschluesse` | `supabase/migrations/20260930120000_ln_postfach_abschluesse.sql:35` | `supabase/migrations/20260930120000_ln_postfach_abschluesse.sql:69` |
| `ln_schichten` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:81` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:362` |
| `ln_zeitraum_freigaben` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:272` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:745` |
| `lohn_abrechnungen` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:165` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:897` |
| `lohn_abrechnungsstand` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:203` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:898` |
| `lohn_exporte` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:495` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:907` |
| `lohn_feiertage` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:348` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:903` |
| `lohn_freigaben` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:397` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:905` |
| `lohn_funktionszusaetze` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:297` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:901` |
| `lohn_klaerungsfaelle` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:437` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:906` |
| `lohn_konfig` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:236` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:899` |
| `lohn_nachweis_azk` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:543` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:908` |
| `lohn_stundensaetze` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:267` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:900` |
| `lohn_vma_regeln` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:370` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:904` |
| `lohn_zuschlagsregeln` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:320` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:902` |
| `ma_bewertung_ereignisse` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:353` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:824` |
| `ma_dokumente` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:126` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:821` |
| `ma_funktionen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:240` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1001` |
| `ma_konten` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:180` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:469` |
| `ma_konto_bewegungen` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:191` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:470` |
| `ma_nachweise` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:388` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1007` |
| `ma_noten_vorschlaege` | `supabase/migrations/20260905150000_e20_noten_vorschlag_vor_der_note.sql:72` | `supabase/migrations/20260912070000_audit_rls_zwei_tische_und_authenticated.sql:72` |
| `ma_verfuegbarkeit` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:416` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1008` |
| `material_bestand` | `supabase/migrations/20260717000002_tables_kern.sql:292` | `supabase/migrations/20260717000005_rls.sql:247` |
| `material_bewegungen` | `supabase/migrations/20260717000002_tables_kern.sql:301` | `supabase/migrations/20260717000005_rls.sql:248` |
| `material_journal` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:352` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:702` |
| `material_katalog` | `supabase/migrations/20260717000002_tables_kern.sql:282` | `supabase/migrations/20260717000005_rls.sql:246` |
| `material_qr_kategorien` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:332` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:701` |
| `material_rueckgaben` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:265` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:699` |
| `material_stammdaten_tombstones` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:391` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:703` |
| `material_vorschlag_entscheidungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:310` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:700` |
| `medizinisch_zugriffe` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:363` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1006` |
| `mitarbeiter` | `supabase/migrations/20260717000002_tables_kern.sql:72` | `supabase/migrations/20260717000005_rls.sql:237` |
| `mitteilungen` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:220` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:645` |
| `monatsabschluesse` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:876` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1208` |
| `monatsabschluss_kennzahlen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:939` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1210` |
| `monatsabschluss_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:923` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1209` |
| `nachricht_lesungen` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:112` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:180` |
| `nachrichten` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:100` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:371` |
| `nachtraege` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:213` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1183` |
| `nachtrag_dateien` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:256` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1185` |
| `nachtrag_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:243` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1184` |
| `notation_regeln` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:503` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1012` |
| `notification_quittungen` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:399` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:648` |
| `notifications` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:50` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:270` |
| `personalakte_dokumente` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:342` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1005` |
| `plan_bloecke` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:168` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:659` |
| `plan_datum_reparatur` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:697` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:714` |
| `plan_spalten_rechte` | `supabase/migrations/20260717000002_tables_kern.sql:36` | `supabase/migrations/20260717000005_rls.sql:236` |
| `plan_wochen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:144` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:658` |
| `planungs_faelle` | `supabase/migrations/20260717000002_tables_kern.sql:254` | `supabase/migrations/20260717000005_rls.sql:244` |
| `presence` | `supabase/migrations/20260717000002_tables_kern.sql:217` | `supabase/migrations/20260717000005_rls.sql:242` |
| `profilbilder` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:475` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:649` |
| `profiles` | `supabase/migrations/20260717000000_baseline_dev.sql:109` | **— AUCUNE** |
| `projekt_anummern` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:164` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1178` |
| `projekt_baustellen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:172` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1179` |
| `projekt_preise` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:181` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1180` |
| `projekt_soll_material` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:201` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1182` |
| `projekt_soll_stunden` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:192` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1181` |
| `projekte` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:136` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1177` |
| `psa_artikel` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:257` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1002` |
| `psa_bestellungen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:284` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1003` |
| `psa_quittungen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:319` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1004` |
| `push_subscriptions` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:74` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:271` |
| `push_uhr` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:364` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:382` |
| `rechnung_handzuordnungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:571` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1134` |
| `rechnung_register_importe` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:511` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:755` |
| `rechnung_register_zeilen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:527` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:756` |
| `rechnung_zuordnungen` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:167` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:223` |
| `rechnungen` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:143` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:222` |
| `reset_protokolle` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:295` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1126` |
| `role_permissions` | `supabase/migrations/20260717000002_tables_kern.sql:28` | `supabase/migrations/20260717000005_rls.sql:235` |
| `sakra_kanal_dateien` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:481` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:753` |
| `sakra_kanal_empfaenger` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:467` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:752` |
| `sakra_kanal_lesungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:494` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:754` |
| `sakra_kanal_nachrichten` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:424` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:751` |
| `schicht_bestaetigungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:305` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:661` |
| `schicht_zeilen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:246` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:660` |
| `schichten` | `supabase/migrations/20260717000002_tables_kern.sql:151` | `supabase/migrations/20260717000005_rls.sql:240` |
| `schulungen` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:284` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:822` |
| `sentinelle_konstate` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:181` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1123` |
| `showroom_antworten` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:477` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1011` |
| `showroom_beitraege` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:458` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1010` |
| `sicherung_tabellen` | `supabase/migrations/20260912290000_k3_sicherung_der_tabellen.sql:8` | `supabase/migrations/20260912290000_k3_sicherung_der_tabellen.sql:20` |
| `sicherungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:679` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1135` |
| `sonstige_antraege` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:560` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:828` |
| `statistik_eigene_kosten` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:388` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1187` |
| `statistik_entscheidung_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:485` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1191` |
| `statistik_entscheidungen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:449` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1190` |
| `statistik_kosten_aufteilung` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:427` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1188` |
| `statistik_kostenmodell` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:438` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1189` |
| `statistik_wirtschaftsregeln` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:498` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1192` |
| `stellungnahme_antworten` | `supabase/migrations/20260905150000_e20_noten_vorschlag_vor_der_note.sql:126` | `supabase/migrations/20260912070000_audit_rls_zwei_tische_und_authenticated.sql:73` |
| `stellungnahme_verursacher` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:427` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:826` |
| `stellungnahmen` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:411` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:825` |
| `steuerfall_antworten` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1043` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1216` |
| `tabellen_klassen` | `supabase/migrations/20260912270000_k1_tabellenklassen_und_bestand.sql:17` | `supabase/migrations/20260912270000_k1_tabellenklassen_und_bestand.sql:28` |
| `tankbeleg_zuordnungen` | `(hors dépôt)` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:695` |
| `tankbelege` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:151` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:468` |
| `todo_dateien` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:722` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1201` |
| `todo_mitwirkende` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:713` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1200` |
| `todo_nachrichten` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:732` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1202` |
| `todo_status_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:748` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1203` |
| `todo_unteraufgaben` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:701` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1199` |
| `todos` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:483` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:827` |
| `unterkuenfte` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:106` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:761` |
| `unterkunft_belegungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:170` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:763` |
| `unterkunft_betten` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:147` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:762` |
| `unterkunft_regeln` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:329` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:768` |
| `unterkunft_vertraege` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:232` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:765` |
| `unterkunft_zahlungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:267` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:766` |
| `unterkunft_zahlungseingaenge` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:304` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:767` |
| `unterkunft_zuordnungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:201` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:764` |
| `urlaub_buchungen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:212` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1000` |
| `urlaub_freigaben` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:174` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:999` |
| `urlaub_konto` | `supabase/migrations/20260717000002_tables_kern.sql:238` | `supabase/migrations/20260717000005_rls.sql:243` |
| `whatsapp_rueckmeldungen` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:116` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:664` |
| `whatsapp_rueckmeldungen_17_07` | `(hors dépôt)` | **— AUCUNE** |
| `wiederherstellung_abbrueche` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:704` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1136` |
| `wochen_abschluesse` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:951` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1211` |
| `wochen_abschluss_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:968` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1212` |
| `wochen_bestaetigungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:354` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:662` |
| `wochenplan_versand` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:438` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1009` |
| `zeitbefunde` | `supabase/migrations/20260929011000_zeitbefunde_tabelle_und_klasse.sql:50` | `supabase/migrations/20260929011000_zeitbefunde_tabelle_und_klasse.sql:129` |
| `ziele` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:761` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1204` |
| `zuweisungen` | `supabase/migrations/20260717000002_tables_kern.sql:180` | `supabase/migrations/20260717000005_rls.sql:241` |

**Les deux tables sans `enable row level security` dans les sources** :
* `profiles` — née en \`supabase/migrations/20260717000000_baseline_dev.sql:109\`
* `whatsapp_rueckmeldungen_17_07` — jamais créée par une migration du dépôt (seulement \`alter table\`) : **née hors dépôt**

**Tables altérées sans jamais être créées par le dépôt** (donc nées hors migration) :
* `event_log_default`
* `tankbeleg_zuordnungen`
* `whatsapp_rueckmeldungen_17_07`

## 3. Colonnes clefs — les 434 ajoutées après la naissance de leur table

Ce sont celles qui dérivent : la table existe des deux côtés, la colonne peut manquer d'un seul.

| table | colonne | type | posée en |
|---|---|---|---|
| `app_state` | `version` | `bigint not null default 0` | `supabase/migrations/20260806000000_app_state_version_cas.sql:26` |
| `checkins` | `baustelle_text` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:798` |
| `checkins` | `korrigiert` | `boolean not null default false` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:798` |
| `checkins` | `minuten` | `int not null default 0` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:798` |
| `checkins` | `mitarbeiter_id` | `uuid references public.mitarbeiter (id) on delete set null` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:798` |
| `checkins` | `source_key` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:798` |
| `checkins` | `start_soll` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:798` |
| `checkins` | `stufe` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:798` |
| `dateien` | `inhalt` | `text` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:440` |
| `dateien` | `name` | `text` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:440` |
| `dateien` | `source_key` | `text` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:440` |
| `dokument_typen` | `deleted_at` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:614` |
| `dokument_typen` | `geloescht_grund` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:614` |
| `dokument_typen` | `geloescht_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:614` |
| `dokument_typen` | `pflicht` | `boolean not null default false` | `supabase/migrations/20260911100000_pruefungsschein_pro_funktion.sql:62` |
| `event_log` | `akteur_name` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `aktion` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `archiviert_am` | `timestamptz` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `datei_ids` | `uuid[]` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `demo` | `boolean not null default false` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `domaene` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `grund` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `nachher` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `quelle_key` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `ref_text` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `event_log` | `vorher` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:136` |
| `fahrzeug_anfragen` | `fahrzeug_id` | `uuid references public.fahrzeuge (id) on delete set null` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:517` |
| `fahrzeug_anfragen` | `kennzeichen` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:518` |
| `fahrzeug_ereignisse` | `foto_id` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:476` |
| `fahrzeug_ereignisse` | `meldung_mitarbeiter_id` | `uuid references public.mitarbeiter (id)` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:475` |
| `fahrzeug_ereignisse` | `meldung_von` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:474` |
| `fahrzeug_ereignisse` | `panne_status` | `public.panne_status` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:473` |
| `fahrzeug_ereignisse` | `rechnung_datei_id` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:477` |
| `fahrzeug_ereignisse` | `rechnung_datei_name` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:478` |
| `fahrzeug_ereignisse` | `source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:472` |
| `fahrzeug_kosten` | `bezeichnung` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:503` |
| `fahrzeug_kosten` | `ereignis_id` | `uuid references public.fahrzeug_ereignisse (id) on delete set null` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:504` |
| `fahrzeug_kosten` | `source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:502` |
| `fahrzeug_protokolle` | `kennzeichen` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:528` |
| `fahrzeug_protokolle` | `mitarbeiter_id_vorher` | `uuid references public.mitarbeiter (id)` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:529` |
| `fahrzeug_protokolle` | `widerruf_grund` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:531` |
| `fahrzeug_protokolle` | `widerruf_ts` | `timestamptz` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:533` |
| `fahrzeug_protokolle` | `widerruf_von` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:532` |
| `fahrzeug_protokolle` | `widerrufen` | `boolean not null default false` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:530` |
| `fahrzeug_zuordnungen` | `beendet_am` | `timestamptz` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:449` |
| `fahrzeug_zuordnungen` | `beendet_grund` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:450` |
| `fahrzeug_zuordnungen` | `beendet_von` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:448` |
| `fahrzeug_zuordnungen` | `grund` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:451` |
| `fahrzeug_zuordnungen` | `mitarbeiter_name` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:445` |
| `fahrzeug_zuordnungen` | `source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:444` |
| `fahrzeug_zuordnungen` | `zugeordnet_am` | `timestamptz` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:447` |
| `fahrzeug_zuordnungen` | `zugeordnet_von` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:446` |
| `fahrzeuge` | `adac` | `boolean not null default false` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:432` |
| `fahrzeuge` | `adac_bis` | `date` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:434` |
| `fahrzeuge` | `adac_nummer` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:433` |
| `fahrzeuge` | `name` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:431` |
| `geo_cache` | `art` | `text not null default 'geo'` | `supabase/migrations/20260912240000_geo_route_und_anzeige_je_zeile.sql:51` |
| `geo_cache` | `getroffen_am` | `timestamptz not null default now()` | `supabase/migrations/20260912240000_geo_route_und_anzeige_je_zeile.sql:51` |
| `geo_cache` | `quelle` | `text` | `supabase/migrations/20260912240000_geo_route_und_anzeige_je_zeile.sql:51` |
| `konversationen` | `abteilung_id` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:48` |
| `konversationen` | `archiv_grund` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:48` |
| `konversationen` | `archiviert_von` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:48` |
| `konversationen` | `block_index` | `integer` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:48` |
| `konversationen` | `mitarbeiter_id` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:48` |
| `konversationen` | `source_key` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:48` |
| `konversationen` | `tag_index` | `integer` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:159` |
| `konversationen` | `woche_tag` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:48` |
| `kosten_positionen` | `deleted_at` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:652` |
| `kosten_positionen` | `geloescht_grund` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:652` |
| `kosten_positionen` | `geloescht_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:652` |
| `kosten_positionen` | `psa_bestellung_id` | `uuid references public.psa_bestellungen (id) on delete set null` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:652` |
| `kosten_zuordnungen` | `betrag` | `numeric(12,2)` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:305` |
| `kosten_zuordnungen` | `datum` | `date` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:306` |
| `kosten_zuordnungen` | `entschieden_von_name` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:309` |
| `kosten_zuordnungen` | `grund` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:310` |
| `kosten_zuordnungen` | `kosten_schluessel` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:304` |
| `kosten_zuordnungen` | `vorschlag_baustelle_name` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:307` |
| `kosten_zuordnungen` | `ziel_baustelle_name` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:308` |
| `kraftstoff_anfragen` | `bearbeiter_name` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:111` |
| `kraftstoff_anfragen` | `beleg_verlust` | `boolean not null default false` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:109` |
| `kraftstoff_anfragen` | `datei_name` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:107` |
| `kraftstoff_anfragen` | `fehlendes_geld` | `boolean not null default false` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:110` |
| `kraftstoff_anfragen` | `freigegeben_fuer` | `jsonb` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:108` |
| `kraftstoff_anfragen` | `km_einfach` | `numeric` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:106` |
| `kraftstoff_anfragen` | `ma_name` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:102` |
| `kraftstoff_anfragen` | `schicht_info` | `jsonb` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:104` |
| `kraftstoff_anfragen` | `schicht_source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:103` |
| `kraftstoff_anfragen` | `source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:101` |
| `kraftstoff_anfragen` | `verbucht_bs_betrag` | `numeric(12,2)` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:354` |
| `kraftstoff_anfragen` | `verbucht_bs_id` | `uuid references public.baustellen (id) on delete set null` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:352` |
| `kraftstoff_anfragen` | `verbucht_bs_tag` | `date` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:355` |
| `kraftstoff_anfragen` | `ziel_adresse` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:105` |
| `kraftstoff_transaktionen` | `gesendet_von_name` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:134` |
| `kraftstoff_transaktionen` | `mitarbeiter_id` | `uuid references public.mitarbeiter (id)` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:133` |
| `kraftstoff_transaktionen` | `source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:132` |
| `kraftstoff_umwege` | `source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:131` |
| `leistungsnachweise` | `baustelle_text` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:182` |
| `leistungsnachweise` | `bis_datum` | `date` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:55` |
| `leistungsnachweise` | `block_index` | `int` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:182` |
| `leistungsnachweise` | `kanal` | `public.ln_kanal` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:182` |
| `leistungsnachweise` | `pruefer_name` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:182` |
| `leistungsnachweise` | `quelle` | `public.ln_quelle` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:57` |
| `leistungsnachweise` | `tag_index` | `int` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:182` |
| `leistungsnachweise` | `v2kv` | `jsonb` | `supabase/migrations/20260724200000_p9k_ln_v2kv_sidecar.sql:42` |
| `leistungsnachweise` | `von_datum` | `date` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:55` |
| `leistungsnachweise` | `week_tag` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:182` |
| `leistungsnachweise` | `wer_name` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:182` |
| `leistungsnachweise` | `zuordnung_bestaetigt_am` | `timestamptz` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:55` |
| `leistungsnachweise` | `zuordnung_bestaetigt_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:55` |
| `leistungsnachweise` | `zuordnung_typ` | `public.ln_zuordnung_typ` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:55` |
| `ln_ablehnungen` | `akteur_name` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:301` |
| `ln_ablehnungen` | `grund_code` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:301` |
| `ln_ablehnungen` | `source_key` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:301` |
| `ma_bewertung_ereignisse` | `monat` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:842` |
| `ma_bewertung_ereignisse` | `ruecknahme_grund` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:842` |
| `ma_bewertung_ereignisse` | `source_key` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:842` |
| `ma_bewertung_ereignisse` | `zurueckgenommen_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:842` |
| `ma_bewertung_ereignisse` | `zurueckgenommen_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:842` |
| `ma_dokumente` | `archiviert_grund` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:595` |
| `ma_dokumente` | `geloescht_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:595` |
| `ma_dokumente` | `pruefung_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:595` |
| `ma_dokumente` | `pruefung_status` | `public.dokument_pruefung_status` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:595` |
| `ma_dokumente` | `pruefung_wer` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:595` |
| `ma_konto_bewegungen` | `ref_source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:167` |
| `ma_konto_bewegungen` | `source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:166` |
| `ma_konto_bewegungen` | `zugeordnet_am` | `timestamptz` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:169` |
| `ma_konto_bewegungen` | `zugeordnet_von` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:168` |
| `ma_noten_vorschlaege` | `source_key` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:868` |
| `material_bewegungen` | `absender` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `abweichung_grund` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `annahme` | `public.material_annahme` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `annahme_korrigiert_grund` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `annahme_korrigiert_von` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `annahme_von` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `artikel_id` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:281` |
| `material_bewegungen` | `baustelle_name` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `einheit` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:281` |
| `material_bewegungen` | `einheit_nr` | `int` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `empfaenger` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `empfaenger_geplant` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `empfaenger_id` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `empfaenger_mitarbeiter_id` | `uuid references public.mitarbeiter (id)` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `empfaenger_name` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:281` |
| `material_bewegungen` | `empfang_bestaetigt` | `boolean` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `empfang_foto_id` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `empfang_maengel` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `empfang_notiz` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `empfang_zustand` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `erste_annahme` | `public.material_annahme` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `erste_menge_erhalten` | `numeric` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `fehlgeschlagen` | `boolean not null default false` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `fehlschlag_von` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `foto_id` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `foto_name` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `freigegeben_von` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `gebucht_am` | `timestamptz` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `geplant_fuer` | `date` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `grund` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `kv_rest` | `jsonb not null default '{}'::jsonb` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `menge_abgelehnt` | `numeric` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `menge_erhalten` | `numeric` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `nach_baustelle` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `pruef_notiz` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `pruef_ts` | `timestamptz` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `pruefer` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `quelle` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `rueckgabe_eingereicht_ts` | `timestamptz` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `rueckgabe_id` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `source_key` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `storniert` | `boolean not null default false` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `storniert_ts` | `timestamptz` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `storniert_von` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `storno_von` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `transfer_id` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `typ` | `public.material_bewegung_typ not null default 'ausgabe'` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `uebergabe_art` | `text not null default 'direkt'` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `von_baustelle` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `wer` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_bewegungen` | `wochentag` | `int` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:281` |
| `material_bewegungen` | `zeilen_index` | `int` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:281` |
| `material_bewegungen` | `zustand` | `text not null default 'einsatzbereit'` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:157` |
| `material_katalog` | `bestand_gesamt` | `numeric not null default 0` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `gruppe` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `kategorie` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `kv_erstellt_am` | `timestamptz` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `lager` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `notiz` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `preis` | `numeric not null default 0` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `qr_anzahl` | `numeric` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `source_key` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `stammdatum` | `boolean not null default false` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `material_katalog` | `standort` | `text` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:105` |
| `mitarbeiter` | `fiche_version` | `bigint not null default 0` | `supabase/migrations/20261010130000_w532_stammdaten_fiche.sql:33` |
| `mitarbeiter` | `geburtstag` | `date` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `gesperrte_funktionen` | `text[] not null default '{}'` | `supabase/migrations/20260911100000_pruefungsschein_pro_funktion.sql:73` |
| `mitarbeiter` | `getragene_felder` | `text[]` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `notfall_name` | `text` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `notfall_tel` | `text` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `personalnr` | `text` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `pin` | `text` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `setup_ok` | `boolean` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `sprache` | `text` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `steuerklasse` | `text` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `urlaub_tage` | `numeric` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `vertrag` | `text` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `mitarbeiter` | `weitere` | `jsonb` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` |
| `nachrichten` | `bearbeitet_am` | `timestamptz` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:75` |
| `nachrichten` | `bearbeitet_von` | `text` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:164` |
| `nachrichten` | `datei_name` | `text` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:164` |
| `nachrichten` | `datei_source_id` | `text` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:164` |
| `nachrichten` | `sende_schluessel` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:75` |
| `nachrichten` | `source_id` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:75` |
| `nachrichten` | `von_ma_id` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:75` |
| `nachrichten` | `von_name` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:75` |
| `nachrichten` | `von_rolle` | `text` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:75` |
| `nachrichten` | `zurueckgezogen` | `boolean not null default false` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:75` |
| `nachrichten` | `zurueckgezogen_am` | `timestamptz` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:75` |
| `nachrichten` | `zurueckgezogen_von` | `text` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:164` |
| `notifications` | `abgelehnt_am` | `timestamptz` | `supabase/migrations/20261010110000_w532_glocke_tabellen.sql:33` |
| `notifications` | `ablehnung_grund` | `text` | `supabase/migrations/20261010110000_w532_glocke_tabellen.sql:33` |
| `notifications` | `absender_id` | `uuid references public.profiles (id) on delete set null` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:79` |
| `notifications` | `an` | `text` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:373` |
| `notifications` | `daten` | `jsonb` | `supabase/migrations/20261010110000_w532_glocke_tabellen.sql:33` |
| `notifications` | `deadline` | `timestamptz` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:373` |
| `notifications` | `push_beansprucht_bis` | `timestamptz` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:79` |
| `notifications` | `push_ergebnis` | `text` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:79` |
| `notifications` | `push_naechster_versuch` | `timestamptz` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:79` |
| `notifications` | `push_rest` | `uuid[]` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:79` |
| `notifications` | `push_versuche` | `int not null default 0` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:79` |
| `notifications` | `quelle_id` | `text` | `supabase/migrations/20260724100000_p9a_notifications_ziel_quelle.sql:16` |
| `notifications` | `source_id` | `text` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:373` |
| `notifications` | `ziel` | `jsonb` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:373` |
| `notifications` | `zurueckgezogen_am` | `timestamptz` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:373` |
| `plan_bloecke` | `inhalt_hash` | `text` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:50` |
| `plan_bloecke` | `kasten` | `jsonb` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:50` |
| `plan_bloecke` | `material` | `jsonb` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:50` |
| `plan_bloecke` | `zeilen_anzahl` | `int not null default 0` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:50` |
| `plan_wochen` | `kopf` | `jsonb` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:45` |
| `plan_wochen` | `struktur_hash` | `text` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:45` |
| `plan_wochen` | `version` | `bigint not null default 0` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:45` |
| `planungs_faelle` | `created_by` | `uuid references public.profiles (id)` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `kv_id` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `mitarbeiter_id` | `uuid references public.mitarbeiter (id)` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `name` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `namens_schluessel` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `quelle` | `public.planungs_fall_quelle not null default 'manuell'` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `schicht_id` | `uuid references public.schichten (id) on delete set null` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `schicht_key` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `woche_id` | `uuid references public.plan_wochen (id) on delete set null` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `woche_tag` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `planungs_faelle` | `wochentag` | `int` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:500` |
| `presence` | `abzug_betrag` | `numeric(12,2)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `abzug_monat` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `archiviert_grund` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `deleted_at` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `detail` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `entschieden_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `fname` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `freigegeben` | `boolean not null default false` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `name_erfasst` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `quelle` | `text not null default 'app'` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `presence` | `source_key` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:669` |
| `profiles` | `avatar_datei_id` | `uuid references public.dateien (id) on delete set null` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:637` |
| `profiles` | `avatar_key` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:637` |
| `profiles` | `avatar_path` | `text` | `supabase/migrations/20260717000002_tables_kern.sql:107` |
| `profiles` | `dispo_seit` | `timestamptz` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:637` |
| `profiles` | `droles` | `text[] not null default '{}'` | `supabase/migrations/20260719000000_p8_profiles_droles.sql:10` |
| `profiles` | `einstellungen` | `jsonb not null default '{}'::jsonb` | `supabase/migrations/20260717000002_tables_kern.sql:109` |
| `profiles` | `mitarbeiter_uuid` | `uuid references public.mitarbeiter (id)` | `supabase/migrations/20260717000002_tables_kern.sql:103` |
| `profiles` | `name` | `text` | `supabase/migrations/20260717000002_tables_kern.sql:105` |
| `profiles` | `rolle` | `public.rolle` | `supabase/migrations/20260717000002_tables_kern.sql:101` |
| `profiles` | `zuletzt_gesehen_am` | `timestamptz` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:637` |
| `push_subscriptions` | `abgelehnt_am` | `timestamptz` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:73` |
| `push_subscriptions` | `zuletzt_bestaetigt_am` | `timestamptz not null default now()` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:73` |
| `rechnung_zuordnungen` | `abgelehnt_am` | `timestamptz` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `abgelehnt_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `abgelehnt_von_name` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `akteur_name` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `anr` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `baustelle_text` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `block_index` | `int` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `kasten_key` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `modus` | `public.zuordnung_modus not null default 'direkt'` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `rechnung_nr` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `source_key` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `verbucht_baustelle_id` | `uuid references public.baustellen (id) on delete set null` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:282` |
| `rechnung_zuordnungen` | `verbucht_erloes` | `numeric(12,2)` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:284` |
| `rechnung_zuordnungen` | `verbucht_tag` | `date` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:285` |
| `rechnung_zuordnungen` | `week_tag` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `zr_bis` | `date` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnung_zuordnungen` | `zr_von` | `date` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:572` |
| `rechnungen` | `anr` | `text` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:591` |
| `rechnungen` | `ausgang_ref` | `text` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:320` |
| `rechnungen` | `bezahlt` | `boolean not null default false` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:591` |
| `rechnungen` | `bis_datum` | `date` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:320` |
| `rechnungen` | `register_zeile_id` | `uuid references public.rechnung_register_zeilen (id) on delete set null` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:559` |
| `rechnungen` | `source_ausgang` | `boolean not null default false` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:320` |
| `rechnungen` | `von_datum` | `date` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:320` |
| `schicht_zeilen` | `lnw_buchstabe` | `text` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:61` |
| `schicht_zeilen` | `roh` | `jsonb` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:61` |
| `schicht_zeilen` | `zweitfunktion` | `text` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:61` |
| `schichten` | `ansprechpartner` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `auftrag_nr` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `belegt` | `boolean` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:56` |
| `schichten` | `block_id` | `uuid references public.plan_bloecke (id) on delete cascade` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `block_index` | `int` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `kritisch_v1` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `kunde` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `ln_nr` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `ln_status` | `text` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:71` |
| `schichten` | `lohn_nr` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `projekt_nr` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `rechnung_nr` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `roh` | `jsonb` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:56` |
| `schichten` | `sap_nr` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `share_id` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `sid` | `text` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:56` |
| `schichten` | `status_v1` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `treffpunkt` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `uhrzeit_text` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `woche_id` | `uuid references public.plan_wochen (id) on delete cascade` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schichten` | `wochentag` | `int` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:195` |
| `schulungen` | `baustelle_id` | `uuid references public.baustellen (id) on delete set null` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `schulungen` | `baustelle_text` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `schulungen` | `bezahlt` | `boolean not null default false` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `schulungen` | `bezahlt_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `schulungen` | `bezahlt_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `schulungen` | `bis` | `date` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `schulungen` | `deleted_at` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `schulungen` | `geloescht_grund` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `schulungen` | `geloescht_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `schulungen` | `von` | `date` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:627` |
| `sonstige_antraege` | `abzug_betrag` | `numeric(12,2)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `abzug_monat` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `betreff` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `deleted_at` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `entfallen_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `entfallen_grund` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `entfallen_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `entschieden_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `geloescht_grund` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `kollege_antwort` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `kollege_antwort_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `name_erfasst` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `schicht_ref` | `jsonb` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `umgesetzt_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `sonstige_antraege` | `umgesetzt_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:713` |
| `stellungnahme_verursacher` | `begruendung` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:906` |
| `stellungnahme_verursacher` | `entschieden_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:906` |
| `stellungnahme_verursacher` | `entschieden_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:906` |
| `stellungnahme_verursacher` | `ereignis_id` | `uuid references public.ma_bewertung_ereignisse (id) on delete set null` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:906` |
| `stellungnahme_verursacher` | `schuld` | `public.schuld_status not null default 'offen'` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:906` |
| `stellungnahmen` | `baustelle_text` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:885` |
| `stellungnahmen` | `schicht_ref` | `jsonb` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:885` |
| `tankbeleg_zuordnungen` | `anr` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `automatisch` | `boolean not null default false` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `baustelle` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `baustelle_id` | `uuid references public.baustellen (id)` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `baustelle_key` | `text not null` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `beleg_id` | `uuid not null references public.tankbelege (id) on delete cascade` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `beleg_key` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:646` |
| `tankbeleg_zuordnungen` | `betrag_anteil` | `numeric(12,2)` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `block_index` | `int` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:646` |
| `tankbeleg_zuordnungen` | `created_at` | `timestamptz not null default now()` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `created_by` | `uuid references public.profiles (id)` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `freigegeben_am` | `timestamptz` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `freigegeben_von` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `id` | `uuid primary key default gen_random_uuid()` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `kasten_key` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:646` |
| `tankbeleg_zuordnungen` | `modus` | `public.tankbeleg_zuordnung_modus not null default 'manuell'` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `note` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `source_key` | `text unique` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `status` | `public.tankbeleg_zuordnung_status not null default 'freigegeben'` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `tankbeleg_id` | `uuid references public.tankbelege (id) on delete cascade` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:646` |
| `tankbeleg_zuordnungen` | `ts` | `timestamptz not null default now()` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `updated_at` | `timestamptz not null default now()` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `von` | `text not null` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `week_tag` | `text` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:646` |
| `tankbeleg_zuordnungen` | `zeitraum_bis` | `date` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `zeitraum_von` | `date` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` |
| `tankbeleg_zuordnungen` | `zugeordnet_am` | `timestamptz not null default now()` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:646` |
| `tankbelege` | `baustelle_id` | `uuid references public.baustellen (id)` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:496` |
| `tankbelege` | `dateien` | `jsonb not null default '[]'::jsonb` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:137` |
| `tankbelege` | `geprueft_von_name` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:143` |
| `tankbelege` | `km_stand` | `numeric` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:141` |
| `tankbelege` | `note` | `text` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:496` |
| `tankbelege` | `ocr_nicht_gelesen` | `jsonb not null default '[]'::jsonb` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:139` |
| `tankbelege` | `ocr_tickets` | `jsonb not null default '[]'::jsonb` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:138` |
| `tankbelege` | `source_key` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:136` |
| `tankbelege` | `tankstelle` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:142` |
| `tankbelege` | `trajekt_real` | `text` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:140` |
| `todos` | `besitzer_kv` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:661` |
| `todos` | `besitzer_name` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:657` |
| `todos` | `geprueft_am` | `timestamptz` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:666` |
| `todos` | `geprueft_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:665` |
| `todos` | `gesetzt_von` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:662` |
| `todos` | `kv_id` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:656` |
| `todos` | `nachbesserung` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:664` |
| `todos` | `vorschlag_key` | `text` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:663` |
| `urlaub_konto` | `basis_anspruch` | `numeric` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:544` |
| `urlaub_konto` | `basis_genommen` | `numeric` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:544` |
| `urlaub_konto` | `basis_uebertrag` | `numeric` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:544` |
| `urlaub_konto` | `geaendert_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:544` |
| `urlaub_konto` | `geaendert_von` | `uuid references public.profiles (id)` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:544` |
| `urlaub_konto` | `korrektur_tage` | `numeric not null default 0` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:544` |
| `urlaub_konto` | `source_key` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:544` |
| `urlaub_konto` | `uebertrag_verfall_grund` | `text` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:544` |
| `urlaub_konto` | `uebertrag_verfallen_am` | `timestamptz` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:544` |
| `whatsapp_rueckmeldungen` | `angewendet` | `jsonb not null default '[]'::jsonb` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `antwort` | `public.zuweisung_status not null` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `created_at` | `timestamptz not null default now()` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `created_by` | `uuid references public.profiles (id)` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `empfangen_am` | `timestamptz not null` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `entscheid_grund` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `entschieden_am` | `timestamptz` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `entschieden_von` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `erfasst_am` | `timestamptz not null default now()` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `erfasst_von` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `grund` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `id` | `uuid primary key default gen_random_uuid()` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `kv_id` | `text unique` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `mitarbeiter_id` | `uuid references public.mitarbeiter (id)` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `name` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `namens_schluessel` | `text not null` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `quelle` | `public.bestaetigung_quelle not null default 'whatsapp'` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `schicht_id` | `uuid references public.schichten (id) on delete set null` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `schicht_key` | `text` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `status` | `public.rueckmeldung_status not null default 'offen'` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `uebersprungen` | `jsonb not null default '[]'::jsonb` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `umfang` | `public.rueckmeldung_umfang not null default 'woche'` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `updated_at` | `timestamptz not null default now()` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `woche_id` | `uuid references public.plan_wochen (id) on delete set null` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `whatsapp_rueckmeldungen` | `woche_tag` | `text not null` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:445` |
| `zuweisungen` | `ablehnungsgrund` | `text` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:23` |

## 4. Fonctions et RPC (280)

| fonction | retour | dernière pose |
|---|---|---|
| `agg_kosten_baustelle_delta` | `void language sql security definer set search_path` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:68` |
| `agg_kraftstoff_delta` | `void language sql security definer set search_path` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:280` |
| `agg_ma_stunden_delta` | `void language sql security definer set search_path` | `supabase/migrations/20260717000004_triggers_planung.sql:148` |
| `als_array` | `jsonb language sql immutable as` | `supabase/migrations/20260912135000_reprise_hilfen_als_array_und_objekt.sql:27` |
| `als_objekt` | `jsonb language sql immutable as` | `supabase/migrations/20260912135000_reprise_hilfen_als_array_und_objekt.sql:38` |
| `anfrage_ablehnen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717200002_p3_kraftstoff_rpcs.sql:320` |
| `anfrage_annehmen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717200002_p3_kraftstoff_rpcs.sql:174` |
| `anschlag_lesung_unveraenderlich` | `trigger language plpgsql as` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:753` |
| `app_speicher_statistik` | `jsonb language plpgsql stable security definer set search_pa` | `supabase/migrations/20260906235500_admin_speicher_statistik.sql:3` |
| `app_state_bereich_droles` | `text[] language sql stable security definer set search_path ` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:574` |
| `app_state_dokumentregel_wache` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260905093000_s35_dokumentregel_serverseitig.sql:80` |
| `app_state_drole` | `text language sql stable security definer set search_path to` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:613` |
| `app_state_grundschluessel` | `text language sql immutable as` | `supabase/migrations/20260912130000_demo_praefix_umgeht_lohn_und_personal_nicht_mehr.sql:43` |
| `app_state_ist_lohn` | `boolean language sql immutable as` | `supabase/migrations/20260912130000_demo_praefix_umgeht_lohn_und_personal_nicht_mehr.sql:57` |
| `app_state_ist_personal` | `boolean language sql immutable as` | `supabase/migrations/20260912130000_demo_praefix_umgeht_lohn_und_personal_nicht_mehr.sql:68` |
| `app_state_lesbar` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql:124` |
| `app_state_lese_urteil` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql:101` |
| `app_state_matrix_urteil` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:633` |
| `app_state_override_uebernehmen` | `trigger language plpgsql security definer set search_path to` | `supabase/migrations/20261016170000_bugs947_002_override_delete_mit_where.sql:20` |
| `app_state_schreibbar` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:665` |
| `app_state_schreibrechte_garde` | `trigger language plpgsql security definer set search_path to` | `supabase/migrations/20261023040000_sim5_schreibrechte_garde_escalade.sql:120` |
| `app_state_signal_setzen` | `trigger language plpgsql security definer set search_path to` | `supabase/migrations/20261021234500_cpu_2110_app_state_signal.sql:97` |
| `audit_zeile` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717000003_event_log.sql:144` |
| `aufrechnung_freischalten` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717200002_p3_kraftstoff_rpcs.sql:606` |
| `authorize` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260724250000_p9p_rollback_funktionen.sql:67` |
| `baustelle_schluessel` | `text language sql immutable as` | `supabase/migrations/20260912300000_eine_baustelle_ist_ihr_name.sql:45` |
| `baustelle_tabellen_loeschen` | `jsonb language plpgsql security definer set search_path to` | `supabase/migrations/20260912390000_k6b_die_kaskade_sucht_wo_die_daten_wirklich_sind.sql:44` |
| `baustellen_loeschlauf_oeffnen` | `uuid language plpgsql security definer set search_path to` | `supabase/migrations/20260912400000_k6c_die_kaskade_konnte_die_tabellen_nie_erreichen.sql:39` |
| `baustellen_loeschlauf_schliessen` | `void language plpgsql security definer set search_path to` | `supabase/migrations/20260912400000_k6c_die_kaskade_konnte_die_tabellen_nie_erreichen.sql:68` |
| `baustellen_loeschlauf_schreiben` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1026` |
| `benachrichtige_mitarbeiter` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:173` |
| `benachrichtige_profil` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20261014170000_urgence_1410_mitarbeiter_liest_und_server_adressiert.sql:124` |
| `benachrichtige_rolle` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:200` |
| `bericht_abteilung_rolle` | `trigger language plpgsql as` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:830` |
| `bestaetigung_erinnerung_setzen` | `void language plpgsql security definer set search_path` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:25` |
| `bestaetigung_stufe` | `int language sql stable security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:402` |
| `betriebsdaten_zaehlen` | `jsonb language plpgsql stable security definer set search_pa` | `supabase/migrations/20260912270000_k1_tabellenklassen_und_bestand.sql:153` |
| `buero_freigabe_frei` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:806` |
| `buero_monat_offen` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:779` |
| `buero_tag_nicht_doppelt` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:844` |
| `checkin_basis` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717000004_triggers_planung.sql:394` |
| `custom_access_token_hook` | `jsonb language plpgsql stable as` | `supabase/migrations/20260724250000_p9p_rollback_funktionen.sql:31` |
| `datei_basis` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:96` |
| `direkt_konversation_oeffnen` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:306` |
| `divergenz_aufheben` | `integer language plpgsql security definer set search_path to` | `supabase/migrations/20260912320000_k4b_die_gesten_erreichen_den_browser.sql:155` |
| `divergenz_offen` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260912280000_k2_divergenzmarke.sql:32` |
| `divergenz_setzen` | `uuid language plpgsql security definer set search_path to` | `supabase/migrations/20260912320000_k4b_die_gesten_erreichen_den_browser.sql:131` |
| `dokument_ist_medizinisch` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:172` |
| `dokument_medizinisch_oeffnen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:694` |
| `dokument_status_wert` | `public.dokument_status language plpgsql stable as` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:148` |
| `dokument_typ_gedeckt` | `boolean language sql stable as` | `supabase/migrations/20260911100000_pruefungsschein_pro_funktion.sql:89` |
| `dokumentation_naechste_nummer` | `text language plpgsql security definer set search_path` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:570` |
| `dokumente_ablauf_pruefen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:584` |
| `dsgvo_export` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:735` |
| `eigene_leser_id` | `text language sql stable security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:791` |
| `eigene_meldungs_kanaele` | `text[] language sql stable security definer set search_path` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:118` |
| `eigene_mitarbeiter_id` | `uuid language sql stable security definer set search_path` | `supabase/migrations/20260717000005_rls.sql:25` |
| `eigener_namens_schluessel` | `text language sql stable security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:124` |
| `erinnerungen_verarbeiten` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:264` |
| `erzwinge_created_by` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:359` |
| `event_log_partition_anlegen` | `void language plpgsql security definer set search_path` | `supabase/migrations/20260717000003_event_log.sql:55` |
| `event_log_partitionen_vorbereiten` | `void language plpgsql security definer set search_path` | `supabase/migrations/20260717000003_event_log.sql:86` |
| `fahrzeug_zuordnung_sync` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:167` |
| `fg_teilnehmer_schutz` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:642` |
| `funktions_code` | `text language sql immutable as` | `supabase/migrations/20260911100000_pruefungsschein_pro_funktion.sql:138` |
| `funktionszusatz_quelle` | `text language sql immutable set search_path` | `supabase/migrations/20261010150000_w532_lohnsaetze.sql:51` |
| `glocke_empfaenger` | `setof uuid language sql stable security definer set search_p` | `supabase/migrations/20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql:51` |
| `glocke_senden` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql:62` |
| `glocke_uebernehmen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20261010120000_w532_glocke_uebernahme.sql:43` |
| `glocke_zeit` | `timestamptz language plpgsql immutable set search_path` | `supabase/migrations/20261010120000_w532_glocke_uebernahme.sql:29` |
| `glocke_zurueckziehen` | `int language plpgsql security definer set search_path` | `supabase/migrations/20261010110000_w532_glocke_tabellen.sql:226` |
| `hat_zuweisung_auf_baustelle` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260717000005_rls.sql:47` |
| `interne_post_basis` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:331` |
| `ist_eigene_fahrgemeinschaft` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:724` |
| `ist_eigene_fahrt` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:736` |
| `ist_eigene_kraftstoff_anfrage` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:430` |
| `ist_eigene_kraftstoff_transaktion` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:442` |
| `ist_eigene_zuweisung` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260717000005_rls.sql:77` |
| `ist_eigener_name` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:667` |
| `ist_eigener_tankbeleg` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:619` |
| `ist_im_gleichen_schicht` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260717000005_rls.sql:34` |
| `ist_kollege` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260717000005_rls.sql:62` |
| `ist_monat` | `boolean language sql immutable as` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:142` |
| `ist_sakra_auf_schicht_key` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:655` |
| `ist_sakra_funktion` | `boolean language sql immutable as` | `supabase/migrations/20260724210000_p9l_ln_zustaendigkeit.sql:34` |
| `ist_teilnehmer` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:120` |
| `jwt_rolle` | `text language sql stable as` | `supabase/migrations/20260717000001_enums.sql:153` |
| `jwt_rollen` | `text[] language sql stable as` | `supabase/migrations/20260724160000_p9g_jwt_multi_rollen.sql:118` |
| `kaskade_absicht` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:910` |
| `kaskade_schliessen` | `boolean language plpgsql security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:982` |
| `kaskade_zweig_markieren` | `boolean language plpgsql security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:954` |
| `kosten_position_basis` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:331` |
| `kosten_position_vorschlag` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:123` |
| `kosten_zuordnung_ablehnen` | `public.kosten_zuordnungen language plpgsql security definer ` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:254` |
| `kosten_zuordnung_bestaetigen` | `public.kosten_zuordnungen language plpgsql security definer ` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:204` |
| `kosten_zuordnung_manuell` | `public.kosten_zuordnungen language plpgsql security definer ` | `supabase/migrations/20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql:91` |
| `kosten_zuordnung_verbuchung` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:326` |
| `kosten_zuordnung_zuruecksetzen` | `public.kosten_zuordnungen language plpgsql security definer ` | `supabase/migrations/20260904120000_r7_kosten_zuordnung_zuruecksetzen.sql:41` |
| `kraftstoff_anfrage_einreichen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql:43` |
| `kraftstoff_anfrage_verbuchung` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:302` |
| `kraftstoff_baustelle_verbuchung` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:357` |
| `kv_baustelle_id` | `uuid language sql stable security definer set search_path` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:81` |
| `kv_datum` | `date language plpgsql immutable as` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:100` |
| `kv_json` | `jsonb language sql stable security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:880` |
| `kv_mitarbeiter_id` | `uuid language sql stable security definer set search_path` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:63` |
| `kv_tag` | `date language plpgsql immutable as` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1638` |
| `kv_ts` | `timestamptz language plpgsql immutable as` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:108` |
| `ln_anfordern` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717300001_p4_ln_re_rpcs.sql:64` |
| `ln_baustellen_neu_berechnen` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:90` |
| `ln_einreichen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260724250000_p9p_rollback_funktionen.sql:117` |
| `ln_erfassen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:118` |
| `ln_eskalation_rolle` | `public.rolle language sql stable security definer set search` | `supabase/migrations/20260717300001_p4_ln_re_rpcs.sql:41` |
| `ln_neu_zuordnen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:260` |
| `ln_pruefen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717300001_p4_ln_re_rpcs.sql:217` |
| `ln_sakra_profil` | `uuid language sql stable security definer set search_path` | `supabase/migrations/20260717300001_p4_ln_re_rpcs.sql:29` |
| `ln_schichten_haken` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:96` |
| `ln_schichten_neu_berechnen` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:118` |
| `ln_verantwortliche_melden` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260724210000_p9l_ln_zustaendigkeit.sql:171` |
| `ln_zeitraum_vorschlag` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:149` |
| `ln_zeitraum_zuordnen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:170` |
| `ln_zuordnung_bestaetigen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:222` |
| `ln_zuordnung_manuell` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:287` |
| `ln_zustaendig` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260724210000_p9l_ln_zustaendigkeit.sql:56` |
| `log_event` | `bigint language plpgsql security definer set search_path` | `supabase/migrations/20260717000003_event_log.sql:107` |
| `lohn_ma_uuid` | `uuid language sql stable security definer set search_path` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:122` |
| `lohnklaerung_nur_die_antwort` | `trigger language plpgsql security definer set search_path to` | `supabase/migrations/20260924070000_lohnklaerung_antwort_der_einsatzleitung.sql:110` |
| `lohnsaetze_aus_bloc` | `table` | `supabase/migrations/20261010150000_w532_lohnsaetze.sql:61` |
| `lohnsaetze_uebernehmen` | `table` | `supabase/migrations/20261010150000_w532_lohnsaetze.sql:83` |
| `lohnsatz_quelle` | `text language sql immutable set search_path` | `supabase/migrations/20261010150000_w532_lohnsaetze.sql:47` |
| `lohnsatz_schreiben` | `jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO` | `supabase/migrations/20261021225500_cpu_2110_kein_40001_mehr.sql:96` |
| `ma_bewertung_recalc` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:385` |
| `ma_dokument_planbar_sync` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:260` |
| `ma_dokument_status_setzen` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:185` |
| `ma_gesperrte_funktionen` | `text[] language plpgsql stable as` | `supabase/migrations/20260911100000_pruefungsschein_pro_funktion.sql:175` |
| `ma_konto_bewegung_anwenden` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:233` |
| `ma_konto_bewegung_unveraenderlich` | `trigger language plpgsql as` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:255` |
| `ma_konto_schutz` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:207` |
| `ma_von_name` | `uuid language sql stable security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:89` |
| `ma_von_source` | `uuid language sql stable security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:67` |
| `ma_voraussetzung_offen` | `boolean language sql stable as` | `supabase/migrations/20260911100000_pruefungsschein_pro_funktion.sql:232` |
| `material_journal_unveraenderlich` | `trigger language plpgsql as` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:635` |
| `meine_lohnabrechnungen` | `table` | `supabase/migrations/20260924100000_jeder_sieht_seine_eigene_lohnabrechnung.sql:70` |
| `mitarbeiter_fiche_version_hoch` | `trigger language plpgsql set search_path` | `supabase/migrations/20261010130000_w532_stammdaten_fiche.sql:38` |
| `mitarbeiter_planbar_setzen` | `boolean language plpgsql security definer set search_path` | `supabase/migrations/20260911100000_pruefungsschein_pro_funktion.sql:273` |
| `mitteilung_schutz` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:255` |
| `monat_nicht_in_der_zukunft` | `trigger language plpgsql as` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:905` |
| `nachricht_basis` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:250` |
| `namens_schluessel` | `text language sql immutable as` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:97` |
| `netto_minuten` | `int language plpgsql stable security definer set search_path` | `supabase/migrations/20260717000004_triggers_planung.sql:95` |
| `notification_update_schutz` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20261010110000_w532_glocke_tabellen.sql:49` |
| `notification_upsert` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql:70` |
| `plan_datum_befund` | `table` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:728` |
| `plan_datum_bericht` | `jsonb language sql stable security definer set search_path` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:762` |
| `plan_datum_reparatur_zurueck` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:877` |
| `plan_datum_reparieren` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:803` |
| `plan_kasten_hash` | `text language sql immutable set search_path` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:78` |
| `plan_montag` | `date language plpgsql stable set search_path` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:54` |
| `plan_montag_aus_tag` | `date language plpgsql immutable set search_path` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:72` |
| `plan_slug` | `text language sql immutable as` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:105` |
| `plan_struktur_hash` | `text language sql immutable set search_path` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:84` |
| `plan_woche_lesen` | `jsonb language plpgsql stable security definer set search_pa` | `supabase/migrations/20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql:76` |
| `plan_woche_schreiben` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql:146` |
| `planung_lesequelle` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:1519` |
| `presence_genehmigt_pruefen` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717000004_triggers_planung.sql:331` |
| `profiles_rolle_setzen` | `trigger language plpgsql as` | `supabase/migrations/20260828100000_n389_rolle_folgt_drole.sql:101` |
| `protokoll_unveraenderlich` | `trigger language plpgsql as` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:541` |
| `pruefe_spalten_rechte` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:28` |
| `pruefe_spalten_rechte_plan_zusatz` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:528` |
| `push_dispatch_tor` | `boolean language plpgsql stable security definer set search_` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:404` |
| `push_endpoint_erlaubt` | `boolean language sql immutable security definer set search_p` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:241` |
| `push_ergebnis_melden` | `text language plpgsql volatile security definer set search_p` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:487` |
| `push_faellige_beanspruchen` | `table` | `supabase/migrations/20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql:228` |
| `push_geraet_austragen` | `int language plpgsql volatile security definer set search_pa` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:339` |
| `push_geraet_eintragen` | `text language plpgsql volatile security definer set search_p` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:265` |
| `push_kette_bereit` | `jsonb language plpgsql stable security definer set search_pa` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:679` |
| `push_probe_anfordern` | `jsonb language plpgsql volatile security definer set search_` | `supabase/migrations/20261022224000_sim5_push_probe_geht_sofort.sql:34` |
| `push_uhr_melden` | `void language sql volatile security definer set search_path` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:532` |
| `push_uhr_ticken` | `text language plpgsql volatile security definer set search_p` | `supabase/migrations/20261022221000_sim5_push_uhr_ticken_ohne_stau.sql:36` |
| `rechnung_import_vorschlag` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717300002_p4_ln_re_triggers.sql:48` |
| `rechnung_nr_zuordnen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:342` |
| `rechnung_vorschlag_generieren` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260717300001_p4_ln_re_rpcs.sql:524` |
| `rechnung_zeitraum_zuordnen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:416` |
| `rechnung_zuordnen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717300001_p4_ln_re_rpcs.sql:402` |
| `rechnung_zuordnung_bestaetigen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717300001_p4_ln_re_rpcs.sql:467` |
| `rechnung_zuordnung_erloes` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:287` |
| `reprise_durchfuehrung_aus_kv` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql:278` |
| `reprise_lohn_buero_aus_kv` | `table` | `supabase/migrations/20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql:479` |
| `reprise_lohn_buero_pruefen` | `table` | `supabase/migrations/20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql:853` |
| `reprise_material_aus_kv` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql:36` |
| `reset_protokoll_schreiben` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1000` |
| `rolle_aus_drole` | `public.rolle language sql immutable as` | `supabase/migrations/20261001120100_qm1_rolle_aus_drole_qualitaetsmanagement.sql:33` |
| `rolle_v2` | `text language sql immutable as` | `supabase/migrations/20260724160000_p9g_jwt_multi_rollen.sql:32` |
| `rpc_schicht_antwort` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:171` |
| `rueckmeldung_entscheid_schutz` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:599` |
| `schicht_ablehnen` | `jsonb language sql security definer set search_path` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:241` |
| `schicht_bestaetigen` | `jsonb language sql security definer set search_path` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:233` |
| `schicht_chat_archivieren` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:227` |
| `schicht_konversation_sichern` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:137` |
| `schicht_pendeln` | `jsonb language sql security definer set search_path` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:249` |
| `schicht_storno_benachrichtigen` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:192` |
| `schicht_team_entfernen` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:194` |
| `schicht_team_sync` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:173` |
| `schicht_version_erhoehen` | `trigger language plpgsql as` | `supabase/migrations/20260717000004_triggers_planung.sql:172` |
| `schicht_version_sync` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717000004_triggers_planung.sql:193` |
| `schicht_zaehlt` | `boolean language sql immutable as` | `supabase/migrations/20260717000004_triggers_planung.sql:136` |
| `sd_austritt_ablegen` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20261010130000_w532_stammdaten_fiche.sql:148` |
| `sd_bool` | `boolean language sql immutable as` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:83` |
| `sd_datum` | `date language plpgsql immutable as` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:102` |
| `sd_fiche_ablegen` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20261010130000_w532_stammdaten_fiche.sql:61` |
| `sd_liste` | `text[] language sql immutable as` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:91` |
| `sd_objekt` | `jsonb language sql immutable as` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:97` |
| `sd_text` | `text language sql immutable as` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:79` |
| `sd_zahl` | `numeric language sql immutable as` | `supabase/migrations/20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:87` |
| `sentinelle_konstatieren` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:880` |
| `setze_config_meta` | `trigger language plpgsql as` | `supabase/migrations/20260717000004_triggers_planung.sql:74` |
| `setze_geaendert_am` | `trigger language plpgsql set search_path` | `supabase/migrations/20261010150000_w532_lohnsaetze.sql:34` |
| `setze_updated_at` | `trigger language plpgsql as` | `supabase/migrations/20260717000004_triggers_planung.sql:27` |
| `sicherung_ablegen` | `uuid language plpgsql security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1074` |
| `sicherung_tabellen_schreiben` | `jsonb language plpgsql security definer set search_path to` | `supabase/migrations/20260912320000_k4b_die_gesten_erreichen_den_browser.sql:39` |
| `sieht_anschlag` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:806` |
| `spalte_erlaubt` | `boolean language sql stable security definer set search_path` | `supabase/migrations/20260724250000_p9p_rollback_funktionen.sql:85` |
| `spalte_pruefen` | `void language plpgsql stable security definer set search_pat` | `supabase/migrations/20260724250000_p9p_rollback_funktionen.sql:100` |
| `stammdaten_fiche_schreiben` | `jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO` | `supabase/migrations/20261021225500_cpu_2110_kein_40001_mehr.sql:51` |
| `stammdaten_fichen_lesen` | `jsonb language plpgsql stable security definer set search_pa` | `supabase/migrations/20261010140000_w532_stammdaten_fichen_lesen.sql:21` |
| `stammdaten_regel` | `text language sql immutable as` | `supabase/migrations/20260905093000_s35_dokumentregel_serverseitig.sql:62` |
| `stellungnahme_aktiv_sync` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:435` |
| `stellungnahme_schuld_bewertung` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:921` |
| `stellungnahme_verursacher_bewertung` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:459` |
| `tankbeleg_baustelle_zuordnen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:511` |
| `tankbeleg_einreichen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717200002_p3_kraftstoff_rpcs.sql:387` |
| `tankbeleg_pruefen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717200002_p3_kraftstoff_rpcs.sql:502` |
| `tankbeleg_stufe_sync` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:379` |
| `teilnehmer_direkt_limit` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:277` |
| `todo_rolle_aus_kv` | `trigger language plpgsql as` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:686` |
| `todo_rueckmeldung` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:510` |
| `todo_zuweisung_melden` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:539` |
| `uebernahme_antraege` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1580` |
| `uebernahme_anzeige_standard` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912240000_geo_route_und_anzeige_je_zeile.sql:100` |
| `uebernahme_bestaetigungen` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:1199` |
| `uebernahme_chat_notif_dateien` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql:919` |
| `uebernahme_erinnerungen` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:1314` |
| `uebernahme_kontrolle` | `jsonb language sql stable security definer set search_path` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:1229` |
| `uebernahme_ln_kv` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:1073` |
| `uebernahme_ln_und_rechnungen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:1615` |
| `uebernahme_ln_und_rechnungen_zuruecknehmen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:1635` |
| `uebernahme_lnanfragen_kv` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:1235` |
| `uebernahme_lnklaerung_kv` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:1309` |
| `uebernahme_notation` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1837` |
| `uebernahme_personalakte` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1537` |
| `uebernahme_plan_index` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:893` |
| `uebernahme_plan_woche` | `int language plpgsql security definer set search_path` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:401` |
| `uebernahme_planung_schichten` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:1471` |
| `uebernahme_planungsfaelle` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:1412` |
| `uebernahme_qualis` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1733` |
| `uebernahme_rechnreg_kv` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:1455` |
| `uebernahme_rechnungzuordnung_kv` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:1500` |
| `uebernahme_rueckmeldungen` | `int language plpgsql security definer set search_path` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:1348` |
| `uebernahme_sakrakanal_kv` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:1367` |
| `uebernahme_sonstige_antraege` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1645` |
| `uebernahme_stammdaten` | `table` | `supabase/migrations/20261010130000_w532_stammdaten_fiche.sql:194` |
| `uebernahme_tankbelegzuordnung_kv` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:1546` |
| `uebernahme_verf_wa_psaq_showroom` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1759` |
| `uebernahme_verwaltung` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1397` |
| `uebernahme_verwaltung_personal_notation` | `jsonb language sql security definer set search_path` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1971` |
| `uebernahme_zuruecknehmen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:1279` |
| `verlauf_schreiben` | `bigint language plpgsql security definer set search_path` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:841` |
| `werksreset_tabellen` | `jsonb language plpgsql security definer set search_path to` | `supabase/migrations/20260912370000_k4d_der_werksreset_zerstoert_nicht_was_er_schuetzen_soll.sql:42` |
| `whatsapp_eingang_benachrichtigen` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:228` |
| `whatsapp_rueckmeldung_erfassen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:345` |
| `whatsapp_rueckmeldung_validieren` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:398` |
| `wiederherstellung_tabellen` | `jsonb language plpgsql security definer set search_path to` | `supabase/migrations/20260912380000_k3b_die_wiederherstellung_zerstoert_auch_nichts.sql:25` |
| `woche_bestaetigen` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:268` |
| `ziel_rolle_aus_kv` | `trigger language plpgsql as` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:790` |
| `zuverlaessigkeit_neu` | `void language plpgsql security definer set search_path` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:366` |
| `zuweisung_antwort_anwenden` | `jsonb language plpgsql security definer set search_path` | `supabase/migrations/20260717100001_p2_bestaetigung_rpcs.sql:120` |
| `zuweisung_basis` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717000004_triggers_planung.sql:228` |
| `zuweisung_benachrichtigen` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:89` |
| `zuweisung_deadline_reset` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:64` |
| `zuweisung_ln_anfordern` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717300002_p4_ln_re_triggers.sql:23` |
| `zuweisung_verbuchung` | `trigger language plpgsql security definer set search_path` | `supabase/migrations/20260717000004_triggers_planung.sql:270` |

## 5. Policies RLS (386)

| table | policy | cmd | rôles | dernière pose |
|---|---|---|---|---|
| `akten` | `akten_schreiben` | `all` | `authenticated` | `supabase/migrations/20260929002000_akten_tabelle_und_klasse.sql:54` |
| `akten` | `akten_select` | `select` | `authenticated` | `supabase/migrations/20260929002000_akten_tabelle_und_klasse.sql:51` |
| `anschlaege` | `anschlaege_delete` | `delete` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1196` |
| `anschlaege` | `anschlaege_insert` | `insert` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1185` |
| `anschlaege` | `anschlaege_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1177` |
| `anschlaege` | `anschlaege_update` | `update` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1190` |
| `anschlag_lesungen` | `anschlag_lesungen_insert` | `insert` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1212` |
| `anschlag_lesungen` | `anschlag_lesungen_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1201` |
| `ansprechpartner` | `ansprechpartner_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:360` |
| `ansprechpartner` | `ansprechpartner_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:353` |
| `anwesenheit_befunde` | `anwesenheit_befunde_leitung` | `all` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:837` |
| `anwesenheit_befunde` | `anwesenheit_befunde_sakra_insert` | `insert` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:842` |
| `anwesenheit_befunde` | `anwesenheit_befunde_sakra_update` | `update` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:849` |
| `anwesenheit_befunde` | `anwesenheit_befunde_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:829` |
| `anwesenheit_selbstmeldungen` | `anwesenheit_selbst_eigene` | `all` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:866` |
| `anwesenheit_selbstmeldungen` | `anwesenheit_selbst_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:859` |
| `anzeige_standard` | `anzeige_standard_lesen` | `select` | `authenticated` | `supabase/migrations/20260912240000_geo_route_und_anzeige_je_zeile.sql:93` |
| `app_config` | `app_config_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:264` |
| `app_config` | `app_config_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:261` |
| `app_state` | `app_state_aendern` | `update` | `authenticated` | `supabase/migrations/20260813120000_app_state_lohn_rollen.sql:111` |
| `app_state` | `app_state_einfuegen` | `insert` | `authenticated` | `supabase/migrations/20260813120000_app_state_lohn_rollen.sql:118` |
| `app_state` | `app_state_lesen` | `select` | `authenticated` | `supabase/migrations/20260813120000_app_state_lohn_rollen.sql:102` |
| `app_state_signal` | `app_state_signal_lesen` | `select` | `authenticated` | `supabase/migrations/20261021234500_cpu_2110_app_state_signal.sql:88` |
| `ausgangsdokumente` | `ausgangsdokumente_schreiben` | `all` | `authenticated` | `supabase/migrations/20260929010000_ausgangsdokumente_tabelle_und_klasse.sql:94` |
| `ausgangsdokumente` | `ausgangsdokumente_select` | `select` | `authenticated` | `supabase/migrations/20260929010000_ausgangsdokumente_tabelle_und_klasse.sql:91` |
| `bareme` | `bareme_unveraenderlich` | `update` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1515` |
| `baustellen` | `baustellen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:347` |
| `baustellen` | `baustellen_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:340` |
| `baustellen_fotos` | `baustellen_fotos_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:778` |
| `baustellen_fotos` | `baustellen_fotos_select` | `select` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:771` |
| `baustellen_hinweise` | `baustellen_hinweise_delete` | `delete` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1235` |
| `baustellen_hinweise` | `baustellen_hinweise_insert` | `insert` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1225` |
| `baustellen_hinweise` | `baustellen_hinweise_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1221` |
| `baustellen_hinweise` | `baustellen_hinweise_update` | `update` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1229` |
| `baustellen_loeschlaeufe` | `baustellen_loeschlaeufe_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1156` |
| `baustellen_loeschungen` | `baustellen_loeschungen_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1160` |
| `berichte` | `berichte_delete` | `delete` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1444` |
| `berichte` | `berichte_insert` | `insert` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1430` |
| `berichte` | `berichte_select` | `select` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1424` |
| `berichte` | `berichte_update` | `update` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1435` |
| `bestaetigung_erinnerungen` | `bestaetigung_erinnerungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:807` |
| `bestaetigung_erinnerungen` | `bestaetigung_erinnerungen_select` | `select` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:800` |
| `buero_abschluss_verlauf` | `buero_abschluss_verlauf_kein_loeschen` | `delete` | `authenticated` | `supabase/migrations/20260912350000_k5_abschluesse_folgen_ihrer_materie.sql:77` |
| `buero_monatsabschluss` | `buero_monatsabschluss_kein_loeschen` | `delete` | `authenticated` | `supabase/migrations/20260912350000_k5_abschluesse_folgen_ihrer_materie.sql:63` |
| `checkin_korrekturen` | `checkin_korrekturen_insert` | `insert` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1222` |
| `checkin_korrekturen` | `checkin_korrekturen_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1212` |
| `checkins` | `checkins_insert` | `insert` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:489` |
| `checkins` | `checkins_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:482` |
| `datei_bearbeitung` | `datei_bearbeitung_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:791` |
| `datei_bearbeitung` | `datei_bearbeitung_select` | `select` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:784` |
| `dateien` | `dateien_insert` | `insert` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:292` |
| `dateien` | `dateien_select` | `select` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:285` |
| `dateien` | `dateien_select_eigenes_portrait` | `select` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:811` |
| `datencenter_ansicht` | `datencenter_ansicht_eigen` | `all` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1360` |
| `datencenter_dokument_overlay` | `datencenter_overlay_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1353` |
| `datencenter_dokument_overlay` | `datencenter_overlay_select` | `select` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1350` |
| `distanz_matrix` | `distanz_matrix_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1522` |
| `distanz_matrix` | `distanz_matrix_select` | `select` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1519` |
| `divergenz_marken` | `divergenz_marken_select` | `select` | `authenticated` | `supabase/migrations/20260912280000_k2_divergenzmarke.sql:26` |
| `dokument_archiv` | `dokument_archiv_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:801` |
| `dokument_archiv` | `dokument_archiv_select` | `select` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:797` |
| `dokument_typen` | `dokument_typen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:836` |
| `dokument_typen` | `dokument_typen_select` | `select` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:833` |
| `dokumentation_schwellen` | `dokumentation_schwellen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1343` |
| `dokumentation_schwellen` | `dokumentation_schwellen_select` | `select` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1340` |
| `dokumentkatalog` | `dokumentkatalog_schreiben` | `all` | `authenticated` | `supabase/migrations/20261001180000_dokumentkatalog_tabelle_und_klasse.sql:45` |
| `dokumentkatalog` | `dokumentkatalog_select` | `select` | `authenticated` | `supabase/migrations/20261001180000_dokumentkatalog_tabelle_und_klasse.sql:42` |
| `dokumentregister` | `dokumentregister_schreiben` | `all` | `authenticated` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:171` |
| `dokumentregister` | `dokumentregister_select` | `select` | `authenticated` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:168` |
| `dokumentregister_zeiger` | `dokumentregister_zeiger_schreiben` | `all` | `authenticated` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:179` |
| `dokumentregister_zeiger` | `dokumentregister_zeiger_select` | `select` | `authenticated` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:176` |
| `durchfuehrung_befunde` | `durchfuehrung_befunde_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:788` |
| `durchfuehrung_befunde` | `durchfuehrung_befunde_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:781` |
| `einsatz_kontrollen` | `einsatz_kontrollen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:797` |
| `einsatz_kontrollen` | `einsatz_kontrollen_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:794` |
| `erinnerungen` | `erinnerungen_select` | `select` | `authenticated` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:297` |
| `event_log` | `event_log_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:549` |
| `event_log_default` | `event_log_select` | `select` | `authenticated` | `supabase/migrations/20260717000003_event_log.sql:243` |
| `fahrgemeinschaft_fahrt_mitfahrer` | `fg_fahrt_mitfahrer_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:900` |
| `fahrgemeinschaft_fahrt_mitfahrer` | `fg_fahrt_mitfahrer_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:892` |
| `fahrgemeinschaft_fahrten` | `fg_fahrten_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:886` |
| `fahrgemeinschaft_fahrten` | `fg_fahrten_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:878` |
| `fahrgemeinschaft_probleme` | `fg_probleme_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:962` |
| `fahrgemeinschaft_probleme` | `fg_probleme_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:958` |
| `fahrgemeinschaft_regeln` | `fg_regeln_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:952` |
| `fahrgemeinschaft_regeln` | `fg_regeln_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:949` |
| `fahrgemeinschaft_teilnehmer` | `fg_teilnehmer_eigene_zusage` | `update` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:933` |
| `fahrgemeinschaft_teilnehmer` | `fg_teilnehmer_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:926` |
| `fahrgemeinschaft_teilnehmer` | `fg_teilnehmer_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:919` |
| `fahrgemeinschaft_vorschlaege` | `fg_vorschlaege_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:943` |
| `fahrgemeinschaft_vorschlaege` | `fg_vorschlaege_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:939` |
| `fahrgemeinschaften` | `fahrgemeinschaften_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:913` |
| `fahrgemeinschaften` | `fahrgemeinschaften_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:906` |
| `fahrzeug_anfragen` | `fahrzeug_anfragen_insert` | `insert` | `authenticated` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:243` |
| `fahrzeug_anfragen` | `fahrzeug_anfragen_select` | `select` | `authenticated` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:236` |
| `fahrzeug_anfragen` | `fahrzeug_anfragen_update` | `update` | `authenticated` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:250` |
| `fahrzeug_dokumente` | `fahrzeug_dokumente_schreiben` | `all` | `authenticated` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:229` |
| `fahrzeug_dokumente` | `fahrzeug_dokumente_select` | `select` | `authenticated` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:218` |
| `fahrzeug_ereignisse` | `fahrzeug_ereignisse_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:327` |
| `fahrzeug_ereignisse` | `fahrzeug_ereignisse_select` | `select` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:323` |
| `fahrzeug_kosten` | `fahrzeug_kosten_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:339` |
| `fahrzeug_kosten` | `fahrzeug_kosten_select` | `select` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:335` |
| `fahrzeug_protokolle` | `fahrzeug_protokolle_insert` | `insert` | `authenticated` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:208` |
| `fahrzeug_protokolle` | `fahrzeug_protokolle_select` | `select` | `authenticated` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:201` |
| `fahrzeug_versicherungen` | `fahrzeug_versicherungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:846` |
| `fahrzeug_versicherungen` | `fahrzeug_versicherungen_select` | `select` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:835` |
| `fahrzeug_zuordnungen` | `fahrzeug_zuordnungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:317` |
| `fahrzeug_zuordnungen` | `fahrzeug_zuordnungen_select` | `select` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:310` |
| `fahrzeuge` | `fahrzeuge_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:302` |
| `fahrzeuge` | `fahrzeuge_select` | `select` | `authenticated` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:299` |
| `finanz_ausgaben` | `finanz_ausgaben_delete` | `delete` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1251` |
| `finanz_ausgaben` | `finanz_ausgaben_insert` | `insert` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1243` |
| `finanz_ausgaben` | `finanz_ausgaben_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1240` |
| `finanz_ausgaben` | `finanz_ausgaben_update` | `update` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1246` |
| `fuehrerscheine` | `fuehrerscheine_schreiben` | `all` | `authenticated` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:192` |
| `fuehrerscheine` | `fuehrerscheine_select` | `select` | `authenticated` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:185` |
| `interne_post` | `interne_post_insert` | `insert` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:704` |
| `interne_post` | `interne_post_select` | `select` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:693` |
| `interne_post_empfaenger` | `interne_post_empfaenger_insert` | `insert` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:720` |
| `interne_post_empfaenger` | `interne_post_empfaenger_lesung` | `update` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:729` |
| `interne_post_empfaenger` | `interne_post_empfaenger_select` | `select` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:709` |
| `ist_zeiten` | `ist_zeiten_eigene` | `insert` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:812` |
| `ist_zeiten` | `ist_zeiten_eigene_update` | `update` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:816` |
| `ist_zeiten` | `ist_zeiten_leitung` | `all` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:821` |
| `ist_zeiten` | `ist_zeiten_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:804` |
| `kaskade_zweige` | `kaskade_zweige_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1148` |
| `kaskaden` | `kaskaden_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1144` |
| `konversation_teilnehmer` | `konversation_teilnehmer_lesung` | `update` | `authenticated` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:392` |
| `konversation_teilnehmer` | `konversation_teilnehmer_select` | `select` | `authenticated` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:388` |
| `konversationen` | `konversationen_select` | `select` | `authenticated` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:378` |
| `kosten_positionen` | `kosten_positionen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:876` |
| `kosten_positionen` | `kosten_positionen_select` | `select` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:873` |
| `kosten_zuordnungen` | `kosten_zuordnungen_select` | `select` | `authenticated` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:481` |
| `kostenmodell_saetze` | `kostenmodell_saetze_delete` | `delete` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1266` |
| `kostenmodell_saetze` | `kostenmodell_saetze_insert` | `insert` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1258` |
| `kostenmodell_saetze` | `kostenmodell_saetze_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1255` |
| `kostenmodell_saetze` | `kostenmodell_saetze_update` | `update` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1261` |
| `kraftstoff_anfragen` | `kraftstoff_anfragen_select` | `select` | `authenticated` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:474` |
| `kraftstoff_belegverluste` | `kraftstoff_belegverluste_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:761` |
| `kraftstoff_belegverluste` | `kraftstoff_belegverluste_select` | `select` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:754` |
| `kraftstoff_lohnabzuege` | `kraftstoff_lohnabzuege_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:742` |
| `kraftstoff_lohnabzuege` | `kraftstoff_lohnabzuege_select` | `select` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:734` |
| `kraftstoff_nachrichten` | `kraftstoff_nachrichten_insert` | `insert` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:710` |
| `kraftstoff_nachrichten` | `kraftstoff_nachrichten_select` | `select` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:703` |
| `kraftstoff_rueckzahlungen` | `kraftstoff_rueckzahlungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:728` |
| `kraftstoff_rueckzahlungen` | `kraftstoff_rueckzahlungen_select` | `select` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:721` |
| `kraftstoff_tageskosten` | `kraftstoff_tageskosten_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:821` |
| `kraftstoff_tageskosten` | `kraftstoff_tageskosten_select` | `select` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:814` |
| `kraftstoff_transaktionen` | `kraftstoff_transaktionen_select` | `select` | `authenticated` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:490` |
| `kraftstoff_umwege` | `kraftstoff_umwege_select` | `select` | `authenticated` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:482` |
| `kraftstoff_wochen` | `kraftstoff_wochen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:802` |
| `kraftstoff_wochen` | `kraftstoff_wochen_select` | `select` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:795` |
| `kunden_katalog_preise` | `kunden_katalog_preise_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1281` |
| `kunden_katalog_preise` | `kunden_katalog_preise_select` | `select` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1278` |
| `leistungsnachweise` | `leistungsnachweise_select` | `select` | `authenticated` | `supabase/migrations/20260724250000_p9p_rollback_funktionen.sql:186` |
| `ln_ablehnungen` | `ln_ablehnungen_select` | `select` | `authenticated` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:249` |
| `ln_ablehnungsgruende` | `ln_ablehnungsgruende_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:241` |
| `ln_ablehnungsgruende` | `ln_ablehnungsgruende_select` | `select` | `authenticated` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:238` |
| `ln_anfrage_empfaenger` | `ln_anfrage_empfaenger_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:825` |
| `ln_anfrage_empfaenger` | `ln_anfrage_empfaenger_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:818` |
| `ln_anfrage_mahnungen` | `ln_anfrage_mahnungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:840` |
| `ln_anfrage_mahnungen` | `ln_anfrage_mahnungen_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:831` |
| `ln_anfragen` | `ln_anfragen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:812` |
| `ln_anfragen` | `ln_anfragen_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:803` |
| `ln_baustellen` | `ln_baustellen_select` | `select` | `authenticated` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:570` |
| `ln_dateien` | `ln_dateien_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:770` |
| `ln_dateien` | `ln_dateien_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:761` |
| `ln_entscheidungen` | `ln_entscheidungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:786` |
| `ln_entscheidungen` | `ln_entscheidungen_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:777` |
| `ln_klaerung_dateien` | `ln_klaerung_dateien_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:868` |
| `ln_klaerung_dateien` | `ln_klaerung_dateien_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:863` |
| `ln_klaerungen` | `ln_klaerungen_antworten` | `update` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:857` |
| `ln_klaerungen` | `ln_klaerungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:852` |
| `ln_klaerungen` | `ln_klaerungen_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:847` |
| `ln_postfach_abschluesse` | `ln_postfach_abschluesse_schreiben` | `all` | `authenticated` | `supabase/migrations/20260930120000_ln_postfach_abschluesse.sql:78` |
| `ln_postfach_abschluesse` | `ln_postfach_abschluesse_select` | `select` | `authenticated` | `supabase/migrations/20260930120000_ln_postfach_abschluesse.sql:75` |
| `ln_schichten` | `ln_schichten_select` | `select` | `authenticated` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:365` |
| `ln_zeitraum_freigaben` | `ln_zeitraum_freigaben_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:796` |
| `ln_zeitraum_freigaben` | `ln_zeitraum_freigaben_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:793` |
| `lohn_abrechnungen` | `lohn_abrechnungen_insert` | `insert` | `authenticated` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:971` |
| `lohn_abrechnungen` | `lohn_abrechnungen_select` | `select` | `authenticated` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:964` |
| `lohn_abrechnungen` | `lohn_abrechnungen_update` | `update` | `authenticated` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:975` |
| `ma_bewertung_ereignisse` | `ma_bewertung_schreiben` | `all` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:887` |
| `ma_bewertung_ereignisse` | `ma_bewertung_select` | `select` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:884` |
| `ma_dokumente` | `ma_dokumente_schreiben` | `all` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:855` |
| `ma_dokumente` | `ma_dokumente_select` | `select` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:844` |
| `ma_funktionen` | `ma_funktionen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1060` |
| `ma_funktionen` | `ma_funktionen_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1053` |
| `ma_konten` | `ma_konten_select` | `select` | `authenticated` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:506` |
| `ma_konto_bewegungen` | `ma_konto_bewegungen_select` | `select` | `authenticated` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:514` |
| `ma_nachweise` | `ma_nachweise_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1131` |
| `ma_nachweise` | `ma_nachweise_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1123` |
| `ma_noten_vorschlaege` | `ma_noten_vorschlaege_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1236` |
| `ma_noten_vorschlaege` | `ma_noten_vorschlaege_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1233` |
| `ma_verfuegbarkeit` | `ma_verfuegbarkeit_eigene` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1147` |
| `ma_verfuegbarkeit` | `ma_verfuegbarkeit_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1139` |
| `ma_verfuegbarkeit` | `ma_verfuegbarkeit_verwaltung` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1152` |
| `material_bestand` | `material_bestand_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:518` |
| `material_bestand` | `material_bestand_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:515` |
| `material_bewegungen` | `material_bewegungen_delete` | `delete` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:542` |
| `material_bewegungen` | `material_bewegungen_insert` | `insert` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:527` |
| `material_bewegungen` | `material_bewegungen_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:524` |
| `material_bewegungen` | `material_bewegungen_update` | `update` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:531` |
| `material_journal` | `material_journal_insert` | `insert` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:759` |
| `material_journal` | `material_journal_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:756` |
| `material_katalog` | `material_katalog_planen_insert` | `insert` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:510` |
| `material_katalog` | `material_katalog_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:501` |
| `material_katalog` | `material_katalog_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:498` |
| `material_qr_kategorien` | `material_qr_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:749` |
| `material_qr_kategorien` | `material_qr_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:746` |
| `material_rueckgaben` | `material_rueckgaben_einreichen` | `insert` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:720` |
| `material_rueckgaben` | `material_rueckgaben_loeschen` | `delete` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:732` |
| `material_rueckgaben` | `material_rueckgaben_pruefen` | `update` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:727` |
| `material_rueckgaben` | `material_rueckgaben_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:713` |
| `material_stammdaten_tombstones` | `material_tombstones_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:772` |
| `material_stammdaten_tombstones` | `material_tombstones_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:769` |
| `material_vorschlag_entscheidungen` | `material_vorschlag_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:740` |
| `material_vorschlag_entscheidungen` | `material_vorschlag_select` | `select` | `authenticated` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:737` |
| `medizinisch_zugriffe` | `medizinisch_zugriffe_insert` | `insert` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1117` |
| `medizinisch_zugriffe` | `medizinisch_zugriffe_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1114` |
| `mitarbeiter` | `mitarbeiter_migration_insert` | `insert` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:312` |
| `mitarbeiter` | `mitarbeiter_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:304` |
| `mitarbeiter` | `mitarbeiter_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:297` |
| `mitteilungen` | `mitteilungen_insert` | `insert` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:668` |
| `mitteilungen` | `mitteilungen_select` | `select` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:656` |
| `mitteilungen` | `mitteilungen_update` | `update` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:680` |
| `monatsabschluesse` | `monatsabschluesse_kein_loeschen` | `delete` | `authenticated` | `supabase/migrations/20260912350000_k5_abschluesse_folgen_ihrer_materie.sql:43` |
| `monatsabschluss_kennzahlen` | `monatsabschluss_kennzahlen_kein_loeschen` | `delete` | `authenticated` | `supabase/migrations/20260912350000_k5_abschluesse_folgen_ihrer_materie.sql:51` |
| `monatsabschluss_verlauf` | `monatsabschluss_verlauf_kein_loeschen` | `delete` | `authenticated` | `supabase/migrations/20260912350000_k5_abschluesse_folgen_ihrer_materie.sql:55` |
| `nachricht_lesungen` | `nachricht_lesungen_eigene` | `all` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:189` |
| `nachricht_lesungen` | `nachricht_lesungen_select` | `select` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:182` |
| `nachrichten` | `nachrichten_insert` | `insert` | `authenticated` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:411` |
| `nachrichten` | `nachrichten_select` | `select` | `authenticated` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:400` |
| `nachrichten` | `nachrichten_update` | `update` | `authenticated` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:415` |
| `nachtraege` | `nachtraege_delete` | `delete` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1258` |
| `nachtraege` | `nachtraege_insert` | `insert` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1243` |
| `nachtraege` | `nachtraege_select` | `select` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1240` |
| `nachtraege` | `nachtraege_update_einreichen` | `update` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1247` |
| `nachtraege` | `nachtraege_update_entscheiden` | `update` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1253` |
| `notation_regeln` | `notation_regeln_insert` | `insert` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1206` |
| `notation_regeln` | `notation_regeln_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1203` |
| `notification_quittungen` | `notification_quittungen_eigene` | `all` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:743` |
| `notifications` | `notifications_select` | `select` | `authenticated` | `supabase/migrations/20261021235000_cpu_2110_notifications_eine_policy.sql:59` |
| `notifications` | `notifications_update` | `update` | `authenticated` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:282` |
| `personalakte_dokumente` | `personalakte_dokumente_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1106` |
| `personalakte_dokumente` | `personalakte_dokumente_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1103` |
| `plan_bloecke` | `plan_bloecke_delete` | `delete` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:714` |
| `plan_bloecke` | `plan_bloecke_insert` | `insert` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:705` |
| `plan_bloecke` | `plan_bloecke_select` | `select` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:698` |
| `plan_bloecke` | `plan_bloecke_update` | `update` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:709` |
| `plan_spalten_rechte` | `plan_spalten_rechte_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:284` |
| `plan_spalten_rechte` | `plan_spalten_rechte_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:281` |
| `plan_wochen` | `plan_wochen_delete` | `delete` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:692` |
| `plan_wochen` | `plan_wochen_insert` | `insert` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:683` |
| `plan_wochen` | `plan_wochen_select` | `select` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:679` |
| `plan_wochen` | `plan_wochen_update` | `update` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:687` |
| `planungs_faelle` | `planungs_faelle_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:475` |
| `planungs_faelle` | `planungs_faelle_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:471` |
| `presence` | `presence_delete` | `delete` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:448` |
| `presence` | `presence_insert` | `insert` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:430` |
| `presence` | `presence_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:423` |
| `presence` | `presence_update` | `update` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:437` |
| `profilbilder` | `profilbilder_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:755` |
| `profilbilder` | `profilbilder_select` | `select` | `authenticated` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:752` |
| `psa_artikel` | `psa_artikel_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1070` |
| `psa_artikel` | `psa_artikel_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1067` |
| `psa_bestellungen` | `psa_bestellungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1079` |
| `psa_bestellungen` | `psa_bestellungen_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1076` |
| `psa_quittungen` | `psa_quittungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1094` |
| `psa_quittungen` | `psa_quittungen_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1086` |
| `push_subscriptions` | `push_subscriptions_eigene_lesen` | `select` | `authenticated` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:66` |
| `rechnung_handzuordnungen` | `rechnung_handzuordnungen_delete` | `delete` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1282` |
| `rechnung_handzuordnungen` | `rechnung_handzuordnungen_insert` | `insert` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1274` |
| `rechnung_handzuordnungen` | `rechnung_handzuordnungen_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1271` |
| `rechnung_handzuordnungen` | `rechnung_handzuordnungen_update` | `update` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1277` |
| `rechnung_register_importe` | `rechnung_register_importe_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:944` |
| `rechnung_register_importe` | `rechnung_register_importe_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:941` |
| `rechnung_register_zeilen` | `rechnung_register_zeilen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:953` |
| `rechnung_register_zeilen` | `rechnung_register_zeilen_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:950` |
| `rechnung_zuordnungen` | `rechnung_zuordnungen_select` | `select` | `authenticated` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:274` |
| `rechnungen` | `rechnungen_insert` | `insert` | `authenticated` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:268` |
| `rechnungen` | `rechnungen_select` | `select` | `authenticated` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:264` |
| `reset_protokolle` | `reset_protokolle_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1152` |
| `role_permissions` | `role_permissions_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:275` |
| `role_permissions` | `role_permissions_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:272` |
| `sakra_kanal_dateien` | `sakra_kanal_dateien_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:920` |
| `sakra_kanal_dateien` | `sakra_kanal_dateien_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:916` |
| `sakra_kanal_empfaenger` | `sakra_kanal_empfaenger_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:910` |
| `sakra_kanal_empfaenger` | `sakra_kanal_empfaenger_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:905` |
| `sakra_kanal_lesungen` | `sakra_kanal_lesungen_eigene` | `insert` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:931` |
| `sakra_kanal_lesungen` | `sakra_kanal_lesungen_eigene_loeschen` | `delete` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:935` |
| `sakra_kanal_lesungen` | `sakra_kanal_lesungen_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:927` |
| `sakra_kanal_nachrichten` | `sakra_kanal_nachrichten_insert` | `insert` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:889` |
| `sakra_kanal_nachrichten` | `sakra_kanal_nachrichten_pinnen` | `update` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:899` |
| `sakra_kanal_nachrichten` | `sakra_kanal_nachrichten_select` | `select` | `authenticated` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:875` |
| `schicht_bestaetigungen` | `schicht_bestaetigungen_delete` | `delete` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:773` |
| `schicht_bestaetigungen` | `schicht_bestaetigungen_insert` | `insert` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:755` |
| `schicht_bestaetigungen` | `schicht_bestaetigungen_select` | `select` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:748` |
| `schicht_bestaetigungen` | `schicht_bestaetigungen_update` | `update` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:762` |
| `schicht_zeilen` | `schicht_zeilen_delete` | `delete` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:740` |
| `schicht_zeilen` | `schicht_zeilen_insert` | `insert` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:731` |
| `schicht_zeilen` | `schicht_zeilen_select` | `select` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:720` |
| `schicht_zeilen` | `schicht_zeilen_update` | `update` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:735` |
| `schichten` | `schichten_delete` | `delete` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:384` |
| `schichten` | `schichten_insert` | `insert` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:375` |
| `schichten` | `schichten_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:368` |
| `schichten` | `schichten_update` | `update` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:379` |
| `schulungen` | `schulungen_eigene_select` | `select` | `authenticated` | `supabase/migrations/20260913100000_jeder_sieht_seine_eigene_unterweisung.sql:42` |
| `schulungen` | `schulungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:865` |
| `schulungen` | `schulungen_select` | `select` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:862` |
| `sentinelle_konstate` | `sentinelle_konstate_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1140` |
| `showroom_antworten` | `showroom_antworten_insert` | `insert` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1190` |
| `showroom_antworten` | `showroom_antworten_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1187` |
| `showroom_antworten` | `showroom_antworten_update` | `update` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1193` |
| `showroom_beitraege` | `showroom_beitraege_insert` | `insert` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1178` |
| `showroom_beitraege` | `showroom_beitraege_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1175` |
| `showroom_beitraege` | `showroom_beitraege_update` | `update` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1181` |
| `sicherungen` | `sicherungen_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1168` |
| `sonstige_antraege` | `sonstige_antraege_insert` | `insert` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:963` |
| `sonstige_antraege` | `sonstige_antraege_select` | `select` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:956` |
| `sonstige_antraege` | `sonstige_antraege_update` | `update` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:970` |
| `statistik_wirtschaftsregeln` | `statistik_wirtschaftsregeln_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1311` |
| `statistik_wirtschaftsregeln` | `statistik_wirtschaftsregeln_select` | `select` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1308` |
| `stellungnahme_antworten` | `stellungnahme_antworten_eigene` | `insert` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1249` |
| `stellungnahme_antworten` | `stellungnahme_antworten_erfassen` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1253` |
| `stellungnahme_antworten` | `stellungnahme_antworten_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1242` |
| `stellungnahme_verursacher` | `stellungnahme_verursacher_schreiben` | `all` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:906` |
| `stellungnahme_verursacher` | `stellungnahme_verursacher_select` | `select` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:903` |
| `stellungnahmen` | `stellungnahmen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:897` |
| `stellungnahmen` | `stellungnahmen_select` | `select` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:894` |
| `steuerfall_antworten` | `steuerfall_antworten_insert` | `insert` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1536` |
| `steuerfall_antworten` | `steuerfall_antworten_select` | `select` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1532` |
| `tabellen_klassen` | `tabellen_klassen_select` | `select` | `authenticated` | `supabase/migrations/20260912270000_k1_tabellenklassen_und_bestand.sql:30` |
| `tankbeleg_zuordnungen` | `tankbeleg_zuordnungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:779` |
| `tankbeleg_zuordnungen` | `tankbeleg_zuordnungen_select` | `select` | `authenticated` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:770` |
| `tankbelege` | `tankbelege_ln_select` | `select` | `authenticated` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:588` |
| `tankbelege` | `tankbelege_select` | `select` | `authenticated` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:498` |
| `todos` | `todos_delete` | `delete` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:946` |
| `todos` | `todos_insert_selbst` | `insert` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:923` |
| `todos` | `todos_insert_zuweisen` | `insert` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:927` |
| `todos` | `todos_select` | `select` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:915` |
| `todos` | `todos_update` | `update` | `authenticated` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:931` |
| `unterkuenfte` | `unterkuenfte_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:791` |
| `unterkuenfte` | `unterkuenfte_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:780` |
| `unterkunft_belegungen` | `unterkunft_belegungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:814` |
| `unterkunft_belegungen` | `unterkunft_belegungen_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:807` |
| `unterkunft_betten` | `unterkunft_betten_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:801` |
| `unterkunft_betten` | `unterkunft_betten_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:797` |
| `unterkunft_regeln` | `unterkunft_regeln_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:870` |
| `unterkunft_regeln` | `unterkunft_regeln_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:867` |
| `unterkunft_vertraege` | `unterkunft_vertraege_insert` | `insert` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:835` |
| `unterkunft_vertraege` | `unterkunft_vertraege_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:831` |
| `unterkunft_vertraege` | `unterkunft_vertraege_update` | `update` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:839` |
| `unterkunft_zahlungen` | `unterkunft_zahlungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:849` |
| `unterkunft_zahlungen` | `unterkunft_zahlungen_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:845` |
| `unterkunft_zahlungseingaenge` | `unterkunft_zahlungseingaenge_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:859` |
| `unterkunft_zahlungseingaenge` | `unterkunft_zahlungseingaenge_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:855` |
| `unterkunft_zuordnungen` | `unterkunft_zuordnungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:824` |
| `unterkunft_zuordnungen` | `unterkunft_zuordnungen_select` | `select` | `authenticated` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:820` |
| `urlaub_buchungen` | `urlaub_buchungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1045` |
| `urlaub_buchungen` | `urlaub_buchungen_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1038` |
| `urlaub_freigaben` | `urlaub_freigaben_anfordern` | `insert` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1026` |
| `urlaub_freigaben` | `urlaub_freigaben_entscheiden` | `update` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1030` |
| `urlaub_freigaben` | `urlaub_freigaben_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1018` |
| `urlaub_konto` | `urlaub_konto_schreiben` | `all` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:464` |
| `urlaub_konto` | `urlaub_konto_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:457` |
| `whatsapp_rueckmeldungen` | `whatsapp_rueckmeldungen_delete` | `delete` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:831` |
| `whatsapp_rueckmeldungen` | `whatsapp_rueckmeldungen_insert` | `insert` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:822` |
| `whatsapp_rueckmeldungen` | `whatsapp_rueckmeldungen_select` | `select` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:815` |
| `whatsapp_rueckmeldungen` | `whatsapp_rueckmeldungen_update` | `update` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:826` |
| `wiederherstellung_abbrueche` | `wiederherstellung_abbrueche_select` | `select` | `authenticated` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:1172` |
| `wochen_abschluesse` | `wochen_abschluesse_kein_loeschen` | `delete` | `authenticated` | `supabase/migrations/20260912350000_k5_abschluesse_folgen_ihrer_materie.sql:59` |
| `wochen_abschluss_verlauf` | `wochen_abschluss_verlauf_kein_loeschen` | `delete` | `authenticated` | `supabase/migrations/20260912350000_k5_abschluesse_folgen_ihrer_materie.sql:73` |
| `wochen_bestaetigungen` | `wochen_bestaetigungen_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:786` |
| `wochen_bestaetigungen` | `wochen_bestaetigungen_select` | `select` | `authenticated` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:779` |
| `wochenplan_versand` | `wochenplan_versand_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1166` |
| `wochenplan_versand` | `wochenplan_versand_select` | `select` | `authenticated` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1159` |
| `zeitbefunde` | `zeitbefunde_schreiben` | `all` | `authenticated` | `supabase/migrations/20260929011000_zeitbefunde_tabelle_und_klasse.sql:175` |
| `zeitbefunde` | `zeitbefunde_select` | `select` | `authenticated` | `supabase/migrations/20260929011000_zeitbefunde_tabelle_und_klasse.sql:172` |
| `ziele` | `ziele_rueckmeldung` | `update` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1415` |
| `ziele` | `ziele_schreiben` | `all` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1407` |
| `ziele` | `ziele_select` | `select` | `authenticated` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1401` |
| `zuweisungen` | `zuweisungen_delete` | `delete` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:416` |
| `zuweisungen` | `zuweisungen_insert` | `insert` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:401` |
| `zuweisungen` | `zuweisungen_select` | `select` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:393` |
| `zuweisungen` | `zuweisungen_update` | `update` | `authenticated` | `supabase/migrations/20260717000005_rls.sql:405` |

## 6. Triggers (202)

| table | trigger | fonction | dernière pose |
|---|---|---|---|
| `anschlaege` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:735` |
| `anschlaege` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:769` |
| `anschlag_lesungen` | `trg_00_unveraenderlich` | `anschlag_lesung_unveraenderlich` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:763` |
| `ansprechpartner` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:43` |
| `ansprechpartner` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:194` |
| `app_config` | `trg_90_config_meta` | `setze_config_meta` | `supabase/migrations/20260717000004_triggers_planung.sql:85` |
| `app_config` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:224` |
| `app_state` | `app_state_override_trg` | `app_state_override_uebernehmen` | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:541` |
| `app_state` | `app_state_schreibrechte_garde_trg` | `app_state_schreibrechte_garde` | `supabase/migrations/20261023040000_sim5_schreibrechte_garde_escalade.sql:175` |
| `app_state` | `trg_10_dokumentregel_wache` | `app_state_dokumentregel_wache` | `supabase/migrations/20260905093000_s35_dokumentregel_serverseitig.sql:114` |
| `app_state` | `trg_20_lohnklaerung_nur_die_antwort` | `lohnklaerung_nur_die_antwort` | `supabase/migrations/20260924070000_lohnklaerung_antwort_der_einsatzleitung.sql:278` |
| `app_state` | `trg_90_app_state_signal` | `app_state_signal_setzen` | `supabase/migrations/20261021234500_cpu_2110_app_state_signal.sql:121` |
| `baustellen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:40` |
| `baustellen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:191` |
| `baustellen_fotos` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:623` |
| `baustellen_fotos` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:633` |
| `baustellen_hinweise` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:738` |
| `baustellen_hinweise` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:772` |
| `berichte` | `trg_20_abteilung_rolle` | `bericht_abteilung_rolle` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:839` |
| `buero_zeiten` | `trg_10_monat_offen` | `buero_monat_offen` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:796` |
| `buero_zeiten` | `trg_11_freigabe_frei` | `buero_freigabe_frei` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:826` |
| `buero_zeiten` | `trg_12_kein_doppelter_tag` | `buero_tag_nicht_doppelt` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:871` |
| `checkins` | `trg_05_basis` | `checkin_basis` | `supabase/migrations/20260717000004_triggers_planung.sql:409` |
| `checkins` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:212` |
| `datei_bearbeitung` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:626` |
| `dateien` | `trg_04_basis` | `datei_basis` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:110` |
| `dateien` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:231` |
| `dateien` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:244` |
| `dokument_archiv` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:629` |
| `dokument_archiv` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:636` |
| `dokument_typen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:768` |
| `dokument_typen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:790` |
| `erinnerungen` | `trg_50_tankbeleg_stufe` | `tankbeleg_stufe_sync` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:393` |
| `erinnerungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:138` |
| `fahrgemeinschaft_teilnehmer` | `trg_10_teilnehmer_schutz` | `fg_teilnehmer_schutz` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:668` |
| `fahrzeug_anfragen` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:171` |
| `fahrzeug_anfragen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:161` |
| `fahrzeug_dokumente` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:168` |
| `fahrzeug_dokumente` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:158` |
| `fahrzeug_ereignisse` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:264` |
| `fahrzeug_ereignisse` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:237` |
| `fahrzeug_ereignisse` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:253` |
| `fahrzeug_kosten` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:267` |
| `fahrzeug_kosten` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:240` |
| `fahrzeug_kosten` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:256` |
| `fahrzeug_protokolle` | `trg_00_unveraenderlich` | `protokoll_unveraenderlich` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:577` |
| `fahrzeug_protokolle` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:165` |
| `fahrzeug_protokolle` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:155` |
| `fahrzeug_versicherungen` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:664` |
| `fahrzeug_versicherungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:654` |
| `fahrzeug_versicherungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:683` |
| `fahrzeug_zuordnungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:250` |
| `fahrzeuge` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:261` |
| `fahrzeuge` | `trg_50_zuordnung` | `fahrzeug_zuordnung_sync` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:191` |
| `fahrzeuge` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:234` |
| `fahrzeuge` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:247` |
| `finanz_ausgaben` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:741` |
| `finanz_ausgaben` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:775` |
| `fuehrerscheine` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:148` |
| `fuehrerscheine` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:152` |
| `geo_cache` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:70` |
| `interne_post` | `trg_04_basis` | `interne_post_basis` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:345` |
| `interne_post` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:614` |
| `kaskade_zweige` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:732` |
| `kaskaden` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:729` |
| `konversation_teilnehmer` | `trg_04_direkt_limit` | `teilnehmer_direkt_limit` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:297` |
| `konversationen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:357` |
| `konversationen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:363` |
| `kosten_positionen` | `trg_05_basis` | `kosten_position_basis` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:345` |
| `kosten_positionen` | `trg_40_vorschlag` | `kosten_position_vorschlag` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:136` |
| `kosten_positionen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:777` |
| `kosten_positionen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:799` |
| `kosten_zuordnungen` | `trg_45_verbuchung` | `kosten_zuordnung_verbuchung` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:197` |
| `kosten_zuordnungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:466` |
| `kosten_zuordnungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:469` |
| `kostenmodell_saetze` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:744` |
| `kostenmodell_saetze` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:778` |
| `kraftstoff_anfragen` | `trg_20_verbuchung` | `kraftstoff_anfrage_verbuchung` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:370` |
| `kraftstoff_anfragen` | `trg_25_kosten_baustelle` | `kraftstoff_baustelle_verbuchung` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:414` |
| `kraftstoff_anfragen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:400` |
| `kraftstoff_anfragen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:411` |
| `kraftstoff_belegverluste` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:645` |
| `kraftstoff_belegverluste` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:677` |
| `kraftstoff_lohnabzuege` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:642` |
| `kraftstoff_lohnabzuege` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:674` |
| `kraftstoff_nachrichten` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:658` |
| `kraftstoff_nachrichten` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:668` |
| `kraftstoff_rueckzahlungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:639` |
| `kraftstoff_rueckzahlungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:671` |
| `kraftstoff_transaktionen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:403` |
| `kraftstoff_transaktionen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:417` |
| `kraftstoff_umwege` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:414` |
| `kraftstoff_wochen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:651` |
| `leistungsnachweise` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:189` |
| `leistungsnachweise` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:200` |
| `ln_ablehnungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:203` |
| `ln_anfrage_mahnungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:698` |
| `ln_anfragen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:672` |
| `ln_anfragen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:695` |
| `ln_entscheidungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:689` |
| `ln_klaerungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:675` |
| `ln_klaerungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:701` |
| `ln_zeitraum_freigaben` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:669` |
| `ln_zeitraum_freigaben` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:692` |
| `lohn_stundensaetze` | `trg_90_geaendert_am` | `setze_geaendert_am` | `supabase/migrations/20261010150000_w532_lohnsaetze.sql:43` |
| `ma_bewertung_ereignisse` | `trg_50_recalc` | `ma_bewertung_recalc` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:403` |
| `ma_bewertung_ereignisse` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:802` |
| `ma_dokumente` | `trg_05_status` | `ma_dokument_status_setzen` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:198` |
| `ma_dokumente` | `trg_60_planbar` | `ma_dokument_planbar_sync` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:278` |
| `ma_dokumente` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:771` |
| `ma_dokumente` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:793` |
| `ma_konten` | `trg_00_saldo_schutz` | `ma_konto_schutz` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:229` |
| `ma_konto_bewegungen` | `trg_00_unveraenderlich` | `ma_konto_bewegung_unveraenderlich` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:265` |
| `ma_konto_bewegungen` | `trg_50_saldo` | `ma_konto_bewegung_anwenden` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:250` |
| `ma_konto_bewegungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:423` |
| `material_bestand` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:64` |
| `material_bestand` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:218` |
| `material_bewegungen` | `trg_00_spalten_check` | `pruefe_spalten_rechte` | `supabase/migrations/20260717000005_rls.sql:227` |
| `material_bewegungen` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:378` |
| `material_bewegungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:67` |
| `material_bewegungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:221` |
| `material_journal` | `trg_00_unveraenderlich` | `material_journal_unveraenderlich` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:645` |
| `material_katalog` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:61` |
| `material_katalog` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:215` |
| `mitarbeiter` | `trg_05_fiche_version` | `mitarbeiter_fiche_version_hoch` | `supabase/migrations/20261010130000_w532_stammdaten_fiche.sql:50` |
| `mitarbeiter` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:37` |
| `mitarbeiter` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:188` |
| `mitteilungen` | `trg_00_schutz` | `mitteilung_schutz` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:276` |
| `mitteilungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:611` |
| `monatsabschluesse` | `trg_20_kein_zukunftsmonat` | `monat_nicht_in_der_zukunft` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:917` |
| `nachrichten` | `trg_04_nachricht_basis` | `nachricht_basis` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:270` |
| `nachrichten` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:360` |
| `notification_quittungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:617` |
| `notifications` | `trg_00_schutz` | `notification_update_schutz` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:264` |
| `plan_spalten_rechte` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:230` |
| `planungs_faelle` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:58` |
| `planungs_faelle` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:209` |
| `presence` | `trg_60_presence_konflikt` | `presence_genehmigt_pruefen` | `supabase/migrations/20260717000004_triggers_planung.sql:383` |
| `presence` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:52` |
| `presence` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:203` |
| `profilbilder` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:620` |
| `profilbilder` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:639` |
| `profiles` | `profiles_rolle_folgt_drole` | `profiles_rolle_setzen` | `supabase/migrations/20260828100000_n389_rolle_folgt_drole.sql:114` |
| `rechnung_handzuordnungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:747` |
| `rechnung_handzuordnungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:781` |
| `rechnung_register_importe` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:707` |
| `rechnung_zuordnungen` | `trg_45_erloes` | `rechnung_zuordnung_erloes` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:341` |
| `rechnung_zuordnungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:209` |
| `rechnungen` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:196` |
| `rechnungen` | `trg_50_vorschlag` | `rechnung_import_vorschlag` | `supabase/migrations/20260717300002_p4_ln_re_triggers.sql:61` |
| `rechnungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:192` |
| `rechnungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:206` |
| `role_permissions` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:227` |
| `sakra_kanal_nachrichten` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:685` |
| `sakra_kanal_nachrichten` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:678` |
| `sakra_kanal_nachrichten` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:704` |
| `schichten` | `trg_00_spalten_check` | `pruefe_spalten_rechte` | `supabase/migrations/20260717000005_rls.sql:221` |
| `schichten` | `trg_01_spalten_check_zusatz` | `pruefe_spalten_rechte_plan_zusatz` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:575` |
| `schichten` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:372` |
| `schichten` | `trg_10_version` | `schicht_version_erhoehen` | `supabase/migrations/20260717000004_triggers_planung.sql:186` |
| `schichten` | `trg_50_version_sync` | `schicht_version_sync` | `supabase/migrations/20260717000004_triggers_planung.sql:221` |
| `schichten` | `trg_70_storno_benachrichtigung` | `schicht_storno_benachrichtigen` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:221` |
| `schichten` | `trg_74_chat_archiv` | `schicht_chat_archivieren` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:243` |
| `schichten` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:46` |
| `schichten` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:197` |
| `schulungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:774` |
| `schulungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:796` |
| `sonstige_antraege` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:786` |
| `sonstige_antraege` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:814` |
| `stellungnahme_verursacher` | `trg_50_schuld_bewertung` | `stellungnahme_schuld_bewertung` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:958` |
| `stellungnahme_verursacher` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:808` |
| `stellungnahmen` | `trg_60_stell_aktiv` | `stellungnahme_aktiv_sync` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:454` |
| `stellungnahmen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:780` |
| `stellungnahmen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:805` |
| `tankbeleg_zuordnungen` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:661` |
| `tankbeleg_zuordnungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:648` |
| `tankbeleg_zuordnungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:680` |
| `tankbelege` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:406` |
| `tankbelege` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:420` |
| `todos` | `trg_20_todo_rolle` | `todo_rolle_aus_kv` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:697` |
| `todos` | `trg_60_rueckmeldung` | `todo_rueckmeldung` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:535` |
| `todos` | `trg_60_zuweisung` | `todo_zuweisung_melden` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:553` |
| `todos` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:783` |
| `todos` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:811` |
| `urlaub_konto` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:55` |
| `urlaub_konto` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:206` |
| `whatsapp_rueckmeldungen` | `trg_00_entscheid_schutz` | `rueckmeldung_entscheid_schutz` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:619` |
| `whatsapp_rueckmeldungen` | `trg_70_eingang` | `whatsapp_eingang_benachrichtigen` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:254` |
| `whatsapp_rueckmeldungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:141` |
| `whatsapp_rueckmeldungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:144` |
| `ziele` | `trg_20_ziel_rolle` | `ziel_rolle_aus_kv` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:801` |
| `zuweisungen` | `trg_00_spalten_check` | `pruefe_spalten_rechte` | `supabase/migrations/20260717000005_rls.sql:224` |
| `zuweisungen` | `trg_04_created_by` | `erzwinge_created_by` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:375` |
| `zuweisungen` | `trg_05_basis` | `zuweisung_basis` | `supabase/migrations/20260717000004_triggers_planung.sql:260` |
| `zuweisungen` | `trg_06_deadline_reset` | `zuweisung_deadline_reset` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:82` |
| `zuweisungen` | `trg_20_verbuchung` | `zuweisung_verbuchung` | `supabase/migrations/20260717000004_triggers_planung.sql:322` |
| `zuweisungen` | `trg_70_benachrichtigung` | `zuweisung_benachrichtigen` | `supabase/migrations/20260717100002_p2_notification_triggers.sql:183` |
| `zuweisungen` | `trg_72_ln_anfordern` | `zuweisung_ln_anfordern` | `supabase/migrations/20260717300002_p4_ln_re_triggers.sql:39` |
| `zuweisungen` | `trg_74_chat_team` | `schicht_team_sync` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:217` |
| `zuweisungen` | `trg_74_chat_team_del` | `schicht_team_entfernen` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:220` |
| `zuweisungen` | `trg_90_updated_at` | `setze_updated_at` | `supabase/migrations/20260717000004_triggers_planung.sql:49` |
| `zuweisungen` | `trg_99_audit` | `audit_zeile` | `supabase/migrations/20260717000003_event_log.sql:200` |

## 7. Types énumérés (103)

| type | valeurs | né en |
|---|---|---|
| `abschluss_kanal` | 'baustelle', 'buero' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:98` |
| `anschlag_quelle` | 'app', 'legacy_brett', 'demo' | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:79` |
| `anwesenheit_befund` | 'anwesend', 'abwesend' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:87` |
| `anwesenheit_quelle` | 'sakra', 'einsatzleitung' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:95` |
| `anwesenheit_selbst` | 'unterwegs', 'vorort', 'feierabend' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:91` |
| `barem_strategie` | 'ausgewogen', 'guenstig', 'wenigste_aenderungen', 'benutzerdefiniert' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:114` |
| `baustelle_status` | 'aktiv', 'abgeschlossen', 'storniert' | `supabase/migrations/20260717000001_enums.sql:105` |
| `bericht_status` | 'neu', 'gelesen', 'in_bearbeitung', 'erledigt' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:94` |
| `bestaetigung_quelle` | 'app', 'whatsapp' | `supabase/migrations/20260717000001_enums.sql:85` |
| `bewertung_quelle` | 'stellungnahme', 'ln_ablehnung', 'bestaetigungs_quote', 'puenktlichkeit', 'manuell' | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:65` |
| `bild_inhaber_art` | 'mitarbeiter', 'zugang' | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:469` |
| `buero_lohn_modus` | 'stunden', 'fix' | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:93` |
| `buero_zeit_kategorie` | 'arbeit', 'urlaub', 'krank', 'feiertag', 'ausfall' | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:97` |
| `checkin_quelle` | 'app' | `supabase/migrations/20260717000001_enums.sql:96` |
| `datei_status` | 'neu', 'in_bearbeitung', 'bearbeitet', 'archiviert', 'geloescht' | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:29` |
| `distanz_art` | 'ma_bau', 'bau_bau' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:110` |
| `distanz_lage` | 'gemessen', 'berechnet', 'geschaetzt', 'unbekannt' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:106` |
| `dokument_kategorie` | 'schein', 'pruefung', 'medizinisch', 'vertrag', 'aufenthalt_arbeit', 'psa_quittung', 'sonstiges', 'aufenthalt_arbeit' [supabase/migrations/20260907100000_dokument_kategorie_aufenthalt_arbeit.sql:4] | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:23` |
| `dokument_pruefung_status` | 'geprueft', 'unklar', 'ungueltig' | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:135` |
| `dokument_status` | 'unbefristet', 'gueltig', 'laeuft_ab', 'abgelaufen' | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:37` |
| `durchfuehrung_befund` | 'durchgefuehrt', 'nicht_durchgefuehrt' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:70` |
| `erinnerung_typ` | 'bestaetigung', 'tankbeleg', 'dokument_ablauf', 'ln_korrektur' | `supabase/migrations/20260717100000_p2_notifications_tables.sql:29` |
| `fahrzeug_ereignis_typ` | 'panne', 'unfall', 'wartung', 'tuev', 'sonstiges' | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:52` |
| `fahrzeug_kosten_typ` | 'kfz_steuer', 'versicherung', 'leasing', 'reparatur', 'sonstiges' | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:62` |
| `fahrzeug_status` | 'verfuegbar', 'unterwegs', 'werkstatt', 'stillgelegt' | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:43` |
| `fahrzeug_typ` | 'auto', 'bus' | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:39` |
| `freigabe_status` | 'offen', 'freigegeben', 'abgelehnt', 'entfallen' | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:118` |
| `fz_anfrage_status` | 'offen', 'erledigt' | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:48` |
| `ist_status` | 'ok', 'offen', 'abgelehnt' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:83` |
| `kaskade_zweig_status` | 'offen', 'erledigt', 'gescheitert' | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:71` |
| `konto_bewegung_grund` | 'tankbeleg_differenz', 'aufrechnung', 'korrektur', 'auszahlung', 'lohnabzug' [supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:54], 'lohnabzug_storno' [supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:55], 'storno_vorschuss' [supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:56], 'storno_vorschuss_storno' [supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:57] | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:64` |
| `kontroll_entscheidung` | 'bestaetigt', 'abgeschlossen' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:79` |
| `konversation_status` | 'aktiv', 'archiviert' | `supabase/migrations/20260718500000_p6_chat_schicht.sql:53` |
| `konversation_typ` | 'schicht', 'sakra_kanal', 'direkt', 'gruppe', 'abteilung' [supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:42], 'baustelle' [supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:43] | `supabase/migrations/20260718500000_p6_chat_schicht.sql:44` |
| `kosten_kategorie` | 'steuern', 'psa_kleidung', 'verpflegung', 'ausbildung', 'leasing', 'frei' | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:46` |
| `kosten_rhythmus` | 'einmalig', 'monatlich', 'quartalsweise', 'jaehrlich' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:84` |
| `kosten_verteilung` | 'direkt', 'pro_kopf_tag', 'umsatzanteil' | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:57` |
| `kosten_wirkung` | 'pauschal_tage', 'pauschal_umsatz', 'pauschal_schichten', 'pauschal_gleich', 'direkt', 'aufteilen', 'nicht_umlegen' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:78` |
| `kosten_zuordnung_status` | 'vorschlag', 'bestaetigt', 'manuell', 'abgelehnt' | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:40` |
| `kraftstoff_lohnabzug_status` | 'vorgeschlagen', 'bestaetigt', 'abgelehnt', 'storniert' | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:64` |
| `kraftstoff_rueckzahlung_status` | 'offen', 'erledigt' | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:60` |
| `kraftstoff_status` | 'eingereicht', 'angenommen', 'abgelehnt', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen' | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:36` |
| `ln_anfrage_status` | 'offen', 'erledigt' | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:145` |
| `ln_entscheidung_art` | 'akzeptiert', 'abgelehnt', 'erhalten_vermerkt', 'akzeptanz_zurueckgenommen', 'entkoppelt', 'neu_zugeordnet' | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:134` |
| `ln_kanal` | 'app', 'digital', 'whatsapp', 'excel' | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:125` |
| `ln_klaerung_status` | 'offen', 'beantwortet', 'abgeschlossen' | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:149` |
| `ln_quelle` | 'sakra', 'mitarbeiter', 'ln_manager' | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:50` |
| `ln_status` | 'angefordert', 'eingereicht', 'abgelehnt', 'akzeptiert' | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:35` |
| `ln_zuordnung_typ` | 'vorschlag', 'manuell' | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:42` |
| `lohn_export_kanal` | 'baustelle', 'buero' | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:89` |
| `lohn_export_stand` | 'aktuell', 'archiviert' | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:85` |
| `lohn_freigabe_status` | 'freigegeben', 'zurückgenommen' | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:56` |
| `lohn_klaerung_status` | 'Klärung erforderlich', 'Frage gesendet', 'Antwort erhalten', 'geklärt', 'für Lohn freigegeben' | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:63` |
| `lohn_satz_art` | 'grundlohn', 'funktionssatz', 'eigener_zusatz' | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:73` |
| `material_annahme` | 'voll', 'teilweise', 'abgelehnt' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:52` |
| `material_bewegung_typ` | 'ausgabe', 'rueckgabe', 'transfer', 'verlust', 'schaden' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:46` |
| `material_entscheidung` | 'akzeptiert', 'abgelehnt' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:62` |
| `material_richtung` | 'hin', 'rueck', 'korrektur' | `supabase/migrations/20260717000001_enums.sql:129` |
| `material_rueckgabe_status` | 'pruefung', 'akzeptiert', 'abgelehnt' | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:56` |
| `material_status` | 'geplant', 'auf_baustelle', 'bei_mitarbeiter', 'im_lager', 'in_rueckgabe', 'defekt' | `supabase/migrations/20260717000001_enums.sql:137` |
| `mitteilung_richtung` | 'ma', 'dispo' | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:217` |
| `monat_status` | 'offen', 'geschlossen' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:102` |
| `monatsstand` | 'offen', 'geschlossen' | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:103` |
| `nachtrag_status` | 'erfasst', 'pruefung', 'eingereicht', 'genehmigt', 'abgelehnt', 'abgerechnet' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:68` |
| `nachtrag_typ` | 'stunden', 'funktion_fremd', 'material', 'zeitraum', 'ausfall', 'budget', 'frei' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:73` |
| `notenvorschlag_status` | 'vorgeschlagen', 'angenommen', 'abgelehnt' | `supabase/migrations/20260905150000_e20_noten_vorschlag_vor_der_note.sql:65` |
| `notification_prioritaet` | 'info', 'wichtig', 'kritisch' | `supabase/migrations/20260717100000_p2_notifications_tables.sql:21` |
| `ocr_status` | 'vorschlag', 'uebernommen', 'korrigiert' | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:56` |
| `panne_status` | 'gemeldet', 'geschaetzt', 'an_leitung', 'erledigt' | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:81` |
| `planungs_fall_quelle` | 'abwesenheit', 'whatsapp', 'konflikt', 'manuell' | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:80` |
| `planungs_fall_status` | 'offen', 'entschieden' | `supabase/migrations/20260717000001_enums.sql:117` |
| `post_empfaenger_art` | 'an', 'cc', 'leser' | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:293` |
| `presence_status` | 'beantragt', 'genehmigt', 'abgelehnt' | `supabase/migrations/20260717000001_enums.sql:73` |
| `presence_typ` | 'urlaub', 'krank', 'schulung', 'weg', 'sonstiges' | `supabase/migrations/20260717000001_enums.sql:63` |
| `protokoll_art` | 'uebernahme', 'rueckgabe' | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:44` |
| `psa_bestell_status` | 'offen', 'bestellt', 'geliefert' | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:127` |
| `rechnung_quelle` | 'import', 'manuell' | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:44` |
| `rechnung_status` | 'offen', 'zugeordnet', 'abgeschlossen' | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:51` |
| `rechnung_zuordnung_typ` | 'auto_vorschlag', 'manuell' | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:59` |
| `rolle` | 'administrator', 'geschaeftsfuehrung', 'teamleiter', 'einsatzplaner', 'einsatzleiter', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'materialwirtschaft', 'ln_manager', 'mitarbeiter', 'unterkunft' [supabase/migrations/20260809000000_rolle_unterkunft_fg_pm.sql:26], 'fahrgemeinschaft' [supabase/migrations/20260809000000_rolle_unterkunft_fg_pm.sql:27], 'projektmanager' [supabase/migrations/20260809000000_rolle_unterkunft_fg_pm.sql:28], 'qualitaetsmanagement' [supabase/migrations/20261001120000_qm1_rolle_qualitaetsmanagement.sql:27] | `supabase/migrations/20260717000001_enums.sql:14` |
| `rueckmeldung_status` | 'offen', 'validiert', 'verworfen' | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:65` |
| `rueckmeldung_umfang` | 'woche', 'schicht' | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:73` |
| `sakra_nachricht_typ` | 'nachricht', 'bericht' | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:153` |
| `schicht_status` | 'geplant', 'bestaetigt', 'storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt', 'abgeschlossen' | `supabase/migrations/20260717000001_enums.sql:37` |
| `schuld_status` | 'offen', 'verschuldet', 'kein_verschulden' | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:158` |
| `sentinelle_art` | 'schreiben_beim_laden', 'alle_gesperrt', 'lohn_cent' | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:97` |
| `sicherung_art` | 'manuell', 'admin_reset', 'werksreset', 'vor_wiederherstellung', 'vor_monat_oeffnen' | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:87` |
| `sonstiger_antrag_status` | 'beantragt', 'kollege', 'pruefung', 'rueckfrage', 'genehmigt', 'abgelehnt', 'abgezogen', 'umgesetzt', 'entfallen' | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:144` |
| `sonstiger_antrag_typ` | 'tausch', 'vorschuss', 'sonstige' [supabase/migrations/20260905130000_s37_sonstiger_antrag_typ_sonstige.sql:59], 'gespraech' [supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:711] | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:95` |
| `stellungnahme_status` | 'offen', 'erledigt' | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:75` |
| `tankbeleg_status` | 'fehlt', 'eingereicht', 'geprueft', 'abgeschlossen' | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:47` |
| `tankbeleg_zuordnung_modus` | 'manuell', 'zeitraum', 'anr' | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:73` |
| `tankbeleg_zuordnung_status` | 'vorschlag', 'freigegeben' | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:77` |
| `todo_organisation_status` | 'vorgeschlagen', 'akzeptiert' | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:91` |
| `todo_quelle` | 'auto_vorschlag', 'zugewiesen', 'selbst' | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:85` |
| `todo_status` | 'offen', 'in_arbeit', 'erledigt', 'verworfen', 'zugewiesen' [supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:124], 'blockiert' [supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:125], 'unzureichend' [supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:126], 'geprueft' [supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:127], 'storniert' [supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:128] | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:79` |
| `verfuegbarkeit_wert` | 'ja', 'nein' | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:131` |
| `versicherung_status` | 'aktiv', 'gekuendigt', 'ruhend', 'beendet' | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:85` |
| `vma_modus` | 'hinweis', 'auszahlung' | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:81` |
| `whatsapp_antwort` | 'bestaetigt', 'abgelehnt' | `supabase/migrations/20260717100000_p2_notifications_tables.sql:38` |
| `ziel_status` | 'offen', 'gemeldet', 'unzureichend', 'erreicht', 'verfehlt' | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:89` |
| `zuordnung_modus` | 'direkt', 'zeitraum', 'anr' | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:160` |
| `zuweisung_status` | 'offen', 'bestaetigt', 'pendeln', 'abgelehnt' | `supabase/migrations/20260717000001_enums.sql:51` |

## 8. Vues (6)

| vue | dernière pose |
|---|---|
| `ma_dokumente_meta` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:681` |
| `mitarbeiter_bewertung` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:671` |
| `notation_regeln_stand` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:521` |
| `stats_rentabilitaet_baustelle` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:425` |
| `team_kontakte` | `supabase/migrations/20260717000005_rls.sql:326` |
| `urlaub_stand` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:570` |

## 9. Index nommés (363)

| index | table | dernière pose |
|---|---|---|
| `akten_schluessel_idx` | `akten` | `supabase/migrations/20260929002000_akten_tabelle_und_klasse.sql:41` |
| `anschlaege_created_idx` | `anschlaege` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:441` |
| `anschlaege_gueltig_idx` | `anschlaege` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:442` |
| `anschlaege_zielgruppen_idx` | `anschlaege` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:443` |
| `anschlag_lesungen_leser_idx` | `anschlag_lesungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:455` |
| `anschlag_lesungen_ma_idx` | `anschlag_lesungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:456` |
| `ansprechpartner_baustelle_idx` | `ansprechpartner` | `supabase/migrations/20260717000002_tables_kern.sql:144` |
| `anwesenheit_befunde_fehlt_idx` | `anwesenheit_befunde` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:582` |
| `anwesenheit_befunde_ma_idx` | `anwesenheit_befunde` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:581` |
| `anwesenheit_befunde_schicht_idx` | `anwesenheit_befunde` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:580` |
| `anwesenheit_selbst_ma_idx` | `anwesenheit_selbstmeldungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:610` |
| `anwesenheit_selbst_schicht_idx` | `anwesenheit_selbstmeldungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:609` |
| `app_state_key_prefix_idx` | `app_state` | `supabase/migrations/20261023030000_sim5_app_state_key_pattern_idx.sql:45` |
| `ausgangsdokumente_akte_idx` | `ausgangsdokumente` | `supabase/migrations/20260929010000_ausgangsdokumente_tabelle_und_klasse.sql:79` |
| `ausgangsdokumente_baustelle_idx` | `ausgangsdokumente` | `supabase/migrations/20260929010000_ausgangsdokumente_tabelle_und_klasse.sql:80` |
| `ausgangsdokumente_wurzel_idx` | `ausgangsdokumente` | `supabase/migrations/20260929010000_ausgangsdokumente_tabelle_und_klasse.sql:78` |
| `bareme_ab_tag_idx` | `bareme` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1001` |
| `baustellen_fotos_datei_idx` | `baustellen_fotos` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:532` |
| `baustellen_fotos_kasten_idx` | `baustellen_fotos` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:528` |
| `baustellen_fotos_korb_idx` | `baustellen_fotos` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:530` |
| `baustellen_hinweise_baustelle_idx` | `baustellen_hinweise` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:505` |
| `baustellen_hinweise_woche_idx` | `baustellen_hinweise` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:504` |
| `baustellen_loeschlaeufe_am_idx` | `baustellen_loeschlaeufe` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:368` |
| `baustellen_loeschlaeufe_unvollstaendig_idx` | `baustellen_loeschlaeufe` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:369` |
| `baustellen_loeschungen_name_idx` | `baustellen_loeschungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:381` |
| `berichte_abteilung_idx` | `berichte` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:826` |
| `berichte_rolle_idx` | `berichte` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:827` |
| `berichte_status_idx` | `berichte` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:828` |
| `bestaetigung_erinnerungen_woche_idx` | `bestaetigung_erinnerungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:397` |
| `buero_abschluss_verlauf_monat_idx` | `buero_abschluss_verlauf` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:728` |
| `buero_konditionen_ma_idx` | `buero_konditionen` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:677` |
| `buero_konditionen_uuid_idx` | `buero_konditionen` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:678` |
| `buero_zeiten_abwesenheit_einmal_idx` | `buero_zeiten` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:638` |
| `buero_zeiten_ma_idx` | `buero_zeiten` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:621` |
| `buero_zeiten_monat_idx` | `buero_zeiten` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:629` |
| `buero_zeiten_papierkorb_idx` | `buero_zeiten` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:631` |
| `buero_zeiten_uuid_idx` | `buero_zeiten` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:622` |
| `checkin_korrekturen_checkin_idx` | `checkin_korrekturen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:831` |
| `checkins_ma_idx` | `checkins` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:810` |
| `datei_bearbeitung_status_idx` | `datei_bearbeitung` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:563` |
| `dateien_ref_idx` | `dateien` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:91` |
| `dateien_source_key_unique` | `dateien` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:445` |
| `datencenter_overlay_papierkorb_idx` | `datencenter_dokument_overlay` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:621` |
| `distanz_matrix_offen_idx` | `distanz_matrix` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1034` |
| `dokument_archiv_baustelle_idx` | `dokument_archiv` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:597` |
| `dokument_archiv_kategorie_idx` | `dokument_archiv` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:596` |
| `dokumentationen_abteilung_idx` | `dokumentationen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:544` |
| `dokumentationen_nummer_idx` | `dokumentationen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:546` |
| `dokumentregister_kategorie_idx` | `dokumentregister` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:102` |
| `dokumentregister_modul_idx` | `dokumentregister` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:103` |
| `dokumentregister_quellen_idx` | `dokumentregister` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:107` |
| `dokumentregister_zeiger_offen_idx` | `dokumentregister_zeiger` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:152` |
| `dokumentregister_zeiger_wurzel_idx` | `dokumentregister_zeiger` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:148` |
| `dokumentregister_zeiger_ziel_idx` | `dokumentregister_zeiger` | `supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql:151` |
| `durchfuehrung_befunde_datum_idx` | `durchfuehrung_befunde` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:451` |
| `durchfuehrung_befunde_ma_idx` | `durchfuehrung_befunde` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:450` |
| `durchfuehrung_befunde_schicht_idx` | `durchfuehrung_befunde` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:449` |
| `einsatz_kontrollen_schicht_idx` | `einsatz_kontrollen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:483` |
| `einsatz_kontrollen_status_idx` | `einsatz_kontrollen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:484` |
| `erinnerungen_faellig_idx` | `erinnerungen` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:105` |
| `erinnerungen_ref_idx` | `erinnerungen` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:106` |
| `event_log_akteur_name_idx` | `event_log` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:166` |
| `event_log_aktion_idx` | `event_log` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:162` |
| `event_log_am_brin` | `event_log` | `supabase/migrations/20260717000003_event_log.sql:37` |
| `event_log_domaene_idx` | `event_log` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:161` |
| `event_log_lebendig_idx` | `event_log` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:164` |
| `event_log_ref_idx` | `event_log` | `supabase/migrations/20260717000003_event_log.sql:39` |
| `fahrgemeinschaften_status_idx` | `fahrgemeinschaften` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:454` |
| `fahrgemeinschaften_tag_idx` | `fahrgemeinschaften` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:453` |
| `fahrzeug_anfragen_fahrzeug_idx` | `fahrzeug_anfragen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:519` |
| `fahrzeug_anfragen_status_idx` | `fahrzeug_anfragen` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:142` |
| `fahrzeug_dokumente_fz_idx` | `fahrzeug_dokumente` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:125` |
| `fahrzeug_ereignisse_fahrzeug_idx` | `fahrzeug_ereignisse` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:211` |
| `fahrzeug_ereignisse_panne_idx` | `fahrzeug_ereignisse` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:494` |
| `fahrzeug_kosten_ereignis_idx` | `fahrzeug_kosten` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:510` |
| `fahrzeug_kosten_fahrzeug_idx` | `fahrzeug_kosten` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:225` |
| `fahrzeug_protokolle_fz_idx` | `fahrzeug_protokolle` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:92` |
| `fahrzeug_protokolle_ma_idx` | `fahrzeug_protokolle` | `supabase/migrations/20260724130000_p9d_fuhrpark_dokumente.sql:93` |
| `fahrzeug_versicherungen_fz_idx` | `fahrzeug_versicherungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:613` |
| `fahrzeug_versicherungen_police_uniq` | `fahrzeug_versicherungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:611` |
| `fahrzeug_zuordnungen_fahrzeug_idx` | `fahrzeug_zuordnungen` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:164` |
| `fahrzeug_zuordnungen_ma_idx` | `fahrzeug_zuordnungen` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:165` |
| `fahrzeug_zuordnungen_offen_uniq` | `fahrzeug_zuordnungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:461` |
| `fg_fahrt_mitfahrer_konto_idx` | `fahrgemeinschaft_fahrt_mitfahrer` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:403` |
| `fg_fahrt_mitfahrer_ma_idx` | `fahrgemeinschaft_fahrt_mitfahrer` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:405` |
| `fg_fahrt_mitfahrer_name_idx` | `fahrgemeinschaft_fahrt_mitfahrer` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:404` |
| `fg_fahrten_aktiv_idx` | `fahrgemeinschaft_fahrten` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:379` |
| `fg_fahrten_korb_idx` | `fahrgemeinschaft_fahrten` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:378` |
| `fg_fahrten_tag_idx` | `fahrgemeinschaft_fahrten` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:377` |
| `fg_probleme_kein_stapel_idx` | `fahrgemeinschaft_probleme` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:580` |
| `fg_probleme_offen_idx` | `fahrgemeinschaft_probleme` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:579` |
| `fg_teilnehmer_konto_idx` | `fahrgemeinschaft_teilnehmer` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:492` |
| `fg_teilnehmer_ma_idx` | `fahrgemeinschaft_teilnehmer` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:494` |
| `fg_teilnehmer_name_idx` | `fahrgemeinschaft_teilnehmer` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:493` |
| `fg_vorschlaege_tag_idx` | `fahrgemeinschaft_vorschlaege` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:538` |
| `finanz_ausgaben_baustelle_idx` | `finanz_ausgaben` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:554` |
| `finanz_ausgaben_datum_idx` | `finanz_ausgaben` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:552` |
| `finanz_ausgaben_typ_idx` | `finanz_ausgaben` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:553` |
| `geo_cache_art_idx` | `geo_cache` | `supabase/migrations/20260912240000_geo_route_und_anzeige_je_zeile.sql:63` |
| `interne_post_empfaenger_idx` | `interne_post_empfaenger` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:325` |
| `interne_post_von_idx` | `interne_post` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:311` |
| `ist_zeiten_ma_idx` | `ist_zeiten` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:531` |
| `ist_zeiten_schicht_idx` | `ist_zeiten` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:530` |
| `ist_zeiten_status_idx` | `ist_zeiten` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:532` |
| `kaskade_zweige_offen_idx` | `kaskade_zweige` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:269` |
| `kaskaden_art_idx` | `kaskaden` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:254` |
| `kaskaden_offen_idx` | `kaskaden` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:255` |
| `kaskaden_offen_unik` | `kaskaden` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:253` |
| `konversation_teilnehmer_profil_idx` | `konversation_teilnehmer` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:93` |
| `konversationen_abteilung_idx` | `konversationen` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:67` |
| `konversationen_baustelle_idx` | `konversationen` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:69` |
| `konversationen_ref_idx` | `konversationen` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:77` |
| `konversationen_schicht_unique` | `konversationen` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:75` |
| `konversationen_source_key_unique` | `konversationen` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:65` |
| `konversationen_tag_idx` | `konversationen` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:174` |
| `konversationen_typ_status_idx` | `konversationen` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:78` |
| `kosten_positionen_baustelle_idx` | `kosten_positionen` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:325` |
| `kosten_positionen_datum_idx` | `kosten_positionen` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:326` |
| `kosten_zuordnungen_schluessel_uidx` | `kosten_zuordnungen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:311` |
| `kosten_zuordnungen_status_idx` | `kosten_zuordnungen` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:116` |
| `kosten_zuordnungen_ziel_idx` | `kosten_zuordnungen` | `supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:117` |
| `kostenmodell_saetze_kat_funktion_unik` | `kostenmodell_saetze` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:568` |
| `kraftstoff_anfragen_ma_idx` | `kraftstoff_anfragen` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:108` |
| `kraftstoff_anfragen_schicht_idx` | `kraftstoff_anfragen` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:110` |
| `kraftstoff_anfragen_status_idx` | `kraftstoff_anfragen` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:109` |
| `kraftstoff_belegverluste_monat_uniq` | `kraftstoff_belegverluste` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:314` |
| `kraftstoff_belegverluste_tx_idx` | `kraftstoff_belegverluste` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:317` |
| `kraftstoff_lohnabzuege_monat_idx` | `kraftstoff_lohnabzuege` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:279` |
| `kraftstoff_lohnabzuege_offen_uniq` | `kraftstoff_lohnabzuege` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:277` |
| `kraftstoff_nachrichten_tx_idx` | `kraftstoff_nachrichten` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:198` |
| `kraftstoff_rueckzahlungen_ma_idx` | `kraftstoff_rueckzahlungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:234` |
| `kraftstoff_rueckzahlungen_offen_uniq` | `kraftstoff_rueckzahlungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:232` |
| `kraftstoff_tageskosten_tag_idx` | `kraftstoff_tageskosten` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:416` |
| `kraftstoff_tageskosten_tag_uniq` | `kraftstoff_tageskosten` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:414` |
| `kraftstoff_transaktionen_ma_idx` | `kraftstoff_transaktionen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:155` |
| `kraftstoff_umwege_anfrage_idx` | `kraftstoff_umwege` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:126` |
| `leistungsnachweise_baustelle_idx` | `leistungsnachweise` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:98` |
| `leistungsnachweise_kasten_tag_uidx` | `leistungsnachweise` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:208` |
| `leistungsnachweise_sakra_idx` | `leistungsnachweise` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:99` |
| `leistungsnachweise_status_idx` | `leistungsnachweise` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:100` |
| `leistungsnachweise_woche_idx` | `leistungsnachweise` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:211` |
| `leistungsnachweise_zeitraum_idx` | `leistungsnachweise` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:73` |
| `ln_ablehnungen_ln_idx` | `ln_ablehnungen` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:137` |
| `ln_anfrage_empfaenger_anfrage_idx` | `ln_anfrage_empfaenger` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:352` |
| `ln_anfrage_empfaenger_ma_idx` | `ln_anfrage_empfaenger` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:353` |
| `ln_anfrage_mahnungen_anfrage_idx` | `ln_anfrage_mahnungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:368` |
| `ln_anfragen_kasten_idx` | `ln_anfragen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:336` |
| `ln_anfragen_offen_uidx` | `ln_anfragen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:337` |
| `ln_baustellen_baustelle_idx` | `ln_baustellen` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:82` |
| `ln_dateien_ln_idx` | `ln_dateien` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:231` |
| `ln_entscheidungen_art_idx` | `ln_entscheidungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:261` |
| `ln_entscheidungen_ln_idx` | `ln_entscheidungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:260` |
| `ln_klaerung_dateien_klaerung_idx` | `ln_klaerung_dateien` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:416` |
| `ln_klaerungen_offen_idx` | `ln_klaerungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:401` |
| `ln_klaerungen_schicht_idx` | `ln_klaerungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:400` |
| `ln_postfach_abschluesse_kw_idx` | `ln_postfach_abschluesse` | `supabase/migrations/20260930120000_ln_postfach_abschluesse.sql:64` |
| `ln_schichten_schicht_idx` | `ln_schichten` | `supabase/migrations/20260717350000_p4korr_ln_zeitraum.sql:87` |
| `ln_zeitraum_freigaben_box_uidx` | `ln_zeitraum_freigaben` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:292` |
| `lohn_abrechnungen_ma_idx` | `lohn_abrechnungen` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:183` |
| `lohn_abrechnungen_monat_idx` | `lohn_abrechnungen` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:185` |
| `lohn_abrechnungen_uuid_idx` | `lohn_abrechnungen` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:184` |
| `lohn_abrechnungsstand_ma_idx` | `lohn_abrechnungsstand` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:220` |
| `lohn_abrechnungsstand_monat_idx` | `lohn_abrechnungsstand` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:219` |
| `lohn_exporte_aktuell_idx` | `lohn_exporte` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:525` |
| `lohn_exporte_ma_idx` | `lohn_exporte` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:528` |
| `lohn_exporte_monat_idx` | `lohn_exporte` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:527` |
| `lohn_freigaben_ma_idx` | `lohn_freigaben` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:421` |
| `lohn_freigaben_monat_idx` | `lohn_freigaben` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:420` |
| `lohn_klaerungsfaelle_ma_idx` | `lohn_klaerungsfaelle` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:479` |
| `lohn_klaerungsfaelle_offen_idx` | `lohn_klaerungsfaelle` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:476` |
| `lohn_nachweis_azk_ma_idx` | `lohn_nachweis_azk` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:559` |
| `lohn_stundensaetze_gueltig_idx` | `lohn_stundensaetze` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:287` |
| `lohn_stundensaetze_ma_idx` | `lohn_stundensaetze` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:285` |
| `lohn_stundensaetze_uuid_idx` | `lohn_stundensaetze` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:286` |
| `lohn_zuschlagsregeln_aktiv_idx` | `lohn_zuschlagsregeln` | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:339` |
| `ma_bewertung_ma_idx` | `ma_bewertung_ereignisse` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:364` |
| `ma_dokumente_ablauf_idx` | `ma_dokumente` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:143` |
| `ma_dokumente_ma_idx` | `ma_dokumente` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:141` |
| `ma_dokumente_typ_idx` | `ma_dokumente` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:142` |
| `ma_dokumente_ungeprueft_idx` | `ma_dokumente` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:601` |
| `ma_funktionen_funktion_idx` | `ma_funktionen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:247` |
| `ma_konto_bewegungen_ma_idx` | `ma_konto_bewegungen` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:203` |
| `ma_konto_bewegungen_ref_idx` | `ma_konto_bewegungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:175` |
| `ma_nachweise_ablauf_idx` | `ma_nachweise` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:405` |
| `ma_nachweise_ma_idx` | `ma_nachweise` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:404` |
| `ma_noten_vorschlaege_ma_idx` | `ma_noten_vorschlaege` | `supabase/migrations/20260905150000_e20_noten_vorschlag_vor_der_note.sql:100` |
| `ma_noten_vorschlaege_offen_idx` | `ma_noten_vorschlaege` | `supabase/migrations/20260905150000_e20_noten_vorschlag_vor_der_note.sql:104` |
| `ma_noten_vorschlaege_ref_uniq` | `ma_noten_vorschlaege` | `supabase/migrations/20260905150000_e20_noten_vorschlag_vor_der_note.sql:112` |
| `ma_verfuegbarkeit_tag_idx` | `ma_verfuegbarkeit` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:424` |
| `material_bewegungen_baustelle_idx` | `material_bewegungen` | `supabase/migrations/20260717000002_tables_kern.sql:317` |
| `material_bewegungen_bstname_idx` | `material_bewegungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:241` |
| `material_bewegungen_einheit_idx` | `material_bewegungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:243` |
| `material_bewegungen_empfaenger_idx` | `material_bewegungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:242` |
| `material_bewegungen_material_idx` | `material_bewegungen` | `supabase/migrations/20260717000002_tables_kern.sql:315` |
| `material_bewegungen_offen_idx` | `material_bewegungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:245` |
| `material_bewegungen_schicht_idx` | `material_bewegungen` | `supabase/migrations/20260717000002_tables_kern.sql:316` |
| `material_bewegungen_source_key_idx` | `material_bewegungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:289` |
| `material_bewegungen_ts_idx` | `material_bewegungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:240` |
| `material_bewegungen_typ_idx` | `material_bewegungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:239` |
| `material_journal_artikel_idx` | `material_journal` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:380` |
| `material_journal_zeit_idx` | `material_journal` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:378` |
| `material_journal_ziel_idx` | `material_journal` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:379` |
| `material_rueckgaben_ma_idx` | `material_rueckgaben` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:296` |
| `material_rueckgaben_mat_idx` | `material_rueckgaben` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:297` |
| `material_rueckgaben_status_idx` | `material_rueckgaben` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:295` |
| `material_vorschlag_status_idx` | `material_vorschlag_entscheidungen` | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:322` |
| `medizinisch_zugriffe_dok_idx` | `medizinisch_zugriffe` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:376` |
| `medizinisch_zugriffe_ma_idx` | `medizinisch_zugriffe` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:377` |
| `mitarbeiter_namens_schluessel_idx` | `mitarbeiter` | `supabase/migrations/20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql:64` |
| `mitteilungen_ma_idx` | `mitteilungen` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:241` |
| `mitteilungen_ma_uuid_idx` | `mitteilungen` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:243` |
| `mitteilungen_offen_dispo_idx` | `mitteilungen` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:245` |
| `mitteilungen_offen_ma_idx` | `mitteilungen` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:247` |
| `monatsabschluss_verlauf_idx` | `monatsabschluss_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:936` |
| `nachricht_lesungen_leser_idx` | `nachricht_lesungen` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:118` |
| `nachrichten_gepinnt_idx` | `nachrichten` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:112` |
| `nachrichten_konversation_idx` | `nachrichten` | `supabase/migrations/20260718500000_p6_chat_schicht.sql:111` |
| `nachrichten_sende_schluessel_unique` | `nachrichten` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:93` |
| `nachrichten_source_id_unique` | `nachrichten` | `supabase/migrations/20260912120000_chat_eine_zeile_je_nachricht.sql:95` |
| `nachtraege_projekt_idx` | `nachtraege` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:239` |
| `nachtraege_status_idx` | `nachtraege` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:240` |
| `nachtrag_verlauf_nachtrag_idx` | `nachtrag_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:253` |
| `notation_regeln_aktuell_idx` | `notation_regeln` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:513` |
| `notification_quittungen_leser_idx` | `notification_quittungen` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:411` |
| `notification_quittungen_notif_idx` | `notification_quittungen` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:413` |
| `notifications_absender_zeit_idx` | `notifications` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:100` |
| `notifications_an_idx` | `notifications` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:389` |
| `notifications_empfaenger_idx` | `notifications` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:64` |
| `notifications_push_offen_idx` | `notifications` | `supabase/migrations/20260925090000_push_kette_zustellung.sql:94` |
| `notifications_quelle_idx` | `notifications` | `supabase/migrations/20261010110000_w532_glocke_tabellen.sql:41` |
| `notifications_quelle_uq` | `notifications` | `supabase/migrations/20260724100000_p9a_notifications_ziel_quelle.sql:23` |
| `notifications_ref_idx` | `notifications` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:66` |
| `notifications_source_id_unique` | `notifications` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:387` |
| `notifications_ungelesen_idx` | `notifications` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:65` |
| `plan_bloecke_baustelle_idx` | `plan_bloecke` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:182` |
| `plan_bloecke_woche_idx` | `plan_bloecke` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:181` |
| `plan_datum_reparatur_lauf_idx` | `plan_datum_reparatur` | `supabase/migrations/20261011140000_w532_k14_plan_montag_in_berlin.sql:710` |
| `plan_wochen_monday_idx` | `plan_wochen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:155` |
| `plan_wochen_rang_idx` | `plan_wochen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:156` |
| `planungs_faelle_kv_id_idx` | `planungs_faelle` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:513` |
| `planungs_faelle_offen_abwesenheit_idx` | `planungs_faelle` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:515` |
| `planungs_faelle_woche_idx` | `planungs_faelle` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:514` |
| `presence_ma_zeitraum_idx` | `presence` | `supabase/migrations/20260717000002_tables_kern.sql:233` |
| `presence_offen_idx` | `presence` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:687` |
| `profilbilder_ma_idx` | `profilbilder` | `supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql:487` |
| `profiles_email_lower_unik` | `profiles` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:643` |
| `projekt_soll_material_projekt_idx` | `projekt_soll_material` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:209` |
| `projekte_kunde_idx` | `projekte` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:158` |
| `projekte_pnr_idx` | `projekte` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:159` |
| `psa_artikel_unter_mindest_idx` | `psa_artikel` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:275` |
| `psa_bestellungen_artikel_idx` | `psa_bestellungen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:310` |
| `psa_bestellungen_status_idx` | `psa_bestellungen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:309` |
| `psa_quittungen_zuweisung_idx` | `psa_quittungen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:329` |
| `push_subscriptions_profile_idx` | `push_subscriptions` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:82` |
| `rechnung_handzuordnungen_baustelle_idx` | `rechnung_handzuordnungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:587` |
| `rechnung_register_importe_aktiv_uidx` | `rechnung_register_importe` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:522` |
| `rechnung_register_zeilen_anr_idx` | `rechnung_register_zeilen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:552` |
| `rechnung_register_zeilen_baustelle_idx` | `rechnung_register_zeilen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:553` |
| `rechnung_register_zeilen_nummer_idx` | `rechnung_register_zeilen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:551` |
| `rechnung_zuordnungen_abgelehnt_idx` | `rechnung_zuordnungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:610` |
| `rechnung_zuordnungen_baustelle_idx` | `rechnung_zuordnungen` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:179` |
| `rechnung_zuordnungen_kasten_idx` | `rechnung_zuordnungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:608` |
| `rechnung_zuordnungen_nr_idx` | `rechnung_zuordnungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:609` |
| `rechnung_zuordnungen_offen_idx` | `rechnung_zuordnungen` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:180` |
| `rechnung_zuordnungen_rechnung_idx` | `rechnung_zuordnungen` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:178` |
| `rechnungen_anr_idx` | `rechnungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:562` |
| `rechnungen_kunde_idx` | `rechnungen` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:158` |
| `rechnungen_status_idx` | `rechnungen` | `supabase/migrations/20260717300000_p4_ln_re_tables.sql:159` |
| `reset_protokolle_am_idx` | `reset_protokolle` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:313` |
| `sakra_kanal_dateien_nachricht_idx` | `sakra_kanal_dateien` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:492` |
| `sakra_kanal_empfaenger_ma_idx` | `sakra_kanal_empfaenger` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:477` |
| `sakra_kanal_empfaenger_nachricht_idx` | `sakra_kanal_empfaenger` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:476` |
| `sakra_kanal_lesungen_nachricht_idx` | `sakra_kanal_lesungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:503` |
| `sakra_kanal_nachrichten_gepinnt_idx` | `sakra_kanal_nachrichten` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:462` |
| `sakra_kanal_nachrichten_schicht_idx` | `sakra_kanal_nachrichten` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:463` |
| `sakra_kanal_nachrichten_zeit_idx` | `sakra_kanal_nachrichten` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:461` |
| `schicht_bestaetigungen_ma_idx` | `schicht_bestaetigungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:331` |
| `schicht_bestaetigungen_schicht_idx` | `schicht_bestaetigungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:330` |
| `schicht_bestaetigungen_status_idx` | `schicht_bestaetigungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:333` |
| `schicht_bestaetigungen_woche_idx` | `schicht_bestaetigungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:332` |
| `schicht_zeilen_abgerechnet_idx` | `schicht_zeilen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:267` |
| `schicht_zeilen_abgerechnet_name_idx` | `schicht_zeilen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:270` |
| `schicht_zeilen_gemeldet_idx` | `schicht_zeilen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:266` |
| `schicht_zeilen_gemeldet_name_idx` | `schicht_zeilen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:268` |
| `schicht_zeilen_schicht_idx` | `schicht_zeilen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:265` |
| `schichten_baustelle_idx` | `schichten` | `supabase/migrations/20260717000002_tables_kern.sql:167` |
| `schichten_block_idx` | `schichten` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:220` |
| `schichten_datum_idx` | `schichten` | `supabase/migrations/20260717000002_tables_kern.sql:168` |
| `schichten_sid_idx` | `schichten` | `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql:66` |
| `schichten_woche_block_tag_idx` | `schichten` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:221` |
| `schichten_woche_idx` | `schichten` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:219` |
| `schulungen_ma_idx` | `schulungen` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:298` |
| `schulungen_zeitraum_idx` | `schulungen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:641` |
| `sentinelle_konstate_art_idx` | `sentinelle_konstate` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:202` |
| `sentinelle_konstate_schluessel_idx` | `sentinelle_konstate` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:203` |
| `showroom_antworten_beitrag_idx` | `showroom_antworten` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:489` |
| `showroom_beitraege_zeit_idx` | `showroom_beitraege` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:474` |
| `sicherungen_art_idx` | `sicherungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:701` |
| `sicherungen_welt_idx` | `sicherungen` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:702` |
| `sonstige_antraege_ma_idx` | `sonstige_antraege` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:577` |
| `sonstige_antraege_offen_idx` | `sonstige_antraege` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:780` |
| `statistik_eigene_kosten_datum_idx` | `statistik_eigene_kosten` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:420` |
| `statistik_eigene_kosten_offen_idx` | `statistik_eigene_kosten` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:421` |
| `statistik_entscheidung_verlauf_idx` | `statistik_entscheidung_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:494` |
| `statistik_entscheidungen_baustelle_idx` | `statistik_entscheidungen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:480` |
| `statistik_entscheidungen_status_idx` | `statistik_entscheidungen` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:482` |
| `stellungnahme_verursacher_offen_idx` | `stellungnahme_verursacher` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:917` |
| `stellungnahmen_baustelle_idx` | `stellungnahmen` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:425` |
| `stellungnahmen_offen_idx` | `stellungnahmen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:893` |
| `steuerfall_antworten_fall_idx` | `steuerfall_antworten` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1059` |
| `tankbeleg_zuordnungen_baustelle_idx` | `tankbeleg_zuordnungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:366` |
| `tankbeleg_zuordnungen_beleg_idx` | `tankbeleg_zuordnungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:657` |
| `tankbeleg_zuordnungen_beleg_kasten_unique` | `tankbeleg_zuordnungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:654` |
| `tankbeleg_zuordnungen_kasten_idx` | `tankbeleg_zuordnungen` | `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:658` |
| `tankbeleg_zuordnungen_offen_idx` | `tankbeleg_zuordnungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:368` |
| `tankbeleg_zuordnungen_ziel_uniq` | `tankbeleg_zuordnungen` | `supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:364` |
| `tankbelege_baustelle_idx` | `tankbelege` | `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql:500` |
| `tankbelege_status_idx` | `tankbelege` | `supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:168` |
| `todo_nachrichten_todo_idx` | `todo_nachrichten` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:741` |
| `todo_status_verlauf_todo_idx` | `todo_status_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:758` |
| `todo_unteraufgaben_todo_idx` | `todo_unteraufgaben` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:710` |
| `todos_besitzer_idx` | `todos` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:503` |
| `todos_besitzer_rolle_idx` | `todos` | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:504` |
| `todos_kv_id_uidx` | `todos` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:667` |
| `todos_vorschlag_key_uidx` | `todos` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:668` |
| `unterkuenfte_baustelle_idx` | `unterkuenfte` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:135` |
| `unterkuenfte_status_idx` | `unterkuenfte` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:134` |
| `unterkunft_belegungen_bett_idx` | `unterkunft_belegungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:188` |
| `unterkunft_belegungen_haus_idx` | `unterkunft_belegungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:186` |
| `unterkunft_belegungen_ma_idx` | `unterkunft_belegungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:187` |
| `unterkunft_betten_haus_idx` | `unterkunft_betten` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:158` |
| `unterkunft_vertraege_haus_idx` | `unterkunft_vertraege` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:254` |
| `unterkunft_vertraege_status_idx` | `unterkunft_vertraege` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:255` |
| `unterkunft_zahlungen_faellig_idx` | `unterkunft_zahlungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:290` |
| `unterkunft_zahlungen_haus_idx` | `unterkunft_zahlungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:291` |
| `unterkunft_zahlungen_monat_idx` | `unterkunft_zahlungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:289` |
| `unterkunft_zahlungseingaenge_haus_idx` | `unterkunft_zahlungseingaenge` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:319` |
| `unterkunft_zahlungseingaenge_monat_idx` | `unterkunft_zahlungseingaenge` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:320` |
| `unterkunft_zuordnungen_baustelle_idx` | `unterkunft_zuordnungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:223` |
| `unterkunft_zuordnungen_haus_idx` | `unterkunft_zuordnungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:222` |
| `unterkunft_zuordnungen_offen_idx` | `unterkunft_zuordnungen` | `supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:224` |
| `urlaub_buchungen_antrag_idx` | `urlaub_buchungen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:226` |
| `urlaub_buchungen_ma_jahr_idx` | `urlaub_buchungen` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:225` |
| `urlaub_freigaben_ma_idx` | `urlaub_freigaben` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:197` |
| `urlaub_freigaben_offen_idx` | `urlaub_freigaben` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:195` |
| `whatsapp_rueckmeldungen_ma_idx` | `whatsapp_rueckmeldungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:480` |
| `whatsapp_rueckmeldungen_offen_idx` | `whatsapp_rueckmeldungen` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:130` |
| `whatsapp_rueckmeldungen_status_idx` | `whatsapp_rueckmeldungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:478` |
| `whatsapp_rueckmeldungen_woche_idx` | `whatsapp_rueckmeldungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:476` |
| `whatsapp_rueckmeldungen_zuweisung_idx` | `whatsapp_rueckmeldungen` | `supabase/migrations/20260717100000_p2_notifications_tables.sql:129` |
| `wiederherstellung_abbrueche_offen_idx` | `wiederherstellung_abbrueche` | `supabase/migrations/20260912230000_j1_journale_und_audits.sql:716` |
| `wochen_abschluss_verlauf_idx` | `wochen_abschluss_verlauf` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:981` |
| `wochen_bestaetigungen_ma_idx` | `wochen_bestaetigungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:371` |
| `wochen_bestaetigungen_woche_idx` | `wochen_bestaetigungen` | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:372` |
| `wochenplan_versand_ma_idx` | `wochenplan_versand` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:449` |
| `wochenplan_versand_woche_idx` | `wochenplan_versand` | `supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:448` |
| `zeitbefunde_ma_idx` | `zeitbefunde` | `supabase/migrations/20260929011000_zeitbefunde_tabelle_und_klasse.sql:119` |
| `zeitbefunde_schluessel_idx` | `zeitbefunde` | `supabase/migrations/20260929011000_zeitbefunde_tabelle_und_klasse.sql:116` |
| `zeitbefunde_tag_idx` | `zeitbefunde` | `supabase/migrations/20260929011000_zeitbefunde_tabelle_und_klasse.sql:118` |
| `ziele_rolle_idx` | `ziele` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:782` |
| `ziele_status_idx` | `ziele` | `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:783` |
| `zuweisungen_mitarbeiter_idx` | `zuweisungen` | `supabase/migrations/20260717000002_tables_kern.sql:209` |
| `zuweisungen_schicht_idx` | `zuweisungen` | `supabase/migrations/20260717000002_tables_kern.sql:210` |

## 10. ATTENDU-APRÈS-TRAIN-11 — **périmé au 25.10, conservé comme trace**

> ⚠ **RECALAGE 25.10 — NE PLUS LIRE CETTE SECTION COMME UN ATTENDU.** Elle décrit
> l'état du 24.10, quand le train 11 était dehors. Le §0 bis la remplace :
> **§10.1 est POSÉ** (sous le numéro `20261024230000`, pas `20261024120000`), et
> **§10.2 ne l'est toujours pas** — ce qui en fait une dette, plus une attente.
> §10.3 (le fichier jumeau-seulement) est **inchangé et toujours valable**.
> On la garde telle quelle : c'est la trace de ce qui était attendu, et c'est elle
> qui permet de dire lequel des deux est arrivé.

### 10.1 `20261024120000_t11_divergenz_gezielt_aufheben.sql` — `origin/t11-divergenz-orphelines`

> **POSÉ depuis le train 12** (commit `f896dd40`), renuméroté `20261024230000`. Les
> objets ci-dessous sont désormais **attendus présents** : voir §0 bis.

Fichier écrit, jamais appliqué (son propre en-tête le dit, l. 46-48). Il pose :

| objet | nature | source `t11-divergenz-orphelines` |
|---|---|---|
| `divergenz_marken.quelle` | colonne `text` (`add column if not exists`) | `supabase/migrations/20261024120000_t11_divergenz_gezielt_aufheben.sql:55` |
| `divergenz_marken_offen_quelle_idx` | index partiel sur les marques ouvertes | `…t11_divergenz_gezielt_aufheben.sql:61` |
| `divergenz_setzen(text,text,text,jsonb,jsonb)` | **supprimée** puis recréée (signature changée) | `…:74` (drop) / `…:76` (create) |
| `divergenz_marke_aufheben(uuid,text,text)` | RPC neuve — lève UNE marque par son id | `…:109` |
| `divergenz_quelle_aufheben(text,text,text)` | RPC neuve — lève les marques d'UNE source, source vide refusée | `…:143` |
| `divergenz_aufheben(text,text)` | **supprimée** (l'ancienne forme à 2 arguments) | `…:192` |
| `divergenz_aufheben(text,text,integer)` | recréée bornée — il faut dire COMBIEN de marques on croit lever | `…:194` |

Il ne lève aucune marque et ne touche aucune ligne. **Les seize marques ouvertes de**
**production restent ouvertes**, et leur `quelle` reste nulle : elles sont nées avant la colonne.

⚠ Cette branche **ne porte pas** les deux migrations du 24.10 déjà posées — elle a été
tirée avant elles. La fonte du train 11 doit les retrouver, et trancher la collision
de version signalée au §1.

### 10.2 Le SQL Q5 « teamleiter » — ÉCRIT NULLE PART À CETTE HEURE

> **TOUJOURS VRAI AU 25.10, APRÈS LES TRAINS 11 ET 12.** Balayage des 156 migrations de
> `origin/pose-train12` : aucune n'insère `('material','teamleiter')`. Le tableau
> « après train 11 » ci-dessous (**176 / 18**) **n'est donc pas arrivé** : les comptes
> restent **175 / 17**. Ce n'est plus une attente, c'est une dette de pose — §0 bis.

**Constat, et c'est le seul point où je ne peux pas citer de source :** aucun fichier
`.sql` nommant `teamleiter` n'existe en dehors de celui **déjà posé**
(`20261024120000_sim5_teamleiter_nur_lesen_standard.sql`) — balayage des **433 branches
distantes** du dépôt, le 24.10. Le RENDU de `origin/t11-decisions` le dit lui-même :
« **Aucun SQL** : la migration Q5 du lot teamleiter part chez POSE, pas chez moi »
(`RENDU.md:498` sur `origin/t11-decisions`).

**Ce que les sources permettent quand même d'attendre**, parce que le code l'a déjà
tranché et que la matrice serveur doit dire la même chose que `roles.js`
(« la porte écran n'est pas la porte réseau », n°403) :

| décision | côté code, posé | conséquence SQL attendue |
|---|---|---|
| **Q1** — `material` rendu au Teamleiter (`MATERIAL_SCHREIBT` le nomme, `src/lib/roles.js` sur `origin/t11-decisions`) | FAIT, commit `12b30f83e` | `insert into public.app_state_bereich_standard (bereich, drole) values ('material','teamleiter') on conflict do nothing;` — **la ligne que le `delete` du 24.10 vient de retirer** (`…20261024120000_sim5_teamleiter_nur_lesen_standard.sql:35`) |
| **Q5 / Q3 re-visée** — « inclut le Lohn », **en LECTURE seule** (`DISPO_ALLOW.teamleiter` gagne `lohnauto, lohnmonat, lohn`, `src/lib/roles.js:269` sur `origin/t11-decisions`) | FAIT, commit `800273a81` | **aucune ligne d'écriture** : la lecture vit dans les vues, pas dans `app_state_bereich_standard`. Les 5 domaines d'écriture de la paie (`lohn, lohn_abzuege, lohn_export, abschluss, buero`) **doivent rester fermés** au teamleiter |

Forme de référence pour l'`insert` : `supabase/migrations/20261018110000_train4_lnb_in_sakra_standard.sql:16`
et `supabase/migrations/20261023001500_sim5_o6_nachfassen_in_der_rechtematrix.sql:45`.

**Compte de la matrice `app_state_bereich_standard`**, calculé sur les 5 migrations qui l'écrivent
(`20261016090000:222`, `20261018110000:16` et `:37`, `20261022233000`, `20261023001500:45`, `20261024120000:35`) :

| | aujourd'hui | après train 11 |
|---|---:|---:|
| lignes totales | **175** | **176** (+ `material/teamleiter`) |
| lignes `drole='teamleiter'` | **17** | **18** |

Les 17 d'aujourd'hui : `antraege, dateien, dokumentation, durchfuehrung, entscheidung,
entscheidung_vorschlag, erfahrung, kette, ln_anforderung, meldungen, nichtkonformitaet,
nichtkonformitaet_abschluss, nichtkonformitaet_massnahme, nichtkonformitaet_melden,
qm_freigabe, sakra, zeitbefund`.

### 10.3 Le fichier jumeau-seulement

`supabase/nur-staging/20260924150000_be_schluss_photo_der_tabellen.sql` n'est PAS dans
`supabase/migrations/` : il est attendu **au jumeau et pas en production**. Une sonde qui
trouve son effet en production signale une pose croisée.

