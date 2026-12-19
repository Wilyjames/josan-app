-- =============================================================================
-- 20261218595400_v2_signal_marken_serverzeit (compte 2, C2-PATCHS-SQL, 19.12.2026) — CORRECTIF F39 B2.
-- Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-L.md B2 (banc PGlite « PREUVE B2 », branche reprise/c2-relecture-c1-pose-l-1219).
-- Bug : 20261218170000:44-60 — seule geaendert_am est posée par la base ; gelesen_am, uebernommen_am, ausgefuehrt_am et
--   ergebnis_geprueft_am gardent l'heure envoyée par l'appareil (marken.js jetztIso) : « ausgeführt » en 2099, « gelesen » en 2000.
-- Correctif : CREATE OR REPLACE de la fonction du déclencheur public.v2_signal_marken_vorwaerts(), corps de 20261218170000 À
--   L'IDENTIQUE, sauf : une marque qui passe de NULL à une valeur prend pg_catalog.now() (à l'INSERT comme à l'UPDATE), quelle que
--   soit la valeur envoyée ; une marque déjà posée reste (« vers l'avant », inchangé). Le déclencheur lui-même n'est pas recréé.
--   Aucun appelant ne change : le client envoie toujours une valeur non nulle pour dire « posée ».
-- Aucune table, aucune colonne, aucune donnée touchée (les marques déjà posées gardent leur date), aucune porte de droits.
-- Inverse : supabase/rollback/20261218595400_v2_signal_marken_serverzeit_inverse.sql (le corps de 20261218170000).
-- =============================================================================

create or replace function public.v2_signal_marken_vorwaerts()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'UPDATE' then
    -- B2 (correctif 20261218595400) : une marque déjà posée reste ; une marque qui NAÎT prend l'heure de la base, jamais celle du client
    new.gelesen_am           := coalesce(old.gelesen_am, case when new.gelesen_am is not null then pg_catalog.now() end);
    new.uebernommen_am       := coalesce(old.uebernommen_am, case when new.uebernommen_am is not null then pg_catalog.now() end);
    new.ausgefuehrt_am       := coalesce(old.ausgefuehrt_am, case when new.ausgefuehrt_am is not null then pg_catalog.now() end);
    new.ergebnis_geprueft_am := coalesce(old.ergebnis_geprueft_am, case when new.ergebnis_geprueft_am is not null then pg_catalog.now() end);
    new.version              := greatest(old.version, new.version);
  else
    new.gelesen_am           := case when new.gelesen_am is not null then pg_catalog.now() end;
    new.uebernommen_am       := case when new.uebernommen_am is not null then pg_catalog.now() end;
    new.ausgefuehrt_am       := case when new.ausgefuehrt_am is not null then pg_catalog.now() end;
    new.ergebnis_geprueft_am := case when new.ergebnis_geprueft_am is not null then pg_catalog.now() end;
  end if;
  new.geaendert_von := auth.uid();
  new.geaendert_am  := pg_catalog.now();
  return new;
end;
$$;
revoke all on function public.v2_signal_marken_vorwaerts() from public, anon, authenticated;
