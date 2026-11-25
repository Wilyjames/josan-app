-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125330000_tagesbericht_hinweis_angaben.sql (Tagesbericht A+2b).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:datenschutz"] = "aus" (UPDATE ||) éteint le
-- Hinweis chez chacun ; les deux RPC de cette migration ne dépendent que de tagesbericht:modul.
-- Cet inverse :
--  · rend à public.tagesbericht_hinweis_fassung() son corps de 20261125100000, MOT POUR MOT (« select 1 »,
--    sql, immutable, sans security definer), avec ses droits (service_role seul) ;
--  · rend à public.tagesbericht_hinweis_lesen() et à public.tagesbericht_hinweis_bestaetigen(int) leur corps de
--    20261125100000, MOT POUR MOT, avec leurs droits (r2) ;
--  · retire les 5 fonctions neuves (ordre inverse) ;
--  · garde la TABLE public.tagesbericht_hinweis_angaben avec ses valeurs, sa version, sa fassung et ses
--    korrekturen, et la colonne tagesbericht_personen.hinweis_textfassung avec ses valeurs (aucune donnée perdue,
--    jamais de DELETE) : elles se relisent si la migration est rejouée (re-aller).
-- =============================================================================
-- r2 : l'appel d'avant r2 et le Hinweis reprennent leur corps de 20261125100000 AVANT que les fonctions neuves tombent.
-- Le Hinweis de SOI : la Fassung courante, celle lue, et quand.
create or replace function public.tagesbericht_hinweis_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  p public.tagesbericht_personen;
begin
  perform public.tagesbericht_datenschutz_konto();
  select * into p from public.tagesbericht_personen x where x.profil_id = ich;
  return jsonb_build_object('aktuell', public.tagesbericht_hinweis_fassung(),
                            'fassung', p.hinweis_fassung, 'am', p.hinweis_am);
end;
$$;
revoke execute on function public.tagesbericht_hinweis_lesen() from public, anon;
grant execute on function public.tagesbericht_hinweis_lesen() to authenticated, service_role;

-- « Verstanden » : seulement la Fassung courante ; rejeu = la première date ; rien d'autre ne bouge.
create or replace function public.tagesbericht_hinweis_bestaetigen(p_fassung int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  perform public.tagesbericht_datenschutz_konto();
  if p_fassung is distinct from public.tagesbericht_hinweis_fassung() then
    raise exception 'Veraltete Fassung des Datenschutzhinweises — bitte neu laden' using errcode = '22023';
  end if;
  insert into public.tagesbericht_personen as x (profil_id, hinweis_fassung, hinweis_am)
  values (ich, p_fassung, now())
  on conflict (profil_id) do update
    set hinweis_am = case when x.hinweis_fassung = excluded.hinweis_fassung then x.hinweis_am else now() end,
        hinweis_fassung = excluded.hinweis_fassung;   -- std_*, farbe, geaendert_am, geaendert_von : intouchés
  return public.tagesbericht_hinweis_lesen();
end;
$$;
revoke execute on function public.tagesbericht_hinweis_bestaetigen(int) from public, anon;
grant execute on function public.tagesbericht_hinweis_bestaetigen(int) to authenticated, service_role;

drop function if exists public.tagesbericht_hinweis_bestaetigen(int, int);
drop function if exists public.tagesbericht_hinweis_textfassung();
drop function if exists public.tagesbericht_hinweis_angaben_schreiben(jsonb, int);
drop function if exists public.tagesbericht_hinweis_angaben_lesen();
drop function if exists public.tagesbericht_hinweis_angaben_json();

-- La Fassung courante du Datenschutzhinweis = HINWEIS_FASSUNG de konstanten.js (banc).
create or replace function public.tagesbericht_hinweis_fassung()
returns int
language sql
immutable
set search_path = ''
as $$ select 1 $$;
revoke all on function public.tagesbericht_hinweis_fassung() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_fassung() to service_role;
-- 20261125100000 ne commentait pas cette fonction : le commentaire de 20261125330000 part avec elle.
comment on function public.tagesbericht_hinweis_fassung() is null;
