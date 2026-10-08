-- ============================================================================
--  RETOUR DE 20261008130000_w482_statistiker_lohnkosten_je_baustelle.sql.
--
--  Remet le monde dans l etat du 13.09.2026 : la porte etroite disparait, la
--  permission qui ne nommait qu elle disparait, et le depannage `lohn.select`
--  revient chez `statistiker` et `projektmanager` pour que la Rentabilitat ne
--  retombe pas a 0,00 EUR de Lohn et a 77 % de marge.
--
--  L ORDRE COMPTE. Le droit d avant se repose AVANT que la porte ne tombe :
--  entre les deux instructions, le Statistiker doit pouvoir lire par un
--  chemin ou par l autre, jamais par aucun.
--
--  CE QUI NE SE DEFAIT PAS, ET C EST VOULU : les tetes (`_koepfe`) deposees
--  dans `state:lohnkosten` par le paquet de l app. Ce sont des NOMBRES de
--  personnes par chantier et par mois, aucun nom, aucun montant ; un lecteur
--  d avant les ignore (`normLohnkosten` jette ce qu il ne connait pas). Les
--  effacer ferait perdre une donnee sans rien fermer.
--
--  La ligne de 20261008130000 dans le registre, ecrite par
--  migration-anwenden.mjs, se retire par la derniere instruction.
-- ============================================================================

-- 1) Le depannage du 13.09 revient d abord.
insert into public.role_permissions (rolle, permission) values
  ('statistiker',    'lohn.select'),
  ('projektmanager', 'lohn.select')
on conflict do nothing;

-- 2) La porte etroite tombe ensuite.
drop function if exists public.lohnkosten_je_baustelle(text, boolean);

-- 3) La permission qui ne nommait que cette porte.
delete from public.role_permissions
 where permission = 'lohnkosten.select';

-- 4) Le registre.
delete from supabase_migrations.schema_migrations
 where version = '20261008130000';
