-- =============================================================================
-- INVERSE de 20261202000800_netz_echt_fortsetzen.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que netz:echt_fortsetzen_1202 est « an » (éteindre D'ABORD : le bouton ▶ du Cockpit revient alors à
-- l'explication + l'ouverture de la Steuerung). Retire la SEULE fonction neuve, public.netz_echt_fortsetzen().
-- N'EFFACE RIEN : la table des origines netz_echt_ursprung (r3) et ses lignes, les versions créées par « Im Cockpit fortgesetzt », les pointeurs de décision (netz_echt_entscheidung,
-- netz_echt_alles) qui les suivent, le réglage et l'horloge du moteur restent tels quels (l'historique ne se réécrit pas ;
-- l'instantané de ces versions est celui de la décision). À jouer AVANT les inverses de 20261202000510 / 000500.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:echt_fortsetzen_1202' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261202000800 refusé : netz:echt_fortsetzen_1202 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_echt_fortsetzen();
