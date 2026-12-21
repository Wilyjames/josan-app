-- =============================================================================
-- INVERSE de 20261208032000_kraftstoff_lexoffice_schon_da.sql — M3, 08.12.2026
-- JAMAIS JOUÉE D'OFFICE (acte de M3, à la main).
-- AVANT : la clé kraftstoff:lexoffice_schon_da_1208 AUS (client ET fonction de bord la lisent ; l'écran sous AN lit les
-- colonnes que cette inverse retire). La fonction de bord peut rester celle de ce lot : AUS, elle ne touche à rien de neuf.
-- REFUSE (55000) :
--   · tant que read_from["kraftstoff:lexoffice_schon_da_1208"] = "an" (éteindre d'abord) ;
--   · tant qu'une ligne « bereits_in_lexoffice » est tenue par un bail.
-- Les lignes « bereits_in_lexoffice » repassent en « wartet_freigabe » (rien ne part sans une NOUVELLE Freigabe humaine :
-- jamais un doublon envoyé par l'inverse) ; la trace reste dans `aenderungen`. Retire les fonctions, les colonnes, et
-- rend la contrainte de statut de 20261201005130.
-- Rejouable.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'kraftstoff:lexoffice_schon_da_1208' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261208032000 refusé : kraftstoff:lexoffice_schon_da_1208 est an' using errcode = '55000';
  end if;
  if exists (select 1 from public.kraftstoff_lexoffice_belege where status = 'bereits_in_lexoffice' and lease_bis > now()) then
    raise exception 'Inverse 20261208032000 refusé : une ligne bereits_in_lexoffice est en cours' using errcode = '55000';
  end if;
end
$inv$;

do $inv2$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public'
              and table_name = 'kraftstoff_lexoffice_belege' and column_name = 'schon_da_nummer') then
    execute $u$
      update public.kraftstoff_lexoffice_belege
         set status = 'wartet_freigabe', lease_bis = null, aktualisiert_am = now(),
             aenderungen = aenderungen || jsonb_build_array(jsonb_build_object('feld', 'schon_da_inverse', 'vorher', 'bereits_in_lexoffice',
               'nachher', 'wartet_freigabe', 'von', null, 'am', now(), 'grund', coalesce(schon_da_nummer, 'ohne_nummer')))
       where status = 'bereits_in_lexoffice'$u$;
  end if;
end
$inv2$;

drop function if exists public.kraftstoff_lexoffice_abgleichen();
drop function if exists public.kraftstoff_lexoffice_erledigt(text, text);
drop function if exists public.kraftstoff_lexoffice_doch_senden(text, text);
drop function if exists public.kraftstoff_lexoffice_abgleich_holen(int);
drop function if exists public.kraftstoff_lexoffice_schon_da_flags(bigint[]);
drop function if exists public.kraftstoff_lexoffice_schon_da_melden(bigint, jsonb, text);
drop function if exists public.kraftstoff_lexoffice_abgleichbar(public.kraftstoff_lexoffice_belege);
drop function if exists public.kraftstoff_lexoffice_schon_da_an();

alter table public.kraftstoff_lexoffice_belege drop constraint if exists kraftstoff_lexoffice_belege_schon_da_form;
alter table public.kraftstoff_lexoffice_belege
  drop column if exists schon_da_voucher_id, drop column if exists schon_da_nummer, drop column if exists schon_da_datum,
  drop column if exists schon_da_betrag, drop column if exists schon_da_name_gleich, drop column if exists schon_da_anzahl,
  drop column if exists schon_da_vorher, drop column if exists schon_da_am, drop column if exists doch_senden,
  drop column if exists erledigt_am, drop column if exists erledigt_von, drop column if exists abgleich_am,
  drop column if exists abgleich_treffer;
alter table public.kraftstoff_lexoffice_uhr drop column if exists letzter_abgleich;

-- la contrainte de 20261201005130
alter table public.kraftstoff_lexoffice_belege drop constraint if exists kraftstoff_lexoffice_belege_status_check;
alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_status_check
  check (status in ('wartet_freigabe', 'wartet', 'gesendet', 'fehler', 'trocken', 'aufgegeben', 'verworfen'));
