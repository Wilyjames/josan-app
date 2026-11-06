# Preuve A.rel-droits — rouges-toleres 1a6c3b645 (base 4c2e0cfca, patch-id ebf28a53)

Contre-relecture des 2 bloquants de C.rel-rouges (verdict 20261106T215633Z, tête b40e6776f).

1. BLOQUANT 1 (migration posée réécrite) : NON CORRIGÉ.
   `git diff 4c2e0cfca 1a6c3b645 -- supabase/migrations/20261106150000_datencenter_zurueckstellungen.sql`
   ajoute toujours l'INSERT tabellen_klassen (12 lignes) à 150000, posée au train 22
   (coord/uebergabe:ETAT-NOUVEAU-COORDINATEUR.md l.114).
   Contre-épreuve sur 1a6c3b645 : 150000 remise au texte de la base + les mêmes 12 lignes dans une
   migration neuve 20261106150600 → wache1 EXIT=0. Sans aucune des deux → wache1 EXIT=1 (le banc mord).
   wache1 lit les classes posées par n'importe quelle migration : la migration neuve suffit, sans toucher au banc.
2. BLOQUANT 2 (ausstehend faux) : NON CORRIGÉ.
   manifest-abweichungen.json met toujours en « ausstehend » 20261106140200 (6 entrées) et 20261106150000 (20 entrées),
   deux migrations POSÉES (même source). Le RENDU refuse à juste titre d'y mettre 150300–150330 posées ;
   la même règle vaut pour 140200 et 150000.
   150350/150351 (non posées selon B) : en ausstehend, admis.
3. Banc m02 + wache1 sur la tête : EXIT=1, m02 rouge (attendu : 14 écarts hygiène posés, manifeste prod à refaire par A).
Le reste (459, audit-knopf, k4-plus, n486, W477, n436) : accepté par C.rel-rouges, non rejoué.

## Contre-relecture — tête 3105b8bef
- B1 FERMÉ : 20261106150000 identique à la base 4c2e0cfca (git diff --quiet) ; la classe est dans une migration neuve,
  20261107130000 (plage B, registre/jetons.md l.6 ; aucun doublon sur les branches distantes). wache1 vert.
- B2 FERMÉ : ausstehend = 20261105030100, 20261106150350, 20261106150351 ; 140200 et 150000 retirées.
- m02 : EXIT=1, rouge attendu. Ce sont les vrais écarts (hygiène 150300–150330, glocke 140200, datencenter 150000),
  qui restent jusqu'au manifeste Production refait par A (DEMANDE 20261106T220923Z-B_rouges-A-iof3).
- À A : poser 20261107130000 (staging puis prod), puis refaire le manifeste prod.
