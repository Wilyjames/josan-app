-- =============================================================================
-- INVERSE de 20261204201110_netz_pause_fragt.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que netz:pause_fragt_1204 est « an » (éteindre D'ABORD), ET tant qu'une pause « fragt vorher » est en
-- cours (netz_pause_fragt.aktiv) : sans ses fonctions, « Fortsetzen » ne pourrait plus rendre le plafond d'avant — reprendre
-- D'ABORD (▶ dans le Cockpit), ou remonter le plafond par la Steuerung.
-- Retire les cinq fonctions du lot. Les deux tables RESTENT (le journal « qui, quand » ; sans les fonctions elles sont inertes).
-- 0 DELETE, aucune fonction existante touchée, aucun réglage du réseau touché.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:pause_fragt_1204' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261204201110 refusé : netz:pause_fragt_1204 est an' using errcode = '55000';
  end if;
  if to_regclass('public.netz_pause_fragt') is not null and exists (select 1 from public.netz_pause_fragt p where p.id = 1 and p.aktiv) then
    raise exception 'Inverse 20261204201110 refusé : eine Pause „fragt vorher“ läuft noch (zuerst fortsetzen)' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_pause_fragt_fortsetzen();
drop function if exists public.netz_pause_fragt_setzen();
drop function if exists public.netz_pause_fragt_status();
drop function if exists public.netz_pause_fragt_max();
drop function if exists public.netz_pause_fragt_an();
