-- =============================================================================
-- INVERSE de 20261203000050_netz_qv_vorschlaege.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que netz:qv_vorschlaege_1203 est « an » (éteindre D'ABORD).
-- Rend tagesbericht_netz_vorschlaege_lesen() au corps de 20261201001200 À L'OCTET (mêmes droits), puis retire
-- netz_qv_vorschlaege_an(). Aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:qv_vorschlaege_1203' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261203000050 refusé : netz:qv_vorschlaege_1203 est an' using errcode = '55000';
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
begin
  if not public.tagesbericht_netz_an() then
    raise exception 'Das Netz ist ausgeschaltet' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'tun', v.tun, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                     'anlass', v.anlass, 'quelle', v.quelle, 'draht_id', v.draht_id, 'stufe', v.stufe, 'erstellt_am', v.erstellt_am)
                     order by v.erstellt_am desc, v.id)
                     from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'
                      and not public.netz_motor_vorschlag_zu(v.id)), '[]'::jsonb);   -- M9 (01.12) : une proposition fermée ou démarrée par le moteur (clé netz:motor_1201) n'est plus rendue (hier : toutes les ouvertes)
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlaege_lesen() from public, anon;
grant execute on function public.tagesbericht_netz_vorschlaege_lesen() to authenticated, service_role;

drop function if exists public.netz_qv_vorschlaege_an();
