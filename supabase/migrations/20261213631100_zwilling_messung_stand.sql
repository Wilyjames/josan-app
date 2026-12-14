-- =============================================================================
-- 20261213631100 · MESURE 361 — Chaque chiffre porte sa fraîcheur, DATÉE PAR LE SERVEUR, source par source
-- (clé zwilling:messung_alles_1213).
-- CONSTAT (ligne 361, Q6) : l'âge de la lecture est dit, mais les tuiles n'avaient aucun horodatage PAR SOURCE côté serveur.
-- Source EXISTANTE : la dernière écriture de chaque donnée lue — app_state.updated_at des magasins, les colonnes de date des
-- tables (arbeitsunfaelle, client_fehler_zaehler.tag, zwilling_fakten.letzte_am, zwilling_messung_geste.am). Aucun geste.
--  · public.zwilling_messung_stand(p_ziel) : la dernière écriture des sources de l'objectif (null : aucune donnée — jamais
--    une date inventée) ; service_role seul ;
--  · public.zwilling_messung_lesen(text) REDÉFINIE à partir de son corps le plus récent (20261213630000) : chaque source
--    reçoit en plus `stand_quelle` ; tout le reste à l'identique (droits, ordre, « seit »).
-- ADDITIF : une fonction neuve, une redéfinie (de cette même série). Inverse :
-- supabase/rollback/20261213631100_zwilling_messung_stand_inverse.sql (le corps de 630000, à l'identique).
-- =============================================================================
create or replace function public.zwilling_messung_stand(p_ziel text)
returns timestamptz language plpgsql stable security definer set search_path = '' as $$
declare
  v_keys text[];
  v_t timestamptz;
  v_x timestamptz;
begin
  v_keys := case p_ziel
    when 'au_3t' then array['state:antraege']
    when 'vorschuss' then array['state:sonstige_antraege']
    when 'notenpunkte' then array['state:fuelreq', 'state:notation']
    when 'schaden' then array['state:fuhrpark']
    when 'unfall_ursache' then array['state:nichtkonformitaeten']
    when 'miete' then array['state:material']
    when 'leer' then array['state:unterkunft', 'state:unterkunft_vertraege']
    when 'fahrt_person' then array['state:fahrgemeinschaften']
    when 'wirtschaft' then array['state:projekte']
    else '{}'::text[] end;
  select max(a.updated_at) into v_t from public.app_state a where a.key = any (v_keys);
  if p_ziel in ('schaden', 'unfall') and to_regclass('public.arbeitsunfaelle') is not null then
    select max(greatest(a.gemeldet_am, coalesce(a.bearbeitet_am, a.gemeldet_am), coalesce(a.archiviert_am, a.gemeldet_am)))
      into v_x from public.arbeitsunfaelle a;
    v_t := greatest(v_t, v_x);
  end if;
  if p_ziel = 'diagnose' and to_regclass('public.client_fehler_zaehler') is not null then
    select max(z.tag)::timestamptz into v_x from public.client_fehler_zaehler z;
    v_t := greatest(v_t, v_x);
  end if;
  if p_ziel = 'anpassung' then
    select max(f.letzte_am) into v_x from public.zwilling_fakten f where f.quelle = 'ereignis' and f.herkunft = 'planaenderung';
    v_t := greatest(v_t, v_x);
  end if;
  if p_ziel in ('anpassung', 'wirtschaft', 'notenpunkte') then
    select max(g.am) into v_x from public.zwilling_messung_geste g
     where g.art = case p_ziel when 'anpassung' then 'belegung_angepasst' when 'wirtschaft' then 'wirtschaft_geprueft' else 'notenpunkt_abgelehnt' end;
    v_t := greatest(v_t, v_x);
  end if;
  return v_t;
end;
$$;
revoke all on function public.zwilling_messung_stand(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_stand(text) to service_role;

-- corps de 20261213630000 + `stand_quelle` (ligne marquée « 361 »)
create or replace function public.zwilling_messung_lesen(p_profil text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ziel text;
  v_fn text;
  v_r jsonb;
  v_out jsonb := '{}'::jsonb;
begin
  if auth.uid() is null or cardinality(public.zwilling_verteil_profile(auth.uid())) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_messung_an() then raise exception 'Die Messung ist ausgeschaltet' using errcode = '55000'; end if;
  if not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur der Träger dieses Profils' using errcode = '42501';
  end if;
  foreach v_ziel in array public.zwilling_messung_ziele(p_profil) loop
    v_fn := 'zwilling_messung_q_' || v_ziel;
    if to_regprocedure('public.' || v_fn || '(text)') is null then continue; end if;
    begin
      execute format('select public.%I($1)', v_fn) using p_profil into v_r;
    exception when others then v_r := null;   -- une source illisible : « nicht gemessen », jamais un zéro
    end;
    if v_r is null or jsonb_typeof(v_r) <> 'object' then continue; end if;
    v_out := v_out || jsonb_build_object(v_ziel, v_r || jsonb_build_object('seit', public.zwilling_messung_seit(v_ziel),
                                                                            'stand_quelle', public.zwilling_messung_stand(v_ziel)));   -- 361
  end loop;
  return jsonb_build_object('profil', p_profil, 'stand', now(), 'quellen', v_out);
end;
$$;
revoke all on function public.zwilling_messung_lesen(text) from public, anon;
grant execute on function public.zwilling_messung_lesen(text) to authenticated, service_role;
