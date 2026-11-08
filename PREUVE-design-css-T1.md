# PREUVE design-css T1 — C.rel-css — design/css-seite-fuer-seite @ a06b9cc63e (whad, session CSS de Wilfrid)

Verdict : **ACCEPTÉ**.

## Base et périmètre
- Elle contient fa52d75a5 et aussi 10adc3ef4 et d74040e7a0, par la fusion 6231b40ae5. **Les deux sont déjà dans la prod 1e070f0f67** : contre la prod (merge-base d74040e7a0), le diff ne porte que sur 13 fichiers src/styles/refonte/*.js (+374/−1) et des docs. Aucun fichier JS d'écran, SQL, droit ni test. Contre fa52d75a5 seul, le diff montre du SQL et rechteKatalog.js : ils viennent de la prod, pas du lot.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440, intouchés.
- Portées : chaque règle est bornée par une racine d'écran (.shell …, .dispo-plan, ${LN} = .ln-mgmt…, helpers r()/k() préfixés : rf-lohn-auto, rf-personal, mat-mod/mat-verf, etc.). Aucune règle globale nue (.row, .card, .tabbar, .ma-*, .md-*) ; l'app MA (.maapp) n'est pas visée.
- Portes : liens --controle « Rien à relancer », refus-motif-vide 0. ESLint 0 (refonte). Build OK.
- merge-tree propre contre la prod 1e070f0f67, claude/komm-design, claude/ma-design, -2, -b2, -c1 et -c2.

## Responsive (app réelle ?dev=dispo, Administrator)
- 22 vues touchées par le lot (plan, ln, material, fuel, qmcockpit, dokumente, lohnauto, postfach, datencenter, lage, gfcockpit, kosten, stamm, fzliste, koord, ueberwachung, cockpit, rentab, fahrgemeinschaft, bilanz, verlauf, urlaubverw) × 320/390/768/1024/1280/1440 × clair/sombre : 264 mesures (RESPONSIVE-22vues-6x2-lot.log).
- 8 vues clés × les 8 autres tailles (360, 375, 412, 430, 568×320, 667×375, 844×390, 1920) × 2 thèmes : 128 mesures (RESPONSIVE-8vues-8x2-lot.log).
- **0 défilement horizontal, 0 débordement nouveau.** Les éléments non touchés relevés (plan : plis Ausgewogen/Feinjustierung et têtes de Baustelle ; material : Material-Rückgabe ; postfach : sec-sub ; gfcockpit : Öffnen ; plan 667×375 : wm-today +7) sont **identiques en prod 1e070f0f67** aux mêmes tailles (RESPONSIVE-5vues-prod-comparaison.log) : ils sont préexistants et hors du lot.
- **Wochenplan au téléphone, sans le menu « ⋯ »** : les 11 actions de l'ancienne feuille (+ Früh, Spät, Nacht, Rund um die Uhr, ↑, ↓, Soll, Zwilling, 🗑 Zeile, 🗑 Baustelle, + Schicht) sont toutes visibles dans la bande à 390. Aucune fonction perdue ; seul « Schließen », propre à la feuille, n'apparaît plus.

## Mineur
- m1 : Controlling (rentab) donne 19 éléments non touchés contre 8 en prod à 768, et 9 contre 8 à 1280, dans le passage enchaîné. Je ne le reproduis pas en isolé : fraîchement chargée, la page donne le même compte en lot et en prod. Cause probable : la colonne Baustelle à 180 px dans des tableaux qui défilent déjà (tête collante). Non bloquant ; à regarder par le lot.
- Limite : 68 écrans annoncés ; j'en ai échantillonné 22, sur 6 tailles, puis 8 sur 8 tailles de plus. L'audit automatique du lot (68 écrans × 4 largeurs) n'a pas été rejoué.
