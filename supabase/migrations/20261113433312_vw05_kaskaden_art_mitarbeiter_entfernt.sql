-- =============================================================================
-- TRAIN 41 · VW-05 part 3 — LE CHECK kaskaden_art_liste S'ÉLARGIT À
-- 'mitarbeiter_entfernt'. ADDITIF : la liste GARDE 'baustelle_geloescht' et
-- garde « art is null ». Aucune donnée touchée, aucun DELETE, aucun UPDATE.
-- Numéro 20261113433312 (A.mig, 15.11.2026 05:24Z) : après 20261113433310 (B5,
-- la dernière du 41), avant 20261113433315 (P49, 42).
-- =============================================================================
-- LE DÉFAUT, NOMMÉ PAR VW-05 part 3 (m5/t41-vw05-1115@e3de98470b) :
--  Le retrait d'un Mitarbeiter écrit son intention dans le journal des
--  cascades, sous l'art 'mitarbeiter_entfernt'
--  (src/modules/verwaltung/repository.js#austrittAbsicht, TROISIÈME écrivain
--  d'absichtSchreiben après lib/baustelleCascade.js et lib/kaskade-journal.js).
--  Le CHECK kaskaden_art_liste, posé NOT VALID par
--  20261105090000_audit_e9_status_check_4.sql (l.53) et VALIDÉ par
--  20261105090200_audit_e9_validate.sql (l.19), n'admet que
--  'baustelle_geloescht'. Le serveur refuse donc la ligne (SQLSTATE 23514) dès
--  que le miroir KV de kaskaden (20261027080100) l'écrira, et l'intention est
--  perdue sans bruit. La TABLE, elle, nommait déjà les deux arts en
--  commentaire depuis sa création (20260912230000_j1, l.234 :
--  « 'baustelle_geloescht', 'mitarbeiter_entfernt', … ») : c'est le CHECK qui
--  est plus étroit que la table, pas l'inverse.
--
-- POURQUOI UN DROP CONSTRAINT, ET POURQUOI IL NE DÉTRUIT RIEN :
--  Un CHECK ne s'élargit pas en place. Un SECOND CHECK, sous un autre nom,
--  s'AJOUTERAIT au premier (ET logique) et le premier continuerait de refuser
--  'mitarbeiter_entfernt' : la pose serait sans effet. Et 20261105090000
--  n'écrit sa contrainte que si elle manque (« un CHECK déjà validé n'est
--  jamais redescendu »), donc la rejouer ne l'élargit pas non plus.
--  Le seul chemin est de remplacer la règle par une règle PLUS LARGE :
--  drop constraint, puis add … not valid, puis validate, dans la même
--  transaction. Ce DROP porte sur une RÈGLE, pas sur des données : aucune
--  ligne, aucun droit, aucun rôle, aucune colonne ne change, et à aucun
--  instant la table n'est sans règle pour une autre session — la transaction
--  prend un ACCESS EXCLUSIVE sur kaskaden et ne publie que l'état final.
--  Forme et numéro : A.mig, 15.11.2026 05:24Z. Le DROP CONSTRAINT a reçu le
--  OUI explicite de M4 le 15.11.2026 à 05:31Z, sur la forme de CTRL, devant la
--  règle « 0 DROP » : un seul fichier, une seule transaction, la table n'est
--  jamais sans CHECK, l'expression mot pour mot, le COMMENT refait, et le
--  RÜCKWEG borné. Ce fichier suit ces quatre conditions.
--
-- NOT VALID PUIS VALIDATE, comme 090000 puis 090200 :
--  NOT VALID d'abord, pour que l'ajout ne lise pas la table sous verrou long ;
--  VALIDATE ensuite, qui parcourt les lignes existantes. Toutes passent : la
--  nouvelle liste CONTIENT l'ancienne, donc toute ligne qui satisfaisait
--  l'ancien CHECK satisfait le nouveau. Mesuré au 05.11.2026 par le
--  coordinateur (lecture seule) : staging 36 lignes 'baustelle_geloescht',
--  prod 29, aucune valeur hors liste.
--
-- REJOUABLE : drop … if exists, puis add, puis validate (VALIDATE d'une
--  contrainte déjà valide ne fait rien).
--
-- RÜCKWEG — à ne jouer QUE s'il n'existe aucune ligne 'mitarbeiter_entfernt',
--  sinon le VALIDATE échoue (23514) :
--   begin;
--   alter table public.kaskaden drop constraint if exists kaskaden_art_liste;
--   alter table public.kaskaden add constraint kaskaden_art_liste
--     check (art is null or art in ('baustelle_geloescht')) not valid;
--   alter table public.kaskaden validate constraint kaskaden_art_liste;
--   commit;
--
-- NICHT GEÄNDERT : keine Zeile, kein Recht, keine Rolle, keine Spalte.
-- Bancs : src/__tests__/t41-vw05/vw05-kaskaden-art-pglite.test.js
--         src/__tests__/audit-e9/e9-status-check-4-pglite.test.js (inchangé)
-- =============================================================================

begin;

alter table public.kaskaden drop constraint if exists kaskaden_art_liste;

alter table public.kaskaden add constraint kaskaden_art_liste
  check (art is null or art in ('baustelle_geloescht', 'mitarbeiter_entfernt')) not valid;

alter table public.kaskaden validate constraint kaskaden_art_liste;

comment on constraint kaskaden_art_liste on public.kaskaden is
  'AUD-BACK-G6-013 (E9, 05.11.2026), élargi le 15.11.2026 (train 41, VW-05 part 3) : KASKADE_ART_BAUSTELLE (lib/baustelleCascade.js) ET KASKADE_ART_AUSTRITT (verwaltung/repository.js:4013), l''art du retrait d''un Mitarbeiter. Plus de « seul appelant » : absichtSchreiben en a plusieurs, et deux d''entre eux posent un art. NULL admis.';

commit;
