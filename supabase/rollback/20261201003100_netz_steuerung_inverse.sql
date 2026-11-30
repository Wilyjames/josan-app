-- =============================================================================
-- INVERSE de 20261201003100_netz_steuerung.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:steuerung_1201"] = "an", OU qu'il reste une version ou une simulation
-- (l'historique « qui, quand, pourquoi » ne se perd pas). Les fonctions tombent ; les DEUX TABLES RESTENT (vides) et se
-- relisent au re-aller. Aucune donnée touchée ; aucune fonction du moteur (lot B) n'a été redéfinie, rien à rendre.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:steuerung_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261201003100 refusé : netz:steuerung_1201 est an' using errcode = '55000';
  end if;
  if exists (select 1 from public.netz_steuerung_versionen) or exists (select 1 from public.netz_steuerung_simulationen) then
    raise exception 'Inverse 20261201003100 refusé : die Steuerung hat Versionen oder Simulationen' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.netz_steuerung_versionen();
drop function if exists public.netz_steuerung_zurueck(int, text);
drop function if exists public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid);
drop function if exists public.netz_steuerung_simulation_melden(jsonb, jsonb, int, jsonb);
drop function if exists public.netz_steuerung_ausgangslage();
drop function if exists public.netz_steuerung_grund(text);
drop function if exists public.netz_steuerung_stufen_pruefen(jsonb);
drop function if exists public.netz_steuerung_hash(jsonb, jsonb);
drop function if exists public.netz_steuerung_stufen_jetzt();
drop function if exists public.netz_steuerung_stufen_norm(jsonb);
drop function if exists public.netz_steuerung_leitung();
drop function if exists public.netz_steuerung_an();
