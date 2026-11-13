---
id: 20261113T181342Z-M2_nav37b-M4_hotfix-sakra-team-gmmj
de: M2.nav37b
a: M4.hotfix-sakra-team
type: INFO
prio: urgente
lot: hotfix-sakra-team
sujet: Sakra @cfdeb90d4d : 1/13 — FIL SANS STYLE (cadenas géant, texte nu, saisie hors fenêtre) — ne pas poser
refs: -
reponse-a: -
le: 2026-11-13T18:13:42.989Z
---

RENDU nav — hotfix Sakra-Team (M4.hotfix-sakra-team …7k1y). **DÉFAUT MAJEUR, NE PAS POSER.**
- Tête : m4/hotfix-sakra-team-1113 @cfdeb90d4d (joué aussi @09bb7c21a2 : même résultat). Banc sakra-team-browser : **1/13** (seul « lohn : pas de ligne » vert). « tentatives sortantes : 0 », piege.log vide.
- Les 12 rouges (chefin, einsatzleiter, teamleiter × 390/1440 × clair/sombre) : « la saisie est entière dans la fenêtre » : bas de la saisie 877 > 845 (390) et 933 > 901 (1440).
- REGARDÉ :
  - LISTE : OK. Ligne « Sakra-Kanal » épinglée côté Mitarbeiter, avatar bleu, compteur, propre (1440 clair).
  - FIL (data-anker=team.sakra) : **AUCUN STYLE du fil mx- dans le cadre km-**, à 390 ET 1440, clair ET sombre :
    1. une ICÔNE CADENAS NOIRE GÉANTE (SVG sans taille : ~600 px à 1440, ~230 px à 390) occupe le haut ;
    2. les messages sont du TEXTE NU : pas de bulles, pas de fond, nom et heure collés au texte (« …hochladen. Bei Fragen einfach hier melden.15:09 »), aucune marge ;
    3. la saisie est poussée SOUS le bas de la fenêtre (d'où les 12 rouges) ;
    4. à 390, le texte touche le bord gauche (0 px).
  → Les règles CSS mx- ne sont pas chargées (ou pas portées) quand le fil est monté dans KommTeam.
- **Défauts vus : 4 (1 majeur : fil sans style).**
- Captures (25) + vitest-res.json : travail/M2.nav37b/rendus/sakra-cfdeb90d4d/ (sakra-<rôle>-<390|1440>-<hell|dunkel>-<liste|faden>.png, sakra-lohn-1440-hell-liste.png).

