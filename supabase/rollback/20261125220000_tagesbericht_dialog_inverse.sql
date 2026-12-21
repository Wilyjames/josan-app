-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125220000_tagesbericht_dialog.sql (Tagesbericht B · Dialog).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:dialog"] = "aus" (UPDATE ||) suffit à tout
-- éteindre (42501 ; tagesbericht_themen_am ne rend plus la branche Weitergabe).
-- Cet inverse :
--   · remet tagesbericht_themen_am au corps de 20261124210000, copié À L'OCTET (même signature, mêmes droits) ;
--   · retire les 12 RPC et les 12 fonctions internes du dialogue (ordre inverse de la migration) ;
--   · GARDE les quatre tables et leurs lignes (on ne supprime pas) : tagesbericht_rueckmeldungen,
--     tagesbericht_faden_gelesen, tagesbericht_gf_punkte, tagesbericht_weitergaben ; et leurs entrées de
--     tabellen_klassen. Rejouer la migration (re-aller) les relit telles quelles.
--   · les cloches déjà posées (notifications tb:*) restent ; leur cible ouvre une vue qui se replie normalement.
-- =============================================================================

drop function if exists public.tagesbericht_weitergabe_zurueckziehen(uuid);
drop function if exists public.tagesbericht_weitergabe_entscheiden(uuid, boolean);
drop function if exists public.tagesbericht_weitergabe_anbieten(uuid, date, uuid, text, text);
drop function if exists public.tagesbericht_gf_punkte_offen();
drop function if exists public.tagesbericht_gf_punkt_erledigen(uuid, boolean);
drop function if exists public.tagesbericht_gf_punkt_zurueckziehen(uuid);
drop function if exists public.tagesbericht_gf_punkt_setzen(date, uuid, boolean, text, text);
drop function if exists public.tagesbericht_faden_gelesen(uuid, date);
drop function if exists public.tagesbericht_rueckmeldung_zuruecknehmen(uuid);
drop function if exists public.tagesbericht_rueckmeldung_korrigieren(uuid, text);
drop function if exists public.tagesbericht_rueckmeldung_schreiben(uuid, date, uuid, text, text, text, text, boolean);
drop function if exists public.tagesbericht_dialog_lesen(uuid, date, date);

-- tagesbericht_themen_am : le corps de 20261124210000, à l'octet (il ne lit plus aucune table du dialogue)
create or replace function public.tagesbericht_themen_am(p_profil uuid, p_datum date)
returns table (thema_id uuid, funktion_id text, art text)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct on (t.id) t.id, t.funktion_id, z.art
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
    join public.tagesbericht_themen t on t.funktion_id = z.funktion_id and t.archiviert_am is null
   where z.profil_id = p_profil and z.archiviert_am is null
     and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)
     and t.gueltig_ab <= p_datum and (t.gueltig_bis is null or t.gueltig_bis >= p_datum)
   order by t.id, case z.art when 'haupt' then 0 else 1 end;
$$;
revoke execute on function public.tagesbericht_themen_am(uuid, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_themen_am(uuid, date) to service_role;

drop function if exists public.tagesbericht_rueckmeldung_json(uuid, uuid);
drop function if exists public.tagesbericht_dialog_glocken_aufraeumen(uuid);
drop function if exists public.tagesbericht_dialog_gf_nachfuehren(boolean);
drop function if exists public.tagesbericht_dialog_glocke_weg(text);
drop function if exists public.tagesbericht_dialog_zahl_text(uuid, date, boolean);
drop function if exists public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean);
drop function if exists public.tagesbericht_dialog_thema_im_bericht(uuid, date, uuid);
drop function if exists public.tagesbericht_dialog_abwesend(uuid);
drop function if exists public.tagesbericht_dialog_vorname(uuid);
drop function if exists public.tagesbericht_dialog_gf(uuid);
drop function if exists public.tagesbericht_dialog_konto();
drop function if exists public.tagesbericht_dialog_an();
