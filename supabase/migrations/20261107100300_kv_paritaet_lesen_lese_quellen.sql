-- =============================================================================
-- kv_paritaet_lesen v2 (A.sante, santé prod T2 « oeuy ») — bestaetigungen : LA
-- PARITÉ DE LA TABLE QUE L'APPLICATION RELIT ; tous les autres domaines : v1.
-- =============================================================================
-- CONSTAT : bestaetigungen est relu depuis les tables (read_from = tables, porte
--  kv_tabellen_lesen → bestaetigung_kv_eintraege). Or sa fonction du registre
--  kvs_bestaetigungen_paritaet compare state:conf2 à wochen_bestaetigungen
--  (l'ancien miroir en colonnes) et ne rend pas « abweichend ». Un écart dans
--  bestaetigung_kv_eintraege, la table réellement lue, restait donc INVISIBLE
--  par kv_paritaet_lesen (20261107100200).
-- WAS (option b, verdict C.rel-trig 20261107T211335Z-ajjs, M1) : même porte, même
--  forme de sortie, mêmes droits. La boucle est celle de la v1 (une ligne par
--  domaine du registre kv_spiegel_quellen, sa fonction de parité), sauf pour LE
--  SEUL domaine bestaetigungen, s'il a une source de lecture en forme commune
--  (kv_lese_quellen, zeilen = 'kv4') :
--  · « bestaetigungen » = kv4_paritaet(spiegel, tabelle, spec, schluessel,
--    praefix) de cette source — le geste « spiegelparitaet » de
--    scripts/w4/lese-schalter.mjs ;
--  · « bestaetigungen_spiegel » = sa fonction du registre (kvs_bestaetigungen_
--    paritaet, conf2 ↔ wochen_bestaetigungen), qui reste donc visible.
--  Les autres domaines qui ont aussi une lecture kv4 (lohnsaetze, monatsabschluss,
--  kaskaden, material, …) gardent la parité de LEUR MIROIR, comme en v1 : un
--  écart dans lohn_stundensaetze reste visible. Les domaines qui n'existent qu'en
--  lecture (bestaetigungen_v1) ne sont pas rendus, comme en v1.
--  Les 5 clés entières seulement ; une erreur → { fehler } (par entrée).
-- DROITS : inchangés (revoke de public, anon, authenticated, service_role ; grant
--  au seul supabase_read_only_user, confirmé par A).
-- NICHT GEÄNDERT : aucune fonction de parité, aucun registre, aucune donnée ;
--  aucun objet de droits-fuites ; 20261107100200 non modifiée.
-- NUMÉRO : 20261107100300, confirmé par A (bus 20261107T204819Z-A-B_trig-ew4f) ;
--  pas encore posée (seule 100200 l'est, 1/1) : corrigée sur place.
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
  m     text;
begin
  for q in
    select s.domaene, s.paritaet, l.spiegel, l.tabelle, l.spec, l.schluessel, l.praefix, (l.domaene is not null) lese
      from public.kv_spiegel_quellen s
      left join public.kv_lese_quellen l on l.domaene = s.domaene and l.zeilen = 'kv4'
                                        and s.domaene = 'bestaetigungen'
     order by s.domaene
  loop
    foreach m in array case when q.lese then array['lese', 'spiegel'] else array['spiegel'] end loop
      begin
        if m = 'lese' then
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
      aus := aus || jsonb_build_object(case when q.lese and m = 'spiegel' then q.domaene || '_spiegel' else q.domaene end, ein);
    end loop;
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
