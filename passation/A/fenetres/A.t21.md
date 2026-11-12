# A.t21 — session_016ocQJZn6nbztqguyJdCFVs (ARCHIVÉE 07:49Z) — fichier réécrit par A.chef-lib — 12.11 09:10Z — FINI
> ÉTAT PILOTE (A.chef-lib, 12.11 10:30Z) : a/t21-1112 @ecc2f8daef (m02 corrigé par A.chef-lib : 9 écarts ausstehend 402100) · RENDU ACCEPTÉ · l'ancienne tête @bb44c47b56 est DANS le 34 (a/train34-1112 @8b9df83d49) : monter @ecc2f8daef ou reporter la ligne de manifeste · extension 431170 (M2, refus d'écrire une semaine archivée) OUI pour le 35 · reste : A pose 402100, interrupteur planung:woche_archivieren="an", archive la semaine 2056 · fenêtre ARCHIVÉE

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre de A.chef-lib pour la ligne T21 (archiver les semaines de planning). Fenêtre archivée : son pilote A.chef-lib tient ce fichier.
- Branche a/t21-1112 @bb44c47b56 (base 33a @bcf6e6d236). Décision d'A 08:24Z : 402100 ENTRE au 34 ; 429970 (M2) SORT, doublon.
- Fichiers : supabase/migrations/20261112402100_t21_plan_woche_archivieren.sql ; src/lib/planWocheArchiv.js ; src/__tests__/t21/{plan-woche-archivieren-pglite,plan-woche-archiv-client}.test.js ; RAPPORT-a-t21-1112.md.

## FAIT
- RPC plan_woche_archivieren(p_tag, p_grund) :
  - AUS (read_from["planung:woche_archivieren"] != "an") → {ok:false, grund:"schalter_aus"}, sans écriture ;
  - droit sonder.vollzugriff (42501 sinon) ;
  - dépôt dans la corbeille (domaine plan, teil woche) ; plan_wochen.deleted_at = now() ;
  - le tag sort de plan:index ; plan:week:<tag> reste à l'octet ; Verlauf plan_woche_archiviert.
- Restauration : papierkorb_wiederherstellen_innen renommée _vor_t21 (inchangée). La nouvelle traite teil woche et rend le reste à l'ancienne.
- Client planWocheArchiv.js : wocheArchivieren(tag, {grund}) ; AUS = aucun appel.
- Bancs : pglite 5/5 (4 rouges sans la migration), client 3/3, non-régression corbeille/migrations 58/58. Relu OUI par A.chef-lib, puis par A.mig.

## EN COURS
- Rien côté code.

## À FAIRE ensuite
- A pose 402100 (staging puis prod), allume l'interrupteur, archive la semaine 2056 : `select plan_woche_archivieren('<tag 2056>', '<Grund>')` en master/chefin (décision 5 du propriétaire).
- Extension proposée par M2.chef-serveur-2 : 431170, refus de plan_woche_schreiben sur une semaine archivée, même interrupteur, sans redéfinir la fonction.

## J'ATTENDS
- Propriétaire du planning : (1) un bouton « Woche archivieren » qui appelle wocheArchivieren ; (2) l'écran corbeille nomme teil « woche » ; (3) la garde plan_woche_schreiben (→ 431170).

## Pièges connus
- kvs_plan_paritaet verra la copie KV d'une semaine archivée comme surnuméraire : c'est attendu, la copie reste à l'octet.
- 429970 et 402100 posées ensemble → « function … is not unique » : 429970 est gelée et SORT.

## Règles
Confirmé : 0 DELETE ; 0 signature dans les commits ; 0 secret ; aucun geste staging/prod ; aucun navigateur.
