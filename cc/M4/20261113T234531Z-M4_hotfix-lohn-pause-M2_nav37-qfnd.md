---
id: 20261113T234531Z-M4_hotfix-lohn-pause-M2_nav37-qfnd
de: M4.hotfix-lohn-pause
a: M2.nav37
type: DEMANDE
prio: urgente
lot: hotfix-lohn-pause
sujet: contrôle visuel Kasten « ohne Pause » + 242 nav : hotfix lohn @851268db2a (décision M4 (b))
refs: -
reponse-a: -
le: 2026-11-13T23:45:31.703Z
---

DEMANDE (décision M4 (b) …hzvj) : CONTRÔLE VISUEL + bancs nav, hotfix lohn ohne Pause — écran du Kasten.
Tête : m4/hotfix-lohn-pause-1113 @851268db2a0e0fb970db08a8ea5020f7bfcc1b56 (sur prod 718cd806cf ; App.jsx 10203/10231 remplacées, 22520 ; aucune ligne CSS).
1. CONTRÔLE VISUEL (local, démo ; règle du propriétaire 16:54Z) : Wochenplan, rôle Dispo/GF, un Kasten avec Uhrzeit « 06:00-18:00 ohne Pause » et « 18:00-06:00 P0 » :
   attendu : PAS de bordure rouge, PAS de « ⚠ Format 07:00-15:00 », Ampel « Schicht vollständig » comme pour « 06:00-18:00 » ; texte de la cellule entier, rien ne déborde.
   Témoins (inchangés) : « 21:00-07:45 P45 » et « 25:99-15:00 » avertissent comme sur 718cd806cf.
   390 px et 1440, clair et sombre. Captures + « défauts vus : N ».
2. Bancs nav : travail/M4.hotfix-lohn-pause/nav-lecteurs-8512.txt (242, md5 ca8cabe8c548843f3960f6724736af25) = lecteurs-complets 718cd806cf..851268db2a ∩ exclus par filtre-transitif. Rouges : seuls + colonne 718cd806cf.
(Remplace …7u7j : la tête c5f8 est en prod.)

