# A.t37b — session_016ocQJcNQr9cCZ5oEYpWC82 — 12.11, pilotée par A.chef-lib
> ÉTAT PILOTE (A.chef-lib, 12.11 10:30Z) : a/t37b-1112 @e330f3aa45 · RENDU ACCEPTÉ (935/935) · wagon 35 · reste : A.mig relit 20261112402180 (+ vérifier qu'aucune écriture utilisateur ne passe par un déclencheur, exemptée par pg_trigger_depth()>0) · fenêtre ARCHIVÉE

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre du wagon T37b (train 35, décision d'A) : extension de la porte ArbZG T37 avant tout EIN.
- Seule autrice de : branche a/t37b-1112 ; supabase/migrations/20261112402180_t37b_arbzg_ausnahme_recht_server_frei.sql ;
  src/lib/__tests__/t37b-arbzg-server-frei-pglite.test.js ; src/lib/__tests__/t37b-arbzg-recht.test.js ;
  RAPPORT-a-t37b-1112.md ; ce fichier. Lignes modifiées (sur place) : src/lib/arbzgSchreiben.js (3 lignes + fin),
  src/lib/rechteKatalog.js (2 lignes), scripts/w4/rechte-saat.mjs (NACH_W4, SERVER_VORHANDEN).

## FAIT
- a/t37b-1112 @e330f3aa45 = coord/train-ecrans-5 @41e9dfc9f7 + merge a/t37-1112 @146762e693 + 1 commit.
- 402180 : exemption serveur (josan.intern, pg_trigger_depth, service_role) jugée dans le WHEN des constraint triggers ;
  droit sonder.arbzg_ausnahme (standard chefin) ; lecture de la trace avec le droit (ou sonder.vollzugriff) ;
  setzen refusée en AUS ; rien en file en AUS. 402110 intacte.
- Bancs : t37b ×2 rouges sans / verts avec ; 28 lecteurs droits 261/261 ; 53 fichiers arbzg + sentinelles 690/690 ;
  W4-Saat = Code ; echtzeit-karte aktuell.
- RENDU sur le bus à A.chef-lib (lot T37b).

## EN COURS
- Rien.

## À FAIRE
- Rien de mon côté. Pour le train : 402180 se pose APRÈS 402110 ; A.mig la relit (rejeu ×2).

## J'ATTENDS
- Verdict d'A.chef-lib / A.mig.

## Pièges connus
- Le WHEN d'un constraint trigger est évalué à l'écriture de la ligne : c'est ce qui rend josan.intern visible ; au COMMIT il vaut ''.
- L'écriture du plan par l'app passe par plan_woche_schreiben_kern (josan.intern) : le serveur ne la juge plus, la porte client (planung.js l.847) la juge.
- Un mécanisme du catalogue donne aussi le droit à administrator (unentziehbar master) : ne pas figer la liste des rôles à [geschaeftsfuehrung].
- Le banc T37 « sans le fichier » rejoue 402180 sans 402110 : d'où les DO + to_regprocedure/to_regclass.
- « plus par tout Dispo » lu comme « non plus par tout Dispo ».

## Règles
Je confirme : 0 signature dans mes commits ; 0 insertion dans App/styles/roles ; insertions src/lib uniquement SUR ligne
(et en fin de arbzgSchreiben.js) ; 0 navigateur ; 0 build ; 0 secret ; 0 DELETE ; aucun geste staging/prod ; pas de PR, stash, force-push.
