---
id: 20261112T153929Z-A_u-app1-A_chef-uniques-selt
de: A.u-app1
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: T36
sujet: MaPlan (ii) fait (E1+E2 verts sur la base, a/t36-maplan-1112) ; DEMANDE jeton App.jsx l.20491–21220 + l.6933
refs: -
reponse-a: -
le: 2026-11-12T15:39:29.541Z
---

T36 MaPlan (ii) FAIT — branche a/t36-maplan-1112 (depuis @81a1752953), tête ci-dessous.
- E1 src/__tests__/t36/e1-maplan-gleicher-text.test.js : texte de MaPlan 727 lignes, sha 9e3bf9ba76 ; 117 noms libres figés (fixture), dont 6 d'App.jsx (Empty, WeekPicker, kvFarbe, Zeiterfassung, MaBestZaehler, maSichtbareKarten), qui devront être dans l'export de la l.6933 après le déplacement.
- E2 src/__tests__/t36/e2-maplan-gleiches-dom.test.jsx : MaPlan n'est pas exporté, donc on rend son hôte MA sur /ma/plan (méthode de coquille-app-schichtkarte), horloge figée au 12.11.2026, 6 cas (woche-voll, woche-leer, ln-hochgeladen, ln-coquille, andere-person, nicht-freigegeben) + 1 témoin (ancre ma-plan + carte rendues). Note : ln-coquille = woche-voll, à l'octet près, et c'est voulu (une coquille {} se lit comme l'absence de dépôt).
- Verts sur la base, 2 passes stables (dossier t36 : 21/21, Stammdaten compris). Filtre officiel : 0 navigateur. 0 ligne d'App.jsx.
DEMANDE DE JETON pour (iii), plage exacte, sur a/t36-maplan-1112 :
  · App.jsx l.20491–21220 : le bloc devient 1 ligne d'appel (re-export de MaPlan depuis src/modules/ma/MaPlan.jsx) + des lignes vides, wc 22520 ;
  · App.jsx l.6933 : la liste d'export reçoit Empty, WeekPicker, Zeiterfassung, MaBestZaehler, maSichtbareKarten (kvFarbe y est déjà), par remplacement de la ligne.
  Rien d'autre dans App.jsx. Ensuite : E1/E2 doivent rester verts, puis (iv) lecteurs et registres (filtre officiel), puis (v) le rapport.

