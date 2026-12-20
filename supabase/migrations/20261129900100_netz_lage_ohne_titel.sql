-- =============================================================================
-- 20261129900100 · NETZ — G5 (remarque du GO de M3, t25p, 29.11) : la LAGE ne transmet plus le TITRE des Aufgaben.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- Le titre d'une Aufgabe est un texte libre. Le passage serveur ne s'en sert pas : banc netz-lauf ⑨, « mêmes lignes
-- avec, sans titre, et sans Aufgaben du tout » sur les 48 modèles de staging. Il ne sort donc plus de la base.
-- Seul changement : dans tagesbericht_netz_lage, l'objet d'une Aufgabe perd la clé 'titel'. Il garde id, funktion_id,
-- gueltig_ab, gueltig_bis et archiviert_am. Le reste du corps est celui de 20261128900300, à l'octet, avec les mêmes
-- droits (service_role seul).
-- Rejouable. Aucune donnée touchée, aucune table, aucun DELETE, aucun droit neuf.
-- Inverse : supabase/rollback/20261129900100_netz_lage_ohne_titel_inverse.sql (le corps de 900300, à l'octet).
-- Banc : src/lib/zwilling/__tests__/netz-1c-vorschlaege-pglite.test.js ③.
-- =============================================================================

do $g5$
begin
  if to_regprocedure('public.tagesbericht_netz_lage(timestamptz)') is null then
    raise exception '20261129900100 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$g5$;

create or replace function public.tagesbericht_netz_lage(p_bis timestamptz)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uhr public.tagesbericht_netz_uhr;
  v_heute date := public.tagesbericht_heute();
  v_ketten jsonb;
  v_frei jsonb := '[]'::jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  select * into v_uhr from public.tagesbericht_netz_uhr where id = 1;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_ketten := '[]'::jsonb;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then v_ketten := '[]'::jsonb; end if;
  if to_regprocedure('public.tagesbericht_feiertage_rp(integer)') is not null then
    select coalesce(jsonb_agg(to_char(d, 'YYYY-MM-DD')), '[]'::jsonb) into v_frei
      from unnest(coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int), '{}'::date[])
               || coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int + 1), '{}'::date[])) d;
  end if;
  return jsonb_build_object(
    'heute', to_char(v_heute, 'YYYY-MM-DD'),
    'feiertage', v_frei,
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.id, 'position', f.position,
                     'archiviert_am', f.archiviert_am) order by f.position, f.id) from public.tagesbericht_funktionen f), '[]'::jsonb),
    'aufgaben', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id,
                     'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis, 'archiviert_am', t.archiviert_am) order by t.funktion_id, t.position)
                   from public.tagesbericht_themen t), '[]'::jsonb),
    'ablaeufe', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'name', a.id, 'version', a.version, 'schritte', a.schritte,
                     'archiviert_am', a.archiviert_am) order by a.id) from public.tagesbericht_ablaeufe a), '[]'::jsonb),
    'entscheidungen', coalesce((select jsonb_agg(jsonb_build_object('draht_id', d.draht_id, 'entscheidung', d.entscheidung, 'stufe', d.stufe)
                     order by d.draht_id) from public.tagesbericht_draht_entscheidungen d), '[]'::jsonb),
    -- Glocken : le TYPE et l'id d'OBJET seulement (condition d) ; une ligne par (typ, objet)
    'glocken', coalesce((select jsonb_agg(jsonb_build_object('typ', g.typ, 'objekt', g.objekt) order by g.typ, g.objekt)
                   from (select distinct n.typ, coalesce(n.quelle_id, n.ref_id::text) objekt
                           from public.notifications n
                          where n.created_at > coalesce(v_uhr.glocken_bis, now() - interval '1 day')
                            and n.created_at <= p_bis
                            and n.typ ~ '^[a-z][a-z0-9_]{0,60}$') g), '[]'::jsonb),
    -- dossiers funktion_folge : id, modèle, clé d'Anlass (tirée de l'id), étapes — jamais le texte d'Anlass
    'dossiers', coalesce((select jsonb_agg(jsonb_build_object(
                     'id', d.v ->> 'id',
                     'modell', d.v #>> '{kontext,folge,modell,id}',
                     'anlass', split_part(d.v ->> 'id', ':', 3),
                     'abgebrochen', (d.v -> 'abgebrochen') is not null and jsonb_typeof(d.v -> 'abgebrochen') <> 'null',
                     'schritte', coalesce((select jsonb_agg(jsonb_build_object('nr', nullif(regexp_replace(s.s ->> 'code', '^folge_', ''), '')::int,
                                                                                 'stand', s.s ->> 'stand'))
                                             from jsonb_array_elements(case when jsonb_typeof(d.v -> 'schritte') = 'array' then d.v -> 'schritte' else '[]'::jsonb end) s(s)
                                            where (s.s ->> 'code') ~ '^folge_[1-8]$'), '[]'::jsonb)))
                   from jsonb_array_elements(v_ketten) d(v)
                  where d.v ->> 'kette' = 'funktion_folge' and (d.v ->> 'id') ~ '^funktion_folge:[a-z0-9_]{2,40}:[a-z0-9_]{2,40}$'), '[]'::jsonb));
end;
$$;
revoke all on function public.tagesbericht_netz_lage(timestamptz) from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_lage(timestamptz) to service_role;
