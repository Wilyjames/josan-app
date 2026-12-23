-- =============================================================================
-- 23.12.2026 (ordre du Chef) — PLANSPIEL-FASSUNG : LES DONNÉES DE LA PAGE, DERRIÈRE LA CONNEXION.
--
-- La nouvelle Fassung du Planspiel est une page statique, « /planspiel-fassung/ »
-- (public/planspiel-fassung/). Son CODE vit dans les fichiers publics ; ses DONNÉES
-- (vraies : noms, plans, montants) n'y vont JAMAIS. Elles vivent ici :
--
--   public.planspiel_fassung (fassung, teil, inhalt, hinterlegt_am)
--     · fassung : l'empreinte du code de la page (version.json : « code ») ;
--     · teil    : 'd1' | 'd2' | 'd3' — les trois blocs emballés de la page ;
--     · inhalt  : le bloc (texte emballé, illisible sans le code de la page).
--
-- QUI LIT : la Leitung seule — public.hat_recht('sonder.vollzugriff'), le droit
--   EXISTANT de l'Administrator et de la Geschäftsführung (20261028030400, même
--   écriture). Aucun droit neuf, aucun droit semé ni retiré. Tout autre compte :
--   zéro ligne. anon : aucun accès.
-- QUI ÉCRIT : personne par l'API (aucune politique d'écriture, aucun GRANT
--   d'écriture). Les blocs sont déposés en SQL par le propriétaire de la base, à
--   chaque nouvelle version de la page.
-- QUI APPELLE : le passage « /planspiel-fassung-laden » de l'app
--   (src/modules/planspielFassung/laden.js), avec la session de l'utilisateur.
--
-- INTERRUPTEUR : read_from["planspiel:fassung_1223"] = "an" montre le bouton de
--   l'écran Planspiel (client). Poser ce fichier ne change aucune clé et ne
--   dépose aucune donnée : la table naît vide.
-- Rejouable : create ... if not exists, drop policy if exists, on conflict.
-- Aucun DELETE. Aucune fonction.
-- ROLLBACK : supabase/rollback/20261223005900_planspiel_fassung_1223_inverse.sql.
-- Banc : src/__tests__/planspiel-fassung-1223/planspiel-fassung-rls-pglite.test.js
-- =============================================================================

create table if not exists public.planspiel_fassung (
  fassung        text not null check (fassung ~ '^[0-9A-Za-z._-]{4,64}$'),
  teil           text not null check (teil in ('d1', 'd2', 'd3')),
  inhalt         text not null check (inhalt <> ''),
  hinterlegt_am  timestamptz not null default now(),
  primary key (fassung, teil)
);
alter table public.planspiel_fassung enable row level security;
revoke all on table public.planspiel_fassung from public, anon, authenticated;
grant select on table public.planspiel_fassung to authenticated;
drop policy if exists planspiel_fassung_lesen on public.planspiel_fassung;
create policy planspiel_fassung_lesen on public.planspiel_fassung for select to authenticated
  using ((select public.hat_recht('sonder.vollzugriff')));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('planspiel_fassung', 'system',
  'Planspiel-Fassung (23.12.2026) : die drei gepackten Datenblöcke je Fassung der Seite /planspiel-fassung/ ; nur die Leitung liest, niemand schreibt über die API.',
  null)
on conflict (tabelle) do nothing;
