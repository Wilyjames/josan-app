# RENDU A.mig · sicherung-taeglich du 15.11 (ordre M4 dl16 01:19Z) — diagnostic + correctif 433820

## 1. Diagnostic (depuis le dépôt ; je ne lis pas la prod)
- Chaîne : cron `sicherung-taeglich` (01:17 UTC) → `sicherung_taeglich(date)` (432690) → `sicherung_tabellen_schreiben_intern(uuid)` → pour CHAQUE table betrieb/gemischt : `select jsonb_agg(to_jsonb(t))`. Une photo de table = UNE valeur jsonb dans `sicherung_tabellen.zeilen`.
- Limite : un jsonb ne dépasse jamais 268 435 455 octets. C'est le format, pas un réglage : rien à augmenter.
- event_log (partitionné par mois depuis 20260717000003, table mère photographiée en entier) a dépassé cette taille en jsonb. Toute la transaction est annulée, donc pas de ligne « taeglich » dans sicherungen. C'est cohérent avec le constat de M4.
- **Aussi cassé, même cause** :
  - (a) la photo MANUELLE `sicherung_tabellen_schreiben` (k4b, même boucle). Or `backup.js` exige une photo avant un Werksreset ou une restauration. Ces deux gestes sont donc refusés en prod aujourd'hui (le refus est voulu : pas de geste sans photo).
  - (b) l'export R2 `sicherung_export_buendel` (Worker), qui met TOUTES les tables dans UN jsonb : il dépasse la limite pour la même raison.
- Pas de perte de données : c'est seulement la sauvegarde qui manque depuis cette nuit. La dernière photo valable reste celle d'avant (date à lire, kit ⑤).

## 2. Lecture (à jouer par M6 : `REPO=<worktree> node outils/m4/kit-lecture-sql.mjs production travail/M6.a-mig/kit-sicherung-1115.sql`)
SELECT seuls (0 écriture, vérifié) :
- ① tailles des partitions d'event_log ;
- ② lignes par mois ;
- ③ taille jsonb par mois et plus grosse ligne ;
- ④ chaque table photographiée, triée par taille jsonb : c'est le point (2) de M4, les tables qui approchent de la limite ;
- ⑤ photos existantes, place de sicherung_tabellen, taille de la base ;
- ⑥ les 5 derniers passages du cron.
③ et ④ lisent chaque ligne : les jouer une fois, hors des heures de travail.

## 3. Correctif proposé : migration 20261113433820 (NUMEROS inscrit 01:26Z)
Branche `m4/hotfix-sicherung-teile-1115@f323e8aa5e` sur le gel 39 (fe28c08b14), 1 commit, auteur M6.A.mig, E64 = 0. Fichiers : la migration, le banc, supabase/baseline/manifest-abweichungen.json.
- Une photo de table plus grande que la borne (64 Mo, le quart de la limite) est écrite EN PARTS dans une table neuve `sicherung_tabellen_teile` (classe system, RLS sans policy, fermée à anon et authenticated). La ligne mère porte zeilen = [], anzahl = total, teile = n.
- Sous la borne, la photo est EXACTEMENT la forme d'avant (banc ①). Le correctif est générique : toute table qui grossit est couverte, pas seulement event_log.
- Restauration (corps de 432340 + lignes « 433820 ») : remise part par part. Une photo dont une part manque est refusée (23514) AVANT de vider quoi que ce soit.
- Contrôle avant restauration (431310) : il lit les parts recollées. Vidage d'archive (432690) : il vide aussi les parts, par UPDATE. Export : il n'emporte pas la table des parts.
- 0 DELETE ajouté : le seul « delete from » du fichier est celui de la restauration de 432340, recopiée à l'identique (le banc le vérifie). 0 DROP, 0 TRUNCATE. Rien n'efface event_log : M4 proposait d'exclure ce que garde eventlog_archiv, mais exclure event_log de la photo, c'est le perdre à la restauration (elle le VIDE).
- Pas d'interrupteur : sous la borne, rien ne change ; les parts ne jouent que là où l'ancien code lève. **À valider par M4.**

## 4. Bancs (env -u VITE_SUPABASE_*, TZ=Europe/Berlin)
- `src/__tests__/a-mig-1115/sicherung-teile-pglite.test.js` : 9/9 vert. Sans 433820 : 7 rouges. La limite est reproduite en petit (borne 2 000 octets) :
  - ① forme d'avant à l'identique ;
  - ② parts bornées, rien de perdu ;
  - ③ cron idempotent ;
  - ④ restauration d'une photo en parts ;
  - ⑤ part manquante refusée avant de vider ;
  - ⑥ contrôle sur parts ;
  - ⑦ vidage des parts par UPDATE ;
  - ⑧ droits et export ;
  - ⑨ aucun DELETE ajouté.
- Voisins : t18 (5 fichiers), t25-1112, t38r16, wache1 (classes) : 10 fichiers, 73/73 vert ; dossier w4 entier + r357-reihenfolge + v10.be-schluss + wortlaut-477 + n458 + t25-client : 106 fichiers, 1976 verts + 1 « expected fail » déjà déclaré, 0 rouge.
- Manifeste : `db-manifest vergleich` = 0 écart (21 écarts inscrits sous ausstehend[20261113433820]).

## 5. À trancher par M4 (je ne pose rien)
1. Train : hotfix seul sur la prod (comme 433160 au gel 39), puis cascade 40 → 41 → 42 par les ASM ? Ma proposition : oui, au plus tôt. Chaque nuit sans photo est une nuit sans retour arrière.
2. Volume : chaque photo quotidienne copie event_log en entier ; 30 quotidiennes + 12 mensuelles sont gardées. Avec la taille lue au kit ①/③, la place peut monter à plusieurs Go. Options :
   - garder la règle ;
   - réduire les quotidiennes ;
   - faire une photo incrémentale des mois clos d'event_log (autre lot).
3. Export R2 (Worker) : même limite. Il faut un export par table et par part (fonction SQL neuve + scripts/sicherung/exportieren.mjs). Porteur à nommer (T18). Je peux écrire la part SQL.
4. Rôle sicherung_robot : statement_timeout de 10 min. Une photo d'event_log peut durer plus ; le cron n'a pas cette borne.
5. Ne PAS relancer le cron à la main (ordre respecté). Après la pose, le passage de 01:17Z dira si c'est réparé (ligne « taeglich » + cron.job_run_details).
