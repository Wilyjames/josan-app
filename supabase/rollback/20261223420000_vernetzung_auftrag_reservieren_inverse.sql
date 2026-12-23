-- Inverse de 20261223420000_vernetzung_auftrag_reservieren.sql : la porte et les deux colonnes de réservation (valeurs
-- de 5 min, aucune donnée métier). Éteindre d'abord vernetzung:wirkung_projekte_1217.
drop function if exists public.zwilling_auftrag_reservieren(uuid);
alter table public.zwilling_auftraege drop column if exists reserviert_von;
alter table public.zwilling_auftraege drop column if exists reserviert_bis;
