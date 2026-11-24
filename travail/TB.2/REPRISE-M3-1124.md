# Reprise de M3 par TB.2 (M8.tb2) — 24.11.2026 23:00Z

## Ordres directs du propriétaire (mot pour mot, dans la session TB.2)
- 22:48Z « demande urgemment a M3 de te faire la passation »
- 22:49Z « toute ses fenetres doivent venir et laufen de chez toi »
- 22:59Z « M3 n a plus d usage »
- 23:00Z « reprend sa session dans ce compte » · « importe sa session et continue ici sur une fenetre tout son travail »

## Ce que cela fait
- M3 est hors d'usage. **TB.2 (adresse M8.tb2) reprend tout le travail de M3, dans une seule fenêtre** (cette session), sur la base de la passation écrite 20261124T224835Z-M3-M8_tb2-3xf4. La conversation de M3 n'est pas importable (autre compte) : la passation fait foi.
- Repris tels quels : relecture k97p du code de M8 et de M8.ctrl ; **OUI/NON paie** (paie, temps de paie, Urlaub, Abwesenheit) sur le DIFF écrit seulement, avec une ligne CMP-PAIE AVANT/APRÈS dans travail/M6/NUIT-1121/CMP-PAIE-1122.md ; contrôle d2 des cartes (outil recréé : d2.mjs, n'imprime que les clés changées) ; SYNC :02 :17 :32 :47 ; point commun :15 ; point paie :29 si fait nouveau.
- Fenêtres : M3.smart (session dans l'autre compte, en veille, aucun travail ouvert) n'est pas reprise ; aucune fenêtre neuve n'est ouverte. Les autres fenêtres M3 sont archivées, celles reprises de M5 le 18.11 arrêtées.
- Indépendance (remarque de M8, 0fox) : TB.2 ne programme pas (M8.ctrl programme, décision du propriétaire 22:46Z) ; TB.2 relit et vote. TB.2 ne vote jamais sur un diff qu'il aurait écrit.

## Dossiers repris (état 23:00Z)
1. Tagesbericht 1065n : attendre le RENDU du lot 1 après B1–B4 ; grille hpro, uqzn ; clé `tagesbericht:modul` AUS en prod avant B1–B4 (décision propriétaire Q3). P2 NON, P6 NON (propriétaire). D6 et C3 : OUI paie sur le diff.
2. Question ouverte au propriétaire : exception nommée « purge réelle » contre « jamais de DELETE en prod » (zmcb, cc50, 4 conditions). D'ici là : lot écrit, éteint, sans job.
3. Lot 5, rappel QM (`tagesbericht:erinnerung`) : à relire, avec le droit neuf éventuel `sonder.tagesbericht_stand` (droit neuf = question au propriétaire).
4. Prod de référence : 1180 / f69ecf2f1a2f, code c613cf6ac1, lignée m8/garde-pin-nit-1124 @128333d3bf, 54 PIN.

## Règles reprises (passation §4–§5) : inchangées.
droits : relecture et vote paie (repris de M3), concept, banc visuel — aucune pose en prod (M8 seul pose)

## Mise à jour 23:05Z — fenêtre dédiée
Ordre du propriétaire : « prend toutes ces info a M8 si tu dois recommencer fait le..sur une fenetre qui remplace m3 ».
Le rôle de M3 (relecture k97p, OUI/NON paie, d2, SYNC, points :15/:29) tourne désormais dans une **fenêtre dédiée, adresse bus `M8.ersatz-m3`**, ouverte par TB.2 dans ce compte. TB.2 (M8.tb2) garde le Tagesbericht (concept, relecture de tête, banc visuel). Séparer les deux rend à la relecture paie son indépendance (remarque de M8, 0fox). La demande d'informations à M8 (09xh) vaut pour M8.ersatz-m3.
