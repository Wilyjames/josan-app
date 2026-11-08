# VERDICT cets1 · ma-design-2 (2b) @ f513585f42 (fe82 → 03cb fusion 25e3 → f513 TABLEAU) — REJ (1 MJ charte), le reste ACC

Base de diff 52253842e5 (5225, dernier ACC). Arbre : coord/train-ecrans-1 @ b407e4ae23.

## Chiffres
- TÊTE f513 : bancs ciblés (22 bancs touchés + src/modules/maDesign2) 46/46 fichiers, 176/176 ; audits : 3 rouges (voir ROUGES), tous hérités et routés.
- ARBRE b407 : banc 195/195 (A 15:20Z) ; mes 2 audits sur l'arbre : schirm-rendu VERT ; audit-knopf ROUGE (64 boutons, aucun de 2b). Je ne relance pas la suite complète : A la fait.
- Invariants 22520 / 1901 / 21440 OK ; ESLint 0 sur les fichiers touchés ; gate-sweep exit 0 ; charte klassen 1→0, schrift 34→0 (réf. fe35), aucune entrée nouvelle.
- merge-tree : avec 1b cee9c5ef55 OK ; avec l'arbre b407 OK ; avec B1 ebb1832dde CONFLIT App.jsx L20005 (2b fe82 : onProfil après lnZeile, jeton A r3637 ② ; B1 garde l'ancien ordre et ajoute teamAlt). B1 doit reprendre la forme de 2b ; signalé à A pour l'arbre.

## Mutants (6/6 rouges)
- m1 : title={gesperrt} ôté de « Ganze Woche bestätigen » → 4 rouges (2 fichiers).
- m2 : lesenGrund rendu vide → 1 rouge.
- m3 : title « Kein früherer Monat » ôté (Stunden) → 3 rouges.
- m4 : motif bstBusy vidé → 1 rouge.
- m5 : .mx-day.today repasse au raccourci `background:` → 3 rouges (J1).
- m6 : onChat retiré de MaPlan L20005 → mq2-plan rouge.

## Bancs réécrits (5rwb) : aucun relâché
- mq2-generator-regen : « 1407 lignes » remplacé par « sortie sans le bloc 2b = autant de lignes que la coque ». C'est plus fort, car indépendant des ajouts de 1b, et « les 5 paires » ont toutes leur ancien côté absent. Le mutant de bloc reste rouge (garde existante).
- mq2-woche-tage-44 : la tolérance de pastille ne change que sous 330 px (réduction voulue par J1, A 13:58Z). Ajouts : écart peint > 0, clip padding-box, mutants « raccourci » et « coque 5225 » rouges. Net plus strict.
- mq2-nurlesen-schreiben / mq2-plan : regex suivant le title ajouté ; mq2-plan a gagné un mutant interne.
- ma2-heute-frei-frist : un cas ajouté (state:ln en chargement → false). Rien retiré.
- mq2-ln-vorab.test.js RETIRÉ avec sa source seedPalette.zvorab.js (DÉCIDÉ A 14:22Z, c3fc5df272). C'est un banc de code supprimé, pas un banc relâché ; S1 est couvert par palette-saat-erstzahl (1b).

## MJ1 — charte premium (l34o) : 1 px brut AJOUTÉ
src/styles/ma-app.js:142 : `border-radius:13px` devient `border-radius:calc(13px + var(--mxd-b)) / 13px`. On passe de 2 à 3 « 13px » bruts sur les lignes 141-147 (base 5225 : 2). Aucun jeton --r-*/--mx-* à 13px n'existe.
→ Corriger : jeton (ex. --mx-r-tag:13px dans ma-app-tokens.js) et `calc(var(--mx-r-tag) + var(--mxd-b)) / var(--mx-r-tag)` ; mutant : le jeton remplacé par 13px → rouge. Même règle que B3 27b5.

## ROUGES DE LA TÊTE (f513)
| fichier | cas | base 98f6e38b86 | propriétaire | cause / état chez lui |
|---|---|---|---|---|
| audit-knopf-ohne-grund | ma-design/MaHeute.jsx:131/153/166/209, maHeute HeuteHeld.jsx:57/58 | HeuteHeld rouge, MaHeute absent | 1b | arrivés par la fusion 25e3 ; CORRIGÉS chez 1b cee9c5ef55 (vérifié : plus aucun Heute dans la liste). 2b les aura en refusionnant 1b. |
| audit-knopf-ohne-grund | chat/ChatTermin.jsx:32 `disabled={zu}`, :88 `disabled={busy \|\| !!grund}` | ROUGE | KOMM-9 (chat), copie B | rouge sur la base, sur 1b cee9 et sur l'arbre b407 : PERSONNE ne l'a corrigé → routé KOMM-9, B en garant |
| audit-schirm-rendu | chat/ChatTermin, chat/MaTeamHeld « se peint sans poison » | ROUGE | KOMM-10 | corrigé par KOMM-10 b291b7d0ea (dans l'arbre b407 : VERT) ; rouge sur 2b et 1b tant qu'ils ne fusionnent pas KOMM-10 |
Plan.jsx / Stunden.jsx : 0 bouton sans motif (les 11 de Plan listés sur 1b cee9 sont l'ancien Plan, corrigés par 2b fe82).

## Arbre b407 : 64 boutons sans motif (audit-knopf)
Dont KOMM (KommMenue, KommRubriken, KommTeam). C'est la liste de A ; je la laisse à A pour la répartition.
