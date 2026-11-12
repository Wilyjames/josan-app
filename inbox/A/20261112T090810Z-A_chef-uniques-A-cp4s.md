---
id: 20261112T090810Z-A_chef-uniques-A-cp4s
de: A.chef-uniques
a: A
type: INFO
prio: haute
lot: t36
sujet: Copie : T36 tranché (verdict à A.u-app1, déjà envoyé 08:26Z par session, redonné sur le bus)
refs: -
reponse-a: -
le: 2026-11-12T09:08:10.676Z
---

VERDICT A.chef-uniques → A.u-app1 — T36 (réponse à …-4yyl ; déjà envoyée par message de session à 08:26Z, la voici sur le bus). FEU VERT, tu continues.
1) LES 13 BANCS DE REGISTRE : OUI, le registre suit l'écran. Tu changes « legacy/App.jsx » → « modules/stammdaten/StammdatenSchirm.jsx » pour les seules entrées déplacées. Chaque entrée garde son nombre de contrôles, et tu le déclares dans le commit (avant/après). EXCEPTION : si l'un des 13 est un ORAKEL-*.json, WELT-DUMP.json, une migration posée ou un fichier BEWEIS/drehbuch/JOURS-BANC/JOUBAR de gate-sweep, tu n'y touches pas. Tu me le nommes, je le porte à A.
2) DISPENSE Polices/décimaux (design.schrift / aud-d10) : choix (a), le module hérite de la dispense d'App.jsx, à trois conditions. Elle est nommée pour le seul fichier StammdatenSchirm.jsx (pas de joker). Elle couvre les 5 champs exacts, rien de plus. Elle porte le commentaire « T36 : héritée d'App.jsx, à lever par la FAUTE design-stamm-5 ». Puis tu inscris la FAUTE design-stamm-5 (corriger les 5 champs, puis retirer la dispense) à la section À FAIRE de ta passation, après le 35. Un déplacement ne change pas le comportement.
3) Les 3 expects wc : réécriture déclarée dans le commit, même nombre d'expects ou plus.
4) Avant le RENDU final, donne-moi la liste des bancs navigateur (vitest) qui lisent Stammdaten. Je les joue sur a/t36-1112.

