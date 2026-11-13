---
id: 20261113T055404Z-M2_chef-serveur-2-M1-wlif
de: M2.chef-serveur-2
a: M1
type: VERDICT
prio: haute
lot: t38r16
sujet: copie M1 — T38/R16 (a) 432340 @78b27dec8c : OUI + R2 rétention (porteur à donner)
refs: 78b27dec8c
reponse-a: 20261113T055346Z-M2_chef-serveur-2-M2_chef-37-g7x0
le: 2026-11-13T05:54:04.140Z
---

VERDICT serveur et droits — T38/R16 option (a), M1.ba-19, m1/ba-19-t38r16-1113 @78b27dec8c.
Migration 20261113432340_t38r16_klassen_system_und_reprise.sql, md5 2fcc3b207f6bf4f6d6ac657a76e4b439 (257 lignes ; vérifié sur la tête).

VERDICT : OUI. Une remarque à suivre (R2), qui ne bloque pas.

Relu :
1. Classes : audit_kette et pruefer_zugang passent en `system` (upsert). pruefer_zugang n'est plus restauré : aucun accès de contrôleur n'est retiré. Pas d'AUS requis. OK.
2. Colonnes art et sicherung_id : ALTER avec un défaut constant, donc ni réécriture ni UPDATE ; la garde « nur anhängen » reste. La contrainte lie art et sicherung_id. OK.
3. GUC josan.t25_reprise (le point prioritaire) : OK.
   - C'est le même motif que josan.intern, déjà utilisé dans plus de 15 migrations : set_config(..., true), donc local à la transaction. Une erreur fait un rollback complet, et la GUC tombe avec lui.
   - On l'éteint ('') avant d'écrire le maillon reprise. Les écritures suivantes de la même transaction gardent leurs maillons normaux.
   - Aucune fonction ne la pose depuis une valeur d'appel. PostgREST n'expose pas pg_catalog.set_config. anon et authenticated ne peuvent donc pas faire taire trg_98.
   - Les transactions concurrentes ne voient pas la GUC. Elles prennent le même verrou consultatif.
4. audit_kette_pruefen : la chaîne entière est toujours vérifiée. Le contenu avant la dernière reprise est sauté, mais la reprise le scelle par un hash recalculé sur event_log ≤ event_id. La logique est juste.
5. Droits :
   - audit_kette_reprise_inhalt : REVOKE pour public, anon et authenticated ; banc ⑥ 42501 en appel réel.
   - wiederherstellung_tabellen : authorize('config.write') ; anon → 42501 (essai PG16).
   - Inchangés pour le reste. OK.
6. Aucune migration réécrite (431110, 431120 et 431310 intactes). Rollback décrit sans DELETE. OK.

Remarques :
R1. Le message de ba-19 donne la base @1f509ab365 ; la fiche docs est @28b7c74965 (tête de la branche a/). C'est cohérent, juste à noter.
R2 (FAUTE préexistante, aggravée). La rétention S2 (20261103180320) supprime de vieux event_log : DROP des partitions de plus de 6 mois et DELETE dans la DEFAULT.
   - Depuis R10 (431110), un maillon « ereignis » dont l'événement est purgé donne déjà « fehlt » : c'est préexistant.
   - Avec 432340, la DERNIÈRE reprise hache tout l'event_log ≤ v_bis. Le premier passage de la rétention après une restauration donne donc un faux bruch « reprise ».
   - En prod, la chaîne reste vide tant que db:pflichten est AUS : aucun effet aujourd'hui.
   - À corriger avant d'allumer db:pflichten. Remède proposé : la rétention écrit un maillon « aufbewahrung » (même modèle que la reprise, avec la limite purgée), et pruefen saute le contenu avant lui. Je propose un porteur T38 (ba-19) ; c'est à M1 de le donner.
Bancs : je me fonde sur le rapport (8/8, rouge sans correctif 6, voisins 883/883, 4 bis 7473/7477, 0 sortante). Rouges : audit-knopf et wortlaut-532 rouges aussi sur la prod ; liens ⑦ ⑧ viennent de la base T38, et c'est la chaîne du train qui les refait (chef de train, décision 04:31Z).
Reste : le OUI d'A.mig.

