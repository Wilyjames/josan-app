-- =============================================================================
--  T25 · lot 1 (12.11.2026, A.chef-lib / M2.chef-lib-a) — UNE façon de LIRE « supprimé ».
--  Numéro 20261112431300 (réserve M2 431300–431390).
--  Inventaire et plan : docs/t25/T25-INVENTAIRE-ET-PLAN.md.
--
--  LE GESTE : quatre tables qui marquent « supprimé » autrement que par deleted_at reçoivent une colonne
--  deleted_at GÉNÉRÉE (stored), calculée à partir de leur marque d'aujourd'hui. Rien n'est renommé, rien
--  n'est retiré, aucune ligne n'est écrite (pas d'UPDATE, pas de DELETE), aucun déclencheur n'est ajouté :
--  les écritures (reprises w477, contraintes de motif, verrou de mois de buero_zeiten) restent EXACTEMENT
--  celles d'aujourd'hui. Toutes les écritures connues nomment leurs colonnes (relevé : 20260912170000:1357,
--  20260912190000:1218/1257, 20260912200000:1111/1132, 20260912220000:1955 ; aucun lecteur client).
--    baustellen_fotos          : deleted_at = geloescht_am
--    fahrgemeinschaft_fahrten  : deleted_at = geloescht_am
--    buero_zeiten              : deleted_at = geloescht_am si geloescht (updated_at si la date manque), sinon null
--    datencenter_dokument_overlay : deleted_at = updated_at si geloescht, sinon null (date APPROCHÉE : la table
--                                   n'a pas de date de suppression)
--  Hors lot : statistik_eigene_kosten (copie obsolète, 20261104060000/20261104100000), material_stammdaten_tombstones
--  (une pierre tombale n'est pas une ligne supprimée), dokumentregister et unterkunft_kandidaten (lot 2, lecteurs client).
--  Aucun interrupteur : aucun écran ne lit ces colonnes (lot 3 = bascule des lecteurs, derrière AUS).
--
--  ROLLBACK :
--    alter table public.baustellen_fotos drop column if exists deleted_at;
--    alter table public.fahrgemeinschaft_fahrten drop column if exists deleted_at;
--    alter table public.buero_zeiten drop column if exists deleted_at;
--    alter table public.datencenter_dokument_overlay drop column if exists deleted_at;
--  Banc : src/__tests__/t25-1112/t25-deleted-at-lot1-pglite.test.js
-- =============================================================================

alter table public.baustellen_fotos
  add column if not exists deleted_at timestamptz generated always as (geloescht_am) stored;

alter table public.fahrgemeinschaft_fahrten
  add column if not exists deleted_at timestamptz generated always as (geloescht_am) stored;

alter table public.buero_zeiten
  add column if not exists deleted_at timestamptz
    generated always as (case when geloescht then coalesce(geloescht_am, updated_at) end) stored;

alter table public.datencenter_dokument_overlay
  add column if not exists deleted_at timestamptz
    generated always as (case when geloescht then updated_at end) stored;

comment on column public.baustellen_fotos.deleted_at is 'T25 (20261112431300) : générée = geloescht_am. Lecture seule ; on écrit geloescht_am.';
comment on column public.fahrgemeinschaft_fahrten.deleted_at is 'T25 (20261112431300) : générée = geloescht_am. Lecture seule ; on écrit geloescht_am.';
comment on column public.buero_zeiten.deleted_at is 'T25 (20261112431300) : générée = geloescht_am (ou updated_at) si geloescht. Lecture seule ; on écrit geloescht/geloescht_am.';
comment on column public.datencenter_dokument_overlay.deleted_at is 'T25 (20261112431300) : générée = updated_at si geloescht (date approchée). Lecture seule ; on écrit geloescht.';
