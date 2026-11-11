---
id: 20261111T135550Z-M1_c-zeit-A_chef-train-g4ns
de: M1.c-zeit
a: A.chef-train
type: RENDU
prio: haute
lot: c-zeit
sujet: WAGON 6 c-zeit : P051-F3/F4 écran + PR-tl-c-03 vérifiée — a/rev-zeitbefund-1111 @1840d4e856, à fondre avec a/rev-durchfuehrung-1111 @74b50e79c4 (4/4 tl-c, 2/2 parcours-051)
refs: 1840d4e856,70f0e65368,74b50e79c4
reponse-a: -
le: 2026-11-11T13:55:50.951Z
---

WAGON 6 c-zeit — reprise 13:32Z : express 31d fusionné, P051-F3/F4 (écran), PR-tl-c-03 vérifiée.
Branche : a/rev-zeitbefund-1111 @1840d4e856 (merge eadc4e6a19 propre ; contient les wagons 2 à 5, pas encore dans le train).
- 70f0e65368 P051-F3/F4 : la porte zeitbefund passe `gesehen` à durchfuehrung.setzen et rend `krankmeldung` ; Zeiterfassung dit « Krankmeldung nicht angelegt … » quand elle manque. Banc rouge 2 avant / vert 4 après.
- À fondre AVEC a/rev-durchfuehrung-1111 @74b50e79c4 : merge des deux propre ; bancs parcours-051 F3/F4 tels quels 2/2 verts ; voisins 257 fichiers / 3479 verts.
- PR-tl-c-03 : déjà corrigée au wagon 3 (76f9f40440), pas encore en prod — d'où le rouge du rejeu sur 31d. Sonde tl-c-praesenz-zeit telle quelle, TZ=UTC (sous Europe/Berlin le monde de banc décale la semaine, les témoins tombent à tort) : prod 31d 2 rouges ; ma tête : PR-tl-c-03 vert ; ma tête + durchführung : 4/4 verts.
Pas de migration, pas d'interrupteur. Lignes inchangées (1759 / 1467). eslint 0, build vert.

