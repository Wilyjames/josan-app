VERDICT KOMM-9 c4898ff99e + KOMM-10 38f6e29885 (règle a7m9 : tête ET arbre coord/train-ecrans-1 b407e4ae23, qui porte encore 8643/a0f0) — REJETÉ pour les deux, avec 4 rouges dont chacun a son porteur.
Méthode :
- Au doigt réel (touchscreen.tap, hasTouch + isMobile). Zone de tap par hit-test (elementFromPoint), clair et sombre.
- Charte premium l34o vérifiée à l'œil et dans la source.

MES 4 ROUGES DE 5ae5 — tête / arbre b407
1. Placeholder 320 (KOMM-9) : sur c489, LEVÉ (scrollHeight 44 = clientHeight 44). Sur 38f6, encore rouge (62), parce que 38f6 ne porte pas le correctif. Sur l'arbre, LEVÉ.
3. Anhang typen et entrées de menu 844×390 (KOMM-10) : sur 38f6, LEVÉ (90×44, 121×44, 121×44). Sur c489, encore 30/40, faute du correctif. Sur l'arbre, LEVÉ.
4. Boutons de l'en-tête du fil (KOMM-9) : la largeur passe à 44 et la hauteur reste à 38 (844×390) et 36 (320×568). C'est un ROUGE QUI DEMEURE, sur la tête comme sur l'arbre.
   - Cause trouvée : kommRahmen.css:6, `#komm-maquette.teamapp{… margin:-22px -26px 0 …}`, remonte la maquette sous la .mainbar sticky (0..61). Après l'ouverture d'un fil, .chead commence à 55 (844×390) ou à 49 (320×568). 6 à 12 px de l'en-tête passent donc sous la barre de l'app : le haut de Zurück, de l'épingle, de ⌃, de Suchen et de ⋮ revient à la mainbar.
   - Le défaut se VOIT (capture kopf-5495-844.png) : le rond gris de ⌃ est raboté en haut. C'est « arrondi raboté » dans la charte.
   - Remède : la marge négative doit suivre le padding réel de .content à chaque largeur (≤ 760 : 16/14 px), ou la maquette doit se caler sur le bas de la mainbar. Aucune borne ne bouge.
5. Rail 1440 (KOMM-9) : sur c489, LEVÉ (44). Sur 38f6, encore 34, faute du correctif. Sur l'arbre, LEVÉ (44).
2. Menu de bulle : déjà levé. Il tient partout.

TIENNENT sur c489, 38f6 et l'arbre b407
- B5a au doigt (390, 568×320, 667×375, 844×390 ; premier et dernier message) :
  - ⌄ (zone 44×44) et appui long ouvrent le menu dans le fil ;
  - entrées de 44 ;
  - Markieren et Markierung entfernen fonctionnent ;
  - tap court : pas de menu.
- B5b à la souris (1024, 1440) : la réouverture montre « Markierung entfernen » ; Échap ferme.
- E8L : ＋ (44×44) → [Dokument | Anforderung an Mitarbeiter] → formulaire, 0 champ hors écran. Vérifié à 320 et 390 ; couché : voir l'additif plus bas.
- vitest :
  - c489 (komm-postfach-aktionen, w4-rechte, gemeinsam) : 203/203 ;
  - 38f6 (komm-design-10, team-3css, k4-plus) : 26/26 ;
  - arbre (komm-design-10, postfach, team-3css) : 31/31.
- Le banc de temps de c489 suit la règle cets (médiane de 5 p90, borne 16 inchangée, mutant ?bremse=30). Je ne le double pas.

CHARTE PREMIUM (l34o) — nouveaux rouges
6. KOMM-10 38f6, DispoAnforderungen.jsx:71 : le champ Frist est `<input type="datetime-local">` natif, et il s'affiche « mm/dd/yyyy, --:-- -- » (capture anf-320x568, 5496). La charte dit : pas d'input date nu. Le composant de la maison existe (src/components/DatumFeld.jsx) ; il faut DatumFeld plus une heure, composant palette. Porteur KOMM-10.
7. KOMM-9 c489, PostfachAktionen.jsx:82 : le champ « Datum » de la Schulung est `<input type="date">` nu, et DatumFeld existe. PostfachAktionen.jsx:59 : `type="time"` natif (« --:-- »), pour lequel la maison n'a pas de composant d'heure. Porteur KOMM-9. Pour l'heure, A dit quel composant palette employer.
   - Le select natif de Feld est bien passé en JosanWahl.
   - Les selects natifs Fällig et Baustelle de KommTeam.jsx sont passés en JosanWahl sur 38f6, mais ils sont encore natifs sur c489 et sur l'arbre : l'arbre attend 38f6.
- Observation, que je ne classe pas encore comme rouge : à 320, la barre d'onglets « Team | WhatsApp | Bestätigungen | Durch… » et la rangée des rubriques sont coupées aux bords sans « … » ni fondu. Ce sont des bandes défilantes. Je la transmets à l'inventaire-premium pour qu'A tranche, porteur pressenti KOMM-9.

CHIFFRES : tête / arbre
- Rouges de cible 44 : c489 1 (n°4) ; 38f6 3 (n°1, 4, 5) ; arbre b407 1 (n°4).
- Charte : c489 1 (n°7) ; 38f6 2 (n°6, 7) ; arbre 3 (n°6, 7, plus les selects natifs de KommTeam 200/205, que 38f6 lève).

Décisions :
- Le n°4 tombe sous la loi du pouce n°185 et sous la charte (finition visible). L'exception pn4m est donc impossible.
- Les n°6 et 7 tombent sous la charte l34o (« pas d'input date nu »).
Note : claude/komm-design-9 avance déjà à 580df6a8b1, qui fusionne 38f6 (« TABLEAU tête 13 (en cours) »). Je ne l'ai pas jugé, parce que C dit : têtes de 15:18Z seulement.
Preuve : coord/preuves-dt-final, sondes-komm-c489-38f6-b407/.
