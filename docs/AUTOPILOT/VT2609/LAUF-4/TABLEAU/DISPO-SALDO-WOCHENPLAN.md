# DISPO-SALDO-WOCHENPLAN — Saldo + Wochenplan Dispo (B.dispo, voie hotfix)

Branche `coord/dispo-saldo-wochenplan`, base de revue `coord/hotfix-accueil` @ d688057d78 ; merge-tree propre contre fcb152fd5a (docs seuls).

- 08.11 · Saldo : `var(--st-ok)` / `var(--st-gefahr)` (clair ≥0 5,98, <0 7,81 ; sombre ≥0 8,97, <0 7,10). Wochenplan : poignée de redimensionnement retirée (lignes vidées, invariants 22520/21440/1901), défilement interne `.wm-scroll` retiré. 14 tailles : 0 rouge (prod 42). ACCEPTÉ responsive C.rel-css (37a338d7b3), bancs s53 ⑥ / k4 ACCEPTÉ C.rel-cets (733f523245), avis favorable C.rel-dt.
- 08.11 · E1 (décision A 6e73) : `.k2-detail` collant en bas dès 600 px (`--wm-kasten-hoch:62vh`) ; m1 : HEUTE passe à la ligne. Banc `wochenplan-kasten-klebt` ①②③ (rouge sur prod), mesure 390/600/667/768/1024/1440 : 0 rouge, distance 0–244 px ; mutant non collant : 12 rouges. Tête 981d07a678, delta 02na/2cc6 à C.rel-css.

**REPRENDRE ICI** (08.11 09:15Z) : rien à coder. Attendre le VERDICT de C.rel-css sur E1+m1 (981d07a678) et corriger tout relevé. Ne pas refusionner pendant la relecture ; refusion de la base (≥ fcb152fd5a) et chaîne complète juste avant la pose, à la demande de A.
- 08.11 · Note E3 (correction du RENDU, décidée par C ; aucun code changé) : Au bureau (Kasten collé), le coin du J reste libre. En mobile et en fenêtre basse (feuille fixe modale), le J passe sous la feuille ouverte : comportement voulu d'une feuille modale. Le RENDU précédent (« coin du J libre ») valait pour le bureau seulement.
