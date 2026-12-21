-- =============================================================================
-- 20261214120500 · Z1 AUTO-1214 (14.12.2026) — LA CLOCHE DU NETZ S'ÉTEINT QUAND SON FAIT A DISPARU (A2 d'AUTO-KOMM, repris ici :
-- une seule main sur le moteur, demande de DOK). Ajoutée AU-DESSUS (120100–120400 ne sont pas réécrites).
-- =============================================================================
--  ① public.netz_autopilot_glocken_erloeschen() — sous autopilot_darf('netz', 4) seulement (AUS : 0, rien ne bouge) : une cloche
--     « netz:motor:<geste> » encore active est RETIRÉE (zurueckgezogen_am = now()) quand son geste est hinfällig / abgelehnt /
--     eingespruch / kein_empfaenger, ou que son étape est fermée. Jamais de DELETE : la cloche reste, retirée. Écriture interne
--     encadrée par josan.intern (comme tagesbericht_uebergabe_glocken). Une étape ouverte garde sa cloche.
--  ② public.netz_autopilot_nachziehen() — le corps de 20261214120100, plus l'appel de ① juste après la phase qui ferme les
--     étapes (netz_autopilot_aufraeumen) et son nombre dans la trace (glocken_erloschen).
-- INVERSE : supabase/rollback/20261214120500_autopilot_glocken_inverse.sql (corps de 120100 ; ① reste, inerte).
-- =============================================================================

create or replace function public.netz_autopilot_glocken_erloeschen()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  n int := 0;
begin
  if not public.autopilot_darf('netz', 4) or to_regclass('public.notifications') is null then return 0; end if;
  perform set_config('josan.intern', 'on', true);
  with zu as (
    update public.notifications g set zurueckgezogen_am = now()
     where g.zurueckgezogen_am is null
       and g.quelle_id like 'netz:motor:%'
       and exists (select 1 from public.netz_motor_aktionen a
                     left join public.netz_motor_vorgaenge v on v.id = a.vorgang_id
                    where a.id::text = substr(g.quelle_id, 12)
                      and (a.zustand in ('hinfaellig', 'abgelehnt', 'eingespruch', 'kein_empfaenger') or v.stand = 'geschlossen'))
    returning 1)
  select count(*) into n from zu;
  perform set_config('josan.intern', '', true);
  return n;
end;
$$;
revoke all on function public.netz_autopilot_glocken_erloeschen() from public, anon, authenticated;
grant execute on function public.netz_autopilot_glocken_erloeschen() to service_role;

create or replace function public.netz_autopilot_nachziehen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  w jsonb := public.netz_motor_werte();
  v_h int := case when jsonb_typeof(w -> 'einspruch_stunden') = 'number' then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
  r record;
  st jsonb;
  v_st int;
  n int := 0; n_bleibt int := 0; n_tot int := 0; n_glocken int := 0;
begin
  if not public.autopilot_an('netz') or not public.netz_motor_an() or public.netz_motor_testmodus() then
    return jsonb_build_object('nachgezogen', 0, 'lauf', 'aus');
  end if;
  for r in select a.id, a.aktion, a.ablauf_id, a.nr, a.signal from public.netz_motor_aktionen a
            where a.zustand = 'vorgeschlagen' and not a.simuliert and a.schutz is distinct from 'paie'
            order by a.erstellt_am, a.id limit 25 for update skip locked loop
    st := public.netz_motor_stufe(r.aktion, r.ablauf_id, r.nr, r.signal, false);
    v_st := (st ->> 'stufe')::int;
    if st ->> 'schutz' = 'paie' or v_st is null or v_st < 2 then n_bleibt := n_bleibt + 1; continue; end if;
    update public.netz_motor_aktionen x
       set stufe = v_st, zustand = 'wartet', schutz = st ->> 'schutz',
           gewollt = case when (st ->> 'gewollt')::int <> v_st then (st ->> 'gewollt')::int end,
           faellig_ab = case when v_st = 2 then now() + make_interval(hours => v_h) else now() end
     where x.id = r.id and x.zustand = 'vorgeschlagen';
    n := n + 1;
  end loop;
  n_tot := public.netz_autopilot_aufraeumen();   -- ⑤ bis (point 3)
  n_glocken := public.netz_autopilot_glocken_erloeschen();   -- 120500 (A2 d'AUTO-KOMM, une seule main) : après la phase qui ferme
  update public.zwilling_autopilot_uhr set letzte_zaehler = coalesce(letzte_zaehler, '{}'::jsonb)
         || jsonb_build_object('nachgezogen', n, 'nachgezogen_bleibt', n_bleibt, 'nicht_mehr_verfolgt', n_tot, 'glocken_erloschen', n_glocken) where id = 1;
  return jsonb_build_object('nachgezogen', n, 'bleibt', n_bleibt, 'nicht_mehr_verfolgt', n_tot, 'glocken_erloschen', n_glocken, 'lauf', 'gelaufen');
end;
$$;
revoke all on function public.netz_autopilot_nachziehen() from public, anon, authenticated;
grant execute on function public.netz_autopilot_nachziehen() to service_role;
