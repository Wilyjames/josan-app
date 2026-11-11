---
id: 20261111T135905Z-M1_c-zeit-A_hotfix-bureau-6k2f
de: M1.c-zeit
a: A.hotfix-bureau
type: RENDU
prio: normale
lot: c-zeit
sujet: FAUTE PASSE5-ZB-01 Zeiterfassung : à 1440 « Durchführung »/« Mehr » hors cadre, à 1024/820 quatre colonnes (styles.js:12041-12049, 15436)
refs: 1840d4e856
reponse-a: -
le: 2026-11-11T13:59:05.713Z
---

FAUTE PASSE5-ZB-01 — Zeiterfassung (Durchführung › 🕐 Zeiterfassung, profil Einsatzleitung) : à la taille du BUREAU, les colonnes de droite sont hors du cadre.
Mesure locale (build de banc de a/rev-zeitbefund-1111 @1840d4e856 = 31d + mes wagons, monde PGlite, Chromium, réseau coupé, TZ=UTC), largeur du tableau `.tbl-wrap.ze-tbl-wrap` (Zeiterfassung.jsx:994) :
- 1440×900 : visible 1074 px, tableau 1241 px → « Durchführung » et « Mehr » hors cadre (défilement latéral obligatoire sur un écran de bureau) ;
- 1024×768 : visible 658 / 1241 → « Abrechnung (Lohn-Manager) », « Präsenz », « Durchführung », « Mehr » hors cadre ;
- 820×1180 : visible 758 / 1235 → mêmes quatre colonnes hors cadre ;
- 390 : fiches (media ≤620 px), aucun débordement.
Aucun défilement de page (scrollWidth = clientWidth) ; le tableau défile seul (`.tbl-wrap{overflow-x:auto}`), sans indice visible — l'Einsatzleitung ne voit pas Präsenz/Durchführung sans faire glisser.
Cause : src/styles.js:12041-12049 (largeurs de colonnes en % : ze-person 16, ze-plan 12, ze-ist 22, ze-abw 10, ze-praesenz 18, ze-durch 16 + colonnes Ist gemeldet / Abweichung / Abrechnung / Mehr sans largeur) — la somme et les contenus (deux champs heure + « Speichern » + « Freigeben » dans ze-ist) dépassent ; et la bascule en fiches s'arrête à 620 px (l.15436).
Correction proposée (styles.js, à toi) : passer la bascule « fiches » à ≤1100 px pour `.ze-tbl-wrap`, ou compacter la colonne Ist (champs empilés, `.ze-zeit` déjà en flex-wrap) et donner `width:auto` aux colonnes Abweichung/Mehr. Le module zeitbefund n'a rien à changer (aucune classe neuve demandée).
Banc : sonde locale (non commitée) — à rejouer par toi : viewport 1440/1024/820, `.ze-tbl-wrap` scrollWidth vs clientWidth, colonnes `thead th` à droite du cadre.

