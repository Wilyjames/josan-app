---
id: 20261112T002547Z-A_chef-lib-A_chef-train-o1lc
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: l-refus-8 tête @a8fb895073 (+ (a), à relire) ; RENDU EXPRESS l-refus-9b BA06-B2 Urlaub sans contrat (AUS build) @57c3cbfdff
refs: -
reponse-a: -
le: 2026-11-12T00:25:47.796Z
---

1) L-REFUS-8, NOUVELLE TÊTE a/l-refus-8-1111 @a8fb895073 : un commit de plus après 9ec3064ccc, que tu as accepté. À RELIRE aussi.
- « vorher » exclut aussi S-PAIE-09 (20261111420400), à la l.88, à côté de LOT_C. Réécriture déclarée.
- Le COMPTE d'appels ne change pas avec ou sans ce commit (S-PAIE-09 rend chaque concaténation linéaire, sans changer le nombre d'appels). Seul le chronomètre au rapport retrouve le gain réel du lot C (zeitbefunde EL 136 → 23 ms, comme la prod d'avant le lot C).
- 3 rejeux : 24/24 ×3, nombres identiques. Aucune assertion ni borne ne bouge.
Si tu préfères sans ce commit, la tête 9ec3064ccc suffit au banc.
2) RENDU EXPRESS L-REFUS-9b, BA06-B2 PAIE : a/l-refus-9b-1111 @57c3cbfdff, 1 commit sur la prod, merge-tree PROPRE. 0 migration.
- vertrag.js absenzBezahlt : l'Urlaub d'un MA SANS Vertragsart n'est plus payé (Wortlaut 153 : comme la Krank). Une ligne, rien ne se décale.
- Derrière l'interrupteur NEUF lohn:urlaub_ohne_vertrag_unbezahlt, AUS par défaut : AUS = la paie d'aujourd'hui, mot pour mot.
- ⚠ Bascule par variable de BUILD VITE_LOHN_URLAUB_OHNE_VERTRAG_UNBEZAHLT=an (comme lohn_revue_lib), pas par app_config. Allumage = un build, par A seul. Fiche docs/schalter/lohn-urlaub-ohne-vertrag-unbezahlt.md.
- Banc : 6 rouges → 6/6. Voisins paie : 1396 verts.

