-- =============================================================================
-- 20261222125300 · C2-VITESSE-SERVEUR P7 (22.12.2026, compte 2, priorité COORD2 : netz_zwilling_verlauf) — LES ABSENCES LUES UNE FOIS.
-- Clé NEUVE read_from["perf:abwesenheit_einmal_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-abwesenheit-einmal-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod.
--
-- CONSTAT : buero_abwesend_am(personne, jour) appelle zwilling_abwesenheit_zeitraeume(), qui relit et décompose TOUT state:antraege à
--   chaque appel. netz_zwilling_verlauf(28) la demande ≈ 800 fois (17 fonctions × 29 jours × titulaires et remplaçants).
-- CE QUI CHANGE sous la clé : les périodes de zwilling_abwesenheit_zeitraeume() (la même fonction, appelée telle quelle) sont rangées
--   UNE fois par instruction, par compte, dans une variable LOCALE à la transaction. Le schéma des caches déjà en place
--   (netz_motor_schutz 20261214121000) : l'empreinte = statement_timestamp, l'appelant, et les compteurs d'écriture de la transaction
--   sur les 4 tables que la règle lit (app_config, app_state, profiles, mitarbeiter) ; une écriture → relu.
--   Fenêtre du Tagesbericht et statut du jour : lus à chaque appel, comme hier. Aucun motif d'absence n'est rangé (jours seuls).
-- AUS : le corps de 20261217200400, plus la ligne d'aiguillage.
-- ROLLBACK : supabase/rollback/20261222125300_perf_abwesenheit_einmal_1222_inverse.sql (corps de 20261217200400 à l'octet).
-- BANC : src/__tests__/c2-vitesse-serveur-1222/abwesenheit-einmal-1222-pglite.test.js
-- =============================================================================

create or replace function public.perf_abwesenheit_einmal_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:abwesenheit_einmal_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_abwesenheit_einmal_1222_an() from public, anon, authenticated;
grant execute on function public.perf_abwesenheit_einmal_1222_an() to service_role;

-- l'empreinte de l'instruction : tant qu'elle ne change pas, rien de ce que la règle lit n'a été écrit par cette transaction
create or replace function public.abwesenheit_stempel_1222()
returns text language sql stable security definer set search_path = '' as $$
  select statement_timestamp()::text || '|' || coalesce(auth.uid()::text, '') || '|' || (
    select string_agg(coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t) + pg_catalog.pg_stat_get_xact_tuples_updated(t) + pg_catalog.pg_stat_get_xact_tuples_deleted(t), 0)::text, ',' order by o)
      from unnest(array[to_regclass('public.app_config'), to_regclass('public.app_state'), to_regclass('public.profiles'), to_regclass('public.mitarbeiter')]) with ordinality u(t, o));
$$;
revoke all on function public.abwesenheit_stempel_1222() from public, anon, authenticated;
grant execute on function public.abwesenheit_stempel_1222() to service_role;

-- la clé, lue une fois par instruction
create or replace function public.abwesenheit_einmal_1222_tx()
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_st text := public.abwesenheit_stempel_1222();
  v_c text := coalesce(current_setting('josan.abw_1222_an', true), '');
  v_an boolean;
begin
  if split_part(v_c, '#', 1) = v_st then return split_part(v_c, '#', 2) = 't'; end if;
  v_an := public.perf_abwesenheit_einmal_1222_an();
  perform set_config('josan.abw_1222_an', v_st || '#' || case when v_an then 't' else 'f' end, true);
  return v_an;
end;
$$;
revoke all on function public.abwesenheit_einmal_1222_tx() from public, anon, authenticated;
grant execute on function public.abwesenheit_einmal_1222_tx() to service_role;

-- « une période approuvée couvre-t-elle ce jour ? » = exists (zwilling_abwesenheit_zeitraeume() z where konto, von <= tag, bis >= tag)
create or replace function public.abwesenheit_deckt_1222(p_uid uuid, p_tag date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_st text := public.abwesenheit_stempel_1222();
  v_c text;
begin
  if current_setting('josan.abw_1222', true) is distinct from v_st then
    -- la fonction d'hier, telle quelle (même refus 42501 pour un compte inactif : rien n'est alors rangé)
    perform set_config('josan.abw_1222_' || replace(x.konto::text, '-', ''), v_st || '#' || x.m, true)
      from (select z.konto, range_agg(daterange(z.von, z.bis, '[]'))::text m from public.zwilling_abwesenheit_zeitraeume() z group by z.konto) x;
    perform set_config('josan.abw_1222', v_st, true);
  end if;
  v_c := coalesce(current_setting('josan.abw_1222_' || replace(p_uid::text, '-', ''), true), '');
  if split_part(v_c, '#', 1) is distinct from v_st then return false; end if;   -- aucune période pour ce compte
  return p_tag <@ split_part(v_c, '#', 2)::datemultirange;
end;
$$;
revoke all on function public.abwesenheit_deckt_1222(uuid, date) from public, anon, authenticated;
grant execute on function public.abwesenheit_deckt_1222(uuid, date) to service_role;

create or replace function public.buero_abwesend_am(p_uid uuid, p_tag date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if p_uid is null or p_tag is null then return false; end if;
  if to_regclass('public.tagesbericht_fenster') is not null
     and exists (select 1 from public.tagesbericht_fenster f
                  where f.profil_id = p_uid and f.archiviert_am is null
                    and f.von <= p_tag and (f.bis is null or f.bis >= p_tag)) then
    return true;
  end if;
  if to_regclass('public.tagesbericht_tage') is not null
     and exists (select 1 from public.tagesbericht_tage g
                  where g.profil_id = p_uid and g.datum = p_tag and g.archiviert_am is null
                    and g.status in ('urlaub', 'krank', 'frei')) then
    return true;
  end if;
  if public.abwesenheit_einmal_1222_tx() then return public.abwesenheit_deckt_1222(p_uid, p_tag); end if;   -- C2-VITESSE-SERVEUR 1222 : les périodes lues une fois par instruction
  return exists (select 1 from public.zwilling_abwesenheit_zeitraeume() z
                  where z.konto = p_uid and z.von <= p_tag and z.bis >= p_tag);
end;
$$;
revoke all on function public.buero_abwesend_am(uuid, date) from public, anon, authenticated;
grant execute on function public.buero_abwesend_am(uuid, date) to service_role;
