-- =============================================================================
-- INVERSE de 20261222121000_perf_netz_automatik_heute_1222 (C2-VITESSE-SERVEUR, 22.12.2026) : netz_automatik_heute reprend le
-- corps de 20261214120100 à l'octet ; les deux fonctions neuves sont retirées. Idempotent.
-- Plus simple : laisser la migration et remettre read_from["perf:netz_automatik_heute_1222"] à « aus » (effet immédiat).
-- =============================================================================

create or replace function public.netz_automatik_heute()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date;
  v_von timestamptz;
  v_bis timestamptz;
begin
  if not public.netz_vorschlaege_folgen_an() then   -- AUTO-1214 : vrai aussi sous la clé maîtresse (③)
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (netz:vorschlaege_folgen_1202)' using errcode = '55000';
  end if;
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Automatik liest die Geschäftsführung' using errcode = '42501';
  end if;
  v_heute := public.tagesbericht_heute();
  v_von := v_heute::timestamp at time zone 'Europe/Berlin';          -- R2 (M3) : le jour de Berlin en intervalle (index utilisable)
  v_bis := (v_heute + 1)::timestamp at time zone 'Europe/Berlin';
  return jsonb_build_object(
    -- D1 (M3) : seuls les DÉPARTS faits par le moteur (pas les rappels, relais, ni les fermetures de suivi d'une étape
    -- déjà faite dans le dossier — celle-ci est comptée par le Cockpit depuis le dossier)
    'motor_heute', (select count(*) from public.netz_motor_aktionen a where not a.simuliert and a.zustand = 'ausgefuehrt'
                      and a.aktion = 'starten' and a.erledigt_von = 'motor' and a.erledigt_am >= v_von and a.erledigt_am < v_bis),
    'vorschlaege_heute', (select count(*) from public.tagesbericht_netz_vorschlaege v where v.stand = 'automatisch'
                      and v.automatisch_grund = 'stufe3' and v.automatisch_am >= v_von and v.automatisch_am < v_bis),
    -- D1 (M3) : seules les étapes nées du moteur (herkunft motor) ; celles d'un dossier sont déjà dans « Läuft gerade »
    'laeuft', (select count(*) from public.netz_motor_vorgaenge v where v.stand = 'offen' and v.herkunft = 'motor'))
    || case when public.autopilot_an('netz') then public.netz_autopilot_heute(v_von, v_bis) else '{}'::jsonb end;   -- AUTO-1214 (14.12) : sous la clé maîtresse, ce que le Netz a fait seul et ce qui attend VRAIMENT un humain (AUS : les trois nombres d'hier)
end;
$$;
revoke all on function public.netz_automatik_heute() from public, anon;
grant execute on function public.netz_automatik_heute() to authenticated;

drop function if exists public.netz_autopilot_heute_1222(timestamptz, timestamptz);
drop function if exists public.perf_netz_automatik_heute_1222_an();
