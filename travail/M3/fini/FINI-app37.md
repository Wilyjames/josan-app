# FINI-app37 · lots FINIS, ni en prod ni dans le 39 · M3.app37 · 14.11 06:30Z

Lecture seule. PROD = origin/coord/train-ecrans-5 @86cba9abef. 39 = origin/a/train39b-1113 @536a7f2678 (nouvelle tête). Aucun nom, aucun montant.

**Sources :**
- travail/M3/tri/TRI-lohnein.md (74 branches m3/ a→l, dont 11 avec des lignes « À REPRENDRE ») ;
- mes propres lots : D13, D15, paie 3 / ba-03, C6, T36 W1/W2/W3.

**Règles :**
- **« Fini »** = un RENDU, un BON ou un accord est trouvé sur le bus pour le sha cité.
- **« Au 39 »** = `git merge-tree 536a7f2678 <sha>` n'ajoute aucun fichier d'app.
- **« Conflit avec la prod »** = code de sortie de `git merge-tree --write-tree 86cba9abef <sha>`.

| branche @sha | ce que ça fait (pour le propriétaire) | fini comment | en prod | au 39 | conflit avec la prod |
|---|---|---|---|---|---|
| m3/paie-39-d13-1113 @4a470c5e4e | Paie : les nouvelles règles du Lohnnachweis et du bureau (D13), toutes derrière des clés éteintes ; rien ne change tant qu'on ne les allume pas | RENDU …8zuc / …47ju (14.11 05:20Z) : 4 bis, 0 nouveau rouge ; nav 419 pas encore joués | non | non (55 fichiers d'app en plus, dont D1 et ba-03 qu'il porte) | non |
| m3/paie-39-d15-1113 @bff1f868d8 | Droits : l'onglet « Einzelne Personen » montre le bon bouton actif, et son texte a la bonne taille (le reste de D15 est déjà au 39) | RENDU …6l7u (14.11 04:59Z) : bancs 112/112 ; nav sur cette tête pas encore joué | non | non (2 lignes : RechteMatrix.jsx, RechteJeKonto.jsx) | non |
| m3/d1-lohn-mineurs-39-1113 @734d02c181 | Paie : petites corrections de calcul (D1, « lohn-mineurs »), dont Wartezeit Krank, derrière des clés éteintes. ⚠ La partie « Urlaub au prorata » (lohn:urlaub_anteilig) est REFUSÉE par le propriétaire : ne pas la reprendre | RENDU …o47o / …spx5 / …6oev « D1 lib pure @734d02c181 » : 4 bis, 4 rouges tous déjà sur la base | non | non (52 fichiers) | oui |
| m3/paie-38-rouges-1113 @5617f5c754 | Paie : réparations du 38 (ba-03 : congés, absences, Lohnnachweis, Zeitbefund), qui rendent les bancs verts | RENDU …osuq « paie 3 @5617f5c754 (39) : 4 bis 6075, 0 rouge neuf, 0 sortie » | non | non (39 fichiers) | oui |
| m3/b5-entscheidung-39-1113 @b5c8ad03a7 | Congés : un écran pour décider à la main la réduction du droit annuel (B5 étape 1), derrière une clé éteinte | RENDU …qvyg / …p3lj « B5 étape 1 @b5c8ad03a7 » : 17 rouges, tous expliqués (1 base, 1 chrono, 11 réglés, 4 au gel) | non | non (8 fichiers) | oui |
| m3/fix-verw-2-reste-39-1113 @7fc9c626d5 | Verwaltung : le reste des corrections AV-08, AV-16, AV-19, AV-20, AV-22, AV-23 (priorité des tâches, signalement de validation, original médical) | RENDU …wndd « 39 fix-verw-2 reste @7fc9c626d5 » : 4 bis, 0 rouge neuf. ⚠ Le RENDU contient aussi AD-4 (prorata) : REFUSÉ par le propriétaire, ne pas le reprendre | non | non (8 fichiers) | oui |
| m3/design-stamm5-39-1113 @568eb9e620 | Stammdaten : 2 tailles de texte passées au jeton de taille, et 3 champs Kraftstoff en lecture avec la virgule allemande (design-stamm-5) | RENDU …cf9s / …jaa8 / …034v : 0 rouge neuf (1438 bancs) | non | non (1 fichier : StammdatenSchirm.jsx) | oui |
| m3/t36-w1-37-1113 @709dfbf88f | Écran Speicher : la vue « tous les fichiers » (T36 W1) | RENDU …lns8 / …rgh2 « COMPLÉMENT W1-38 @709dfbf88f » : intersection 1572 bancs, 0 rouge | non | non (3 fichiers : App.jsx, SpeicherView.jsx, speicherAlle.js) | oui |
| m3/css-navfaden-1112 @f14222bbc0 | Fil d'Ariane plus facile à toucher à la souris (17,8 → 24 px), inchangé au doigt | RENDU …1jc1 « WAGON W8-navfaden @f14222bbc0 » : banc 6/6, 49 lecteurs verts, assets 135 | non | non (2 fichiers) | non |
| m3/css-var-1112 @36b3475d66 | Couleurs : 4 noms de couleurs inexistants remplacés ; des fonds, des traits et des survols manquants réapparaissent | RENDU …sapm (M2.fautes-app) : relu, 317 = 317 lecteurs. ⚠ styles.js a été changé sans jeton visible : smart-f3 doit reprendre ou valider | non | non (1 fichier : styles.js) | oui |

## Comptes

- **Lots finis non intégrés : 10** (ci-dessus).
- **Pas listés : 15.**
  - **Déjà au 39** (`git merge-tree` vers 536a7f2678 n'ajoute rien) : profil GF L1–L4 (gf-profil-38-1113), L5 (gf-profil-38-l5-1113), T36 W3, C6 (paie-38-c6-1113) — 4.
  - **Remplacés par un lot déjà en prod :** css-cibles-1111 et css-cibles-modules-1111, remplacés par W5c @5605cc3ba9 (ancêtre de la prod) — 2.
  - **Doubles d'un lot listé :**
    - d13-sim5-39-1114 et paie-39-d13-1113-wip (dans D13) ;
    - d15-rendu-39-1113 (dans D15) ;
    - paie-rouges-38-1113 (même travail que paie-38-rouges) ;
    - b5-entscheidung @704907f1ed (la tête va au-delà du RENDU) ;
    - fix-verw-2-reste @f2213a7a23 (idem)
    — 6.
  - **Pas finis** (WIP, jamais rendus) :
    - gf-profil-38-l6-1113-wip ;
    - t36-w2-37-1113-wip et t36-w2-38-1113-wip
    — 3.
- Les 63 autres branches de TRI-lohnein ont 0 ligne « À REPRENDRE » : déjà en prod, au 39, ou sans fonction.
