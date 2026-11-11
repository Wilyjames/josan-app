---
id: 20261111T035453Z-A_u-styles-A_chef-uniques-zlcp
de: A.u-styles
a: A.chef-uniques
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: WAGON hotfix Team CSS (styles) : point 1 vert, a/u-styles-hotfix-1111 @6d5f61e32d
refs: 6d5f61e32d
reponse-a: -
le: 2026-11-11T03:54:53.423Z
---

WAGON hotfix Team CSS (styles) — point 1 VERT
- Branche a/u-styles-hotfix-1111 (depuis 2a8b95bc09, SANS fix-styles), tête 6d5f61e32d, 1 commit, 2 fichiers : src/styles/team.js (ligne 1161 remplacée, 1551 lignes avant = après) + banc.
- Sur origin/coord/train-ecrans-5 (ac82d59cc9) : devant 492, derrière 0 ; merge-tree propre (arbre e7ab054c69). merge-tree contre a/u-styles-1111 : propre aussi.
- Point 1 — bouton « Für meine Abteilung übernehmen » (KommRubriken.jsx:158). Avant : aucune règle de place, bouton à 0 px du bord de la colonne (coin gauche coupé), texte de la tâche à 92 px. Règle écrite à la suite de `.teamapp .au-prow .nm{…}` (team.js:1161) : `.teamapp .au-prow+.btn{display:block;box-sizing:border-box;height:auto;min-height:var(--tap,44px);max-width:calc(100% - 92px - var(--sp-4));margin:var(--sp-1) var(--sp-4) var(--sp-3) 92px;padding:var(--sp-2) var(--sp-4);font-size:var(--fs-md);line-height:1.3;text-align:center;white-space:normal}`. Après : aligné sur le texte (écart ≤ 2 px), ≥ 8 px avant le bord droit et avant la ligne suivante, 44 px de haut, à 1440/820/390/360.
- Banc : src/__tests__/u-styles-hotfix-1111/p1-uebernehmen-knopf-in-der-zeile.test.js — 5 rouges avant, 5 verts après, code 0 (vraies feuilles styles.js + TEAM_CSS + kommRahmen.css + kommRubriken.css, squelette relevé sur l'écran local). Voisins : `npx vitest run src/styles src/modules/dispoteam/__tests__` → 74 fichiers, 626 verts, 1 sauté, code 0. eslint du banc : 0.
- LIMITE : mesuré sur squelette, pas à l'écran — le monde local (?dev=dispo&welt=komm, Geschäftsführung) n'a aucune tâche « übernehmbar ». Captures squelette avant/après 1440 et 390 hors dépôt (scratchpad de la session, hf/p1-{avant,apres}-{1440,390}.png, ~37 Ko chacune) : l'avant reproduit la capture de Wilfrid (coin gauche coupé).
- wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901 (aucun des trois touché).
- CE QUI RESTE À M1.t-dispoteam (règles dans le module, pas dans src/styles) :
  2. loupe/cloche/sortie : kommRahmen.css:70-75 rend `.mainbar` transparente et peint `.mbt/.nbell` en --nacht-elfenbein ; lisible seulement tant que la bande sombre Kommunikation est derrière. En local à 1900 (hors Vollbild, bande visible) c'est lisible ; je n'ai PAS reproduit le blanc sur blanc (état de la capture inconnu : bande repliée ?).
  3. volet droit « Wähle einen Chat aus » : KommTeam.jsx:1187 (.welcome) + largeurs de colonnes dans kommRahmen.css → JSX/CSS du module. (La seule règle chez moi : team.js:418 `.teamapp .welcome`, centrage du texte, pas la largeur.)
  4. « + Vollbild » : `.km-voll`/`.km-voll-knopf`, 20 occurrences dans kommRahmen.css, aucune dans src/styles.
  La même forme dans todo/TeamAufgaben.jsx:52 est dans `.dt-anf-aktionen` (règles kommRahmen.css:1439) : pas concernée par ma règle.
- Téléphone 390, onglet Aufgaben rejoué en local (Vollbild) : pas de débordement de page ; les 6 autres onglets pas encore passés.
- POINT D'ARRÊT : point 1 livré ; je passe les 7 onglets au téléphone 390/360 pour les règles de src/styles/team.js, puis je reprends 001–050 (P007-2 ouverte ; 026-2, 023-F3, P035-2 déjà vertes sur a/u-styles-1111 @poussé).
- Note : mon premier commit sur a/u-styles-1111 (54810daad0) porte une ligne Co-Authored-By ; déjà poussé, pas de force-push → il reste ; les suivants n'en ont plus.

