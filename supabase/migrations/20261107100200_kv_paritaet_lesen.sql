-- =============================================================================
-- SRV-APP-STATE-DECLENCHEURS · lot A.sante (20261106T222215Z §1) — LA PARITÉ
-- KV ↔ TABLES LISIBLE PAR LA VOIE READ-ONLY, EN COMPTES SEULEMENT.
-- =============================================================================
-- CONSTAT (T1, 06.11 22:19Z) : 34 domaines du registre kv_spiegel_quellen ont
--  leur parité dans une fonction kvs_*_paritaet, révoquée pour public (par
--  exemple 20261027020700). La voie read-only de prod ne peut pas l'appeler (400).
--  28 d'entre eux sont relus des tables, dont la paie (ist, zeitbefunde,
--  lohnabschluss, lohnkonfig, lohnklaerung…). Une divergence y serait invisible.
-- WAS : UNE porte, public.kv_paritaet_lesen() → jsonb
--   { <domaene>: { kv, tabelle, fehlt, ueberzaehlig, abweichend } }
--  · pour chaque ligne du registre, la fonction de parité nommée est appelée dans
--    SON propre bloc ; une erreur donne { "fehler": <sqlstate> } (5 caractères,
--    jamais le message) ;
--  · on ne garde que celles des 5 clés que la fonction rend, et seulement si la
--    valeur est un NOMBRE (jsonb number), rendu en entier. Les autres clés (listes
--    d'exemples, objets par fiche, ids) ne sortent JAMAIS. Une clé absente de la
--    fonction est absente de la sortie (fuhrpark n'a pas « tabelle », etc.) ;
--  · le nom de la fonction vient du registre, dont la colonne est contrainte à
--    ^kvs_[a-z0-9_]{1,50}$ ; il est cité par %I et vérifié par to_regprocedure.
--  · stable, security definer, search_path = public, pg_temp.
-- DROITS : revoke de public, anon, authenticated, service_role ; grant execute au
--  SEUL rôle de la voie read-only (constante v_rolle ci-dessous ; si le rôle
--  n'existe pas, aucun grant). Décision §0 : une seule porte qui ne rend que des
--  comptes, plutôt que d'ouvrir 121 fonctions (« lecture prod = comptages »).
-- RÔLE : supabase_read_only_user, CONFIRMÉ par A (select current_user par
--  lancer-ro, prod lecture seule, 06.11 22:47Z, bus 20261106T224550Z-A-B_trig-so3o).
-- NICHT GEÄNDERT : aucune fonction de parité, aucun registre, aucun déclencheur,
--  aucune donnée ; aucun objet de droits-fuites.
-- REJOUABLE : create or replace ; revoke/grant idempotents.
-- ROLLBACK : drop function if exists public.kv_paritaet_lesen();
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
  for q in select domaene, paritaet from public.kv_spiegel_quellen order by domaene loop
    begin
      if to_regprocedure('public.' || quote_ident(q.paritaet) || '()') is null then
        raise exception using errcode = '42883';
      end if;
      execute format('select public.%I()', q.paritaet) into x;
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
