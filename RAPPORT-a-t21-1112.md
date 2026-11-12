# RAPPORT A.t21 — T21 « Archiver les semaines de planning » (branche a/t21-1112)

Base : origin/coord/train-ecrans-5 @bcf6e6d236 (prod 33a).

## Fait
- Migration `supabase/migrations/20261112402100_t21_plan_woche_archivieren.sql` (plage A 20261112402100–199, donnée par A.chef-lib) :
  - RPC `plan_woche_archivieren(p_tag, p_grund)` : interrupteur `read_from["planung:woche_archivieren"]="an"` sinon `{ok:false,grund:"schalter_aus"}` sans écriture ;
    droit `sonder.vollzugriff` (master/chefin, 42501 sinon) — même droit que la restauration « plan » de la corbeille : qui archive doit pouvoir rendre ;
    dépôt Papierkorb (domaene plan, teil woche, semaine telle que lue + place dans plan:index) ; `plan_wochen.deleted_at=now()` ;
    miroir app_state : le tag sort de `plan:index` (version+1) ; `plan:week:<tag>` reste à l'octet ; Verlauf `plan_woche_archiviert`.
  - Restauration : `papierkorb_wiederherstellen_innen` renommée `_vor_t21` (inchangée) ; la nouvelle traite teil woche
    (deleted_at→null, tag remis à sa place dans plan:index), le reste passe à l'ancienne. La porte (droit + Verlauf) est inchangée.
  - Aucun DELETE. L'interrupteur n'est pas posé (A l'allume après la preuve).
- Client `src/lib/planWocheArchiv.js` : `wocheArchivieren(tag, {grund})`, AUS = aucun appel.

## Bancs (env -u VITE_SUPABASE_* …)
- `src/__tests__/t21/plan-woche-archivieren-pglite.test.js` : 5/5 verts ; ROUGE sans la migration (`T21_OHNE=1`) : 4 failed / 1 passed.
- `src/__tests__/t21/plan-woche-archiv-client.test.js` : 3/3.
- Non-régression : `ext21/papierkorb-plan-pglite` (18/18), `migrationen-selbstnennung`, `sim5-o4-migrationen-zweimal-pglite`,
  `agenten-migrationen-drei-entscheidungen`, `eventlog-direkt-garde` : verts (58/58 avec t21).

## FAUTE/DEMANDE (hors de mes fichiers)
- Propriétaire du planning (planung.js / écran corbeille) : (1) aucun bouton « Woche archivieren » n'appelle encore `wocheArchivieren` ;
  (2) l'écran corbeille doit nommer teil `woche` (bezeichnung « Woche <tag> » est déjà posée) ;
  (3) `plan_woche_schreiben` sur une semaine archivée écrit dans une semaine cachée (deleted_at reste) — garde à ajouter côté planning si voulu.
- Note : `kvs_plan_paritaet` verra la copie KV d'une semaine archivée comme surnuméraire (attendu, la copie reste à l'octet).

## Migrations
- 20261112402100_t21_plan_woche_archivieren.sql (neuve, à relire par A.mig, à poser par A : staging puis prod).

## POINT D'ARRÊT
fini — RENDU envoyé à A.chef-lib. Pour archiver 2056 : A pose la migration, allume l'interrupteur, appelle `select plan_woche_archivieren('<tag 2056>', '<Grund>')` en master/chefin.
