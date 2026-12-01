-- =============================================================================
-- INVERSE de 20261201005100_kraftstoff_lexoffice_tankbeleg.sql — M9, 01.12.2026
-- JAMAIS JOUÉ D'OFFICE (acte de M3, à la main), APRÈS l'inverse de 20261201005110 (le job).
-- REFUSE (55000) :
--   · tant que read_from["kraftstoff:lexoffice_1201"] = "an" (éteindre d'abord) ;
--   · tant que public.kraftstoff_lexoffice_belege porte une ligne — c'est la mémoire de ce qui est déjà parti chez
--     Lexware (numéros, ids de vouchers) : la perdre ferait renvoyer un Beleg si la migration était reposée. Ne passe
--     qu'avec l'accord EXPLICITE, dans la même session :  set josan.lexoffice_inverse_erlaubt = 'ja';
--     (copier d'abord la table si on veut la garder).
-- Retire le déclencheur trg_96 (le miroir kraftstoff_kv_eintraege redevient celui d'hier), les fonctions neuves, les
-- deux tables neuves et leurs lignes de tabellen_klassen. Aucun objet existant n'a été redéfini : rien à rendre.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'kraftstoff:lexoffice_1201' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261201005100 refusé : kraftstoff:lexoffice_1201 est an' using errcode = '55000';
  end if;
  if to_regclass('public.kraftstoff_lexoffice_belege') is not null
     and exists (select 1 from public.kraftstoff_lexoffice_belege)
     and coalesce(current_setting('josan.lexoffice_inverse_erlaubt', true), '') <> 'ja' then
    raise exception 'Inverse 20261201005100 refusé : kraftstoff_lexoffice_belege n''est pas vide (josan.lexoffice_inverse_erlaubt = ja pour forcer)'
      using errcode = '55000';
  end if;
end
$inv$;

drop trigger if exists trg_96_kraftstoff_lexoffice on public.kraftstoff_kv_eintraege;
drop function if exists public.kraftstoff_lexoffice_erneut_freigeben(text, text, text, numeric);   -- 005140 (si son inverse n'a pas été joué)
drop function if exists public.kraftstoff_lexoffice_holen(int, text);
drop function if exists public.kraftstoff_lexoffice_korrigierbar(text);
drop function if exists public.kraftstoff_lexoffice_zurueckziehen(text, text);   -- 005130 (si son inverse n'a pas été joué)
drop function if exists public.kraftstoff_lexoffice_betrag_folgen(text, text, text);
drop function if exists public.kraftstoff_lexoffice_freigeben(text, text, text, numeric);   -- 005120 (si son inverse n'a pas été joué)
drop function if exists public.kraftstoff_lexoffice_bearbeiten(text, text, text, numeric);
drop function if exists public.kraftstoff_lexoffice_tor(text, text);
drop function if exists public.kraftstoff_lexoffice_werte_setzen(bigint, text, numeric, uuid);
drop function if exists public.kraftstoff_lexoffice_freigeben(text, text);
drop function if exists public.kraftstoff_lexoffice_ticken();
drop function if exists public.kraftstoff_lexoffice_ergebnis(bigint, text, text, text, text, jsonb);
drop function if exists public.kraftstoff_lexoffice_holen(int);
drop function if exists public.kraftstoff_lexoffice_name(text);
drop function if exists public.kraftstoff_lexoffice_einreihen();
drop function if exists public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[]);
drop function if exists public.kraftstoff_lexoffice_dateien(jsonb);
drop function if exists public.kraftstoff_lexoffice_datum(text, timestamptz);
drop function if exists public.kraftstoff_lexoffice_nummer(text, int);
drop function if exists public.kraftstoff_lexoffice_an();
delete from public.tabellen_klassen where tabelle in ('kraftstoff_lexoffice_belege', 'kraftstoff_lexoffice_uhr');
drop table if exists public.kraftstoff_lexoffice_uhr;
drop table if exists public.kraftstoff_lexoffice_belege;
