-- =============================================================================
--  23.12.2026 · A6 — PLANSPIEL : LES PERSONALKOSTEN D'UNE ANNÉE = SES MOIS FINIS, CHACUN À PARTIR DE TROIS PERSONNES.
--
--  DÉFAUT de 20261223540100 (jamais allumée) : la somme de l'année se refait au fil de l'eau, et ces profils voient le plan. Lue deux
--  jours de suite, la différence est la paie de ceux qui ont travaillé entre les deux ; un seul homme, et c'est la sienne.
--  ICI : la même porte, le même droit, la même clé. La somme = les cellules « AAAA-MM » déposées des mois FINIS (heure de Berlin).
--    · un mois de la Baustelle porté par moins de trois personnes payées, ou sans compte : toute la Baustelle reste fermée ;
--    · le mois en cours et la cellule de l'année ne donnent jamais un montant (l'année ne donne que des noms de Baustelle) ;
--    · « stand » dit les mois comptés (« 2026-10,2026-11 ») : l'app voit s'il en manque un, et ne le prend pas pour l'année entière.
--  LIMITE : un mois fini se corrige encore jusqu'à sa clôture ; qui note la somme avant et après voit la correction.
--  Lecture seule (STABLE), rejouable, aucune donnée touchée. RETOUR : supabase/rollback/20261223550000_a6_personalkosten_abgeschlossene_monate_1223_inverse.sql (le corps de 540100).
--  Banc : src/__tests__/a6-personalkosten-monate-pglite.test.js. JAMAIS posée par son auteur ; la pose est à COORD2, après 540100.
-- =============================================================================
create or replace function public.planspiel_personalkosten_lesen(p_jahr text)
returns table (baustelle text, jahr text, summe_ct bigint, gezeigt boolean, stand text)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_darf  boolean := false;
  v_txt   text;
  v_roh   jsonb;
  v_monat text := to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM');
  v_stand text;
begin
  if coalesce((select c.value ->> 'planspiel:personalkosten_summe_1223' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return;
  end if;
  if p_jahr is null or p_jahr !~ '^[0-9]{4}$' then
    raise exception 'planspiel_personalkosten_lesen : nur ein ganzes Jahr (JJJJ)' using errcode = '22023';
  end if;
  if to_regprocedure('public.planspiel_alles_lesen()') is not null then
    execute 'select public.planspiel_alles_lesen()' into v_darf;
  end if;
  if not coalesce(v_darf, false) then
    raise exception 'planspiel_personalkosten_lesen : keine Berechtigung' using errcode = '42501';
  end if;
  select nullif(a.value, '') into v_txt from public.app_state a where a.key = 'state:lohnkosten';
  if v_txt is null then return; end if;
  begin
    v_roh := v_txt::jsonb;
  exception when others then
    raise exception 'planspiel_personalkosten_lesen : die abgelegte Summe ist nicht lesbar' using errcode = '22P02';
  end;
  if jsonb_typeof(v_roh) <> 'object' then return; end if;
  -- die abgelegten, abgeschlossenen Monate dieses Jahres ; der laufende Monat zählt nie
  select string_agg(m.key, ',' order by m.key) into v_stand
    from jsonb_each(v_roh) m
   where m.key ~ '^[0-9]{4}-(0[1-9]|1[0-2])$' and left(m.key, 4) = p_jahr and m.key < v_monat and jsonb_typeof(m.value) = 'object';
  return query
    with zellen as (
      select m.key as monat, m.value as zelle,
             case when jsonb_typeof(m.value -> '_koepfe') = 'object' then m.value -> '_koepfe' else '{}'::jsonb end as koepfe
        from jsonb_each(v_roh) m
       where jsonb_typeof(m.value) = 'object' and (m.key = p_jahr or m.key = any (string_to_array(v_stand, ',')))
    ), posten as (
      select e.key as b, z.monat, round((e.value #>> '{}')::numeric)::bigint as ct,
             round((e.value #>> '{}')::numeric) = 0
             or (case when jsonb_typeof(z.koepfe -> e.key) = 'number' then (z.koepfe ->> e.key)::numeric else 0 end) >= 3 as offen
        from zellen z cross join lateral jsonb_each(z.zelle) e
       where left(e.key, 1) not in ('_', '#') and jsonb_typeof(e.value) = 'number'
    ), je as (   -- die Zelle des Jahres nennt nur Namen, ihr Betrag geht nie hinaus
      select p.b, sum(p.ct) filter (where p.monat <> p_jahr)::bigint as ct,
             coalesce(bool_and(p.offen) filter (where p.monat <> p_jahr), false) as offen
        from posten p group by p.b
    )
    select j.b, p_jahr, case when j.offen then j.ct end, j.offen, v_stand from je j order by 1;
end;
$fn$;
revoke all on function public.planspiel_personalkosten_lesen(text) from public, anon;
grant execute on function public.planspiel_personalkosten_lesen(text) to authenticated;
comment on function public.planspiel_personalkosten_lesen(text) is
  'Planspiel: Personalkosten eines Jahres je Baustelle, nur abgeschlossene Monate, jeder ab drei bezahlten Personen; sonst gezeigt = false ohne Betrag.';
