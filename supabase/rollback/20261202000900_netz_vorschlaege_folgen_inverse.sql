-- =============================================================================
-- INVERSE de 20261202000900_netz_vorschlaege_folgen.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que netz:vorschlaege_folgen_1202 est « an » (éteindre D'ABORD, et retirer la tâche planifiée).
-- Retire les SEULES fonctions neuves (netz_vorschlaege_folgen, netz_vorschlaege_folgen_an, netz_vorschlaege_periode_laeuft,
-- netz_automatik_heute). N'EFFACE RIEN : les colonnes automatisch_*, la table netz_vorschlaege_folgen_uhr, et le CHECK élargi
-- de « stand » restent (des lignes « automatisch » peuvent exister : l'historique ne se réécrit pas, et un CHECK rétréci
-- les refuserait). Une proposition « automatisch » n'est plus rendue par la lecture (stand ≠ offen), comme une décidée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:vorschlaege_folgen_1202' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261202000900 refusé : netz:vorschlaege_folgen_1202 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_automatik_heute();
drop function if exists public.netz_vorschlaege_folgen();
drop function if exists public.netz_vorschlaege_periode_laeuft(text, text, date);
drop function if exists public.netz_vorschlaege_folgen_an();
