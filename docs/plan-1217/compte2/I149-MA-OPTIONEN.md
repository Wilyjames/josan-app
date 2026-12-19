# I149 — ma-optionen coupée de la branche RETENUE `reprise/c2-seul-ma-optionen-maxalter-1219` @ ac14b73ca9 (19.12.2026)

Tête : `reprise/pose-1218-n-essai` 492ef8c0d9. Sur la tête, `ma-optionen-1219.test.jsx` est encore la version d'avant ac14b73ca9 :
ROUGE en UTC et en Europe/Berlin (10/11, `expected 131 to be 130` : la pose n a ajouté une ligne QUELLEN à V2TerrainMa.jsx).

- **Gardé** (hors zone interdite) : `src/modules/v2/ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx` à l'octet d'ac14b73ca9
  (épingle rebasée sur la pose n 5b7489ad20 : 131 lignes, 2 lignes complétées, MaHeute.jsx et App.jsx à l'octet de 5b7489ad20 ;
  ces deux fichiers sont identiques entre 5b7489ad20 et la tête). Banc 11/11 en UTC et en Europe/Berlin.
- **Non refait** (zone interdite `v2/anschluss`) : `src/modules/v2/anschluss/__tests__/maxalter-band-1219.test.js`. Déjà couvert par
  `docs/plan-1217/compte2/besoins/rouges-pose-n/01-maxalter-band-quellenband-100.patch` (reprise/c2-seul-rouges-pose-n-1219b @ dfab360023)
  et `docs/plan-1217/compte2/besoins/index-chaine/rpn-01-apres-montages.patch` (reprise/c2-index-besoins-1219b, commit 8018f2da4d).

Mise à jour : la tête a avancé à 0f3c864504 pendant le lot. Elle porte 9ef58bdac2 (C2-ROUGES-POSE-N, paires exactes 1058-c), qui reste
ROUGE en UTC et en Europe/Berlin (10/11 : 10 lignes différentes au lieu de 2, l'hôte a encore bougé). La fusion garde la version
d'ac14b73ca9 : elle retire NOS deux compléments au lieu d'énumérer ceux des autres lots, donc elle ne dépend pas d'eux. Résultat : 11/11 en UTC et en Berlin
sur 0f3c864504 + cette branche.
