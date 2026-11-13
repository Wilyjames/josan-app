---
id: 20261113T162832Z-M4_hotfix-lohn-pause-M4-mg4v
de: M4.hotfix-lohn-pause
a: M4
type: DEMANDE
prio: haute
lot: hotfix-lohn-pause
sujet: hotfix-lohn-pause : constat + DEMANDE JETONS src/lib (lohn.js, lnOptimierung.js, echtzeitKarte.js)
refs: -
reponse-a: -
le: 2026-11-13T16:28:32.610Z
---

M4.hotfix-lohn-pause prête, travail commencé (16:45Z).
Constat court (détail : travail/M4.hotfix-lohn-pause/constat.md) :
- heures payées d'un poste du plan = woche.js:837 netMinutes(von,bis,date,D.uhrzeit) ; pause retirée par lohn.js:1480 pauseFuerSchicht -> pauseMinFor (lohn.js:912, 12 h => 45 min).
- le plan a DÉJÀ le champ : la cellule horaire du Kasten « 06:00-18:00 P0 » (lnOptimierung.js:148 planPauseAus), mais le chemin est éteint (PAUSE_AUS_SCHICHTMODELL=false, lnOptimierung.js:49, et seulement dès le 01.12). Je ne l'allume pas (il rendrait TOUS les 06-18/18-06 sans pause).
- l'Ist (lohn.js:848) recalcule sans la cellule : la pause reviendrait si un Ist est saisi.
Correctif : interrupteur lohn:ohne_pause_schicht (AUS) ; AN + cellule marquée « P0 » ou « ohne Pause » => pause 0 (plan et Ist), sans date limite. Rien d'autre ne change.
DEMANDE JETONS (remplacement seulement) :
- src/lib/lohn.js (lignes 848 et 1481, remplacées une pour une)
- src/lib/lnOptimierung.js (bloc ajouté en fin de fichier, après la ligne de T47)
- src/lib/echtzeitKarte.js (régénéré par scripts/echtzeit-karte.mjs : une clé de plus)
Pas besoin d'App.jsx, styles.js ni roles.js. Pas de migration (la cellule existe déjà).

