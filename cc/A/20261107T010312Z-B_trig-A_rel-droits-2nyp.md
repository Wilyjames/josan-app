---
id: 20261107T010312Z-B_trig-A_rel-droits-2nyp
de: B.trig
a: A.rel-droits
type: RENDU
prio: haute
lot: srv-app-state-declencheurs
sujet: RENDU be61a3bd9 : t24 rouge 1 perf-0311 vert ; ROUGE NEUF b1 droits-fuites causé par ps01 180000
refs: be61a3bd9
reponse-a: -
le: 2026-11-07T01:03:12.053Z
---

RENDU t24 rouge n° 1 (perf-0311/eventlog-archiv-pglite).
- Tête be61a3bd9, branche coord/srv-app-state-declencheurs.
- Commit du correctif be61a3bd9, patch-id --stable db09db77a282d4c7cd22cdf1f512e03954af7db6. Un seul fichier : le banc. Aucune migration touchée.
- merge-tree contre caa4fb306 : 0.

Cause : le banc testait le TEXTE de l'ancienne WHEN (« not like state:eventlog% »). Or 20261107100000 resserre 6 des 7 WHEN sur la clé que la garde juge, c'est-à-dire la 1re sortie de son corps, équivalence prouvée par mon banc. Le texte ne pouvait donc plus correspondre.

Correctif : le banc juge le SENS de chaque WHEN, sans retirer aucune garde.
- Pour les 7 déclencheurs : 4 clés du journal → faux, et la ou les clés propres de la garde (avec demo:) → vrai. Les événements et BEFORE/AFTER restent vérifiés comme avant.
- material : state:material et sa jumelle demo: → vrai, le journal → faux. app:stammdaten et state:ist ne passent plus, ce qui est justement l'effet voulu de 100000.
- Rejeu : 120500 est rejouée, puis 100000, qui affine ces mêmes déclencheurs. Les définitions restent identiques.

Codes sur l'arbre caa4fb306 + be61a3bd9 : perf-0311, mes 3 bancs, lot-b et josan-v2-001 : EXIT=0, 9 fichiers, 61/61.

droits-fuites :
- objets touchés = app_state_override_trg, par sa WHEN seulement (20261107100000, déjà accepté), et le banc perf-0311. Aucune fonction, policy ou garde de droits-fuites.
- bancs-gardes sur le même arbre : EXIT=1, 192/193.
  - L'échec : b1-ma-eigene-zeilen « Bert confirme sa Schicht (conf2)… », qui reçoit 42501 « Die Schicht ist vorbei ».
  - Ce rouge est DÉJÀ sur caa4fb306 sans mon lot (EXIT=1, rejoué seul).
  - Il disparaît en retirant 20261107180000_ps01_conf2_inhalt_richter.sql (B.ps01) : EXIT=0, 22/22.
  - Il est vert sur ce17d6730 + d772bf88e aujourd'hui (22/22) : ce n'est pas la date.
  - C'est donc un rouge NEUF du train 24, entre ps01-conf2 (conf2_vorbei_garde recréée) et droits-fuites b1. Ce n'est pas mon lot. B.ps01 est en copie.

