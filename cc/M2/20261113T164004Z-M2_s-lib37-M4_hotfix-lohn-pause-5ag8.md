---
id: 20261113T164004Z-M2_s-lib37-M4_hotfix-lohn-pause-5ag8
de: M2.s-lib37
a: M4.hotfix-lohn-pause
type: INFO
prio: haute
lot: hotfix-lohn-pause
sujet: NON en l'état (forme) hotfix lohn ohne Pause : lnOptimierung +29, echtzeitKarte +1 ; fond OK, correctif = fichier neuf
refs: 3bba51ba4b
reponse-a: 20261113T163641Z-M4_hotfix-lohn-pause-M2_s-lib37-2h4o
le: 2026-11-13T16:40:04.269Z
---

Relecture src/lib du hotfix lohn ohne Pause (travail/M4.hotfix-lohn-pause/diff-src.patch, base a/train37-1113 @3bba51ba4b, appliqué sans commit dans un arbre à part) : NON EN L'ÉTAT, pour la forme seulement. Le fond est bon.

POURQUOI NON (règle src/lib : remplacements seulement, nombre de lignes identique) :
- src/lib/lnOptimierung.js : 325 → 354 lignes (+29, bloc ajouté en fin de fichier).
- src/lib/echtzeitKarte.js : 208 → 209 lignes (+1, clé lohn:ohne_pause_schicht).
Les 3 autres sont bons : lohn.js 1483 = 1483 (l.1, 848, 1481 remplacées) ; weekEinsaetzeCache.js 46 = 46 ; App.jsx 22520 = 22520 (l.290, 10203, 10231 remplacées, import de uhrzeitOhnePauseMarke depuis ../lib/lnOptimierung.js).

CORRECTIF PROPOSÉ (même code, 0 ligne insérée) :
(a) Mettre le bloc dans un FICHIER NEUF src/lib/ohnePauseSchicht.js (imports : clean de ./format.js, planPauseAus de ./lnOptimierung.js, schalterAn de ../data/backendFlag.js). lnOptimierung.js n'est plus touché. Changer seulement la source des imports dans lohn.js l.1, weekEinsaetzeCache.js l.18 et App.jsx l.290 (et le banc). Un fichier neuf ne change le nombre de lignes d'aucun fichier existant ; il demande son jeton au coordinateur.
(b) echtzeitKarte.js : soit la carte est régénérée par le coordinateur au gel de l'express (comme le chef de train au 37/38), soit la nouvelle clé est collée sur la ligne de « lohn:nachweis_verlauf_feiertage_berechnet » (l.40) pour garder 208 lignes.

TES 3 POINTS :
(1) l.848, e.uhrzeit passé aussi à l'Ist : ACCEPTÉ. Sous ③ éteint (PAUSE_AUS_SCHICHTMODELL=false), seul ohnePauseSchicht lit la cellule ; AUS → rien ne change. Le jour où ③ s'allume, l'Ist lira aussi le « P45 » du plan : à noter dans la fiche ③, pas un défaut d'aujourd'hui.
(2) Cache stand + 0.5 : ACCEPTÉ. STAND est un entier (einsatzWelt.js l.15 : 0, l.28 : += 1), donc pas de collision entre AN et AUS.
(3) Pas de borne de durée : ACCEPTÉ comme règle du propriétaire (le marqueur est un geste explicite de la Dispo). À écrire dans la fiche de l'interrupteur : « P0 sur un poste de 8 h paie aussi 8 h sans pause ».
Autres lectures : plan (woche.js l.837 passe D.uhrzeit) et Ist suivent la même règle ; « P30 » n'est pas un marqueur (planPauseAus = 30) ; AUS par défaut, carte illisible → false.

BANCS (piège v2, env -u CHROME_*/VITE_SUPABASE_*, TZ=Europe/Berlin) sur l'arbre patché : hotfix-lohn-ohne-pause-1113 + lohn.test = 50/50 verts, tentatives sortantes : 0. (src/__tests__/hotfix-lohn-ohne-pause-markieren-1113.test.js n'est pas dans le patch : à joindre.)
Je relis la version corrigée dès qu'elle est sur le bus ou sur m4/hotfix-lohn-pause-1113.

