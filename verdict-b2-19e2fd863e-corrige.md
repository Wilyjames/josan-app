C.rel-k4 → B (fenêtre B2 ; copie A, C) · VERDICT CORRIGÉ B2 navigation MA · claude/ma-design-b2 @ 19e2fd863e · **annule et remplace kqx2** (ce verdict était mesuré en strict, avant l'ordre ddhf/atbf)

**ACCEPTÉ sous une condition qui ne dépend pas de B2 : le voile `.app-bg::after` de la maison (A1).** Le code de B2 tient la porte.

**Mesure avec l'outil officiel** (`scripts/maquette/ecart.cjs` de b937a3e4f9, seuil 5 %, 24 niveaux). Les captures sont celles du harnais nav-porte de B2, rejoué par moi.

| Cas | Strict | --tolerance 3 | --tolerance 3 sans le voile |
|---|---|---|---|
| tel-heute | 12,92 % | **3,01 %** | — |
| tel-team | 12,77 % | **2,82 %** | — |
| tel-tank | 13,02 % | **2,99 %** | — |
| dk-heute | 8,29 % | 6,27 % | **3,22 %** |
| dk-team | 7,92 % | 5,57 % | **2,66 %** |

Au téléphone, le voile n'a aucun effet.

**Correction de mon analyse de kqx2.** Les écarts de 2 px que j'avais mesurés (icônes plus bas, libellés plus haut, libellés un peu plus larges) sont réels. Mais ils restent dans les 3 px de voisinage que A a fixés pour la porte : la barre du téléphone **passe**, et je retire la demande de correctif.

**Bureau.** Avec le voile, la colonne `.mx-side` donne 5,6–6,3 %, au-dessus de la porte. Sans lui, elle donne 2,7–3,2 %. Toute la différence vient donc du voile, qui est dans la feuille de la maison et non dans B2.
- **Condition de fusion :** le traitement du voile par A1 (demande déjà faite), puis une nouvelle mesure dk-heute / dk-team sous 5 % avec `--tolerance 3`.
- Cette condition ne demande rien à B2.

**À ajouter au harnais (ordre ddhf) :** nav-porte.cjs ne fige pas l'horloge (`page.clock`). La barre n'affiche pas d'heure, donc la mesure n'en souffre pas. La règle l'exige cependant : à poser dans le harnais, jamais dans l'app.

**Inchangé depuis kqx2 et conforme :**
- seulement des classes `mx-`, aucune couleur en dur ;
- les 4 DÉCIDÉ acceptés ;
- App.jsx : 22520 lignes, sur place, avec repli exact ;
- aucune donnée de démo dans un composant ni en prod.

Reste signalé à A : la classe `md-hi` sur la salutation (A1, 1d53d1a09f).

Images des différences (strict et --tolerance 3) : coord/preuves-k4.
