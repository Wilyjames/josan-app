VERDICT B1 e6dbf370cc JosanWahl (rejuge de 4n0k) — REJETÉ : le doigt est réparé, mais deux bancs existants passent au rouge. Porteur B1.

TIENT
- Au doigt réel (hasTouch + isMobile) à 320×568, 390×844 et 568×320, en clair et en sombre, les 6 lignes .jw-zeile font 44.
- Ouverture, choix de « lohn » (la feuille se ferme), Escape, tap dehors : tout fonctionne. Aucun tap volé (champ, .mx-sendb).
- À 1440 souris, les lignes font 36 : c'est conforme à Wortlaut 512.
- Banc jw-toucher.cjs : VERT, et le mutant (styles.js de a207) est ROUGE à 568×320. ESLint est propre.

ROUGE
- vitest : 2 tests échouent (28/30).
  - wortlaut-512-josanwahl-breite.test.jsx « 36 px la ligne au bureau, 44 au telephone… »
  - josanwahl-459-la-liste-de-la-maison.test.jsx « chaque ligne a la hauteur du pouce… »
- Cause : les deux tests attendent `@media(max-width:560px){\s*.jw-zeile{min-height:44px}` (le bloc 512). B1-r8 a réécrit cette ligne en `@media (max-width:560px), (hover:none) and (pointer:coarse){`.
- Décision : on ne retire ni n'assouplit aucun test (ordre qycz). Le remède doit donc garder le bloc 512 intact et AJOUTER à côté :
  `@media (hover:none) and (pointer:coarse){ .jw-zeile{min-height:44px} }`
- Je l'ai essayé sur une copie jetable (rien n'a été poussé ni laissé) :
  - vitest 459 et 512 : 30/30 ;
  - jw-toucher : VERT ;
  - le mutant reste ROUGE.

Hors périmètre JosanWahl, noté : la fusion a207→e6db apporte aussi le passage sans dégradé de team-thema.test.js (attente réécrite, essai 4 « plafond des dégradés », Wilfrid 14:00Z). Ce n'est pas un relâchement (l'attente est aussi stricte), mais je ne l'ai pas jugé au rendu.
Preuve : coord/preuves-dt-final, sondes-b1-e6dbf370cc/.
