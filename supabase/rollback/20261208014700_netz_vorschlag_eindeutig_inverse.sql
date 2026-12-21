-- =============================================================================
-- INVERSE de 20261208014700_netz_vorschlag_eindeutig.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main). Rejouable.
--  ① l'index unique partiel tombe (D'ABORD : les lignes rouvertes ci-dessous seraient refusées par lui) ;
--  ② les propositions fermées par la correction (automatisch_grund = 'doppelt_1208', et elles seules) redeviennent
--     « offen », automatisch_am / automatisch_grund vidés (UPDATE seul, aucun DELETE) ;
--  ③ le CHECK de automatisch_grund revient à ses quatre valeurs (plus aucune ligne doppelt_1208 après ②) ;
--  ④ la porte tagesbericht_netz_vorschlaege_schreiben revient au corps de 20261128900300, à l'octet ;
--  ⑤ les deux fonctions neuves tombent.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
drop index if exists public.tagesbericht_netz_vorschlaege_offen_eindeutig;

-- ② ---------------------------------------------------------------------------
update public.tagesbericht_netz_vorschlaege
   set stand = 'offen', automatisch_am = null, automatisch_grund = null
 where stand = 'automatisch' and automatisch_grund = 'doppelt_1208';

-- ③ ---------------------------------------------------------------------------
alter table public.tagesbericht_netz_vorschlaege drop constraint if exists tagesbericht_netz_vorschlaege_automatisch_grund_check;
alter table public.tagesbericht_netz_vorschlaege add constraint tagesbericht_netz_vorschlaege_automatisch_grund_check
  check (automatisch_grund is null or automatisch_grund in ('stufe3', 'motor_erledigt', 'leitung_erledigt', 'periode_vorbei'));
comment on column public.tagesbericht_netz_vorschlaege.automatisch_grund is
  'Netz 000900 : vom Netz erledigt (stufe3 = wie das Ja der Leitung ; motor_erledigt = schon vom Motor getan ; leitung_erledigt = schon von der Leitung über eine Motor-Geste getan ; periode_vorbei = Zeitraum vorbei).';

-- ④ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_vorschlaege_schreiben(p_zeilen jsonb, p_bis timestamptz, p_zaehler jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_z jsonb;
  v_neu int := 0;
  v_da int := 0;
  v_ungueltig int := 0;
  v_n int;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  if jsonb_typeof(p_zeilen) is distinct from 'array' or p_bis is null then
    raise exception 'Netz: Zeilen und Stand sind Pflicht' using errcode = '22023';
  end if;
  for v_z in select e.value from jsonb_array_elements(p_zeilen) e loop
    if jsonb_typeof(v_z) <> 'object'
       or coalesce(v_z ->> 'tun', '') not in ('starten', 'melden', 'beenden')
       or coalesce(v_z ->> 'ablauf_id', '') !~ '^[a-z0-9_]{2,40}$'
       or coalesce(v_z ->> 'anlass', '') !~ '^[A-Za-z0-9_:#./-]{1,200}$'
       or coalesce(v_z ->> 'quelle', '') !~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$'
       or (jsonb_typeof(v_z -> 'draht_id') = 'string' and (v_z ->> 'draht_id') !~ '^[A-Z][0-9]{2,3}$')
       or (jsonb_typeof(v_z -> 'nr') = 'number' and (v_z ->> 'nr')::numeric not in (1, 2, 3, 4, 5, 6, 7, 8))
       or jsonb_typeof(v_z -> 'stufe') is distinct from 'number' or (v_z ->> 'stufe')::numeric not in (0, 1) then
      v_ungueltig := v_ungueltig + 1;
      continue;
    end if;
    insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe)
    values (v_z ->> 'tun', v_z ->> 'ablauf_id', case when jsonb_typeof(v_z -> 'nr') = 'number' then (v_z ->> 'nr')::int end,
            v_z ->> 'anlass', v_z ->> 'quelle', case when jsonb_typeof(v_z -> 'draht_id') = 'string' then v_z ->> 'draht_id' end,
            (v_z ->> 'stufe')::int)
    on conflict do nothing;
    get diagnostics v_n = row_count;
    if v_n > 0 then v_neu := v_neu + 1; else v_da := v_da + 1; end if;
  end loop;
  update public.tagesbericht_netz_uhr
     set glocken_bis = greatest(coalesce(glocken_bis, p_bis), p_bis), letzter_lauf = now(), letzter_grund = 'gelaufen',
         letzte_zaehler = jsonb_build_object('neu', v_neu, 'schon_da', v_da, 'ungueltig', v_ungueltig)
                          || case when jsonb_typeof(p_zaehler) = 'object' then
                               (select coalesce(jsonb_object_agg(k.key, k.value), '{}'::jsonb) from jsonb_each(p_zaehler) k
                                 where jsonb_typeof(k.value) in ('number', 'boolean') and k.key ~ '^[a-z_]{1,30}$')
                             else '{}'::jsonb end
   where id = 1;
  return jsonb_build_object('neu', v_neu, 'schon_da', v_da, 'ungueltig', v_ungueltig);
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlaege_schreiben(jsonb, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_vorschlaege_schreiben(jsonb, timestamptz, jsonb) to service_role;

-- ⑤ ---------------------------------------------------------------------------
drop function if exists public.netz_fz_protokoll_art(text);
drop function if exists public.netz_vorschlag_objekt(text);
