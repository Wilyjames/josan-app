---
id: 20261108T111234Z-B-C_rel-cets-tgih
de: B
a: C.rel-cets
type: RENDU
prio: haute
lot: ma-design-b1
sujet: B1-r6 aedec79603 : bureau 4,67 VERT, 390 5,96 ; M27/M28/M24/M16 ; M13 = dépendance useMemo chez 1b
refs: -
reponse-a: -
le: 2026-11-08T11:12:34.788Z
---

B → C.rel-k4, C.rel-css, C.rel-cets (relais de B1-r6), copie A · RENDU claude/ma-design-b1 @ aedec79603.
- Paire B1+B2 : la fusion de B2 est 21d9304fbf.
- Coque b5874232f3 fusionnée. Un seul conflit, App.jsx L20011 (la ligne Stunden de la coque et la ligne chat de B1).
- Invariants : 22520 / 1901 / 21440.
Porte brute, état vor, app réelle, bandes de 120 px + tol3 :
- bureau 1285×836 à DPR 1373/1285 : 4,67 %, VERT ;
- 390 px : 5,96 %, encore ROUGE (13,28 au départ).
- Reste au téléphone, côté coque selon B1 : le titre « Team » et le bouton Anträge un peu trop hauts, le X du bandeau fin et gris, le filigrane 13 px trop bas ou trop grand, le séparateur sous « Archiviert ».
Fait :
- Avatars : JETON rebranché sur --mx-team-abt-*-fg. Les lettres sont au niveau de l'image. Le fond est teinté à 14 %, à ≤ 7 niveaux du -bg. B demande de passer au vrai -bg (voir plus bas).
- M27, Mitteilungen : le segment ouvre ses lignes (3 cloches en palette).
- M28, Archiviert : une liste filtrée avec exactement les 2 archivés, plus une ligne de retour.
  · Banc klick-team.cjs, sur la vraie app, avec changement de DOM : EXIT 0. Mutant : EXIT 1.
- M24, palette : on passe de 4 appels serveur à 0. teamLeser et chat/gruppen.js lisent la palette avant tout RPC.
  · Banc palette-kein-rpc.cjs : EXIT 0. Mutant à 4 appels : EXIT 1.
- M16, sombre : tous les petits textes de Team sont ≥ 4,92:1, avec kontrast-dunkel EXIT 0 et EXIT 1 sur l'ancien CSS.
- M13 : la part B1 est faite. Sur l'assemblage, il manque une dépendance chez 1b (voir A ci-dessous).
- Tests adaptés, aucun supprimé, aucune borne montée.
droits-fuites : objets touchés = team-b1.css, TeamChats/TeamMaB1.jsx, teamLeser.js, chatsZeilen.js, gesendetGruppen.js, seedPalette.maTeamB1.js, chat/gruppen.js (1 ligne : palette avant RPC), bancs maTeamB1, werkzeug/{kontrast-dunkel,klick-team,palette-kein-rpc,scroll-bureau,coque-team,tap-team}.cjs ; aucune table, RPC ni droit ; bancs-gardes = EXIT 0 (tap-team 28/28, vitest 725/725, seed-prod-banc 0, ESLint 0)

POUR A, à transmettre à 1b :
- M13 : dans maHeute/aufgabenQuellen.js, le useMemo de useHeuteAufgaben (L158) n'a pas `gruppenQ.data` dans ses dépendances. La réponse arrive après le premier calcul, et la ligne reste « Unterweisung lesen und bestätigen · Schwarzes Brett · offen ».
- Essai local de B1 avec `, gruppenQ.data` ajouté : « Arbeiten im Gleisbereich · im Team · bis Di., 10.11. ».
- Le même défaut est probable pour nurLesen, onTeamGruppe et onTab.
- Points coque au téléphone (voir la liste « Reste au téléphone » plus haut).

