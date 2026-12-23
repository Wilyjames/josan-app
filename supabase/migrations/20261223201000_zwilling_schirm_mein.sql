-- =============================================================================
-- 20261223201000 · Z5-SERVER (23.12.2026, compte 4) — « MEIN DIGITALER ZWILLING » EN UNE LECTURE : zwilling_schirm_mein_lesen()
-- Remplace, pour l'écran neuf : zwilling_mein_zwilling_spiegeln + zwilling_mein_zwilling_profil_lesen (ou tagesbericht_mein_zwilling_lesen),
-- zwilling_meine_ablaeufe, netz_schritt_ende_meine, zwilling_auftraege_lesen (200 lignes au plus, alors que 331 sont ouvertes), zwilling_entscheidungen_meine.
-- Le miroir (spiegeln) n'est plus attendu : l'écran l'appelle APRÈS l'affichage ; ce qu'il change sonne sur « zwilling ».
-- Les ordres : groupés par sujet (geste, état), le vrai nombre, les ids pour UN geste par groupe, trois exemples ; sans la paie.
-- Une partie qui ne se lit pas vaut null et son motif est dans « nicht_gelesen » ; jamais un faux 0. Chaque partie garde la garde d'aujourd'hui.
-- Clé zwilling:nach_planspiel_1223 (AUS : 55000). STABLE, rien n'est écrit. Prérequis : 20261223200000. ÉCRITE SEULEMENT : COORD2 seul pose.
-- RETOUR : supabase/rollback/20261223201000_zwilling_schirm_mein_inverse.sql · BANC : src/__tests__/zwilling-schirm-1223/zwilling-schirm-1223-pglite.test.js
-- =============================================================================

-- les ordres ouverts, groupés : même garde que zwilling_auftraege_lesen (vernetzung_ausfuehrer_an, bureau)
create or replace function public.zwilling_schirm_auftraege_gruppen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_schirm_konto();
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  return (
    with o as materialized (
      select a, row_number() over (partition by a.geste, a.status order by a.erstellt_am desc, a.id) nr
        from public.zwilling_auftraege a
       where a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler') and not public.zwilling_schirm_lohn(a.ablauf)),
    kat as (select t.ablauf ablauf_id, t.profile p from public.zwilling_schirm_traeger(array(select distinct (o.a).ablauf from o)) t),
    ab as (select (o.a).geste g, (o.a).status s, coalesce((o.a).ablauf, '') ab, count(*) n from o group by 1, 2, 3),
    g as (
      select (o.a).geste g, (o.a).status s, count(*) n, min((o.a).erstellt_am) alt, max((o.a).erstellt_am) neu, min((o.a).einspruch_bis) bis,
             jsonb_agg((o.a).id order by o.nr) filter (where o.nr <= 500) ids,
             jsonb_agg(public.vernetzung_auftrag_zeile(o.a) order by o.nr) filter (where o.nr <= 3) muster
        from o group by 1, 2)
    select jsonb_build_object('offen', coalesce(sum(g.n), 0),
      'gruppen', coalesce(jsonb_agg(jsonb_build_object('geste', g.g, 'status', g.s, 'anzahl', g.n, 'aeltester', g.alt, 'juengster', g.neu, 'einspruch_bis', g.bis,
        'ablaeufe', (select jsonb_agg(jsonb_build_object('ablauf', ab.ab, 'anzahl', ab.n, 'profile', kat.p) order by ab.n desc, ab.ab)
                       from ab left join kat on kat.ablauf_id = ab.ab where ab.g = g.g and ab.s = g.s),
        'ids', g.ids, 'ids_ganz', g.n <= 500, 'muster', g.muster)
        order by array_position(array['einspruch_frist', 'wartet_ja', 'faellig', 'fehler', 'vorschlag'], g.s), g.n desc, g.g), '[]'::jsonb))
      from g);
end;
$$;
revoke all on function public.zwilling_schirm_auftraege_gruppen() from public, anon;
grant execute on function public.zwilling_schirm_auftraege_gruppen() to authenticated, service_role;

-- ce que le Zwilling a fait aujourd'hui (jour de Berlin), avec ce qui a été annulé : même garde
create or replace function public.zwilling_schirm_getan_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_von timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
begin
  perform public.zwilling_schirm_konto();
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  return (
    with h as materialized (select a, row_number() over (order by a.ausgefuehrt_am desc, a.id) nr from public.zwilling_auftraege a
                             where a.ausgefuehrt_am >= v_von and a.status in ('ausgefuehrt', 'rueckgaengig', 'rueckgaengig_laeuft') and not public.zwilling_schirm_lohn(a.ablauf)),
         t as materialized (select t.ablauf, t.profile from public.zwilling_schirm_traeger(array(select distinct (h.a).ablauf from h)) t)
    select jsonb_build_object('anzahl', count(*) filter (where (h.a).status = 'ausgefuehrt'), 'rueckgaengig', count(*) filter (where (h.a).status <> 'ausgefuehrt'),
      'zeilen', coalesce(jsonb_agg(public.vernetzung_auftrag_zeile(h.a) || jsonb_build_object('profile', (select t.profile from t where t.ablauf = (h.a).ablauf))
        order by h.nr) filter (where h.nr <= 50), '[]'::jsonb)) from h);
end;
$$;
revoke all on function public.zwilling_schirm_getan_heute() from public, anon;
grant execute on function public.zwilling_schirm_getan_heute() to authenticated, service_role;

-- mes décisions encore ouvertes, en court (garde de zwilling_entscheidungen_meine)
create or replace function public.zwilling_schirm_entscheidungen_kurz()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
begin
  if not public.v2_dossier_zweiter_an() then raise exception 'Zweite verantwortliche Person ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  return (select jsonb_build_object('offen', count(*), 'zeilen', coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'objekt', x.objekt, 'mandat', x.mandat,
            'optionen', jsonb_array_length(x.optionen), 'rolle', x.rolle, 'erstellt_am', x.erstellt_am) order by x.erstellt_am desc, x.id) filter (where x.nr <= 20), '[]'::jsonb))
            from (select e.id, e.objekt, e.mandat, e.optionen, e.erstellt_am, case when e.erstellt_von = ich then 'erster' else 'zweiter' end rolle,
                         row_number() over (order by e.erstellt_am desc, e.id) nr
                    from public.zwilling_entscheidungen e left join public.zwilling_entscheidung_zweite z on z.entscheidung_id = e.id
                   where e.phase = 'gespeichert' and (e.erstellt_von = ich or z.zweiter = ich)) x);
end;
$$;
revoke all on function public.zwilling_schirm_entscheidungen_kurz() from public, anon;
grant execute on function public.zwilling_schirm_entscheidungen_kurz() to authenticated, service_role;

create or replace function public.zwilling_schirm_mein_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_t jsonb := '{}'::jsonb;
  v_n jsonb := '[]'::jsonb;
begin
  begin
    v_t := v_t || jsonb_build_object('heute', case when public.zwilling_q2_mz_an() then public.zwilling_mein_zwilling_profil_lesen() else public.tagesbericht_mein_zwilling_lesen() end);
  exception when others then
    v_t := v_t || jsonb_build_object('heute', null); v_n := v_n || public.zwilling_schirm_weil('heute', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('auftraege', public.zwilling_schirm_auftraege_gruppen());
  exception when others then
    v_t := v_t || jsonb_build_object('auftraege', null); v_n := v_n || public.zwilling_schirm_weil('auftraege', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('getan', public.zwilling_schirm_getan_heute());
  exception when others then
    v_t := v_t || jsonb_build_object('getan', null); v_n := v_n || public.zwilling_schirm_weil('getan', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('ablaeufe', public.zwilling_meine_ablaeufe());
  exception when others then
    v_t := v_t || jsonb_build_object('ablaeufe', null); v_n := v_n || public.zwilling_schirm_weil('ablaeufe', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('netz', public.netz_schritt_ende_meine());
  exception when others then
    v_t := v_t || jsonb_build_object('netz', null); v_n := v_n || public.zwilling_schirm_weil('netz', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('entscheidungen', public.zwilling_schirm_entscheidungen_kurz());
  exception when others then
    v_t := v_t || jsonb_build_object('entscheidungen', null); v_n := v_n || public.zwilling_schirm_weil('entscheidungen', sqlstate);
  end;
  return jsonb_build_object('form', 1, 'schirm', 'mein', 'tag', v_tag, 'gelesen_am', now(),
    'ich', jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(ich)), 'leitung', public.zwilling_regler_leitung(ich)),
    'teile', v_t, 'nicht_gelesen', v_n);
end;
$$;
revoke all on function public.zwilling_schirm_mein_lesen() from public, anon;
grant execute on function public.zwilling_schirm_mein_lesen() to authenticated, service_role;
