-- Aufenthaltstitel und Arbeitserlaubnis forment un type documentaire propre.
-- La migration de base contient déjà cette valeur pour les nouvelles bases ;
-- cette migration met à niveau les bases existantes sans réécrire l'enum.
alter type public.dokument_kategorie
  add value if not exists 'aufenthalt_arbeit' after 'vertrag';
