-- =============================================================================
-- W4 · RECHTE-EINHEIT (27.10.2026) — personal.akte_lesen : LA PERSONALAKTE
-- PROJETÉE (sans €, sans santé), POUR QM ET LES LECTEURS D'AUJOURD'HUI.
-- =============================================================================
-- Inhaber (coordination, 27.10.2026) : « Personalakte für QM: LESEN, aber OHNE €
-- und OHNE Gesundheit — Projektion statt ganze Zeile ». La projection (spec de
-- state:personalakte, lesen_mit personal.akte_lesen|personal.select) est
-- construite par RLS-Lesen (20261027040820_personalakte_projektion_qm.sql,
-- fix/r32-personalakte-qm) ; ici seulement la saat (répartition coordination) :
-- qualitaetsmanagement + chaque porteur de personal.select (la ligne entière
-- vaut aussi la projection). Administrator : trigger trg_rechte_katalog_nachziehen.
-- personal.select reste à QM retiré (030300 ②).
-- ROLLBACK : delete from public.role_permissions where permission = 'personal.akte_lesen';
-- =============================================================================

insert into public.role_permissions (rolle, permission) values
  ('qualitaetsmanagement', 'personal.akte_lesen')
on conflict do nothing;
insert into public.role_permissions (rolle, permission)
select rp.rolle, 'personal.akte_lesen'
  from public.role_permissions rp
 where rp.permission = 'personal.select'
on conflict do nothing;
