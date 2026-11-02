-- ============================================================
--  ABW-PROD-BAUSTELLE-LOESCHEN-FK-01 — EIN LÖSCHJOURNAL ÜBERLEBT, WAS ES
--  BEZEUGT.
--
--  LE FAIT, MESURÉ EN PRODUCTION PAR LES UTILISATEURS. Le 22.10.2026 entre
--  14:42 et 14:47 UTC, cinq suppressions de Baustelle ont échoué — Wilfrid
--  quatre fois, t.yaffo une fois — toutes avec le même motif :
--
--    insert or update on table "baustellen_loeschungen" violates foreign key
--    constraint "baustellen_loeschungen_baustelle_id_fkey"
--
--  LA CAUSE, deux lignes adjacentes de
--  20260912390000_k6b_die_kaskade_sucht_wo_die_daten_wirklich_sind.sql
--  (fonction public.baustelle_tabellen_loeschen) :
--
--    if v_id is not null then delete from public.baustellen where id = v_id; end if;
--    ...
--    insert into public.baustellen_loeschungen (lauf_id, baustelle_name, baustelle_id, am)
--    values (p_lauf_id, btrim(p_baustelle), v_id, now());
--
--  La fonction supprime la ligne `baustellen`, PUIS écrit le journal en y
--  portant l'id qu'elle vient de supprimer. Le `on delete set null` de la
--  colonne n'y peut rien : il protège les lignes de journal qui existent DÉJÀ
--  quand le parent meurt, il ne dit rien d'un INSERT postérieur à sa mort.
--
--  CE QUE LA MESURE AJOUTE (PGlite, toutes les migrations, l'appel RÉEL de la
--  fonction sous un rôle qui porte `config.write`) :
--
--   · CE N'EST PAS UN CAS LIMITE, C'EST LE CHEMIN PRINCIPAL. L'échec arrive
--     chaque fois que la Baustelle EXISTE (`v_id` non nul) et qu'un `lauf_id`
--     est fourni. Le geste ne « passe » que lorsque le nom ne résout AUCUNE
--     ligne — alors `v_id` est NULL, et NULL satisfait toujours une clef
--     étrangère. La suppression réussit son journal exactement quand il n'y
--     avait rien à supprimer.
--
--   · RIEN N'EST FAIT À MOITIÉ, et c'est la seule bonne nouvelle : la fonction
--     est UNE instruction, donc tout est annulé. Après l'échec, la Baustelle
--     et ses Schichten sont encore là. L'utilisateur reçoit un message
--     technique, et son chantier ne part pas.
--
--  LE CORRECTIF, ET POURQUOI C'EST CELUI-LÀ. Un journal de SUPPRESSION ne peut
--  pas référencer la table vivante : c'est contradictoire avec sa raison
--  d'être, et la maison le savait déjà — la colonne voisine porte en
--  commentaire, depuis le premier jour, « le NOM tel qu'il était : il survit à
--  la ligne baustellen ». L'auteur avait prévu que la ligne meure. La clef
--  étrangère sur `baustelle_id` est le reste d'une incohérence, pas une
--  protection. L'id demeure — comme MÉMOIRE (un uuid simple), plus comme
--  référence.
--
--  UN SECOND EFFET, VOULU ET MESURÉ. La cascade cherche ses tables dans
--  `pg_constraint` (branche ① de la même fonction : « toute table portant une
--  clef étrangère vers baustellen et classée betrieb/gemischt »). Or
--  `baustellen_loeschungen` est classée `betrieb` (catalogue k1 : toute table
--  non nommée l'est par défaut) : la cascade EFFAÇAIT donc aussi les traces
--  des suppressions passées de ce chantier — la mémoire de la maison, emportée
--  par le geste même qu'elle devait garder. En retirant la clef étrangère, la
--  table quitte `pg_constraint` pour `baustellen` et sort de ce balayage.
--  Un seul geste répare les deux.
--
--  CE QUE CE CORRECTIF NE CORRIGE PAS, et qu'il faut nommer plutôt que taire :
--  l'ordre des deux lignes reste contre-intuitif (effacer avant de consigner).
--  Avec la clef retirée le journal s'écrit toujours, donc le défaut mesuré
--  disparaît ; mais si un jour cet INSERT échoue pour une autre raison, la
--  suppression échouera de nouveau en bloc. Consigner l'intention D'ABORD et
--  la marquer accomplie ensuite est un choix de conception, pas une migration.
--
--  Écrit par O4 (périmètre étendu par écrit au §0 bis le 22.10 à 22 h 02, par
--  délégation de Wilfrid, pour ce seul ordre et sur la branche
--  sim5/korrektur-o4). Banc :
--  src/__tests__/sim5-abw-prod-baustelle-loeschen-fk-pglite.test.js
--  Fix : docs/.../fix/ABW-PROD-BAUSTELLE-LOESCHEN-FK-01-DIAGNOSTIC-O4.md
-- ============================================================

alter table public.baustellen_loeschungen
  drop constraint if exists baustellen_loeschungen_baustelle_id_fkey;

comment on column public.baustellen_loeschungen.baustelle_id is
  'L''id du chantier TEL QU''IL ÉTAIT. Une MÉMOIRE, pas une référence : la '
  'ligne baustellen n''existe plus quand cette ligne-ci s''écrit. Aucune clef '
  'étrangère ici — ABW-PROD-BAUSTELLE-LOESCHEN-FK-01, 22.10.2026.';
