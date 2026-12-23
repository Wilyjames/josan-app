-- =============================================================================
--  23.12.2026 · A5 — PLANSPIEL : LA SOMME DES PERSONALKOSTEN PAR BAUSTELLE, À PARTIR DE TROIS PERSONNES.
--
--  POUR QUI : qui lit déjà tout le Planspiel (planspiel_alles_lesen(), 20261223149100 : sa clé, le droit
--  « planspiel.lesen », une demande venue du Planspiel). Aucun droit nouveau, aucune fonction existante touchée.
--  CE QUE LA PORTE REND : pour UNE année, une ligne par Baustelle de la photo state:lohnkosten.
--    · au moins trois personnes payées : la somme en centimes, gezeigt = true ;
--    · moins de trois, ou nombre inconnu : summe_ct NULL, gezeigt = false. Le nombre lui-même ne sort jamais ;
--    · somme nulle : 0 (personne n'est payé, rien à reconnaître).
--  QUI COMPTE : celui qui dépose la somme dépose aussi, sous « _koepfe », le nombre de personnes payées par
--  Baustelle (statistik/lohnkosten.js, sous la même clé). Une photo sans « _koepfe » reste fermée.
--  JAMAIS : un mois ou une semaine (année moins mois montrés = le mois caché), un seau sans Baustelle
--  (« #ohneBaustelle: », absences et Büro : parfois une seule personne), un nom, un taux, une heure.
--  CLÉ : app_config.read_from["planspiel:personalkosten_summe_1223"] = 'an'. Absente : zéro ligne.
--  Lecture seule (STABLE), rejouable. Sans planspiel_alles_lesen() : refus (42501).
--  RETOUR : supabase/rollback/20261223540100_a5_planspiel_personalkosten_summe_1223_inverse.sql
--  Banc : src/__tests__/a5-mitteilungen-1223/personalkosten-summe-pglite.test.js
--  JAMAIS posée par son auteur ; la pose est à COORD2.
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
  v_zelle jsonb;
  v_koepfe jsonb;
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
  v_zelle := case when jsonb_typeof(v_roh) = 'object' then v_roh -> p_jahr end;
  if v_zelle is null or jsonb_typeof(v_zelle) <> 'object' then return; end if;
  v_koepfe := case when jsonb_typeof(v_zelle -> '_koepfe') = 'object' then v_zelle -> '_koepfe' else '{}'::jsonb end;
  return query
    select z.b, p_jahr, case when z.offen then z.ct end, z.offen,
           case when jsonb_typeof(v_zelle -> '_ts') = 'string' then v_zelle ->> '_ts' end
      from (select e.key as b, round((e.value #>> '{}')::numeric)::bigint as ct,
                   round((e.value #>> '{}')::numeric) = 0
                   or (case when jsonb_typeof(v_koepfe -> e.key) = 'number' then (v_koepfe ->> e.key)::numeric else 0 end) >= 3 as offen
              from jsonb_each(v_zelle) e
             where left(e.key, 1) not in ('_', '#') and jsonb_typeof(e.value) = 'number') z
     order by 1;
end;
$fn$;
revoke all on function public.planspiel_personalkosten_lesen(text) from public, anon;
grant execute on function public.planspiel_personalkosten_lesen(text) to authenticated;
comment on function public.planspiel_personalkosten_lesen(text) is
  'Planspiel: abgelegte Personalkosten eines Jahres je Baustelle, nur ab drei bezahlten Personen; sonst gezeigt = false ohne Betrag.';
