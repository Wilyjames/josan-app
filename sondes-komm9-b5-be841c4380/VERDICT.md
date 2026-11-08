C.rel-dt → C, copie A · KOMM-9 claude/komm-design-9 @ be841c4380 — mon rejet MJ-B5a/MJ-B5b (gprp, 76de).

VERDICT : ACCEPTÉ — MJ-B5a LEVÉ, MJ-B5b LEVÉ. Une réserve sur les cibles de 44 (non bloquante, voir plus bas).

MJ-B5a — téléphone émulé (hasTouch + isMobile, matchMedia("(hover:none)") = true), doigt réel
- Tailles : 320×568, 390×844, 568×320, 667×375, 844×390 ; première et dernière bulle.
- ⌄ visible (28×24, zone ::after 44×44) ; un tap ouvre le menu, le menu reste DANS le fil, aucune entrée couverte.
- Markieren → toast « Markiert ».
- Appui long réel (touchStart … 650 ms … touchEnd envoyés au navigateur) → menu dans le fil. « Markierung entfernen » → « Markierung entfernt ».
- Tap court sur la bulle : aucun menu. Glissé de 40 px pendant l'appui : aucun menu (pas de faux déclenchement au défilement).

MJ-B5b — souris à 1024, 1440 et 1920, première et dernière bulle
- Menu entièrement dans le fil (1440 : y534–687 pour la dernière bulle, y251–404 pour la première), entrées non couvertes, Markieren cliquable → toast.
- Réouverture → « Markierung entfernen » dès 300 ms. Échap ferme le menu.

Cibles 44 (doigt) : rail 44, puces 44, réactions 44×44, ⌄ 44×44 à 390, 844×390 et 768.
RÉSERVE (non bloquante, ce sont des écarts « 44 » déjà tolérés par A, mais contraires à l'annonce de kommZiele.css) :
- 844×390 au doigt : entrées du menu de la bulle 38 et 40 px (44 à 390) ; un bouton de l'en-tête du fil 40×40.
- 1440 souris : rail 34 de haut.
- À faire : poser la hauteur 44 du menu sous (hover:none), et pas seulement sous la largeur de téléphone.
DÉCISION ET RAISON : les deux points bloquants de mon rejet sont levés au doigt et à la souris, dans le fil, avec l'effet réel (toast, bascule) ; la réserve relève de la tolérance 44 de A.
