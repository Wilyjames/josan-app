-- =============================================================================
-- DROITS-FUITES · 5 (06.11.2026, décision B2 du propriétaire) — LA VUE
-- ma_dokumente_meta SUIT LA RÈGLE DE LA TABLE POUR LES PIÈCES MÉDICALES.
-- =============================================================================
-- CONSTAT (audit SQL prod, lecture seule, 06.11.) : la vue ma_dokumente_meta
-- (20260718400000, definer, security_barrier, filtre dokumente.meta.select)
-- rend les métadonnées (personne, type, catégorie, échéance, état) des
-- documents MÉDICAUX à einsatzleiter, teamleiter et verwaltung, alors que la
-- table ma_dokumente les réserve à dokumente.medizinisch.select
-- (policy ma_dokumente_select).
-- DÉCISION (Wilfrid, 06.11.) : seuls les rôles qui ont le droit sur les
-- documents médicaux voient ces métadonnées.
--
-- LE GESTE : la même vue (mêmes colonnes, même barrière, même filtre
-- dokumente.meta.select) + la règle de la table : une pièce médicale
-- (dokument_ist_medizinisch) seulement avec dokumente.medizinisch.select.
-- Aucun code de l'app ne lit cette vue (grep src/ functions/ desktop/ :
-- seul scripts/db-test.mjs) ; lecture seule pour authenticated (D03) gardée.
--
-- Banc : src/__tests__/droits-fuites/ajouts-3-6-pglite.test.js (rouge sans ce fichier).
-- ROLLBACK : rejouer la vue de 20260718400000 (sans la dernière condition),
--   puis les revoke/grant de 20261026200000_d03_views_rechte.sql.
-- =============================================================================

-- TOUR 3 (relecture T2, règle du coordinateur 06.11) : LE détail médical d'une pièce (typ_id médical,
-- kategorie, ablauf_am, note de contrôle, nom du type) ne se lit que par la personne elle-même et par les
-- rôles qui lisent déjà la pièce médicale dans Verwaltung — UNE fonction, réutilisée partout (cette vue,
-- med_maske du journal et des cloches, l'audit d'event_log ; 20261106120500).
create or replace function public.med_detail_erlaubt()
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select not public.app_state_ma_sitzung() and coalesce(public.authorize('dokumente.medizinisch.select'), false)
$$;
revoke all on function public.med_detail_erlaubt() from public, anon;
grant execute on function public.med_detail_erlaubt() to authenticated, service_role;

create or replace view public.ma_dokumente_meta
with (security_barrier = true) as
select d.id, d.mitarbeiter_id, d.typ_id, t.name as typ_name, t.kategorie,
       d.ablauf_am, d.status
from public.ma_dokumente d
join public.dokument_typen t on t.id = d.typ_id
where d.deleted_at is null
  and public.authorize('dokumente.meta.select')
  and (not public.dokument_ist_medizinisch(d.typ_id) or public.med_detail_erlaubt()
       or d.mitarbeiter_id = public.eigene_mitarbeiter_id());

revoke insert, update, delete, truncate, references, trigger on public.ma_dokumente_meta from public, anon, authenticated;
revoke select on public.ma_dokumente_meta from public, anon;
grant select on public.ma_dokumente_meta to authenticated;
comment on view public.ma_dokumente_meta is
  'Projection definer voulue (D03) : filtre dokumente.meta.select dans la vue, lecture seule. DROITS-FUITES 06.11.2026 : pièce médicale seulement avec dokumente.medizinisch.select (règle de la table ma_dokumente).';
