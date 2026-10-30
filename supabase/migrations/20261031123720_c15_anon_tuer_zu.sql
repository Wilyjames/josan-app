-- =============================================================================
-- K3-LOS-R3 · C15 (Inhaber, QCM 30.10.2026) — DIE ANONYME TÜR WIRD IN DEN
-- MIGRATIONEN ZUGEMACHT, NICHT NUR IM DASHBOARD.
-- =============================================================================
-- Réponse de l'Inhaber (a) : « Tout fermer en un lot, en commençant par
-- l'accès anonyme ». Ce fichier fait le PREMIER point, celui que l'Inhaber
-- nomme : l'accès anonyme.
--
-- ÉTAT MESURÉ sur r363 `ad11ace5f` (PGlite, toutes les migrations + la graine
-- + les droits de table que Supabase pose par défaut) :
--   · `anon` n'a AUCUN droit de table dans public ............... 0
--   · `anon` n'a le droit d'exécuter AUCUNE fonction de public .. 0  (w477,
--     20261008110000, l'avait déjà fermé)
--   · aucune policy ne nomme `anon` ............................. 0
--   · toutes les tables de public portent la RLS ................ 0 sans
--   · MAIS : `pg_namespace.nspacl` de public contient encore
--       anon=U/pg_database_owner          ← L'USAGE DU SCHÉMA RESTE OUVERT
--
-- C'est le reste que docs/CONTROLE-AUTORISATION.md annonce depuis le 07.08
-- (« Le seul reste, mineur et non urgent »), et la décision de l'Inhaber du
-- même jour était « oui, faisons ça » (§ DÉCISION DU 07.08). Mais elle a été
-- faite À LA MAIN dans le dashboard : AUCUNE migration ne la porte. Or la règle
-- de la maison est que ce qui n'est pas dans ces fichiers n'existe pas. Un
-- projet reconstruit, ou une base remontée d'une sauvegarde, rouvrirait la
-- porte sans que personne le voie.
--
-- CE QUE ÇA FAIT :
--  1) l'usage du schéma `public` est retiré à `anon` : sans lui, rien de ce
--     qui est dans public n'est atteignable, même si une migration future
--     oubliait un `revoke` ou accordait un droit par mégarde. C'est le verrou
--     le plus haut, et il tient tout seul ;
--  2) par précaution et pour que ce soit écrit noir sur blanc, tous les droits
--     de table, de séquence et de fonction sont retirés à `anon` ;
--  3) les DROITS PAR DÉFAUT retirent `anon` des objets À VENIR : une table
--     créée demain ne lui donnera rien, sans que l'auteur ait à y penser.
--
-- CE QUI NE CHANGE PAS : `authenticated` et `service_role` ne sont PAS touchés.
-- L'app exige une connexion (`AuthGate` barre l'entrée), le temps réel passe
-- par le JWT `authenticated`, et l'authentification elle-même vit dans le
-- schéma `auth`, pas ici. La porte d'entrée reste donc exactement aussi large
-- pour qui est connecté.
--
-- CE QUI RESTE OUVERT, ET QUI N'EST PAS ICI. C15 parle d'un « lot de 9 points ».
-- La liste des neuf n'a pas été retrouvée (question posée au Koordinator,
-- #43 6532411779 point 2) ; l'ENTSCHEIDUNG (R3) du Leitstand est de fermer
-- l'accès anonyme et les portes démontrables, et de porter la liste ouverte au
-- RENDU. Un point mesuré mérite d'y figurer : une table CRÉÉE APRÈS COUP naît
-- avec `rowsecurity = false` (mesuré : une table neuve dans public n'a pas la
-- RLS). Rien ici ne l'impose, et l'imposer demanderait un déclencheur
-- d'événement sur le DDL — trop large pour ce lot, et le voisin d'un autre.
-- C'est un candidat pour les neuf, pas une décision que je prends seul.
--
-- Rejouable : `revoke` et `alter default privileges` sont idempotents.
--
-- Banc : src/__tests__/rechte/c15-anon-tuer-zu-pglite.test.js ①–⑥.
--
-- ROLLBACK (rouvre exactement ce qui est fermé ici) :
--   grant usage on schema public to anon;
--   alter default privileges in schema public grant select on tables to anon;
-- =============================================================================

-- 2) les droits déjà posés (par précaution : la mesure dit 0, on l'écrit quand même)
revoke all on all tables    in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke all on all functions in schema public from anon;

-- 3) les objets à venir ne donnent plus rien à anon
alter default privileges in schema public revoke all on tables    from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke all on functions from anon;

-- 1) le verrou le plus haut, en dernier pour que les revoke ci-dessus passent
revoke usage on schema public from anon;
