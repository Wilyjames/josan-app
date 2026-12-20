-- =============================================================================
-- INVERSE de 20261203000200_netz_qv_2.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que netz:qv_vorschlaege_1203 est « an » (éteindre D'ABORD).
-- Rend tagesbericht_netz_vorschlaege_lesen() au corps de 20261203000050 À L'OCTET (mêmes droits). Aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:qv_vorschlaege_1203' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261203000200 refusé : netz:qv_vorschlaege_1203 est an' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.tagesbericht_netz_vorschlaege_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_rollen text[];
  v_el boolean;
  v_fel text[];
  v_fabt text[];
begin
  if not public.tagesbericht_netz_an() then
    raise exception 'Das Netz ist ausgeschaltet' using errcode = '42501';
  end if;
  if not public.netz_qv_vorschlaege_an() or v_konto = 'leitung' then   -- M9 (03.12) netz-qv : clé AUS ou Leitung → la liste d'hier
    return coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'tun', v.tun, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                       'anlass', v.anlass, 'quelle', v.quelle, 'draht_id', v.draht_id, 'stufe', v.stufe, 'erstellt_am', v.erstellt_am)
                       order by v.erstellt_am desc, v.id)
                       from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'
                        and not public.netz_motor_vorschlag_zu(v.id)), '[]'::jsonb);
  end if;
  -- les profils de netz_leitstand (20261201002000) : rôles du compte, fonctions de l'Einsatzleitung, fonctions de ses Abteilungen
  v_rollen := coalesce(public.aktuelle_rollen(), '{}');
  v_el := 'einsatzleiter' = any (v_rollen);
  select coalesce(array_agg(fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = 'einsatzleiter'), '{}'),
         coalesce(array_agg(fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = any (v_rollen)), '{}')
    into v_fel, v_fabt
    from public.tagesbericht_funktion_abteilungen fa
    join public.tagesbericht_funktionen f on f.id = fa.funktion_id;
  if not v_el and cardinality(v_fabt) = 0 then
    return '[]'::jsonb;   -- Büro sans fonction : rien (pas 42501)
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'tun', v.tun, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                     'anlass', v.anlass, 'quelle', v.quelle, 'draht_id', v.draht_id, 'stufe', v.stufe, 'erstellt_am', v.erstellt_am)
                     order by v.erstellt_am desc, v.id)
                     from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'
                      and not public.netz_motor_vorschlag_zu(v.id)
                      and exists (select 1 from public.tagesbericht_ablaeufe a
                                    cross join lateral jsonb_array_elements(a.schritte) with ordinality s(value, i)
                                   where a.id = v.ablauf_id
                                     and ((v_el and s.value ->> 'funktion_id' = any (v_fel))
                                       or (s.value ->> 'funktion_id' = any (v_fabt)
                                           and (v.nr is null
                                                or coalesce(case when jsonb_typeof(s.value -> 'nr') = 'number' then (s.value ->> 'nr')::int end, s.i::int) = v.nr))))),
                  '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlaege_lesen() from public, anon;
grant execute on function public.tagesbericht_netz_vorschlaege_lesen() to authenticated, service_role;
