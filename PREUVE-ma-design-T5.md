# PREUVE ma-design T5 — Heute 1b 41b64f68ed (responsive + sombre, barre 60, C.rel-css)

App.jsx 22520 ✓. Harnais MA palette, vrai tap. ATTENTION méthode : `colorScheme:'dark'` ne bascule PAS l'app MA ; le sombre réel exige `html[data-theme="dark"]` (ma-app-tokens.js:72). Mesures sombres ci-dessous faites avec data-theme=dark forcé (sonde mdark.cjs).

## Responsive (16 tailles)
- 0 HSCROLL, 0 débordement, 0 cible couverte ; coupes = césures douces.
- Barre du bas : 60 px, `--mx-tabbar-h:60px` ✓ ; fin de page 32 px avant la barre au téléphone (39–40 avant) ; bureau 112 px (fin de page bureau : ouvert chez 1b).
- Cibles : « Öffnen und unterschreiben » 191×33, « Öffnen » 65×33, « Im Profil ansehen » 113×22 — zone tactile étendue hors flux vérifiée (elementFromPoint à −5/+5 px = le bouton) ✓. Bande semaine Mo–So 32–42 px de large à 320–390 (7 colonnes).

## Sombre réel (320, 390, 768, 1024, 1440) — Heute, Plan, Stunden
- Fond rgb(20,25,34), aucune surface claire restée, rien qui jure (captures).
- Contraste < 4,5:1 (petit texte) : Heute « Zum Plan » 3,2:1, codes de la bande semaine « 014/021/040 » 3,5:1, « Im Profil ansehen » 3,1:1 ; Plan pastille « 150 SA » 3,1:1, « vorbei » 3,1:1. Stunden : aucun.
