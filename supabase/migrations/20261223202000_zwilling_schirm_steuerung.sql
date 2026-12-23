-- =============================================================================
-- 20261223202000 · Z5-SERVER (23.12.2026, compte 4) — « ZWILLING-STEUERUNG » EN UNE LECTURE : zwilling_schirm_steuerung_lesen(p_teile)
-- Sans argument : ce qui est à l'écran tout de suite (selbst, stopp, regler, stufen, woche, heute, zahlen). Le deuxième niveau se demande par son nom, dans
-- la même forme : 'ziele', 'kette', 'netz_heute', 'schutz', 'eskalation'. Remplace pour l'écran neuf : zwilling_regler_lesen (les Ziele relisaient toutes les
-- tâches une fois PAR Ablauf), zwilling_kette_woche_lesen (les profils de l'auteur recalculés PAR ligne), zwilling_selbststaendigkeit_lesen, zwilling_bereich_stopp_lesen,
-- zwilling_ablauf_stufen_lesen, planspiel_regler_zahlen (les nombres du pupitre du Planspiel : la même fonction, donc les mêmes), zwilling_automatik_alle_heute.
-- « woche » : l'effet d'un niveau AVANT de l'enregistrer, sur les cas réels des sept derniers jours.
-- Une partie qui ne se lit pas vaut null et son motif est dans « nicht_gelesen » ; jamais un faux 0. Chaque partie garde la garde d'aujourd'hui.
-- Clé zwilling:nach_planspiel_1223 (AUS : 55000). STABLE, rien n'est écrit. Prérequis : 20261223200000. ÉCRITE SEULEMENT : COORD2 seul pose.
-- RETOUR : supabase/rollback/20261223202000_zwilling_schirm_steuerung_inverse.sql · BANC : src/__tests__/zwilling-schirm-1223/zwilling-schirm-1223-pglite.test.js
-- =============================================================================

-- zwilling_regler_lesen_1222 (20261222122000) sans « ziele » ni « szenarien » : mêmes gardes, mêmes sous-requêtes, à l'octet
create or replace function public.zwilling_schirm_regler()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_eng boolean;
begin
  perform public.zwilling_schirm_konto();
  ich := public.zwilling_regler_garde();
  v_eng := public.fix_profile_sicht_1216_an() and public.zwilling_regler_leitung(ich) is null;
  return jsonb_build_object(
    'matrix', coalesce((with z as (select public.zwilling_zeile_profile(g0.profile) pr, g0.st, g0.n   -- C2-VITESSE-SERVEUR 1222 : les profils une fois par (profile, stufe), pas par ligne du catalogue
                                    from (select k.profile, s.stufe st, count(*) n
                                            from public.zwilling_katalog k join public.zwilling_autonomie_stufen_1222() s on s.katalog_id = k.id   -- C2-VITESSE-SERVEUR 1222 : zwilling_autonomie_stufen(), Stufe 5 en semi-jointure
                                           group by k.profile, s.stufe) g0 offset 0),
                             m as (select p, z.st, sum(z.n)::bigint n from z, unnest(z.pr) p group by p, z.st)   -- C2-VITESSE-SERVEUR 1222 : mêmes comptes (somme des groupes)
                  select jsonb_agg(jsonb_build_object('profil', b, 'konten', cardinality(public.zwilling_profil_konten(b)),
                  'abwesend', case when v_eng then null else public.zwilling_profil_abwesend(b, v_tag) end, 'vertretung', (select v.vertretung from public.zwilling_vertretung v where v.profil = b),
                  'fristen', (select count(*) from public.zwilling_frist f where f.aktiv and f.portee = 'profil' and f.portee_ref = b),
                  'zeilen', coalesce((select sum(m.n) from m where m.p = b), 0)::bigint,
                  'stufen', (select jsonb_object_agg(m.st, m.n) from m where m.p = b)) order by o)
                  from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)), '[]'::jsonb),
    'fristen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'art', f.art, 'element', f.element, 'portee', f.portee, 'portee_ref', f.portee_ref,
                  'wert', f.wert, 'einheit', f.einheit, 'herkunft', f.herkunft, 'aktiv', f.aktiv, 'geaendert_am', f.geaendert_am) order by f.art, f.element, f.portee)
                  from public.zwilling_frist f where f.aktiv), '[]'::jsonb),
    'verlauf', coalesce((select jsonb_agg(x order by x ->> 'am' desc) from (
                  select jsonb_build_object('art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher, 'grund', case when v_eng then null else h.grund end,
                         'von_profil', h.von_profil, 'am', h.am) x from public.zwilling_regler_verlauf h order by h.am desc limit 40) q), '[]'::jsonb),
    'darf_regeln', public.zwilling_regler_leitung(ich) is not null,
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false),
    'tag', v_tag);
end;
$$;
revoke all on function public.zwilling_schirm_regler() from public, anon;
grant execute on function public.zwilling_schirm_regler() to authenticated, service_role;

-- « ziele » de zwilling_regler_lesen, les tâches lues UNE fois pour tous les Abläufe (zwilling_schritt_aufgaben + zwilling_ablauf_rejeu, 28 jours) : même réponse
create or replace function public.zwilling_schirm_ziele()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_roh text;
  v_todos jsonb;
begin
  perform public.zwilling_schirm_konto();
  perform public.zwilling_regler_garde();
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then v_todos := '[]'::jsonb; end if;
  return coalesce((
    with t as materialized (
      select e.t, split_part(e.t ->> 'id', ':', 3) modell, (substring(e.t ->> 'id' from ':folge_([1-8])$'))::int nr
        from jsonb_array_elements(v_todos) e(t)
       where jsonb_typeof(e.t) = 'object' and coalesce(e.t ->> 'id', '') like 'kette:funktion\_folge:%:%' and coalesce(e.t ->> 'id', '') ~ ':folge_[1-8]$'
         and coalesce(e.t ->> 'createdAt', '') ~ '^\d{4}-\d{2}-\d{2}' and coalesce(e.t ->> 'status', '') not in ('storniert', 'verworfen') offset 0),
    a as materialized (
      select t.modell, t.nr, public.zwilling_werktage((t.t ->> 'createdAt')::timestamptz, coalesce(
               case when t.t ->> 'status' in ('erledigt', 'geprueft') and coalesce(t.t ->> 'erledigtAm', '') ~ '^\d{4}-' then (t.t ->> 'erledigtAm')::timestamptz end, now())) dauer
        from t where (t.t ->> 'createdAt')::timestamptz >= now() - make_interval(days => 28)),
    f as materialized (select x.modell, x.nr, (public.zwilling_frist_wert('schritt', x.modell || '#' || x.nr) ->> 'wert')::numeric frist from (select distinct a.modell, a.nr from a) x offset 0),
    s as (select a.modell, a.nr, f.frist, count(*)::int n, count(*) filter (where a.dauer > f.frist)::int spaet from a join f on f.modell = a.modell and f.nr = a.nr
           where f.frist is not null group by 1, 2, 3),
    m as (select s.modell, jsonb_agg(jsonb_build_object('nr', s.nr, 'frist', s.frist, 'anzahl', s.n, 'spaet', s.spaet) order by s.nr) schritte, sum(s.n)::int n, sum(s.spaet)::int sp from s group by 1)
    select jsonb_agg(jsonb_build_object('modell', b.id, 'name', b.name,
             'ist', jsonb_build_object('schritte', coalesce(m.schritte, '[]'::jsonb), 'anzahl', coalesce(m.n, 0), 'spaet', coalesce(m.sp, 0),
                      'quote', case when m.n > 0 then round(100.0 * (m.n - m.sp) / m.n, 1) end, 'tage', 28),
             'soll', (select z.wert from public.zwilling_regler_soll z where z.objektiv = 'ablauf_fristgerecht:' || b.id and z.aktiv)) order by b.name)
      from public.tagesbericht_ablaeufe b left join m on m.modell = b.id where b.archiviert_am is null), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_schirm_ziele() from public, anon;
grant execute on function public.zwilling_schirm_ziele() to authenticated, service_role;
-- le filtre du numéro d'étape suit celui en vigueur en base (1–8 du fichier, ou 1–40 après jumeau_nr_filter_setzen(true), comme en production)
do $z5$
begin
  if exists (select 1 from pg_proc p where p.oid = to_regprocedure('public.zwilling_schritt_aufgaben(text,integer)') and position('([1-9]|[1-3][0-9]|40)' in p.prosrc) > 0) then
    execute replace(pg_get_functiondef('public.zwilling_schirm_ziele()'::regprocedure), '[1-8]', '([1-9]|[1-3][0-9]|40)');
  end if;
end
$z5$;

-- zwilling_kette_woche_lesen, les profils et la Vertretung UNE fois par (auteur, jour) au lieu d'une fois par ligne : même réponse
create or replace function public.zwilling_schirm_kette_woche()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_schirm_konto();
  perform public.zwilling_leitstand_garde();
  return (
    with w as materialized (select k.*, (k.geschrieben_am at time zone 'Europe/Berlin')::date tag from public.zwilling_kette_woche k where k.montag >= public.zwilling_montag_heute() - 84),
    p as materialized (select x.von, (public.zwilling_verteil_profile(x.von))[1] profil from (select distinct w.geschrieben_von von from w where w.geschrieben_von is not null) x offset 0),
    v as materialized (select x.von, x.tag, coalesce((select jsonb_agg(e ->> 'profil' order by e ->> 'profil') from jsonb_array_elements(public.zwilling_vertreten_von(x.von, x.tag)) e), '[]'::jsonb) vt
                         from (select distinct w.geschrieben_von von, w.tag from w where w.geschrieben_von is not null) x offset 0)
    select jsonb_build_object('zeilen', coalesce(jsonb_agg(jsonb_build_object('montag', w.montag, 'glied', w.glied, 'stunden', w.stunden, 'geschrieben_am', w.geschrieben_am,
             'durch_profil', p.profil, 'in_vertretung', coalesce(v.vt, '[]'::jsonb)) order by w.montag, w.glied), '[]'::jsonb), 'montag_heute', public.zwilling_montag_heute())
      from w left join p on p.von = w.geschrieben_von left join v on v.von = w.geschrieben_von and v.tag = w.tag);
end;
$$;
revoke all on function public.zwilling_schirm_kette_woche() from public, anon;
grant execute on function public.zwilling_schirm_kette_woche() to authenticated, service_role;

-- l'effet AVANT d'enregistrer : les cas des sept derniers jours (faits rattachés à une action du catalogue, sans la paie), et combien auraient été
-- traités à un AUTRE niveau si le Bereich (ou le réglage global) valait 1, 2, 3 ou 4. La règle est celle de zwilling_selbst_vorschau_satz_1221.
create or replace function public.zwilling_schirm_wirkung_woche()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_seit timestamptz := now() - interval '7 days';
  v_an boolean := public.zwilling_selbst_eigene_an();
  v_deckel boolean := public.zwilling_selbst_stopp_deckel_an();
  v_global int := coalesce(public.zwilling_selbst_wert('global'), 2);
begin
  perform public.zwilling_schirm_konto();
  perform public.zwilling_regler_garde();
  if not public.zwilling_autopilot_an() then raise exception 'Die Selbstständigkeit ist ausgeschaltet' using errcode = '55000'; end if;
  return (
    with n as materialized (select f.katalog_id, count(*) n from public.zwilling_fakten f where f.erste_am >= v_seit and f.katalog_id is not null and not f.geschuetzt group by 1),
    z as materialized (
      select sz.bereich b, sz.grenze, n.n, (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) zeile, k.herkunft = 'inhaberin' and not v_an fest
        from n join public.zwilling_katalog k on k.id = n.katalog_id join public.zwilling_katalog_satz_1221() sz on sz.id = k.id
       where k.art = 'aktion' and k.modul is distinct from 'lohn'
         and not exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                          and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen'))),
    b as materialized (select u.b, u.o, public.zwilling_selbst_wert(u.b) bw from unnest(array['planung', 'terrain', 'leistung', 'projekte', 'geld', 'ressourcen', 'konformitaet', 'kommunikation', 'ablaeufe', 'zentral']) with ordinality u(b, o)),
    r as materialized (
      select z.*, b.bw, least(coalesce(z.zeile, case when z.fest then 2 end, b.bw, v_global), z.grenze, case when v_deckel and b.bw = 1 then 1 else 5 end) jetzt from z join b on b.b = z.b),
    s as (
      select 'bereich' art, r.b, x.s, r.n, r.jetzt, least(coalesce(r.zeile, case when r.fest then 2 end, x.s), r.grenze, case when v_deckel and x.s = 1 then 1 else 5 end) neu from r cross join generate_series(1, 4) x(s)
      union all
      select 'global', 'global', x.s, r.n, r.jetzt, least(coalesce(r.zeile, case when r.fest then 2 end, r.bw, x.s), r.grenze, case when v_deckel and r.bw = 1 then 1 else 5 end) from r cross join generate_series(1, 4) x(s)),
    e as (select s.b, s.s, jsonb_build_object('stufe', s.s, 'anders', coalesce(sum(s.n) filter (where s.neu <> s.jetzt), 0), 'allein', coalesce(sum(s.n) filter (where s.neu >= 4), 0),
                 'nach_ja', coalesce(sum(s.n) filter (where s.neu = 3), 0), 'vorschlag', coalesce(sum(s.n) filter (where s.neu <= 2), 0)) j from s group by 1, 2)
    select jsonb_build_object('seit', v_seit, 'faelle', coalesce((select sum(r.n) from r), 0),
      'global', jsonb_build_object('jetzt', v_global, 'stufen', coalesce((select jsonb_agg(e.j order by e.s) from e where e.b = 'global'), '[]'::jsonb)),
      'bereiche', (select jsonb_agg(jsonb_build_object('bereich', b.b, 'jetzt', coalesce(b.bw, v_global), 'eigen', b.bw is not null, 'faelle', coalesce((select sum(r.n) from r where r.b = b.b), 0),
                     'allein_jetzt', coalesce((select sum(r.n) from r where r.b = b.b and r.jetzt >= 4), 0),
                     'stufen', coalesce((select jsonb_agg(e.j order by e.s) from e where e.b = b.b), '[]'::jsonb)) order by b.o) from b),
      'auftraege', coalesce((select jsonb_agg(to_jsonb(y) order by y.anzahl desc, y.ablauf, y.geste, y.stufe, y.status)
                     from (select a.ablauf, a.geste, a.stufe, a.status, count(*) anzahl from public.zwilling_auftraege a
                            where a.erstellt_am >= v_seit and public.vernetzung_ausfuehrer_an() and not public.zwilling_schirm_lohn(a.ablauf) group by 1, 2, 3, 4) y), '[]'::jsonb)));
end;
$$;
revoke all on function public.zwilling_schirm_wirkung_woche() from public, anon;
grant execute on function public.zwilling_schirm_wirkung_woche() to authenticated, service_role;

create or replace function public.zwilling_schirm_steuerung_lesen(p_teile text[] default array['selbst', 'stopp', 'regler', 'stufen', 'woche', 'heute', 'zahlen'])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_t jsonb := '{}'::jsonb;
  v_n jsonb := '[]'::jsonb;
begin
  if p_teile is null or cardinality(p_teile) = 0 or not (p_teile <@ array['selbst', 'stopp', 'regler', 'stufen', 'woche', 'heute', 'zahlen', 'ziele', 'kette', 'netz_heute', 'schutz', 'eskalation']) then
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
  return jsonb_build_object('form', 1, 'schirm', 'steuerung', 'tag', v_tag, 'gelesen_am', now(),
    'ich', jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(ich)), 'leitung', public.zwilling_regler_leitung(ich)),
    'teile', v_t, 'nicht_gelesen', v_n);
end;
$$;
revoke all on function public.zwilling_schirm_steuerung_lesen(text[]) from public, anon;
grant execute on function public.zwilling_schirm_steuerung_lesen(text[]) to authenticated, service_role;
