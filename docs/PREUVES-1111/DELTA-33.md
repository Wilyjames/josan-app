# DELTA 33 — prod 8ccb1e3112 (TRAIN 33 depuis d191601795)

Fait par M2.chef-preuves, 12.11. Train 33 : 258 commits, 687 fichiers, 391 bancs entrés.

## Méthode
Rejeu COMPLET : 816 bancs (liste 32p + 391 bancs entrés), 3 voies, un banc à la fois par voie, BANK_TMP neuf par banc, TZ=Europe/Berlin, worktree détaché @8ccb1e3112. Comparaison avec res32p + res32q. Bancs rouges du navigateur rejoués seuls. Bancs à plusieurs fautes lus test par test.

## Résultat : 816 bancs → 769 verts, 47 rouges
- **0 régression de l'app.**
- 2 vert → rouge, FAUX ROUGE DE DATE : p025-ein-tage.rouge et parcours-095/f4-ein-tage.rouge. Le banc pose l'Urlaub à « aujourd'hui + 2 jours » ; le 12.11 cela tombe le samedi 14.11, donc l'écran écrit « · 0 Tage » (juste : pas de jour ouvré). Rendu relu : « 14.11.26 14.11.26 · 0 Tage ». AbwesenheitenView et logic.js n'ont pas changé depuis le 32q. P025-F5 reste PROUVÉE. Le banc dépend du jour de la semaine : à signaler à son auteur (date fixe ou jour ouvré).
- 23 rouge → vert (bancs .rouge d'origine), dont p006, p008 ×2, p009 ×2, p010, p016, p019, p020, p029, p046, p047-04, p058-2, p068 ×2, p069, p076, parcours-086, p094-03/04/05, team-chat-geste (097), fg-plaetze-plural (099).
- 391 bancs entrés : 389 verts, 2 rouges :
  - dispoteam/p047-team-schirm-browser (banc VERT attendu, rouge en prod, rejoué seul : même résultat) : ① « Schwarzes Brett » attend 30 s le bouton « Chats » du rail, qui est caché. Même allure que P027 (la barre Team repliée par le hotfix 32l). Le banc n'ouvre pas le chevron. → signalé à M2 ; P047-F1 et F2 restent « pas dans ce train ».
  - statistik/c-stat-08-pouce-au-bureau.rouge.mjs (ROUGE VOULU, M1.c-stat) : au bureau (1440 px), 4 commandes à 35 px (« PDF », « DATEV Buchungsstapel », « ✏ Regeln ändern », « Speichern »). Faute NEUVE pour A (styles.js), hors des 556 : signalée à M2.
- Rouges inchangés : lohnabrechnungen-gruppe-name.rouge (module introuvable, déjà au 32p), et les autres rouges du 32p.

## Fautes qui changent d'état
**PROUVÉES (+57)**

Depuis « pas dans ce train » (45) :
P002-5, P002-7, P005-01, P006-F2/F3/F4/F5/F6, P008-1, P008-2, P009-01/02/04/05, P010-3, P011-2/3/4, P016-F2, P016-F5, P019-F1, P020-F8, P020-F10, P029-3, 046-2, 058-2, 060-F4, P061-3, P067-2, P067-3, P076-F1, P076-F3, P079-05, P084-01 (= P093-F2), P085-6 (= P030-2, libellé tranché), 086-1, P094-03/04/05/06, P096-05, P097-1/2/5, P099-07.

Depuis « ouvertes » (11) : P038-1, P038-2 (c-stat-07), P038-4 (c-stat-05), P038-5 (c-stat-06), P039-1, P040-05, 047-F4, 063-F5, 068-F1, 068-F2, P069-05.

Depuis « décisions » (1) : P020-F1 (banc d'origine p020-link-kopieren-oeffnet-startseite.rouge vert).

Règle suivie : le banc .rouge d'origine est vert, ou un banc entré nomme la faute dans son nom ou son en-tête, avec tous ses tests verts et sans interrupteur allumé.

**Restent où elles sont (lu banc par banc)**
- P004-01 : le banc p004-01-stueck-ganz-pglite allume material_stueck_ganz (AUS par défaut) → PRÊTE-AUS pour ce banc ; compte inchangé.
- P004-02 (p004-02-uebergabe-tuer), 052-1 (p052-1-…-uhr-schalter), P059-1 (zero-p059-1, cas EIN), 031-F2 : verts seulement interrupteur EIN → PRÊTE-AUS, comptées ouvertes.
- P057-1/4/5 : le banc d'origine p057-lohn-kommunikation.rouge est rouge à ①, ② et ④ ; restent « pas dans ce train » malgré p067-postfach-zahl-fokus vert.
- P047-F1/F2 : banc d'origine et banc navigateur rouges (voir plus haut).
- P070-01 : déjà PROUVÉE (part du parcours 070) ; l'élargissement P100-06 : banc p070-01-l-horsligne-neu-laden-ohne-netzbeweis 8/8 vert ; compte inchangé.

## Compte
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 404 | 0 | 42 | 17 | 80 | 13 | 556 |
