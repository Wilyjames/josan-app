-- =============================================================================
-- INVERSE de 20261201001000_netz_motor_grund.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant qu'une des clés netz:motor_1201, netz:stufen_1201, netz:testmodus_1201 est "an", OU qu'il
-- reste une donnée du moteur (une étape suivie, un geste, un niveau, un réglage changé ou une version passée), OU que
-- l'inverse de 20261201001100 n'a pas été joué. Les fonctions et le déclencheur tombent ; les SIX TABLES RESTENT
-- (vides) et se relisent au re-aller. Aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select (c.value ->> 'netz:motor_1201') = 'an' or (c.value ->> 'netz:stufen_1201') = 'an' or (c.value ->> 'netz:testmodus_1201') = 'an'
                 from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261201001000 refusé : une clé netz:*_1201 est an' using errcode = '55000';
  end if;
  if exists (select 1 from public.netz_motor_aktionen) or exists (select 1 from public.netz_motor_vorgaenge)
     or exists (select 1 from public.netz_motor_stufen) or exists (select 1 from public.netz_motor_einstellungen_verlauf)
     or exists (select 1 from public.netz_motor_einstellungen where version > 1 or werte <> '{}'::jsonb) then
    raise exception 'Inverse 20261201001000 refusé : der Netz-Motor hat Daten' using errcode = '55000';
  end if;
  if to_regprocedure('public.netz_motor_ticken()') is not null then
    raise exception 'Inverse 20261201001000 refusé : zuerst das Inverse von 20261201001100 spielen' using errcode = '55000';
  end if;
end
$inv$;
drop trigger if exists trg_netz_motor_stufen_schutz on public.netz_motor_stufen;
drop function if exists public.netz_motor_stufen_schutz();
drop function if exists public.netz_motor_fakt_da(text, text, jsonb);
drop function if exists public.netz_motor_ereignisse();
drop function if exists public.netz_motor_dossiers();
drop function if exists public.netz_motor_werktage_seit(date, date);
drop function if exists public.netz_motor_werktage_plus(date, int);
drop function if exists public.netz_motor_werktag(date);
drop function if exists public.netz_motor_stufe(text, text, int, text, boolean);
drop function if exists public.netz_motor_schutz_element(text, text);
drop function if exists public.netz_motor_schutz(text, int, text);
drop function if exists public.netz_motor_testmodus();
drop function if exists public.netz_motor_werte();
drop function if exists public.netz_motor_standard();
drop function if exists public.netz_motor_an();
drop function if exists public.netz_motor_schalter(text);
