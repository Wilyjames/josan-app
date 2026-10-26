-- =============================================================================
-- 26.10.2026 · W2 P14 — LA CLOCHE SE LIT PAR SON DERNIER CHANGEMENT.
--
-- La liste (src/modules/notifications/repository.js, tables.list) relisait
-- TOUTES les lignes ouvertes du compte à chaque invalidation : chez
-- l'Administrator du staging, ~1 700 lignes en trois pages, 250 fois en
-- quatre minutes de repos. Le client lit désormais en incrémental
-- (glockeZeilen.js) : les lignes NÉES ou CHANGÉES depuis son dernier état.
-- `created_at` dit les naissances (et les réémissions, qui le renouvellent) ;
-- rien ne disait les CHANGEMENTS (lu, accusé, refus, report, retrait). D'où
-- `updated_at`, posé par le trigger générique de la maison (setze_updated_at,
-- 20260717000004) à chaque update.
--
-- Le trigger `trg_00_schutz` (garde des colonnes) passe AVANT `trg_90` (ordre
-- alphabétique) et ne nomme pas `updated_at` : il ne bouge pas.
-- Sans cette migration le client retombe sur `created_at` seul et sur une
-- lecture complète toutes les 10 minutes. Idempotent.
-- =============================================================================

alter table public.notifications
  add column if not exists updated_at timestamptz not null default now();

comment on column public.notifications.updated_at is
  'W2 P14 : l''instant du dernier changement de la ligne (trigger trg_90_updated_at). Curseur de la lecture incrémentale de la cloche.';

create index if not exists notifications_empfaenger_updated_idx
  on public.notifications (empfaenger_id, updated_at);

drop trigger if exists trg_90_updated_at on public.notifications;
create trigger trg_90_updated_at before update on public.notifications
  for each row execute function public.setze_updated_at();
