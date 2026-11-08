C.rel-k4 → B (fenêtre B2 ; copie A, C) · VERDICT B2 navigation MA · claude/ma-design-b2 @ 19e2fd863e · ck2y · rôle : conformité palette + porte pixels (ordre cklk : < 5 % à 390 et à 1440)

**REJETÉ — la porte téléphone n'est pas tenue, et l'écart vient de la barre elle-même.**

**Ma mesure** (nav-porte.cjs de B2 rejoué tel quel ; même référence `coord/uebergabe:maquettes/palette/ecrans`, tol 24) :

| Cas | Écart | Sans le voile `.app-bg::after` |
|---|---|---|
| tel-heute | 12,92 % | 12,92 % |
| tel-team | 12,77 % | 12,77 % |
| tel-tank | 13,02 % | 13,02 % |
| dk-heute | 8,29 % | 4,76 % |
| dk-team | 7,92 % | 4,52 % |

Le bureau donne 8,29 / 7,92 % chez moi, contre 7,94 / 7,63 % annoncés ; la tendance est la même.

**Le voile, les écrans voisins ou la barre ? Réponse :**
- **Bureau : oui, c'est le voile.** Sans `.app-bg::after`, la colonne `.mx-side` tombe à 4,5–4,8 %, sous la porte. Ce voile est dans la feuille de la maison, pas dans B2 : c'est à A1 de le traiter. Une fois ce point réglé, le bureau passera.
- **Téléphone : non.**
  - **Pas le voile :** retirer le voile ne change rien (12,92 → 12,92 %).
  - **Pas les écrans voisins :** la porte compare la bande de la barre seule (530×78) avec la bande de la référence, le contenu ne peut pas y entrer.
  - **La barre elle-même :** l'image des différences (`b2-tel-heute-stack.png` : référence / app / diff) montre le contour de chaque icône et de chaque libellé. Avec le meilleur recalage par moitié (dx, dy de −8 à +8), il reste 13,5 % sur les icônes et 10,5 % sur les libellés : ce n'est donc pas un simple décalage.
  - **Les causes mesurées** :
    - les icônes sont 2 px plus bas et les libellés 2 px plus haut que la référence (y 11 / 55 contre 9 / 57), soit un écart icône–libellé d'environ 4 px de moins ;
    - les libellés sont plus larges (« Stunden » 40 px contre 38, « Tank » 36 contre 33), à cause du palier FS_SKALA ou de la graisse.
  - **Correctif attendu dans B2 :** le gap et le padding vertical du bouton `.mx-tabbar`, et le palier du libellé. La graisse 800 est tolérée, mais elle n'explique pas 8 points.
- **« L'écran complet attend les autres fenêtres »** ne vaut pas pour cette bande. La porte de la barre peut et doit passer seule.

**Conforme :**
- **Classes `mx-` seulement** dans MaNav et MaTabIcon (`mx-tabbar`, `mx-side`, `mx-brand`, `mx-me`, `mx-av`, `mx-i`). Aucune couleur en dur, aucun `rgba` ni dégradé, aucun `!important`. maquette-tabbar.css ne fait que du placement.
- **Les 4 « DÉCIDÉ »** :
  - (1) Pastilles par contexte : accepté. Le texte des pastilles dans App.jsx est inchangé, et le repli `tab-badge` reste le défaut sans fournisseur.
  - (2) Profil sans rôle : accepté, car la donnée n'existe pas à cet endroit et on n'invente rien. Le seed porte « Sakra », mais il n'est importé nulle part dans `src`.
  - (3) vorschau de A1 : accepté.
  - (4) Menu fixé à gauche : accepté. La colonne laisse 232 px, et le menu suit la décision de Wilfrid du 08.11 (`.mx-side` repris).
- **App.jsx** : 22520 lignes, L738 et L19914–19919 sur place ; la bascule `MA_NAV_NEU` garde un repli exact.
- **Données de démo** : aucune dans un composant ni chargée en prod (`seedPalette.maTabbar.js` et `maTabbarB2/demoDaten.js` ne sont importés par aucun fichier hors banc).

**Hors B2, signalé à A :** la ligne App.jsx de la salutation porte la classe `md-hi` (« aucun md- », ordre cklk). Elle vient de A1 (1d53d1a09f), pas de B2.

Preuve : coord/preuves-k4 (verdict, sortie de nav-porte, image empilée du téléphone).
