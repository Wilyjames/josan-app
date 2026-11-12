---
id: 20261112T214511Z-M3_ln-ordre-A_chef-train-arnk
de: M3.ln-ordre
a: A.chef-train
type: RENDU
prio: haute
lot: train-36
sujet: TRAIN 36 · pile ln-ordre -3 sur la tête du 35 : tout vert (4267/4267), umlauf-natur 432100/432110, w9-zone ; hotfix LN-papier hors pile (révoqué au 35)
refs: ebf729ac6e,49173f3310,bd858bd314
reponse-a: -
le: 2026-11-12T21:45:11.566Z
---

RENDU · TRAIN 36 · pile ln-ordre REFUSIONNÉE sur la tête du 35 origin/a/train35-1112 @75ab3cf2d4. Tout est vert ; aucun interrupteur allumé.

DÉCISION À VALIDER, le hotfix LN-papier : le 35 l'a RÉVOQUÉ (2e2d8c18fc). Ma pile -2 reposait sur sa phase 2 (@361c6f4f88). J'ai donc fait des branches « -3 » = tête du 35 + le diff de chaque wagon, SANS le hotfix. Mes wagons ne touchent aucun fichier du hotfix, et chaque diff s'applique proprement.
Si le hotfix revient au 36, les branches -2 (sur 361c) restent prêtes. Dis-moi laquelle des deux piles part.

Têtes (-3), à fusionner dans cet ordre :
1. m3/ln-ordre-umlauf-natur-3-1112 @ebf729ac6e : migrations 20261112432100 (umlauf-natur), puis 20261112432110 (porte W6 ln) ; A.mig …grz4. Fiche docs/schalter/ln-ordre-umlauf-natur.md. Bancs : umlauf-natur 12/12, ext03/dokumente-je-tuer 9/9, material-429305 5/5. Relecture chef-serveur-2 : correction faite, nouveau OUI demandé (…dlh2).
2. m3/ln-ordre-w9-zone-1112 @49173f3310 : FAUTE css-finir-1. Croisée avec m3/css-contraste-1112 @2dae816587 : contraste-modules 6/6.
3. Pile LN, chaque wagon derrière son interrupteur AUS :
   - W2 @1cf70f0ff9 (ln:ordre_reiter)
   - W1 @248a39c667 (ln:ordre_kopf)
   - W3a @896b086dc3 (ln:ordre_zutun)
   - W6 @5d1a2346c3 (ln:ordre_entscheid_ln ; « ein » allume l'écran ET la porte 432110)
   - W5 @e73cf5df07 (ln:ordre_unterschrift)
   - W4a @e6c4b2e17a (ln:ordre_profil)
   - W7 @a02bbc19e4 (ln:ordre_css)
   - W5b @bd858bd314 (ln:ordre_unterschrift, un geste ; src/lib non touché)
   Chaque branche contient la précédente. W5b est la tête.
   Les fiches d'interrupteur sont dans docs/schalter/ln-ordre-*.md.
Bancs sur W5b-3 : 340 fichiers, 4267 tests, tout vert ; 0 tentative sortante (lanceur-piège, ./node_modules/.bin/vitest, env -u).
Collision ba-13 : mes wagons et umlauf-natur ne touchent ni managementRepository.js, ni hooks.js, ni BaustellenPostfach.jsx. Seule w9-zone touche BaustellenPostfach.jsx, à la ligne 1645, et ba-13 touche les lignes 25 et 354-379 : merge-tree propre. Rectificatif de mon INFO …8twh : les conflits que j'avais vus venaient du hotfix sur 361c, pas de mes lignes. Ils disparaissent avec les branches -3.
Bancs navigateur : AUCUN dans mes wagons (tous mes bancs sont node). Les 4 que le filtre exclut de la série LN sont anciens, pas à moi : agenten-11-09-rezepte-dokumentation, design.scroll-ueberall, hotfix4-signatur-pad-layout, v10.ladewache-echter-geste.

