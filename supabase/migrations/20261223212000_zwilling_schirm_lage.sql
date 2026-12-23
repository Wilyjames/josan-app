-- =============================================================================
-- 20261223212000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — UNE LECTURE POUR AFFICHER LA LAGE (S5).
-- Mesuré sur la tête réunie (base inventée) : 135 demandes et 13,7 Mo à l'ouverture chez la direction. La nouvelle Lage n'en attend que trois :
--   fakten : la file du serveur, même forme et mêmes droits que zwilling_fakten_lesen, mais LECTURE SEULE : le Netz et les événements ne sont pas recopiés
--            avant, et un fait n'est pas marqué « vu ». La lecture d'aujourd'hui, faite après l'affichage, continue de le faire ;
--   konto  : josan_konto_lesen (S5, 20261223360000) ; pas encore posée : null, « aus » ;
--   direkt : le dernier FAELLE et DRAN de ce compte (20261223207000).
-- Une partie fermée ou tombée = null, nommée dans nicht_gelesen. STABLE, aucun droit de plus.
-- Inverse : supabase/rollback/20261223212000_zwilling_schirm_lage_inverse.sql
-- =============================================================================
create or replace function public.zwilling_schirm_fakten()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_zustand_garde();
  meine text[] := public.zwilling_verteil_profile(ich);
  vertr text[] := coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(public.zwilling_vertreten_von(ich, (now() at time zone 'Europe/Berlin')::date)) e), '{}'::text[]);
begin
  return (
    with sicht as (
      select z.*, (select k.profile from public.zwilling_katalog k where k.id = z.katalog_id) kp from public.zwilling_fakten z
       where z.offen and (z.quelle in ('netz', 'ereignis') or z.letzte_am > now() - interval '24 hours')
    ), meins as (
      select s.* from sicht s
       where (s.inhaber && meine) or (not s.geschuetzt and s.inhaber && vertr) or (not s.geschuetzt and s.kp is not null and public.zwilling_zeile_profile(s.kp) && (meine || vertr))
    )
    select jsonb_build_object('fakten', coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'quelle', m.quelle, 'herkunft', m.herkunft, 'regel', m.regel, 'katalog_id', m.katalog_id,
             'objekt_art', m.objekt_art, 'objekt_ref', m.objekt_ref, 'titel', m.titel, 'daten', m.daten, 'frist', m.frist, 'schwere', m.schwere,
             'erste_am', m.erste_am, 'letzte_am', m.letzte_am, 'wirkung_am', m.wirkung_am, 'gemeldet_am', m.gemeldet_am,
             'neu', not exists (select 1 from public.zwilling_fakt_klingel g where g.fakt_id = m.id and g.profil_id = ich),
             'fuer_mich', (m.inhaber && meine) or (m.kp is not null and public.zwilling_zeile_profile(m.kp) && meine)) order by m.frist nulls last, m.erste_am), '[]'::jsonb),
           'ich', to_jsonb(meine), 'vertreten', to_jsonb(vertr), 'gelesen_am', now()) from meins m);
end;
$$;
revoke all on function public.zwilling_schirm_fakten() from public, anon, authenticated;
grant execute on function public.zwilling_schirm_fakten() to service_role;

create or replace function public.zwilling_schirm_lage_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_t jsonb := '{}'::jsonb;
  v_n jsonb := '[]'::jsonb;
  v_k jsonb;
begin
  begin
    v_t := v_t || jsonb_build_object('fakten', public.zwilling_schirm_fakten());
  exception when others then
    v_t := v_t || jsonb_build_object('fakten', null); v_n := v_n || public.zwilling_schirm_weil('fakten', sqlstate);
  end;
  begin
    if to_regprocedure('public.josan_konto_lesen()') is null then raise exception 'josan_konto_lesen fehlt' using errcode = '55000'; end if;
    execute 'select public.josan_konto_lesen()' into v_k;   -- la migration de S5 peut venir après celle-ci
    v_t := v_t || jsonb_build_object('konto', v_k);
  exception when others then
    v_t := v_t || jsonb_build_object('konto', null); v_n := v_n || public.zwilling_schirm_weil('konto', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('direkt', coalesce(public.zwilling_neu_berechnet_lesen(), jsonb_build_object('inhalt', null, 'gelesen', null)));
  exception when others then
    v_t := v_t || jsonb_build_object('direkt', null); v_n := v_n || public.zwilling_schirm_weil('direkt', sqlstate);
  end;
  return jsonb_build_object('form', 1, 'schirm', 'lage', 'tag', (now() at time zone 'Europe/Berlin')::date, 'gelesen_am', now(),
    'ich', jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(ich)), 'leitung', public.zwilling_regler_leitung(ich)),
    'teile', v_t, 'nicht_gelesen', v_n);
end;
$$;
revoke all on function public.zwilling_schirm_lage_lesen() from public, anon;
grant execute on function public.zwilling_schirm_lage_lesen() to authenticated, service_role;
