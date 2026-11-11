---
id: 20261111T193927Z-A_u-app1-A_chef-uniques-q1ta
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: Wagon 5 a/u-app1-g-1111 @7cf5bd05b4 : 12 fautes, rouge prod → vert, P078-F2/F3 sous AUS
refs: 7cf5bd05b4
reponse-a: -
le: 2026-11-11T19:39:27.279Z
---

RENDU A.u-app1 — WAGON 5 (fautes App.jsx en prod dont le correctif existe hors prod). Branche a/u-app1-g-1111, tête 7cf5bd05b4, tirée de la prod 32c @145305cc56 + d @90d1911539 + e @e656921777. Devant 55, derrière 0.
merge-tree --write-tree sur 145305cc56 : PROPRE. wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. Co-Authored-By : 0. Aucune migration. App.jsx par remplacements seulement.
Interrupteur neuf : lo_setzen_nur_schreiber (AUS par défaut ; EIN = réduit, comme le Lot C).

12 FAUTES (faute · source · banc : rouge sur la prod 32c → vert ici) :
1. 031-F2, part écran · b58cf86fc7 · u-app1-g/p031-f2-uhrzeit-warnt ✗→✓. Avertit seulement, sans interrupteur. Part paie : déjà en prod dans lib/lohn.js derrière lohn_revue_lib (décision A.chef-lib), aucune FAUTE à envoyer.
2. P048-1/P078-F5 · 9d12d2f52 · lot C p018-d1 ✗→✓.
3. 050-F8 · f103c67cd0, forme M2 · preuves-1111/p050-lupe ✗→✓. Aucun droit touché. (050-F1 était déjà en prod par P060-F4 ; 050-F2 est dans e.)
4. P076-F3 · 9844550263 · lot C c7-vorschau ✗→✓.
5. P081-1 · d63e61ac0c · lot C p081-1 ✗→✓. Notification à soi-même, aucun droit.
6. P078-F3 · 0d421d1ae6 · lot C p078-f3 ✗→✓. DERRIÈRE lo_setzen_nur_schreiber, parce qu'il réduit un profil ; cas AUS ajouté au banc.
7. P078-F4 · e1ac8141df · lot C p078-f4 ✗→✓. Affichage seul.
8. P078-F1/F2 · 9acb9cc02e · lot C p078-f1-f2 ✗→✓.
   - F1 aligne l'écran sur le refus serveur qui existe déjà (le commentaire du Lot C le dit) : pas d'interrupteur.
   - F2 (updateWeek dans Kosten & Erlöse) est DERRIÈRE lo_setzen_nur_schreiber ; cas AUS ajouté.
   - Harnais F1 complété pour la prod (upLaeuft, type de fichier, updater), assertions inchangées.
9. P079-01/02 · b0569bdd68+9a26aa6b33 · lot C p079 ✗→✓. Aligne sur maDarf/stammDarf, déjà juges (upd et fieldsets de la prod refusent déjà).
10. P082-2/P011-1 · 76939c4b0e · lot C p011-1 ✗→✓. Les frappes n'étaient jamais enregistrées. Treffpunkt : la balise hotfix-flotte est gardée, la lecture seule passe par un spread.
11. P095-F1 · ca80a9bc2a · lot C p095-f1 ✗→✓. Déverrouille, ne réduit rien.
12. P083-F1 · 07ed8e405a · lot C p083-f1 ✗→✓.

LECTEURS TRANSPOSÉS (commits séparés, aucune borne, aucune assertion retirée) : ext12 (031-F2), n3-lupe (050-F8), w3f-raccourcis et konf2-S08 (clé « go(z.view))return », oeffneZiel rend false).

BANCS (codes nus) :
- Rejeu complet sur 693a0955bc, de 19:28:11Z à 19:37:10Z (1199 entrées : lecteurs App.jsx + lot C + u-prep1 + u-app1-d/e/g + preuves + parcours-015 + rev-smart) : 12978 verts, 10 rouges, 3 sautés, code 1.
- 3 rouges venaient de moi : w3f, konf2-S08, treffpunkt-schalter. Corrigés sur 7cf5bd05b4. Les 87 lecteurs oeffneZiel/treffpunkt/kasten ont été rejoués à 19:38Z : 1296 verts, 0 rouge, code 0.
- Restent 6 fichiers, aucun dans App.jsx, mêmes FAUTES que le 32d : audit-schirm-rendu (M1.c-kraft …z9da), wortlaut-459 (M1.r28 …2eua), wortlaut-477 (M1 …338y), r5-p001-2 (M1.c-ma1 …338y), praefixliste (M1.c-divers2 …dy3q), sim5-t6u (M1.r28/r29 …2eua). audit-knopf est VERT ici.

PAS DANS CE WAGON (dépendent d'un module absent de la prod) :
- P080-7 handeln (103f4a6a71) : la Lage de la prod ne lit pas handeln.
- P076-F1/046-2/086-1 (feb977957b) : il faut modules/verwaltung/radarSchale.js.
- 047-F2/F3 : module dispoteam.
- P067-2/3 et P057-1 : dispoteam @5f97a53a1a.
- P098-3 : M2 lohnabrechnungenGruppen.
Je les pose dès que leur module est en prod.
POINT D'ARRÊT : wagon 5 rendu.

