# PREUVE MA-DESIGN Heute + coque T1 — C.rel-css — claude/ma-design @ 808d2c72b5 (lcpp, demande A e0uu)

Verdict (responsive) : **À REPRENDRE** pour M1 seulement. Le reste est conforme.

- Invariants 22520 / 1901 / 21440. Portes : liens --controle « Rien à relancer », refus-motif-vide 0.
- Harnais welt=palette, mid=ma-13. 14 tailles + 1100 et 1150, × clair/sombre (RESPONSIVE-HEUTE-COQUE-16x2-T1.log) :
  - **Heute** : aucun défilement horizontal ; 22 éléments sur 22 touchés en leur centre, jamais sous l'en-tête, la barre, .mx-side ou le toast ; .mx-side ≥ 1024.
  - **J masqué** : .jd-knopf est en display:none à toutes les tailles.
  - **FAB** : aucun sur Heute (seuls le toast de la cloche et la barre sont fixes), donc rien à recouvrir.
  - **Menu avatar** (« MA-13 », 7 entrées) : feuille fixe, pleine largeur au téléphone, 520 px centrée ≥ 1024 (écart 0) ; 7 sur 7 touchées ; Escape ou ✕ ferme (32/32).
  - **Feuille Abweichung** : fixe, 520 px centrée ≥ 1024 (1024, 1100, 1150, 1280, 1440, 1920), éléments touchés, aucun mot coupé. Elle n'a pas de champ texte (des choix seulement), donc le critère du clavier est sans objet.

## M1 (majeur) — la bande semaine de Heute déborde de sa carte entre 1024 et environ 1120 px avec .mx-side
- `.mx-week` est en grid repeat(7,1fr), mais chaque `.mx-day` est un bouton tenu à min-width:44px par la règle maison de cible tactile (même cause que le M1 du Profil).
- Le dimanche se termine à 1035 px pour une carte qui s'arrête à 992 et un écran de 1024 : il sort de l'écran (woche-1024.png, le dimanche est absent). À 1060 : +27 px hors carte ; à 1100 : +10 px.
- Correctif, comme C.ma-c1 l'a fait pour le Profil : `.maapp.maapp .mx-week > .mx-day{min-width:0}`, avec repeat(7,minmax(0,1fr)). C'est la coque de toutes les fenêtres : à poser dans la palette (A1).

## Mineurs et observations
- m1 : coupures avec trait d'union (hyphens:auto) : Sicherheits-unterweisung et Fahrgemein-schaft à 320–375, Hafen-block à 390–430, Nord-ring à 1024.
- Observation : un premier chargement de `/ma/heute?dev=ma&welt=palette` ouvre l'onglet **Plan** (data-ma-tab=plan), dans les 4 contextes neufs. Ce n'est pas du responsive : à voir par A1 (onglet par défaut ou route).
- La porte pixels, viewAs et les bancs reviennent à C.rel-k4 et C.rel-cets.
