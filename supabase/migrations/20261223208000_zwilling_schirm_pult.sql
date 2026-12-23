-- =============================================================================
-- 20261223208000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — la partie « pult » de zwilling_schirm_steuerung_lesen, demandée par Z2.
-- L'effet d'un niveau suit la Probe du pupitre du Planspiel (niveau de l'Ablauf, plafond de chaque étape) : il lui faut les ordres par étape.
--   bereiche : autopilot_stufen_lesen() · netz : niveaux de l'ancien Netz, aktion « alle », direction seulement comme netz_zwilling_verlauf, sans les
--   signaux (ils peuvent porter un identifiant) · woche : TOUS les ordres créés depuis lundi 00:00 à Berlin, comptés par Ablauf, étape, niveau, état ·
--   heute : exécutés ou défaits aujourd'hui, compte vrai, 30 lignes avec `objekt` (sur quoi, en mots), et wartet_ja · verlauf : les 20 derniers réglages « autonomie ».
-- Une sous-partie fermée ou tombée = null, nommée dans pult.nicht_gelesen. Sans la paie. STABLE. zwilling_schirm_steuerung_lesen() sans argument : inchangée.
-- Inverse : supabase/rollback/20261223208000_zwilling_schirm_pult_inverse.sql
-- =============================================================================
-- sur quoi un ordre a agi, en mots : le chantier du brouillon, le véhicule, la maison, la personne. Aucun identifiant ne sort ; null = on ne le sait pas, ou ce compte n'a pas à le voir.
-- Droits d'aujourd'hui : un nom ne vient que d'une clé que ce compte lit lui-même (app_state_lesbar) ; celui d'une personne, en plus, seulement si l'Ablauf est à l'un de mes métiers
-- ou si je suis la direction (« wer ist krank » ne regarde pas tout le bureau).
create or replace function public.zwilling_schirm_objekte(p_ids uuid[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_meine text[] := public.zwilling_konto_profile(ich);
  v_leitung boolean := public.zwilling_regler_leitung(ich) is not null;
  v_ding jsonb := '{}'::jsonb;
  v_mensch jsonb := '{}'::jsonb;
  v jsonb;
begin
  if coalesce(cardinality(p_ids), 0) = 0 then return '{}'::jsonb; end if;
  begin
    if public.app_state_lesbar('app:stammdaten') then
      v := (select a.value::jsonb -> 'mitarbeiter' from public.app_state a where a.key = 'app:stammdaten');
      select coalesce(jsonb_object_agg(m ->> 'id', btrim(m ->> 'name')), '{}'::jsonb) into v_mensch from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) m where coalesce(m ->> 'id', '') <> '' and coalesce(btrim(m ->> 'name'), '') <> '';
    end if;
  exception when others then v_mensch := '{}'::jsonb; end;
  begin
    if public.app_state_lesbar('state:fuhrpark') then
      v := (select a.value::jsonb -> 'fahrzeuge' from public.app_state a where a.key = 'state:fuhrpark');
      select v_ding || coalesce(jsonb_object_agg(m ->> 'id', concat_ws(', ', nullif(btrim(m ->> 'name'), ''), nullif(btrim(m ->> 'kennzeichen'), ''))), '{}'::jsonb) into v_ding from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) m where coalesce(m ->> 'id', '') <> '';
    end if;
  exception when others then null; end;
  begin
    if public.app_state_lesbar('state:unterkunft') then
      v := (select a.value::jsonb -> 'unterkuenfte' from public.app_state a where a.key = 'state:unterkunft');
      select v_ding || coalesce(jsonb_object_agg(m ->> 'id', btrim(m ->> 'name')), '{}'::jsonb) into v_ding from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) m where coalesce(m ->> 'id', '') <> '' and coalesce(btrim(m ->> 'name'), '') <> '';
    end if;
  exception when others then null; end;
  return coalesce((
    with a as (select z.id, z.ablauf, case when jsonb_typeof(z.entwurf) = 'object' then z.entwurf else '{}'::jsonb end e from public.zwilling_auftraege z where z.id = any (p_ids) and not public.zwilling_schirm_lohn(z.ablauf)),
         t as (select x.ablauf, x.profile from public.zwilling_schirm_traeger(array(select distinct a.ablauf from a)) x)
    select jsonb_object_agg(y.id, y.objekt) from (
      select a.id, nullif(concat_ws(', ',
        case when v_leitung or coalesce(t.profile ?| v_meine, false) then coalesce(v_mensch ->> (a.e ->> 'maId'), v_mensch ->> (a.e ->> 'mitarbeiterId'), v_mensch ->> (a.e ->> 'ma'), v_mensch ->> (a.e ->> 'id')) end,
        coalesce(v_ding ->> (a.e ->> 'fahrzeugId'), v_ding ->> (a.e ->> 'fahrzeug'), v_ding ->> (a.e ->> 'unterkunftId'), v_ding ->> (a.e ->> 'id')),
        case when jsonb_typeof(a.e -> 'baustelle') = 'string' and a.e ->> 'baustelle' !~* '^[0-9a-f]{8}-[0-9a-f-]{27}$' then nullif(btrim(a.e ->> 'baustelle'), '') end), '') objekt
        from a left join t on t.ablauf = a.ablauf) y where y.objekt is not null), '{}'::jsonb);
end;
$$;
revoke all on function public.zwilling_schirm_objekte(uuid[]) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_objekte(uuid[]) to service_role;

create or replace function public.zwilling_schirm_auftraege_steuerung(p_was text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
  v_mo timestamp := date_trunc('week', now() at time zone 'Europe/Berlin');
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if p_was = 'woche' then
    return jsonb_build_object('von', v_mo::date, 'faelle', coalesce((select jsonb_agg(to_jsonb(x) order by x.n desc, x.ablauf, x.schritt, x.stufe, x.status)
      from (select a.ablauf, a.schritt, a.stufe, a.status, count(*)::int n from public.zwilling_auftraege a
             where a.erstellt_am >= v_mo at time zone 'Europe/Berlin' and not public.zwilling_schirm_lohn(a.ablauf) group by 1, 2, 3, 4) x), '[]'::jsonb));
  end if;
  return (
    with r as materialized (select a, greatest(a.ausgefuehrt_am, a.rueckgaengig_am) am from public.zwilling_auftraege a
                             where (a.ausgefuehrt_am >= v_tag or a.rueckgaengig_am >= v_tag) and not public.zwilling_schirm_lohn(a.ablauf)),
         t as materialized (select * from r order by r.am desc, (r.a).id limit 30),
         o as materialized (select public.zwilling_schirm_objekte(array(select (t.a).id from t)) o)
    select jsonb_build_object('zahl', coalesce((select jsonb_object_agg(s.status, s.n) from (select (r.a).status, count(*) n from r group by 1) s), '{}'::jsonb),
      'liste', coalesce((select jsonb_agg(public.vernetzung_auftrag_zeile(t.a) || jsonb_build_object('objekt', o.o ->> (t.a).id::text) order by t.am desc, (t.a).id) from t, o), '[]'::jsonb),
      'wartet_ja', (select count(*) from public.zwilling_auftraege w where w.status = 'wartet_ja' and not public.zwilling_schirm_lohn(w.ablauf))));
end;
$$;
revoke all on function public.zwilling_schirm_auftraege_steuerung(text) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_auftraege_steuerung(text) to service_role;

create or replace function public.zwilling_schirm_netz_stufen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.netz_motor_leitung();   -- la garde de netz_zwilling_verlauf
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz) order by s.art, s.element)
    from public.netz_motor_stufen s where s.aktion = 'alle' and s.art <> 'signal' and s.schutz is distinct from 'paie'
      and public.netz_motor_schutz_element(s.art, s.element) is distinct from 'paie' and not public.zwilling_schirm_lohn(s.element)), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_schirm_netz_stufen() from public, anon, authenticated;
grant execute on function public.zwilling_schirm_netz_stufen() to service_role;

create or replace function public.zwilling_schirm_pult()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_eng boolean;
  v jsonb := '{}'::jsonb;
  v_n jsonb := '[]'::jsonb;
begin
  perform public.zwilling_regler_garde();
  v_eng := public.fix_profile_sicht_1216_an() and public.zwilling_regler_leitung(ich) is null;   -- comme zwilling_regler_lesen : hors direction, la raison n'est pas montrée
  begin v := v || jsonb_build_object('bereiche', public.autopilot_stufen_lesen());
  exception when others then v := v || jsonb_build_object('bereiche', null); v_n := v_n || public.zwilling_schirm_weil('bereiche', sqlstate); end;
  begin v := v || jsonb_build_object('netz', public.zwilling_schirm_netz_stufen());
  exception when others then v := v || jsonb_build_object('netz', null); v_n := v_n || public.zwilling_schirm_weil('netz', sqlstate); end;
  begin v := v || jsonb_build_object('woche', public.zwilling_schirm_auftraege_steuerung('woche'));
  exception when others then v := v || jsonb_build_object('woche', null); v_n := v_n || public.zwilling_schirm_weil('woche', sqlstate); end;
  begin v := v || jsonb_build_object('heute', public.zwilling_schirm_auftraege_steuerung('heute'));
  exception when others then v := v || jsonb_build_object('heute', null); v_n := v_n || public.zwilling_schirm_weil('heute', sqlstate); end;
  v := v || jsonb_build_object('verlauf', coalesce((select jsonb_agg(jsonb_build_object('am', h.am, 'art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher,
         'grund', case when v_eng then null else h.grund end, 'von_profil', h.von_profil) order by h.am desc)
       from (select * from public.zwilling_regler_verlauf x where x.art = 'autonomie' and x.ziel !~* 'lohn' order by x.am desc limit 20) h), '[]'::jsonb));
  return v || jsonb_build_object('nicht_gelesen', v_n);
end;
$$;
revoke all on function public.zwilling_schirm_pult() from public, anon, authenticated;
grant execute on function public.zwilling_schirm_pult() to service_role;

create or replace function public.zwilling_schirm_steuerung_lesen(p_teile text[] default array['selbst', 'stopp', 'regler', 'stufen', 'woche', 'heute', 'zahlen'])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_t jsonb := '{}'::jsonb;
  v_n jsonb := '[]'::jsonb;
begin
  if p_teile is null or cardinality(p_teile) = 0 or not (p_teile <@ array['selbst', 'stopp', 'regler', 'stufen', 'woche', 'heute', 'zahlen', 'ziele', 'kette', 'netz_heute', 'schutz', 'eskalation', 'pult']) then
    raise exception 'Unbekannter Teil' using errcode = '22023';
  end if;
  if 'selbst' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('selbst', public.zwilling_selbststaendigkeit_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('selbst', null); v_n := v_n || public.zwilling_schirm_weil('selbst', sqlstate);
  end;
  end if;
  if 'stopp' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('stopp', public.zwilling_bereich_stopp_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('stopp', null); v_n := v_n || public.zwilling_schirm_weil('stopp', sqlstate);
  end;
  end if;
  if 'regler' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('regler', public.zwilling_schirm_regler());
  exception when others then
    v_t := v_t || jsonb_build_object('regler', null); v_n := v_n || public.zwilling_schirm_weil('regler', sqlstate);
  end;
  end if;
  if 'stufen' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('stufen', public.zwilling_ablauf_stufen_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('stufen', null); v_n := v_n || public.zwilling_schirm_weil('stufen', sqlstate);
  end;
  end if;
  if 'woche' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('woche', public.zwilling_schirm_wirkung_woche());
  exception when others then
    v_t := v_t || jsonb_build_object('woche', null); v_n := v_n || public.zwilling_schirm_weil('woche', sqlstate);
  end;
  end if;
  if 'heute' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('heute', public.zwilling_automatik_alle_heute());
  exception when others then
    v_t := v_t || jsonb_build_object('heute', null); v_n := v_n || public.zwilling_schirm_weil('heute', sqlstate);
  end;
  end if;
  if 'zahlen' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('zahlen', public.planspiel_regler_zahlen());
  exception when others then
    v_t := v_t || jsonb_build_object('zahlen', null); v_n := v_n || public.zwilling_schirm_weil('zahlen', sqlstate);
  end;
  end if;
  if 'ziele' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('ziele', public.zwilling_schirm_ziele());
  exception when others then
    v_t := v_t || jsonb_build_object('ziele', null); v_n := v_n || public.zwilling_schirm_weil('ziele', sqlstate);
  end;
  end if;
  if 'kette' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('kette', public.zwilling_schirm_kette_woche());
  exception when others then
    v_t := v_t || jsonb_build_object('kette', null); v_n := v_n || public.zwilling_schirm_weil('kette', sqlstate);
  end;
  end if;
  if 'netz_heute' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('netz_heute', public.netz_automatik_heute());
  exception when others then
    v_t := v_t || jsonb_build_object('netz_heute', null); v_n := v_n || public.zwilling_schirm_weil('netz_heute', sqlstate);
  end;
  end if;
  if 'schutz' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('schutz', public.zwilling_schutz_regler_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('schutz', null); v_n := v_n || public.zwilling_schirm_weil('schutz', sqlstate);
  end;
  end if;
  if 'eskalation' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('eskalation', public.netz_eskalation_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('eskalation', null); v_n := v_n || public.zwilling_schirm_weil('eskalation', sqlstate);
  end;
  end if;
  if 'pult' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('pult', public.zwilling_schirm_pult());
  exception when others then
    v_t := v_t || jsonb_build_object('pult', null); v_n := v_n || public.zwilling_schirm_weil('pult', sqlstate);
  end;
  end if;
  return jsonb_build_object('form', 1, 'schirm', 'steuerung', 'tag', v_tag, 'gelesen_am', now(),
    'ich', jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(ich)), 'leitung', public.zwilling_regler_leitung(ich)),
    'teile', v_t, 'nicht_gelesen', v_n);
end;
$$;
