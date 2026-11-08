-- =============================================================================
-- HYGIÈNE BASE · C — MESURE AVANT / APRÈS 20261106150330, SUR LE STAGING SEULEMENT.
-- À jouer par le coordinateur, rôle postgres, DEUX fois : avant la pose de
-- 150330, puis après. Chaque bloc est dans begin … rollback : RIEN n'est écrit
-- (la réécriture garde la même valeur et la même version, puis elle est annulée ;
-- les files pg_net et pg_notify d'une transaction annulée partent avec elle).
--
-- CE QU'ON LIT dans chaque plan :
--  · « Buffers: … temp read=… written=… » : les blocs temporaires (le but) ;
--  · les lignes « Trigger trg_39_eventlog_stand_* : time=… calls=… » ;
--    après la pose : trg_39z_eventlog_stand_nach calls=1, et AUCUN trg_39_*_neu/_upd
--    pour une autre clé (le WHEN filtre sans appel) ;
--  · « Execution Time ».
-- LIMITE : en postgres, sans JWT, les gardes de droits sortent tôt. Le PATCH réel
--  (rôle authenticated) fait plus de travail dans les gardes, mais la table de
--  transition ne dépend pas du rôle. C'est elle qu'on mesure.
-- =============================================================================

-- 0. Contexte (lecture) : 0 attendu après la pose, 3 avant.
select current_setting('work_mem') as work_mem,
       (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal) as declencheurs,
       (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal
          and (tgnewtable is not null or tgoldtable is not null)) as tables_de_transition,
       (select octet_length(value) from public.app_state where key = 'state:msgs') as octets_msgs,
       (select octet_length(value) from public.app_state where key = 'state:dokumente') as octets_dokumente;

-- 1. Une grosse clé ordinaire (≈ 0,48 Mo en prod).
begin;
explain (analyze, buffers, verbose off, costs off, timing on)
  update public.app_state set value = value, version = version where key = 'state:msgs';
rollback;

-- 2. La plus grosse clé (≈ 3,2 Mo en prod).
begin;
explain (analyze, buffers, verbose off, costs off, timing on)
  update public.app_state set value = value, version = version where key = 'state:dokumente';
rollback;

-- 3. Une petite clé (contrôle : le coût fixe des déclencheurs).
begin;
explain (analyze, buffers, verbose off, costs off, timing on)
  update public.app_state set value = value, version = version where key = 'state:sentinelle';
rollback;

-- 4. Une tranche du journal (contrôle d'équivalence : le compteur DOIT être recalculé
--    avant comme après ; la ligne « Trigger trg_39z_eventlog_stand_nach » apparaît après la pose).
begin;
explain (analyze, buffers, verbose off, costs off, timing on)
  update public.app_state set value = value, version = version where key = 'state:eventlog';
rollback;
