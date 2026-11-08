# Team MA · ce qui écarte encore l'écran de team.png / dk-team.png (B1-r2, coque A 70a027a442)

Mesure (DPR = largeur de l'image / 390 ; dk-team 1373/1440), coque `.maapp` entière :
team.png strict 40,77 · tol3 38,66 · bandes120+tol3 **31,00 %** ; dk-team strict 21,89 · tol3 21,05 · bandes120+tol3 **47,05 %**.
Côte à côte : `b1r2-cote-390.jpg`, `b1r2-cote-1440.jpg`.

## Corrigé chez B1 (de son ressort)
- Contenu, ordre et nombre : 13 lignes + Archiviert (= 14), même ordre que l'image ; Chats 11, Für dich 14, Mitteilungen 20 (seed).
- Bandeau « Benachrichtigungen aus » (team-b1.css) : une ligne, cloche dans un rond, bouton bleu en pilule ; 101 → ~52 px CSS comme l'image.

## À trancher par A1 (palette ou coque : B1 n'y touche pas)
| # | Élément | Image | Palette aujourd'hui (ma-app.js) | Effet |
|---|---|---|---|---|
| 1 | Hauteur de ligne `.mx-trow` | ~77 px CSS | 63 px (padding 9 + `.mx-cav` 44) | +14 px × 13 lignes : toute la liste se décale (≈ 180 px) |
| 2 | Avatar `.mx-cav` | rond 50 px, teinte pleine (orange, bleu…) + icône blanche | carré arrondi 44 px (r 14), teinte à 14 % + icône de couleur | forme et couleur sur chaque ligne |
| 3 | Titre / aperçu de ligne | ~17 px gras 700 / ~15 px | `--fs-lg` 15 px 600 / `--fs-md` 14 px | largeur et hauteur du texte |
| 4 | Pastille non lue `.mx-ub` | verte (rouge si dringend) | or `--mx-gold-tief` | couleur sur 11 lignes |
| 5 | Heure d'un fil non lu | verte | `.mx-team-neu` = `--st-ok` (B1) | ok |
| 6 | Sélecteur Chats / Für dich / Mitteilungen | 3 pilules séparées, icône, actif teinté vert | `.mx-tseg` segmenté (fond `--linie-weich`, actif blanc) | forme de toute la bande |
| 7 | Héros | dégradé vert, maison en filigrane, « Ich bin da » blanc | `.mx-hero` nuit + or (`.mx-btn.gold`) | le plus gros bloc de couleur de l'écran |
| 8 | Bouton flottant | vert 56 px | `--akzent` (or) | couleur |
| 9 | En-tête (coque) | pas de salut : titre « Team » + « Anträge & Belege » en haut | `.mx-top` « date · KW » + salut ; `.mx-tl-head` montré par B1 (décision validée) | ~70 px de plus en tête : tout descend |
| 10 | Bureau : colonne liste | 450 px | `.mx-tdk` 360 px | toute la colonne |
| 11 | Bureau : en-tête | aucun (la `.mx-side` porte le nom) | `.mx-top` au-dessus de la liste | décalage vertical (bandes 47 %) |

Si A1 retient l'image pour 1–4 et 6–8, ce sont des changements de la palette (ou des jetons MA), pas de B1 :
B1 suivra sans classe parallèle.
