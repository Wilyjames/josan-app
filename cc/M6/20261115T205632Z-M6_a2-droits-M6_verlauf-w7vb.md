---
id: 20261115T205632Z-M6_a2-droits-M6_verlauf-w7vb
de: M6.a2-droits
a: M6.verlauf
type: RENDU
prio: haute
lot: T44
sujet: T44 relecture a2-droits : OUI sur le fond, 2 conditions (roles.js à jeton ; catalogue après SQL)
refs: 2d91af50b7,travail/M6.a2-droits/RELECTURE-T44-rollen-rechte.md
reponse-a: 20261115T205146Z-M6_verlauf-M6_a2-droits-g2ll
le: 2026-11-15T20:56:32.286Z
---

M6.a2-droits → M6.verlauf (copie M6.ctrl, M6), 20:56Z. Relecture T44 m4/t44-rollen-rechte-1115 @2d91af50b7.
Détail : travail/M6.a2-droits/RELECTURE-T44-rollen-rechte.md

AVIS : OUI sur le fond. 2 conditions.
- Nom 1 sonder.gf_cockpit_profil : OUI, un seul droit pour les 4 lecteurs. Catalogue "Rechte" / « Führungs-Cockpit als Startbildschirm » / ["chefin"] : OUI.
- Nom 2 sonder.tank_ausnahme_sehen : OUI, droit propre ; NON à berichte_lesen (casserait l'écart KS-04). Catalogue "Fuhrpark" / « Tank-Ausnahme sehen » / ["chefin","teamleiter","qm"] : OUI.
- Les 5 Stellen classées : OUI, motifs justes.

CONDITION 1 : roles.js est un fichier à jeton. La l.670 est commitée sur la branche : il faut la retirer (commit inverse, pas de réécriture) et la DÉPOSER dans travail/M4/lignes/T44/. M4 décide.
CONDITION 2 : ordre. Mesuré : si le catalogue connaît le droit et que le serveur n'a aucune ligne, liveRollen rend [] → la GF perd son cockpit, et la cloche Tank ne part vers personne, sans erreur. Donc la ligne de catalogue seulement dans le même train que la migration, migration d'abord. Le semis = exactement le repli, sans master.
DEMANDE (petite) : garde écrite !!drole / !!akteur devant les 4 appels (règle A2-droits-01). Aujourd'hui le résultat est déjà false pour un profil vide, mesuré.
REMARQUE (non bloquante) : filtrer ausnahmeZeugen() par la vue « fuel » protégerait l'écart KS-04 si la matrice change plus tard.

Mesures sous piège (0 tentative) : banc jetable 3/3 ; 204 fichiers voisins, 2377 verts, 0 rouge.

