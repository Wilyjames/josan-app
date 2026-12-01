-- =============================================================================
-- INVERSE de 20261201004200_netz_leitung_entscheid.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant qu'une clé netz:* de read_from est "an" (dont netz:leitung_entscheid_1201 et la clé client
-- netz:leitung_bildschirm_1201) : éteindre D'ABORD. Retire les cinq fonctions neuves de 004200 ; aucune fonction existante
-- n'a été redéfinie (rien à rendre) ; aucune donnée touchée : les décisions prises par l'écran restent dans le journal du
-- moteur (netz_motor_aktionen / netz_motor_vorgaenge, comme si netz_motor_entscheiden avait été appelée directement).
-- À jouer AVANT les inverses de 004100 et des migrations précédentes (004200 n'en bloque aucun, mais l'ordre inverse est
-- la règle).
-- =============================================================================
do $inv$
begin
  if exists (select 1 from public.app_config c, jsonb_each_text(case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) k
              where c.key = 'read_from' and k.key like 'netz:%' and k.value = 'an') then
    raise exception 'Inverse 20261201004200 refusé : une clé netz:* est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_leitung_entscheiden(text, text);
drop function if exists public.netz_leitung_lesen();
drop function if exists public.netz_leitung_person(text, uuid);
drop function if exists public.netz_leitung_wer();
drop function if exists public.netz_leitung_entscheid_an();
