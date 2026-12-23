-- Inverse de 20261223207000_zwilling_schirm_fuer_dich.sql : les corps de 20261223201000 ; la table n'est qu'une mémoire, elle se refait à l'ouverture de l'écran.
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

drop function if exists public.zwilling_neu_berechnet_lesen();
drop function if exists public.zwilling_neu_berechnet_ablegen(timestamptz, jsonb);
drop function if exists public.zwilling_schirm_rechte_stand(uuid);
delete from public.tabellen_klassen where tabelle = 'zwilling_schirm_ablage';
drop table if exists public.zwilling_schirm_ablage;
