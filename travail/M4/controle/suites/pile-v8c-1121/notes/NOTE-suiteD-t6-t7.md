# e2 pile v8c — suite-D — tranches 6 et 7 (copie par M6 du rendu suite-D, 14:52Z)
Tête b6e2fc130d · arbre ac8f24f359144c73885d98e52444493f7da7f883 (worktree propre, 0 ligne de statut, build 0)
## T6 — EXIT 1
- Test Files 1 failed | 1132 passed | 4 skipped (1137) · Tests 1 failed | 10336 passed | 1 expected fail | 9 skipped (10347)
- Rouge : lot-f-lesen-1111/datei-kopf-pglite ② ④ (durée, 72.9 < 69.4) → SEUL VERT 5/5 : bruit de durée sous charge.
- Sautés (4) : m2-audit-verwaltung/av-01-mitarbeiter-delete-rest.rouge ; m2-audit-verwaltung/av-14-psa-phantombestand.rouge ; m2-s-komm/rouge-s-komm-01-sakra-kanal-empfaenger-pglite ; m3-vitesse-w1-37/wochenplan-verlauf-seite-nav (identiques aux passes précédentes).
## T7 — EXIT 1
- Test Files 2 failed | 1133 passed | 2 skipped (1137) · Tests 2 failed | 9706 passed | 7 skipped (9715)
- Rouge A — VRAI ROUGE (seul : 1 failed | 5 passed) : m2-t12/t12-etat-cible-pglite l.67 « ETAT-CIBLE.json couvre exactement chaque garde lue par une migration » : fichier 192, inventaire 193. Manque `read_from|fuhrpark:schaden_handfahrt_zaehlt_1121`, garde lue par la migration du n°178 (6532d6f7ec, étage 8c286a7c1c). PROPRIÉTAIRE : lot n°178 (F3). Remède : ajouter l'entrée à ETAT-CIBLE.json.
- Rouge B : ma-erreichbarkeit/lot-d4-kosten-pglite (1) (durée, 360.3 < 300) → SEUL VERT 1/1 : bruit de durée.
- Sautés (2) : m2-audit-verwaltung/av-17-schulung-mittelmonat-geschlossen.rouge ; v4f/v4f-server (mêmes qu'avant).
Rejeu : git checkout -- . ; git clean -fd refusé par le garde-fou du poste (non contourné) ; status 0 ligne avant et après → worktree propre.
