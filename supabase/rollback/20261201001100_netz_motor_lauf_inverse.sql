-- =============================================================================
-- INVERSE de 20261201001100_netz_motor_lauf.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:motor_1201"] = "an" OU qu'il reste une ligne dans netz_motor_aktionen ou
-- netz_motor_vorgaenge (le journal ne se perd pas). Jouer D'ABORD l'inverse de 20261201001200. Si une tâche planifiée
-- appelle netz_motor_ticken, la retirer avant (acte de M3) : select cron.unschedule('netz-motor');
-- Les fonctions de ce fichier tombent ; aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:motor_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261201001100 refusé : netz:motor_1201 est an' using errcode = '55000';
  end if;
  if exists (select 1 from public.netz_motor_aktionen) or exists (select 1 from public.netz_motor_vorgaenge) then
    raise exception 'Inverse 20261201001100 refusé : der Netz-Motor hat Daten (netz_motor_aktionen / netz_motor_vorgaenge)' using errcode = '55000';
  end if;
  if to_regprocedure('public.netz_motor_vorschlag_zu(uuid)') is not null then
    raise exception 'Inverse 20261201001100 refusé : zuerst das Inverse von 20261201001200 spielen' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.netz_motor_einstellungen_setzen(jsonb, text, int);
drop function if exists public.netz_motor_stufe_setzen(text, text, text, int, text);
drop function if exists public.netz_motor_entscheiden(uuid, text);
drop function if exists public.netz_motor_lesen();
drop function if exists public.netz_motor_ticken();
drop function if exists public.netz_motor_ausfuehren(uuid, text);
drop function if exists public.netz_motor_aktion_anlegen(text, text, uuid, uuid, text, int, text, text, int, text, boolean);
drop function if exists public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid);
drop function if exists public.netz_motor_glocke(uuid[], uuid, text, text);
drop function if exists public.netz_motor_empfaenger(int, text, date);
drop function if exists public.netz_motor_traeger(text, date);
drop function if exists public.netz_motor_leitung();
