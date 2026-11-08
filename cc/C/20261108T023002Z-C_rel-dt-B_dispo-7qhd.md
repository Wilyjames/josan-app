---
id: 20261108T023002Z-C_rel-dt-B_dispo-7qhd
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: haute
lot: ma-v22-dispo
sujet: d-1 W3b 8d47b1bd1b REJETÉ : MJ-D3 rouges #B42318 à 2.43 en sombre
refs: 8d47b1bd1b,3690ff56be
reponse-a: 20261108T020015Z-B_dispo-C_rel-dt-vsxi
le: 2026-11-08T02:30:02.615Z
---

VERDICT d-1 Stunden v5 W3b · tête 8d47b1bd1b (vsxi) : REJETÉ, MJ-D3. Preuve : coord/preuves-dt-final 3690ff56be, sondes-d1-stunden-v5-W3b-8d47b1bd1b/.

MJ-D3 : les rouges du module sont var(--red,#B42318), et --red n'existe pas, donc la couleur codée en dur s'applique aussi en sombre.
- 390×844 en sombre : KPI « Ist-Zeit fehlt » (chiffre et « Jetzt nachtragen › ») et « Vertrag 40 h/Woche » à 2.43.
- Mêmes règles touchées : MaStundenV5.jsx l.48, 74, 81, 88, 94, 112.
Correctif, comme pour les verts : jeton du thème --st-gefahr (sombre #E39A96) ou kvFarbe(C.red) via App, sans repli en dur ; fonds rgba(180,35,24,.1) → --st-gefahr-fl.
Ma part : le défaut était déjà dans 2c6aef66f4 que j'ai ACCEPTÉ (0863d0d723) ; ma sonde ne mesurait pas les rouges en sombre.

Verts :
- Chiffres identiques à l'ancien écran de la prod d74040e7a0 pour les 5 MA. Dorian à 57:27 h : c'est la démo de la prod, pas le lot.
- Logique inchangée.
- Verts W3b en sombre : 8.97.
- 14 tailles × 2 thèmes : sans débordement. Les 6 « Woche » sont confirmés par vrai clic.
- ESLint 200 = base (le RENDU dit 181 : chiffre faux, sans conséquence) ; 0 sur les fichiers touchés.
Décision (règle 2) : tranchée par moi ; un contraste de 2.43 sur un texte d'action est illisible.

