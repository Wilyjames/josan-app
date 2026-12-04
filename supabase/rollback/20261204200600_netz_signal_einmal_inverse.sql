-- =============================================================================
-- INVERSE de 20261204200600_netz_signal_einmal.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:signal_einmal_1204"] = "an" : éteindre la clé d'abord (retour immédiat :
-- le déclencheur rend alors chaque ligne telle quelle).
-- Retire le déclencheur, l'index et les 4 fonctions du lot. AUCUNE donnée n'est touchée : les cloches nées sans push sous la
-- clé (push_ergebnis = 'einmal') restent telles quelles — elles sont au panneau, non lues ; aucune n'est « rejouée ».
-- 0 DELETE, aucune table, aucune colonne (le lot n'en a créé aucune).
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:signal_einmal_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204200600 refusé : netz:signal_einmal_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

drop trigger if exists trg_06_netz_signal_einmal on public.notifications;
drop index if exists public.notifications_netz_signal_einmal_idx;
drop function if exists public.netz_signal_einmal_glocke();
drop function if exists public.netz_signal_einmal_von(text, text);
drop function if exists public.netz_signal_einmal_ausgabe(text);
drop function if exists public.netz_signal_einmal_an();
