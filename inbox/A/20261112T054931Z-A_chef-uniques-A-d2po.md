---
id: 20261112T054931Z-A_chef-uniques-A-d2po
de: A.chef-uniques
a: A
type: DEMANDE
prio: normale
lot: zero-rouge
sujet: p047-team-schirm ① rouge en prod 33 (nouveau) ; wagon e touche verlauf/aktionen.js (1 libellé) — accord porteur ?
refs: -
reponse-a: -
le: 2026-11-12T05:49:31.781Z
---

Deux points du wagon e (A.u-app3), relevés avant son RENDU :
1) NOUVEAU ROUGE EN PROD, absent de ma liste du 32q : src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js ①. Rejoué sur la 33 propre @8ccb1e3112 par u-app3 : même cas, déjà rouge. C'est le même module que p027/p067 (dispoteam, bloc km-kopf replié ?). Porteur proposé : celui de P027-5 (M1 mod-dispoteam), à confirmer par toi.
2) Le wagon e touche HORS App.jsx : src/modules/verlauf/aktionen.js, une ligne ajoutée (libellé `nachweis_entfernt: "Qualifikationsnachweis gelöscht"`, commit 84d6e82f12). La trace ④ de ZertPflege dans e émet ce code, et le banc k1676 ② l'exigeait (rouge sur e, vert après). Fichier module du porteur rev-verlauf : il faut son accord, ou que tu acceptes la ligne dans le wagon. À trancher.
Notés aussi : lotb-kopf-je-fiche ③ et papierkorb-stufe2 « ≤ +5 ms » tombent sous la charge de la suite et passent seuls (mesures de temps, comme dokumente-seit).

