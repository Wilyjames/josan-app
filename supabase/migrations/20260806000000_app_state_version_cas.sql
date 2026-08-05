-- =============================================================================
--  app_state.version — compare-and-swap sur la table unique (06.08.2026)
--
--  POURQUOI. Tout l'état de l'app vit dans app_state (clé → valeur), et chaque
--  écriture est un cycle LIRE → MODIFIER → ÉCRIRE. Dans un onglet, la file
--  sSeriell (src/lib/storage.js) empêche deux cycles de se chevaucher. Entre
--  DEUX NAVIGATEURS elle ne peut rien : les deux lisent le même état, les deux
--  le réécrivent, et le premier disparaît sans bruit — un `upsert` ne demande
--  jamais si quelqu'un est passé entre-temps.
--
--  Deux planificateurs sur la même semaine, une tablette de chantier et un
--  bureau : c'est la situation normale de cette entreprise, pas un cas limite.
--
--  CE QUE FAIT CETTE MIGRATION. Une colonne `version` par ligne. Le client écrit
--  avec « ... WHERE key = ? AND version = ? » : si personne n'a bougé, la ligne
--  passe à version+1 ; sinon zéro ligne touchée, le client le voit, relit et
--  rejoue sa mutation sur l'état frais.
--
--  SANS RISQUE. Additive et idempotente : la colonne naît à 0 pour les lignes
--  existantes, et le client sait fonctionner AVANT comme APRÈS (il retombe sur
--  l'ancien upsert tant que la colonne n'existe pas). Les deux ordres de
--  déploiement — migration d'abord ou code d'abord — sont donc sûrs, et une
--  page déjà ouverte pendant la migration continue de marcher.
-- =============================================================================

alter table if exists public.app_state
  add column if not exists version bigint not null default 0;

-- Le client fait un UPDATE conditionnel puis lit la version rendue : il lui
-- faut le droit de la voir. (Aucune policy n'est créée ni modifiée ici — les
-- règles d'accès de la table restent EXACTEMENT ce qu'elles étaient.)
comment on column public.app_state.version is
  'Compteur de concurrence (compare-and-swap). Incrémenté par le client à chaque écriture conditionnelle ; une écriture dont la version ne correspond plus est refusée, ce qui évite les écrasements silencieux entre navigateurs.';
