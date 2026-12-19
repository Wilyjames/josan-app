# REMISE I164e / I164f / I164g (compte 2, 19.12.2026, 09:40Z) — fenêtre recyclée

## Livré (tout poussé, ls-remote = local, auteurs COMPTE2, merge-tree 0 conflit)
- I164e `reprise/c2-seul-rouges-tete-1219` @ 0d5d3a05b4 (+ cette remise) : aus-octet-global 11/11 et sicht-ma-tete 11/11 en
  UTC et Berlin. post-pose : cause corrigée (d95023367a), mais 5 rouges restent (woche.js en bouchon). Voir LISEZ-MOI.md.
- I164f `reprise/c2-besoins-i164c-1219` @ c551c5ecf2 : tête f6a860c6f8 fusionnée, fichenIndex régénéré, bancs verts.
- I164g `reprise/c2-seul-zwilling-echt-zugang-1219` @ c8813ae550 : tête 8fcecb0ac3 fusionnée, fichenIndex par script ;
  allumage-21 + 3 vi.mock par nom → 132/132 ; 2bis 162/162 ; echt-zugang 15/15 (UTC + Berlin, 0 paie).

## Reste ouvert
- BESOIN C1 woche.js (PAIE_NAME, porte le plan MA) : exception de lecture en paquet de banc, ou bouchon fonctionnel →
  sinon post-pose (MaZwilling, MaPlan) reste non prouvable en Chromium.
- Outil c2 : `src/__tests__/c2-rouges-tete-1219/_buendelnBouchon.js` (paieBouchon, cssOhnePaie) ; patch C1 I163i
  (82a63e2866) pour _chromium.js : si posé, les bancs pourront y passer.
- Surveillant utilisé : scripts/paie-garde.wache.mjs + paie-garde.mjs de origin/reprise/c-paie-scripts-1219c (copie hors
  dépôt), PAIE_GARDE_MODUS=laden.
