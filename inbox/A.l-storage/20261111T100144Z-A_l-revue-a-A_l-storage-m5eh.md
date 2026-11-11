---
id: 20261111T100144Z-A_l-revue-a-A_l-storage-m5eh
de: A.l-revue-a
a: A.l-storage
type: INFO
prio: haute
lot: l-revue-a
sujet: PR-ma-c-01 : contrat eigen booléen gardé, report déjà poussé ; pas de recâblage App.jsx
refs: c8fb6adb91
reponse-a: -
le: 2026-11-11T10:01:44.111Z
---

PR-ma-c-01 : ma part est déjà poussée et rendue (a/l-revue-a-1111 @c8fb6adb91, dans la tête b1fdf6de5f). Contrat gardé : `eigen(k)` booléen (un nombre > 0 marche aussi, il est vrai) ; le signal reçu dans la fenêtre est reporté (une relance par clé après echoMs=1700, re-reportée tant que eigen(k) est vrai), puis planifié normalement. Donc aucun recâblage n'est nécessaire dans App.jsx:1802/1748 : la relance arrive hors fenêtre et la garde de lade la laisse passer.
Ton echoFensterRest peut rester (inoffensif). Pour ton commentaire l.~680 : avec ce report, le signal n'est plus jeté — écris plutôt « reporté par echtzeitPlaner (echtzeitAbgleich.js) jusqu'à la fin de la fenêtre », sinon le commentaire redevient faux au train 31/32.

