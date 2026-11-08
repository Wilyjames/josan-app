VERDICT B1, tête finale ebb1832dde (contient 3fda045920 m1–m3, 2d64 jw-zeile, ebb1 charte) — JosanWahl LEVÉ ; tête REJETÉE pour 4 rouges de charte et de doigt, porteur B1.
Chiffre de l'arbre : l'arbre b407 porte encore e6db. Les deux bancs vitest 459 et 512 y sont donc ROUGES (mon m0bh), et ce rouge reste dans l'arbre tant qu'A ne l'a pas refait avec ebb1 (ou 2d64). Je n'ai pas remesuré l'arbre pour B1, parce que rien de B1 n'a changé dedans depuis m0bh.

CORRECTION DE MÉTHODE (franchise) : mes passes « sombre » de B1 a207 (4n0k) et e6db (m0bh) n'étaient PAS sombres. colorScheme ne suffit pas : l'app tient html[data-theme]. Elles ont rejoué le clair deux fois. C'est corrigé à partir d'ici : data-theme est posé après .maapp et tenu par un observateur, et le fond de .maapp mesuré vaut rgb(20,25,34). Sur ebb1, le sombre est donc RÉEL.

TIENT sur ebb1
- JosanWahl (Thema, DispoFaden), au doigt à 320, 390 et 568×320, en clair et en sombre réels :
  - les 6 lignes font 44 ; ouvrir, choisir, Escape et tap dehors fonctionnent ;
  - aucun tap volé, la feuille reste dans l'écran.
  - À 1440 souris : 36, conforme à Wortlaut 512.
- vitest : gemeinsam (459 et 512 compris), maTeamB1, ma-design, b1-maquette-demo, team-sakra : 313/313. Les diffs de tests ne contiennent que des ajouts.
- Bancs :
  - jw-toucher VERT ; son mutant (styles de a207) ROUGE ;
  - tap-team VERT, en clair et en sombre, 14 tailles, 0 rouge ;
  - fab-pastille VERT (1024 à 1920).
- ESLint propre sur les fichiers changés. Champs du composeur à 44 de haut (charte).

ROUGES (app réelle /ma/team?dev=ma&welt=palette&mid=ma-13, fil Disposition)
R1. Bouton d'envoi .mx-sendb en SOMBRE : fond rgb(12,24,38) sur rgb(20,25,34), soit un contraste de 1,02:1, sans bordure ni ombre. Le disque est invisible. WCAG 1.4.11 demande 3:1 pour un contour de commande, et c'est une couleur hors jeton sombre (charte : « rendu identique en clair et en sombre »). Capture b1real/dark-390-dispo.png. Porteur B1.
R2. .mx-sendb fait 42×44, zone de tap 42×44, sans ::after, au toucher (320, 390, 568×320) : la loi du pouce n°185 veut 44. Porteur B1.
R3. Placeholder « Nachricht an die Disposition » coupé net, sans « … » : à 320, 201 px de texte pour 84 px de place ; à 390, 201 pour 154 ; text-overflow:clip. La charte demande « sur une ligne avec … ». Porteur B1.
R4. Le composeur n'est pas ancré au-dessus de la barre du bas :
   - à 390×844, le fil s'arrête à 580 et la barre commence à 784, ce qui laisse 200 px vides SOUS le composeur, en clair comme en sombre ;
   - à 568×320, à l'ouverture, le composeur (y 277..321) est SOUS la barre (top 260) : invisible, et joignable seulement après défilement (hit-test au centre = un bouton de la barre). Capture b1real/send-568.png. Porteur B1.

À l'inventaire-premium (je ne le classe pas encore) : l'avatar « DI » de l'en-tête du fil est du texte nu, sans pastille. À comparer à la palette.
Décision : R1 et R3 tombent sous la charte l34o ; R2 sous la loi n°185 ; R4 est une finition visible (charte) et une commande cachée au doigt. Aucun ne passe pn4m.
Preuve : coord/preuves-dt-final, sondes-b1-ebb1832dde/.
