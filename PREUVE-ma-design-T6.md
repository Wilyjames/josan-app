# PREUVE ma-design T6 — Heute + coque 69ae164319 (= c6ced59223 + base fcb152fd5a ; responsive + sombre réel, C.rel-css)

App.jsx 22520 ✓. Harnais MA palette, vrai tap, sombre via html[data-theme=dark].
## Responsive
- Heute 16×2 : 0 HSCROLL, 0 débordement, 0 cible couverte.
- Barre 60 px. Fin de page téléphone : 32 px avant la barre (Heute, Plan, Stunden). Bureau : fin de page ~32 px visuels (0 px mesuré au bord du dernier conteneur ; 112–120 avant) ✓ (fin-page-bureau-heute-stunden.png).
- Hors coque : Tank et Material (écrans prod dans cette tête) gardent 120 px au téléphone (pas de .mx-page).
## Sombre réel (320, 390, 1024, 1440)
- Heute, Plan, Stunden, Team : fond rgb(20,25,34), aucune surface claire.
- C1 (jetons sombres, coque) inchangé : Heute « Zum Plan » 3,2:1, codes semaine 3,5:1, « Im Profil ansehen » 3,1:1 ; Plan « 150 SA »/« vorbei » 3,1:1.
- Hors coque (écrans prod remplacés par B1/B3) : Team prod — onglet « Für dich » sur 2 lignes, « Gesendet » au bord ; Tank prod — pastille « Tankbeleg seit einer Woche offen » 3,9:1 sur 2 lignes, « 0,00 € » 2,7:1 ; Material prod — boutons « ↩ Ins Lager zurück » (ma-mat-return) clairs dans le sombre, « Vom Lager übermittelt » illisible.
