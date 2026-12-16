-- =============================================================================
-- INVERSE de 20261216100200_frist_eine_quelle.sql (FIX-CHIFFRES 16.12, audit 4 point 1.4).
-- Les deux triggers sont DÉSACTIVÉS (pas supprimés) : chaque écran réécrit sa propre table, comme hier. Les valeurs déjà
-- recopiées restent (elles sont tracées : zwilling_regler_verlauf et netz_reglage_versionen, grund « FIX-CHIFFRES 1216 … »).
-- Rien n'est effacé.
-- =============================================================================
do $r$ begin
  if exists (select 1 from pg_trigger where tgname = 'frist_eine_1216_aus_reglage') then
    alter table public.netz_reglage_versionen disable trigger frist_eine_1216_aus_reglage;
  end if;
  if exists (select 1 from pg_trigger where tgname = 'frist_eine_1216_ins_modell') then
    alter table public.zwilling_frist disable trigger frist_eine_1216_ins_modell;
  end if;
end $r$;
