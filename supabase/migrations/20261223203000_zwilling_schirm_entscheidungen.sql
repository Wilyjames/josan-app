-- =============================================================================
-- 20261223203000 · Z5-SERVER (23.12.2026, compte 4) — « ENTSCHEIDUNGEN » EN UNE LECTURE : zwilling_schirm_entscheidungen_lesen(p_id, p_vor, p_anzahl)
-- Remplace pour l'écran neuf : zwilling_entscheidungen_lesen (200 dossiers entiers, 480 kB), zwilling_entscheidungen_meine (les mêmes une deuxième fois),
-- zwilling_entscheidung_messungen_lesen, zwilling_entscheidung_zweite_lesen. Une page de 30 dossiers, les ouverts d'abord ; p_vor = « erstellt_am » du dernier
-- dossier DÉCIDÉ déjà montré (page suivante) ; p_id = un seul dossier. Chaque dossier : la ligne d'aujourd'hui (v2_dossier_zeile) + ma rolle, zweiter, l'issue observée (messungen).
-- Une partie qui ne se lit pas vaut null et son motif est dans « nicht_gelesen » ; jamais un faux 0. Chaque partie garde la garde d'aujourd'hui.
-- Clé zwilling:nach_planspiel_1223 (AUS : 55000). STABLE, rien n'est écrit. Prérequis : 20261223200000. ÉCRITE SEULEMENT : COORD2 seul pose.
-- RETOUR : supabase/rollback/20261223203000_zwilling_schirm_entscheidungen_inverse.sql · BANC : src/__tests__/zwilling-schirm-1223/zwilling-schirm-1223-pglite.test.js
-- =============================================================================

create or replace function public.zwilling_schirm_entscheidungen_lesen(p_id text default null, p_vor timestamptz default null, p_anzahl int default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_t jsonb := '{}'::jsonb;
  v_n jsonb := '[]'::jsonb;
  v_ids text[];
begin
  if p_anzahl is null or p_anzahl not between 1 and 100 then raise exception 'Ungültige Anzahl' using errcode = '22023'; end if;
  begin
    if not public.v2_dossier_an() then raise exception 'Entscheidungsdossier ist aus' using errcode = '55000'; end if;
    perform public.zwilling_regler_garde();
    select coalesce(array_agg(x.id), '{}') into v_ids from (
      select e.id from public.zwilling_entscheidungen e
       where case when p_id is not null then e.id = p_id when p_vor is not null then e.phase <> 'gespeichert' and e.erstellt_am < p_vor else true end
       order by e.phase <> 'gespeichert', e.erstellt_am desc, e.id limit p_anzahl) x;
    v_t := v_t || jsonb_build_object('dossiers', coalesce((select jsonb_agg(public.v2_dossier_zeile(e) || jsonb_build_object(
      'rolle', case when e.erstellt_von = ich or e.entschieden_von = ich then 'erster' when z.zweiter = ich then 'zweiter' end, 'zweiter', z.zweiter)
      order by e.phase <> 'gespeichert', e.erstellt_am desc, e.id)
      from unnest(v_ids) i(id) join public.zwilling_entscheidungen e on e.id = i.id
      left join public.zwilling_entscheidung_zweite z on z.entscheidung_id = e.id and public.v2_dossier_zweiter_an()), '[]'::jsonb));
  exception when others then
    v_t := v_t || jsonb_build_object('dossiers', null); v_n := v_n || public.zwilling_schirm_weil('dossiers', sqlstate);
  end;
  begin
    if not public.v2_dossier_an() then raise exception 'Entscheidungsdossier ist aus' using errcode = '55000'; end if;
    perform public.zwilling_regler_garde();
    v_t := v_t || jsonb_build_object('zahlen', (select jsonb_build_object('gesamt', count(*), 'offen', count(*) filter (where e.phase = 'gespeichert'),
      'entschieden', count(*) filter (where e.phase = 'entschieden'), 'verworfen', count(*) filter (where e.phase = 'verworfen'),
      'offen_bei_mir', count(*) filter (where e.phase = 'gespeichert' and (e.erstellt_von = ich or z.zweiter = ich)))
      from public.zwilling_entscheidungen e left join public.zwilling_entscheidung_zweite z on z.entscheidung_id = e.id and public.v2_dossier_zweiter_an()));
  exception when others then
    v_t := v_t || jsonb_build_object('zahlen', null); v_n := v_n || public.zwilling_schirm_weil('zahlen', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('messungen', public.zwilling_entscheidung_messungen_lesen(coalesce(v_ids, '{}'::text[])));
  exception when others then
    v_t := v_t || jsonb_build_object('messungen', null); v_n := v_n || public.zwilling_schirm_weil('messungen', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('stopp', public.zwilling_bereich_stopp_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('stopp', null); v_n := v_n || public.zwilling_schirm_weil('stopp', sqlstate);
  end;
  return jsonb_build_object('form', 1, 'schirm', 'entscheidungen', 'tag', v_tag, 'gelesen_am', now(),
    'ich', jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(ich)), 'leitung', public.zwilling_regler_leitung(ich)),
    'teile', v_t, 'nicht_gelesen', v_n);
end;
$$;
revoke all on function public.zwilling_schirm_entscheidungen_lesen(text, timestamptz, int) from public, anon;
grant execute on function public.zwilling_schirm_entscheidungen_lesen(text, timestamptz, int) to authenticated, service_role;

create index if not exists zwilling_entscheidungen_phase_1223_idx on public.zwilling_entscheidungen ((phase <> 'gespeichert'), erstellt_am desc, id);
