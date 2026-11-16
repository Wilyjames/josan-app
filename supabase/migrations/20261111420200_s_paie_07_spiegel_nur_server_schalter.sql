-- =============================================================================
-- M2.s-paie · S-PAIE-07 (11.11.2026) — les tables MIROIR de la paie et du temps
-- ne s'écrivent plus en REST. DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- ist_zeiten (miroir de state:ist), zeitbefunde (state:zeitbefunde),
-- lohn_klaerungsfaelle (state:lohnklaerung) sont remplies par le serveur :
-- kvs_ist / kvs_zeitbefunde / kvs_lohnklaerung (SECURITY DEFINER, appelées par
-- kv_spiegel_trg), reprise_*, mitarbeiter_umbenennen. Aucun code de l'app, ni
-- fonction edge, ni script ne les écrit (recherche src/, supabase/functions/,
-- scripts/ : vide). Mais leurs policies ouvrent l'écriture directe (relevé de
-- M2.s-droits, 11.11 09:16Z, rejoué ici) :
--   · ist_zeiten : ALL pour durchfuehrung.write (master, chefin, teamleiter,
--     einsatzleiter) — DELETE compris ; INSERT/UPDATE de ses propres lignes
--     pour le Mitarbeiter (ist_zeiten_eigene*) ;
--   · zeitbefunde : ALL pour zeitbefund.write — DELETE compris ;
--   · lohn_klaerungsfaelle : INSERT / UPDATE pour lohn.write.
-- Une écriture directe fait diverger le miroir de la valeur KV SANS BRUIT, et
-- ce miroir est LU : kvl_zeilen / kvl_quelle_sql (lecture « depuis les
-- tables » quand read_from le dit), app_state_ist_quell_person (la personne
-- d'une case pour la garde de state:ist). Un Mitarbeiter qui écrit sa ligne
-- ist_zeiten passe à côté de la garde trg_15z (Prüfung, « ok »). Et un DELETE
-- d'une ligne de temps est une suppression de donnée de paie.
--
-- CORRECTION : trois policies RESTRICTIVE par table (INSERT, UPDATE, DELETE)
-- qui demandent s_paie_spiegel_rest_offen(). Les écritures du serveur ne
-- passent pas par la RLS (fonctions SECURITY DEFINER du propriétaire des
-- tables) : elles continuent. La LECTURE (SELECT) n'est pas touchée.
-- INTERRUPTEUR read_from.paie_spiegel_nur_server = 'ein' (absent = AUS =
-- avant, mot pour mot : la fonction rend vrai, les policies restrictives
-- laissent tout passer). C'est un droit d'écriture RETIRÉ : décision du
-- propriétaire, A bascule après preuve en staging.
-- Fiche : docs/schalter/paie-spiegel-nur-server.md.
-- Banc : src/__tests__/m2-s-paie/s-paie-07-spiegel-nur-server-pglite.test.js.
--
-- Idempotente (create or replace ; drop policy if exists). Aucune donnée touchée.
-- ROLLBACK : drop policy s_paie_07_* on les trois tables ; drop function
--            public.s_paie_spiegel_rest_offen().
-- =============================================================================
create or replace function public.s_paie_spiegel_rest_offen()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $fn$
  select coalesce((select c.value ->> 'paie_spiegel_nur_server' from public.app_config c
                    where c.key = 'read_from'), '') <> 'ein';
$fn$;
revoke all on function public.s_paie_spiegel_rest_offen() from public, anon;
grant execute on function public.s_paie_spiegel_rest_offen() to authenticated;

do $do$
declare
  t text;
begin
  foreach t in array array['ist_zeiten', 'zeitbefunde', 'lohn_klaerungsfaelle'] loop
    if to_regclass('public.' || t) is null then
      raise notice 'S-PAIE-07 : table % absente, sautée', t;
      continue;
    end if;
    execute format('drop policy if exists s_paie_07_ins on public.%I', t);
    execute format('drop policy if exists s_paie_07_upd on public.%I', t);
    execute format('drop policy if exists s_paie_07_del on public.%I', t);
    execute format('create policy s_paie_07_ins on public.%I as restrictive for insert to authenticated
                      with check ((select public.s_paie_spiegel_rest_offen()))', t);
    execute format('create policy s_paie_07_upd on public.%I as restrictive for update to authenticated
                      using ((select public.s_paie_spiegel_rest_offen()))
                      with check ((select public.s_paie_spiegel_rest_offen()))', t);
    execute format('create policy s_paie_07_del on public.%I as restrictive for delete to authenticated
                      using ((select public.s_paie_spiegel_rest_offen()))', t);
  end loop;
end
$do$;
