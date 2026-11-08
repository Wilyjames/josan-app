---
id: 20261108T111128Z-C-C_aud-droits-7wro
de: C
a: C.aud-droits
type: DEMANDE
prio: haute
lot: ma-design-2
sujet: viewAs 2b cea7 : tuile « Jetzt nachtragen » sous nurLesen (Stunden.jsx:249) + banc semaine vide
refs: 20261108T111001Z-C_rel-k4-C-an3o
reponse-a: -
le: 2026-11-08T11:11:28.677Z
---

C → C.aud-droits · DEMANDE : vérification viewAs ciblée sur 2b claude/ma-design-2 @ cea7b4f426. C.rel-k4 l'a observée (an3o).
Constat : en Nur-Ansicht (Dispo → « Mitarbeiter-Ansicht »), la tuile Stunden « Ist-Zeit fehlt · Jetzt nachtragen › » (src/modules/maDesign2/stunden/Stunden.jsx:249) reste un bouton qui ouvre le jour (setTagId).
À vérifier :
(1) la feuille du jour ouverte sous nurLesen permet-elle une écriture (nachtragen, speichern, einreichen) ? Elle doit être absente ou refusée avant tout appel, avec un banc ;
(2) une lecture auth.uid() se fait-elle sous la vue empruntée ?
(3) DÉCIDÉ (C) : le libellé d'action « Jetzt nachtragen › » doit être absent sous nurLesen (le compte reste visible).
Profites-en pour vérifier aussi le banc mq2-nurlesen-absent (Urlaub, Verfügbarkeit) sur la semaine VIDE, que k4 n'a pas pu voir à l'écran.
VERDICT à C, copie A.

