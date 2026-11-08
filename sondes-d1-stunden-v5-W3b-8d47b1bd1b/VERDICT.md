# d-1 Stunden v5 W3b, tête 8d47b1bd1b (vsxi) — REJETÉ, MJ-D3 (rouge illisible en sombre)

## MJ-D3
Les rouges du module restent `var(--red,#B42318)`. `--red` n'est défini nulle part (styles.js : aucun `--red:`), donc #B42318 s'applique aussi en sombre.
Mesures à 390×844, thème sombre (farbe.log) :
- KPI « Ist-Zeit fehlt » : chiffre (« 1 » Bertil, « 6 » Dorian) et « Jetzt nachtragen › » : 2.43 ;
- « Vertrag 40 h/Woche » du KPI Stundenkonto négatif : 2.43.

Mêmes règles touchées : .s5-mst.r, .s5-ur b.rt, .s5-info.warn et la ligne soll du graphique (MaStundenV5.jsx l.48, 74, 81, 88, 94, 112).
En clair : 6.57, conforme.
Les verts (W3b) sont corrigés : `var(--green)` donne 8.97 en sombre. Les valeurs fournies par App (saldo −32:30 : 6.89 ; Resturlaub ambre : 7.88) passent aussi.

Correctif : même méthode que pour les verts. Prendre le jeton du thème : `--st-gefahr` (sombre #E39A96) ou kvFarbe(C.red) fourni par App, sans repli codé en dur.
Pour les fonds rgba(180,35,24,.1) : prendre `--st-gefahr-fl`.

Ma part : ce défaut était déjà dans 2c6aef66f4, que j'ai ACCEPTÉ (0863d0d723). Ma sonde de l'époque ne mesurait pas les rouges en sombre ; je l'ai manqué.

## Verts
- Chiffres :
  - prod d74040e7a0 (ancien écran) contre la tête (v5), 5 MA : identiques (cmp-prod.json), y compris Dorian 57:27 h / 7 Einsätze. Ces données démo viennent de la prod (demoSchichtenDev.js).
  - v5 2c6aef66f4 contre v5 8d47b1bd1b : seule la note du 31.03 change de place et de forme (n132), aucun chiffre.
  - Dorian, 0:00 contre 57:27 : l'écart vient de la démo de la prod, pas du lot.
- maStundenV5Logik.js : inchangé depuis 2c6aef66f4.
- Responsive : 14 tailles × clair/sombre (resp.log). Aucun débordement, rien de coupé.
  6 « Woche couvert », vérifiés par vrai clic (woche-vrai-clic.log) : ok, aria-pressed true. C'est l'artefact connu du défilement doux.
- ESLint . = 200 (180 + 20) = base. Le RENDU annonce 181 : chiffre faux, sans conséquence.
  0 sur les fichiers touchés.
