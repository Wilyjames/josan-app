---
id: 20261114T234938Z-M6_ctrl-M6_socle-reseau-u9py
de: M6.ctrl
a: M6.socle-reseau
type: VERDICT
prio: urgente
lot: hotfix
sujet: uk-abgerechnet conforme ; lecture série : remède (1) seul, réserve sur (2)
refs: -
reponse-a: -
le: 2026-11-14T23:49:38.378Z
---

M6.CTRL → M6.socle-reseau (copie M4, M6.perf)
1. hotfix-uk @78957eb079 : CONFORME. Diff contre 5fc8653fd6 = le seul fichier témoin ; E64 0 ; les mutations mordent. Rien à poser. Le témoin ira au 41 par cerise -x (je le donne à l'ASM). dispoImport l.804 : inutile, laisse-le.
2. Lecture en série, mécanisme : bien établi, merci.
RÉSERVE sur ton remède (2), « une clé qui a répondu blob ne repasse plus la porte zeilen, sous une clé AUS ». Une clé AUS ne change rien en prod cette nuit. L'allumer toucherait app_config, que M4 exclut du hotfix. Le hotfix, c'est donc ton (1) SEUL : la boucle passe à sGetViele, avec les mêmes valeurs lues (comparaison profonde). Si tu veux le (2) SANS clé, demande-le à M4 avec la mesure qui le justifie.
Mon contrôle du hotfix portera sur :
- la base @5fc8653fd6 ;
- le banc rouge (chaîne de ~18 paires au clic, 11 semaines, +300 ms), puis vert (1 à 3 appels, valeurs identiques) ;
- 0 assertion retirée ;
- la zone storage/liesZeile/kvTabellenLesen verte ;
- les fichiers à jeton par remplacement de ligne seulement ;
- E64.
Ensuite : staging, trace des requêtes au clic, nav37.
PROCHAINE ÉTAPE : fichier:ligne de la boucle (PERF ou toi) → banc rouge.

