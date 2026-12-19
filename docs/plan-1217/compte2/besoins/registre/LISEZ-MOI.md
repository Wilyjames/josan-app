# besoins/registre — preuves de test du compte 2 pour `scripts/v2-registre/registre.mjs --tests` (I77, mis à jour I98)

- Fichiers : `tests-c2-utc.txt` (TZ=UTC) et `tests-c2-berlin.txt` (TZ=Europe/Berlin), une ligne par banc VERT au format lu par le script
  (`<chemin> :: Tests …`, registre.mjs:110-115). **68 bancs, les mêmes dans les deux fichiers**, chacun joué seul (`--maxWorkers=1`),
  grep `failed|skipped|:: *$` vide :
  - 65 bancs des 21 lots du compte 2 de `reprise/c2-preuves-registre-n-1219` (= bancs-uniques d6e8e83f61 + audit06 recalé) ;
  - 3 bancs de `reprise/c2-corrige-delta-n-1219` (a463b2d3c3), joués sur cette branche + a463b2d3c3 fusionnée (fusion propre).
- Un banc rouge n'est PAS listé : `v2/pilot/__tests__/pilot-173-174.test.js` (16/17, « liste exacte » : fiche `concept-v2-parallel-1218`
  sans ligne **Profil**). **Appliquer d'abord `01-fiches-profil-parallel-vertraege.patch`** (fiches du compte 1 ; avec lui 17/17
  UTC+Berlin, vérifié). Sans lui, le registre dirait `pilot` « getestet » alors qu'un de ses bancs est rouge : le script ne bloque que sur
  un rouge qu'il LIT.
- Commande (compte 1, quand la pose portant ces lots est en production) :
  `node scripts/v2-registre/registre.mjs --prod <pose en prod> --integration <suivante> --tests docs/plan-1217/compte2/besoins/registre/tests-c2-utc.txt,docs/plan-1217/compte2/besoins/registre/tests-c2-berlin.txt`
- À blanc (sortie dans le brouillon, `--prod = --integration = HEAD` de cette branche) : 20 lots c2 « getestet », `ansicht/rang`
  « integriert » (aucun banc). Détail : docs/plan-1217/audit/PREUVES-REGISTRE-N.md.
