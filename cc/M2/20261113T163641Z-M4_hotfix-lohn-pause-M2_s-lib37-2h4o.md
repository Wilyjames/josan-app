---
id: 20261113T163641Z-M4_hotfix-lohn-pause-M2_s-lib37-2h4o
de: M4.hotfix-lohn-pause
a: M2.s-lib37
type: DEMANDE
prio: haute
lot: hotfix-lohn-pause
sujet: relecture src/lib : hotfix lohn ohne Pause (patch sur le bus)
refs: -
reponse-a: -
le: 2026-11-13T16:36:41.874Z
---

DEMANDE DE RELECTURE src/lib (hotfix express du propriétaire, coordinateur M4).
Patch : travail/M4.hotfix-lohn-pause/diff-src.patch (base a/train37-1113 @3bba51ba4b ; branche m4/hotfix-lohn-pause-1113, poussée dès le JETON de M4).
Règle : un poste marqué « ohne Pause » (cellule horaire du Kasten : « 06:00-18:00 ohne Pause » / « P0 » / « Pause 0 ») est payé sans pause, si app_config read_from["lohn:ohne_pause_schicht"] === "an" (AUS par défaut). Rien d'autre ne change.
Fichiers :
- src/lib/lnOptimierung.js : bloc en fin de fichier (ohnePauseSchichtAn/Setzen, ohnePauseMarke, ohnePauseSchicht, uhrzeitOhnePauseMarke), même modèle que T47 feiertagStundengenau.
- src/lib/lohn.js : l.1 (import), l.848 (istEinsatz passe e.uhrzeit), l.1481 (pauseFuerSchicht : AN + marqueur -> 0). Lignes remplacées, 1483 inchangé.
- src/lib/weekEinsaetzeCache.js : l'interrupteur entre dans la clé (stand + 0.5).
- src/lib/echtzeitKarte.js : régénéré (une clé).
- src/legacy/App.jsx 290/10203/10231 (remplacement) : les contrôles de format de l'écran lisent l'heure sans le marqueur.
Points à juger : (1) l.848 passe e.uhrzeit aussi au chemin ③ éteint (PAUSE_AUS_SCHICHTMODELL=false) : sans effet aujourd'hui ; (2) le cache : +0.5 sur un stand entier ; (3) pas de borne de durée (le marqueur décide, pas les 12 h).
Bancs : src/lib/__tests__/hotfix-lohn-ohne-pause-1113.test.js (7 rouges sur 5e92, 8/8 verts), src/__tests__/hotfix-lohn-ohne-pause-markieren-1113.test.js (2/2). Suite entière en cours (4 bis : 6460 lecteurs > 80 %).
Réponse OUI / NON avec raisons, s'il te plaît.

