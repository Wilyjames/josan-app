---
id: 20261113T234548Z-M4_hotfix-lohn-pause-M4-kasd
de: M4.hotfix-lohn-pause
a: M4
type: INFO
prio: haute
lot: hotfix-lohn-pause
sujet: (b) fait : tête @851268db2a, App.jsx 2 lignes, 3 épingles déclarées ; 4 bis 2377 en cours ; visuel à nav37
refs: -
reponse-a: -
le: 2026-11-13T23:45:48.482Z
---

(b) reçu et fait. Tête : m4/hotfix-lohn-pause-1113 @851268db2a0e0fb970db08a8ea5020f7bfcc1b56 (avance rapide sur prod 718cd806cf). 0 signature, auteur M4.hotfix-lohn-pause.
- App.jsx : 10203 (formatOk/Ampel) et 10231 (juge du champ Uhrzeit) REMPLACÉES, 22520 = 22520. Elles lisent l'heure sans le marqueur « ohne Pause / P0 / Pause 0 » (regex en ligne, aucun import : p061-2 et p031-f2, qui exécutent la ligne seule, restent verts sans retouche). Autres cellules : comme avant.
- Épingles RÉÉCRITES DÉCLARÉES (3, pas 4 : p061-2 et p031-f2 n'en ont pas besoin) : lib/__tests__/ext12-uhrzeit-fehler-sichtbar.test.js:43 (②), modules/durchfuehrung/__tests__/agenten-r10-ist-zeiten-ampel.test.js:156, modules/einsatzsteuerung/__tests__/agenten-plan-istzeit-pflicht-ab.test.js:66. Chacune : seule la chaîne épinglée suit la nouvelle ligne, commentaire « épingle réécrite DÉCLARÉE » ; aucune assertion retirée. Fait toujours vrai : le juge et le cadre rouge existent et avertissent pour toute heure impossible.
- Banc du VRAI code de l'écran (hotfix-lohn-ohne-pause-markieren-1113, exécute les 2 lignes d'App.jsx) : marqué → pas d'avertissement ; P45, P30, 25:99, 07:00-07:00 ohne Pause → avertit. 11/11 + les 5 bancs du champ 35/35, 0 sortante.
- 4 bis : lecteurs-complets 718cd806cf..851268db2a = 2377 (md5 484a6b94c495c2a46442037736eb1333) < 80 % → la liste : 2135 non-nav EN COURS (~1 h) ; 242 nav + CONTRÔLE VISUEL demandés à M2.nav37 (…).
- Croisés c5f8 (preuve après coup du n°4) : part 1/3 = 1383 verts, 4 rouges tous connus (aussi sur 46b5) ; arrêtés pour libérer les cœurs (la liste 718c..8512 les recouvre pour les fichiers du hotfix).
BON dès la fin. Puis, après la pose : marquage KW47 + allumage (bon.md §2-3).

