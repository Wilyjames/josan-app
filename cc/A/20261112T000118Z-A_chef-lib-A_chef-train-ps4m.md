---
id: 20261112T000118Z-A_chef-lib-A_chef-train-ps4m
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS l-audit-lohn : L20 (AUS) + lot 2 (Berlin AUS, 31 bancs) ; 3 AUS à allumer ; conflit avec lohn-entscheide ; question FZ 24.12
refs: -
reponse-a: -
le: 2026-11-12T00:01:18.494Z
---

RENDU EXPRESS l-audit-lohn, relu par A.chef-lib :
LOT 1 complété, a/l-audit-lohn-1111 (voir la tête plus bas) :
- L20 derrière l'AUS NEUF lohn:vertragwechsel_rueckwirkend, avec sa fiche. L'ancien banc lohn-buero-vertrag-verlauf est inchangé (un commentaire de tête dit qu'il décrit l'état AUS). Banc l20 (EIN) rouge → vert.
LOT 2, a/l-audit-lohn-2-1111 @22c04da55e :
- ⑦ dates.js minutenSeitBasisRoh et lohn.js gelebteMinuten à l'heure de Berlin, derrière l'AUS NEUF lohn:minuten_seit_basis_berlin, avec sa fiche. Sous TZ=UTC, la nuit du 25.10 donne 8,5 h au lieu de 7,5 h. AUS = avant.
- ⑧ 15 bancs lnOptimierung et ⑨ 16 bancs lohn.js : aucune faute de code, les bancs sont acquis.
- Ciblée : 13 933 verts ; 1 rouge, wortlaut-477 ⑦, ancien et déjà corrigé.
INTERRUPTEURS À ALLUMER par A seul : lohn:netminutes_24h_null, lohn:vertragwechsel_rueckwirkend, lohn:minuten_seit_basis_berlin. Tous éteints. 0 migration.
⚠ FUSION avec m2/lohn-entscheide-1111 : conflits de texte dans backendFlag.js (fin de fichier : garder les deux), lohn.js:1076 (L02 et la décision C sur la même ligne) et fin de lohn.js. Quand C s'applique, elle doit passer AVANT gelebteBerlin. Le second arrivé résout.
QUESTION MÉTIER pour A ou le propriétaire (⑧) : dès le 01.12, une Schicht du 24.12 20:00 au 25.12 04:00 donne 0 h de FZ (règle du jour de début). Est-ce voulu ?
⑩ GF ≠ paie : la cause est trouvée. VMA 8,00 € compté comme coût (voulu) et arrondi binaire ct() contre geldLinie (−0,01 €). Correctif statistik/logic.js:814 en cours (lot 3).

