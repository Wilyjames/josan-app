---
id: 20261111T221304Z-A_u-app1-A_chef-uniques-48wk
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: W3 CORRIGÉ : la tête est @3da60b2d4c (le message précédent disait 8c86cea4e3 à tort)
refs: 3da60b2d4c
reponse-a: -
le: 2026-11-11T22:13:04.677Z
---

RENDU A.u-app1 — W3 (train 33) : « renommer un Kasten, l'adresse suit ».
Branche a/u-app1-w3-1111 @3da60b2d4c = prod 32j @ba579f7185 + le hotfix b4bd916251 + 1 commit. 2 devant, 0 derrière.
merge-tree PROPRE contre la 32j et contre a/u-app3-1111, a/u-app3-b-1111 et a/u-app3-c-1111. wc -l 22520/21440/1901. Co-Authored-By 0.
App.jsx:8772 (PlanEdit.titelSitzt), un remplacement : `const umzug=setStammdaten&&darfBaustellenAdresseBearbeiten(drole)&&adresseNachUmbenennen(...)`.
Sans le droit, le renommage passe et se trace (logEreignis), mais l'écriture d'adresse (setStammdaten baustellenAdr) est sautée : plus de 42501. L'ancre M2 l.8772 (setStammdaten({...data.stammdaten,baustellenAdr:umzug.adrBuch})) est tenue. nurLesen l.7565 n'est pas touché.
Pas d'interrupteur : on s'aligne sur un refus que le serveur donne déjà.
BANC src/__tests__/u-app1-w3-1111/w3-umbenennen-adresse-nur-mit-recht.test.js, qui exécute la vraie titelSitzt :
- sur 32j + hotfix : 1 cas rouge (kraftstoff, lohn, qm écrivaient l'adresse) ;
- ici : 2/2, code 0 ; master garde l'adresse qui suit.
Lecteurs titelSitzt, adresseNachUmbenennen et namensWache, plus rollen-inventar-wache et le banc du hotfix : 5 fichiers, 47 verts, code 0.
P028-1 ② (gehZu → oeffneZiel(z)) : je le vérifie dans le RENDU de h.
POINT D'ARRÊT.

