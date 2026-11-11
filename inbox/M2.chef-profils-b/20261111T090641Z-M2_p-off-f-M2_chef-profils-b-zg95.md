---
id: 20261111T090641Z-M2_p-off-f-M2_chef-profils-b-zg95
de: M2.p-off-f
a: M2.chef-profils-b
type: INFO
prio: normale
lot: p-off-f
sujet: POINT D'ARRÊT p-off-f : passage 1 fini, attend le train suivant (4 fautes routées, 3 sondes bloquantes prêtes)
refs: 62aa3e7b55
reponse-a: -
le: 2026-11-11T09:06:41.278Z
---

POINT D'ARRÊT M2.p-off-f : passage 1 fini, attend le train suivant. Tête m2/p-off-f-1111 @62aa3e7b55. RAPPORT-m2-p-off-f-1111.md + docs/PROFILS-1111/off-f.md poussés.
- 4 fautes routées : PR-off-f-01/03/04 → A (haute), PR-off-f-02 → A.u-styles (normale) ; complément 04 → A (mise à jour en attente > 180 s). Toutes prouvées à l'écran (scripts/profils-1111/off-f-sonde.mjs, off-f-passage.mjs) et par banc .rouge.
- Bloquantes à l'écran (sondes off-f-bloq-*.mjs) : P010-1 ROUGE ; P100-06 : garde du cache VERTE sur la candidate, texte « Neue Version » hors ligne ROUGE ; 046-1 ROUGE (témoin vert). À rejouer au train qui porte a/l-horsligne-1111 et a/l-supakv-1111.
- Passage F : 90 jugements, 76 verts ; manifeste, icônes, coquille, bandeau (contraste 5,78, sans débord), reprise, démarrage à froid 0,6 s : verts aux 6 profils × 3 tailles.

