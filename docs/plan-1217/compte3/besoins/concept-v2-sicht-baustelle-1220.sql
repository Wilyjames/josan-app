-- ============================================================
--  BESOIN COORD2 — concept:v2_sicht_baustelle_1220 (§16.5, lot 18, compte 3, 20.12.2026). NON POSÉE : à poser par COORD2.
--  Décision du Chef (20.12, 21:22Z) : un chantier que l'utilisateur n'a pas le droit de voir → seulement « nicht verfügbar ».
--  Aucun droit par chantier n'existe en base (app_state_lesbar est par clé, pas par chantier) : il faut cette table.
--  Règle : un compte SANS ligne n'est PAS restreint (la règle d'aujourd'hui) ; un compte AVEC au moins une ligne ne voit que
--  les chantiers listés (une ligne baustelle = '' : restreint à aucun chantier). Gérée par le droit existant rechte.write.
--  Le client (src/modules/v2/anschluss/baustelleSicht1220.js) lit public.v2_sichtbare_baustellen_1220() ; fonction absente
--  → la règle d'aujourd'hui ; toute autre erreur → fermé. Aucun nom de salarié, aucun montant, aucun motif : un uuid de compte
--  et un nom de chantier.
--  Nom proposé à la pose : supabase/migrations/20261220710000_v2_sicht_baustelle_1220.sql
--  Inverse : concept-v2-sicht-baustelle-1220.down.sql (à copier dans supabase/rollback/ à la pose).
--  Preuve PGlite : NON PROUVÉE sous la garde n°46 — script .pglite.mjs à jouer par COORD2 en mode autorisé avant la pose.
--  Preuve TEXTE : src/modules/v2/anschluss/__tests__/sicht-baustelle-1220.test.js ⑤ (idempotence, RLS, politiques, inverse, aucune paie).
-- ============================================================

create table if not exists public.v2_baustelle_sicht_1220 (
  user_id     uuid        not null,
  baustelle   text        not null check (baustelle = btrim(baustelle) and length(baustelle) <= 200),
  angelegt_am timestamptz not null default now(),
  primary key (user_id, baustelle)
);

alter table public.v2_baustelle_sicht_1220 enable row level security;
alter table public.v2_baustelle_sicht_1220 force row level security;

revoke all on public.v2_baustelle_sicht_1220 from public;
revoke all on public.v2_baustelle_sicht_1220 from anon;
grant select, insert, update, delete on public.v2_baustelle_sicht_1220 to authenticated;

drop policy if exists v2_baustelle_sicht_1220_lesen on public.v2_baustelle_sicht_1220;
create policy v2_baustelle_sicht_1220_lesen on public.v2_baustelle_sicht_1220
  for select to authenticated
  using (user_id = auth.uid() or public.hat_recht('rechte.write'));

drop policy if exists v2_baustelle_sicht_1220_schreiben on public.v2_baustelle_sicht_1220;
create policy v2_baustelle_sicht_1220_schreiben on public.v2_baustelle_sicht_1220
  for all to authenticated
  using (public.hat_recht('rechte.write'))
  with check (public.hat_recht('rechte.write'));

create or replace function public.v2_sichtbare_baustellen_1220()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when auth.uid() is not null and exists (select 1 from public.v2_baustelle_sicht_1220 s where s.user_id = auth.uid())
      then jsonb_build_object('eingeschraenkt', true, 'baustellen',
        coalesce((select jsonb_agg(s.baustelle order by s.baustelle) from public.v2_baustelle_sicht_1220 s
                  where s.user_id = auth.uid() and s.baustelle <> ''), '[]'::jsonb))
    else jsonb_build_object('eingeschraenkt', false)
  end
$$;

revoke all on function public.v2_sichtbare_baustellen_1220() from public;
revoke all on function public.v2_sichtbare_baustellen_1220() from anon;
grant execute on function public.v2_sichtbare_baustellen_1220() to authenticated;
