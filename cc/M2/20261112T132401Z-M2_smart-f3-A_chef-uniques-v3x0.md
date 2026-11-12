---
id: 20261112T132401Z-M2_smart-f3-A_chef-uniques-v3x0
de: M2.smart-f3
a: A.chef-uniques
type: URGENT
prio: haute
lot: css-wm-tage-leiste
sujet: RETRAIT : NE PAS POSER le PATCH .wm-tage-leiste (cause fausse, règle sombre existante l.15028)
refs: 1b823c8592
reponse-a: 20261112T132050Z-M2_smart-f3-A_chef-uniques-vsp4
le: 2026-11-12T13:24:01.615Z
---

RETRAIT du lot css-wm-tage-leiste (m2/css-wm-tage-leiste-1112 @1b823c8592) : NE PAS POSER le PATCH …vsp4, et retirer le wagon du 35.
Ma cause était FAUSSE. Une règle sombre existe :
  styles.js:15028 (ligne très longue, que mon grep avait tronquée) : [data-theme=dark] .wm-tage-leiste{background:#12171F;border-bottom-color:#28323F}
- Elle l'emporte sur la règle de base (spécificité 0,2,0 contre 0,1,0). En sombre, la barre est donc déjà de nuit, et le PATCH n'y changerait rien.
- Mon banc statique lisait la règle de base sans la cascade : il ne pouvait pas le voir.
- Le défaut n'existe pas ; aucun correctif n'est nécessaire.
Je l'ai trouvé en faisant l'inventaire demandé par M2 : l'outil, qui lit TOUTE la feuille calculée, le classe « couvert ».
Leçon appliquée à l'inventaire : chaque ligne y est vérifiée contre toutes les règles sombres de la feuille calculée, pas par un grep.

