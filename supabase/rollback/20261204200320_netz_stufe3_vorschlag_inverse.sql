-- =============================================================================
-- INVERSE de 20261204200320_netz_stufe3_vorschlag.sql · (lot T14, M10-A3, 04.12) — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:stufe3_vorschlag_1204"] = "an".
-- Les six fonctions neuves tombent. Aucune fonction existante n'avait été redéfinie. Les versions de la Steuerung écrites
-- par « Übernehmen » RESTENT (netz_steuerung_versionen : aucune donnée retirée) ; elles se défont par la Steuerung.
-- Aucune table. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:stufe3_vorschlag_1204' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261204200320 refusé : netz:stufe3_vorschlag_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_stufe3_vorschlag_zuruecksetzen(text, int);
drop function if exists public.netz_stufe3_vorschlag_uebernehmen(text, text, int, uuid);
drop function if exists public.netz_stufe3_vorschlag();
drop function if exists public.netz_stufe3_vorschlag_plan();
drop function if exists public.netz_stufe3_grund(text, text);
drop function if exists public.netz_stufe3_vorschlag_an();
