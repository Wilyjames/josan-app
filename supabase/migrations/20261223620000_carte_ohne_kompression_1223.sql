-- =============================================================================
-- 20261223620000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2) — LA CARTE DES CLÉS SE LIT SANS DÉCOMPRESSION.
-- ÉCRITE SEULEMENT : COORD2 la pose.
--
-- CONSTAT : presque chaque fonction du serveur lit public.app_config (key = 'read_from') par « value ->> 'clé' », souvent une fois
--   par LIGNE traitée (déclencheurs, juges). La carte porte 2 337 clés : 87 Ko de jsonb, gardés COMPRIMÉS (pglz, 31 Ko) hors de la
--   ligne. Postgres décompresse donc 87 Ko à CHAQUE lecture d'UNE clé : 0,16 ms au banc, 2 000 lectures = 319 ms.
-- CORRECTIF : la colonne value de app_config est gardée NON comprimée (STORAGE EXTERNAL) et la ligne read_from est réécrite une fois
--   sous cette forme. 2 000 lectures = 47 ms. Coût : 56 Ko de disque de plus.
-- CE QUI NE CHANGE PAS : la valeur (le jsonb est comparé avant et après, la migration s'arrête s'il diffère), geaendert_am,
--   geaendert_von, le journal (les déclencheurs de la table sont coupés pour cette seule réécriture, dans la même transaction, puis
--   remis chacun dans son état d'avant), les droits, la RLS, les fonctions, l'app. Une écriture normale de la carte garde ensuite la
--   nouvelle forme d'elle-même.
-- VERROU : app_config est fermée quelques millisecondes ; lock_timeout 5 s : si elle est prise, rien n'est posé, on relance.
-- ROLLBACK : supabase/rollback/20261223620000_carte_ohne_kompression_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell-1223/carte-ohne-kompression-pglite.test.js
-- =============================================================================
do $srv2$
declare
  v_alt jsonb;
  v_trg record;
  v_timeout text := current_setting('lock_timeout');
begin
  perform set_config('lock_timeout', '5s', true);
  lock table public.app_config in access exclusive mode;
  alter table public.app_config alter column value set storage external;
  select value into v_alt from public.app_config where key = 'read_from';
  if found then
    create temp table srv2_trg_620000 on commit drop as
      select tgname, tgenabled from pg_catalog.pg_trigger where tgrelid = 'public.app_config'::regclass and not tgisinternal and tgenabled <> 'D';
    for v_trg in select * from srv2_trg_620000 loop execute format('alter table public.app_config disable trigger %I', v_trg.tgname); end loop;
    update public.app_config set value = (value::text)::jsonb where key = 'read_from';
    for v_trg in select * from srv2_trg_620000 loop
      execute format('alter table public.app_config enable %s trigger %I',
                     case v_trg.tgenabled when 'A' then 'always' when 'R' then 'replica' else '' end, v_trg.tgname);
    end loop;
    drop table srv2_trg_620000;
    if (select value from public.app_config where key = 'read_from') is distinct from v_alt then
      raise exception '20261223620000 : la carte a changé pendant la réécriture, rien n''est posé';
    end if;
  end if;
  perform set_config('lock_timeout', v_timeout, true);
end
$srv2$;
