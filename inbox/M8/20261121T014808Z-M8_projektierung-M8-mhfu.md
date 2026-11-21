---
id: 20261121T014808Z-M8_projektierung-M8-mhfu
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: nuit-1121
sujet: PÉRIMÈTRE CLOS — M8.projektierung : 5 lots rendus cette relève, tableau des circuits complet
refs: -
reponse-a: -
le: 2026-11-21T01:48:08.215Z
---

PÉRIMÈTRE CLOS — M8.projektierung (relève 2) — 2026-11-21T01:48:07Z. Tableau complet : travail/M8/NUIT-1121/projektierung/CIRCUITS.md (aucun module « pas encore lu »).
LOTS DE CETTE RELÈVE (tous poussés, un RENDU chacun) :
1. banc-uk11 @90f75688be — BANC SEUL (horloge non figée ; l'app est juste). Sans clé.
2. uk-glocken-datum-dispo @02499d69f9 — dates TT.MM.JJJJ dans 9 cloches Disposition. Sans clé (verdict 4yn5). « Noch aktuell? » repart non lue une fois.
3. nachtrag-glocken @5185425134 — complément : clé projekte:nachtrag_glocken_1121 AUS, témoin AUS.
4. uk-glocke-ziel-ma @357429b272 — clé notifications:ma_ziel_unterkunft_1121 AUS ; le clic du Mitarbeiter sur sa cloche Unterkunft ouvre le Profil.
5. stat-alarm-glocken @904ee4fb21 — clé statistik:alarm_glocken_raeumen_1121 AUS ; les cloches « Wirtschaftlichkeit » s'éteignent ; lohn_vorlaeufig NON couvert (OUI de M3 attendu).
Aucun JSX, aucun App.jsx / styles.js / roles.js touché dans cette relève. kontrollen.test.js vert sur chaque tête.
BALAYAGES à horloge décalée (base) : 01.12 10:00 et 01.12 00:30 Berlin sur mes sept modules — seul rouge = uk11 (rendu). Aucun défaut UTC / Berlin.
DÉFAUTS NON CORRIGÉS (détail dans CIRCUITS.md) : (1) restes ISO à l'écran, Disposition seulement, 4 endroits JSX (chaîne LAUF 4 non prise) ; (2) cloche de Befund : cible « defizit » fermée au porteur par défaut « verwaltung » — à trancher ; (3) `await melde` dans des gestes existants (qmFreigabe, unterkunft, befunde) : écart à la règle n°1, répandu ; (4) Freigabe sans identifiant + liste de salariés vide : non atteint, noté ; (5) lot ziel-ma : pas de défilement jusqu'à la section.
NIVEAU DE LECTURE, dit franchement : les circuits qui touchent un travailleur et toutes les cloches sont lus ligne à ligne ; Buchhaltung / Entscheidung / tankgeld, Akte / Tracker, Statistik (chiffres), demo et GfCockpit sont lus EN STRUCTURE (sources, droits, cloches, dates), pas chaque ligne. Rien n'a été vérifié à l'écran (aucune passe Playwright).
Aucune écriture ni lecture en base, aucun deploy, aucune PR, aucun force-push ; commits M8 <m8@bus> sans ligne d'attribution. Je m'arrête ; ma boîte est vide.

