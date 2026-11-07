-- =============================================================================
-- kv_paritaet_lesen v2 (A.sante, santé prod T2 « oeuy ») — LA PARITÉ DE LA TABLE
-- QUE L'APPLICATION RELIT, POUR LES DOMAINES LUS EN FORME COMMUNE (kv4).
-- =============================================================================
-- CONSTAT : bestaetigungen est relu depuis les tables (read_from = tables, porte
--  kv_tabellen_lesen → bestaetigung_kv_eintraege). Or sa fonction du registre
--  kvs_bestaetigungen_paritaet compare state:conf2 à wochen_bestaetigungen
--  (l'ancien miroir en colonnes) et ne rend pas « abweichend ». Un écart dans
--  bestaetigung_kv_eintraege, la table réellement lue, restait donc INVISIBLE
--  par kv_paritaet_lesen (20261107100200). 20261027080000 le dit : « la parité
--  EXACTE de la forme commune, lese-schalter.mjs la calcule depuis
--  kv_lese_quellen (kv4_paritaet, par clé) ».
-- WAS : même porte, même forme de sortie, mêmes droits. Pour chaque domaine :
--  · s'il a une source de lecture en forme commune (kv_lese_quellen, zeilen =
--    'kv4'), ses comptes sont ceux de kv4_paritaet(spiegel, tabelle, spec,
--    schluessel, praefix) — exactement le geste « spiegelparitaet » de
--    scripts/w4/lese-schalter.mjs ;
--  · sinon, ceux de sa fonction du registre kv_spiegel_quellen, comme en v1.
--  Les domaines des deux registres sont rendus (bestaetigungen_v1, state:conf,
--  n'existe qu'en lecture). Les 5 clés entières seulement ; une erreur → { fehler }.
--  Pour la plupart des domaines kv4, la fonction du registre appelle déjà
--  kv4_paritaet avec les mêmes arguments : les nombres ne changent pas. Ils
--  changent là où le registre mesurait un ancien miroir (bestaetigungen…).
-- DROITS : inchangés (revoke de public, anon, authenticated, service_role ; grant
--  au seul supabase_read_only_user, confirmé par A).
-- NICHT GEÄNDERT : aucune fonction de parité, aucun registre, aucune donnée ;
--  aucun objet de droits-fuites.
-- NUMÉRO : 20261107100300, confirmé par A (bus 20261107T204819Z-A-B_trig-ew4f) ;
--  20261107100200 est posée en prod (1/1).
-- REJOUABLE : create or replace. ROLLBACK : rejouer 20261107100200.
-- Banc : src/__tests__/srv-app-state-declencheurs/kv-paritaet-lesen-pglite.test.js
-- =============================================================================

create or replace function public.kv_paritaet_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  q     record;
  x     jsonb;
  ein   jsonb;
  aus   jsonb := '{}'::jsonb;
  k     text;
begin
  for q in
    select d.domaene, s.paritaet, l.spiegel, l.tabelle, l.spec, l.schluessel, l.praefix, (l.domaene is not null) lese
      from (select domaene from public.kv_spiegel_quellen
            union select domaene from public.kv_lese_quellen where zeilen = 'kv4') d
      left join public.kv_spiegel_quellen s on s.domaene = d.domaene
      left join public.kv_lese_quellen l on l.domaene = d.domaene and l.zeilen = 'kv4'
     order by d.domaene
  loop
    begin
      if q.lese then
        x := public.kv4_paritaet(q.spiegel, q.tabelle, q.spec, q.schluessel, q.praefix);
      else
        if to_regprocedure('public.' || quote_ident(q.paritaet) || '()') is null then
          raise exception using errcode = '42883';
        end if;
        execute format('select public.%I()', q.paritaet) into x;
      end if;
      ein := '{}'::jsonb;
      foreach k in array array['kv', 'tabelle', 'fehlt', 'ueberzaehlig', 'abweichend'] loop
        if jsonb_typeof(x -> k) = 'number' then
          ein := ein || jsonb_build_object(k, trunc((x ->> k)::numeric)::bigint);
        end if;
      end loop;
    exception when others then
      ein := jsonb_build_object('fehler', sqlstate);
    end;
    aus := aus || jsonb_build_object(q.domaene, ein);
  end loop;
  return aus;
end;
$$;

revoke all on function public.kv_paritaet_lesen() from public, anon, authenticated, service_role;

do $do$
declare
  v_rolle constant text := 'supabase_read_only_user';
begin
  if exists (select 1 from pg_roles where rolname = v_rolle) then
    execute format('grant execute on function public.kv_paritaet_lesen() to %I', v_rolle);
  end if;
end
$do$;
