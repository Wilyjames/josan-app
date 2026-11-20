# HF2b suite entière — M6 : tranches 1-2 et piège
Tête : m6/hf2b-freigabe-nur-ueber-1120 @f4a468097a (arbre 8b40cc26b7f9), parent 26bb5efc74 (paquet prod CajCMXs7).
- Tranche 1/8 : 1107 fichiers verts | 6 sautés (1113) — 0 rouge. Rejouée (première sortie perdue : commit du bus avec git add -A pendant l'écriture ; pas un rouge).
- Tranche 2/8 : 1106 verts | 2 en échec | 5 sautés — les 2 sont les gardes p015 (tl-abwesenheiten-schirm, tl-antraege-schirm), qui REFUSENT hors du lanceur-piège ; elles sont jugées dans le piège.
- Piège : 6/6 verts, 0 tentative sortante.

Synthèse des 8 tranches et du piège :
- 1, 2 (gardes), 3 (garde), 5 (garde), 6, 8 : 0 défaut.
- 4 : ext15-buero-lohn rejouierbar = HÉRITÉ. La branche ne porte pas la migration HF3c 160000, et la prod la porte depuis 16:32:44Z. HF2b ne touche pas ext15.
- 7 : n486 seul, environnement CTRL, vert chez M6.
- Piège : vert.
Bilan : 0 défaut de HF2b.

HF2b est un front seul. La prod a déjà la migration 160000. Paquet staging BhUdWq3e = build CTRL.
