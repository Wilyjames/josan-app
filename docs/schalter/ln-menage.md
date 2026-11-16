# `ln:menage` + `ln:menage_panel` — le ménage des pièces nées du Wochenplan et jamais utilisées

**État livré : ÉTEINT.** T44, lot 41 P74, part ménage. Décisions M6 du
16.11.2026 : `20261116T153433Z-M6-M3_ma-b-g8ar` (l'hôte et le geste),
`…T161626Z-…-4f5o` (l'auditoire), `…T164611Z-…-7y87` (la seconde clé, sur
verdict CTRL `21nn`).

Le fabricant `menageArchivieren` existait depuis le 11.11 et n'avait **aucun
appelant** : la clé `ln:menage` promettait un comportement qui n'arrivait pas.

## DEUX clés, pas une

`ln:menage` vaut **déjà « an » en prod** — elle a été posée le 11.11 pour le
fabricant, quand aucun écran ne l'appelait. S'y fier seule aurait fait
apparaître le panneau **au premier déploiement** : le lot n'aurait pas été livré
éteint du tout. `ln:menage_panel` est donc **neuve et éteinte**, et le panneau
n'apparaît que si **les deux** sont « an ».

| | LN-Management, onglet « Ohne LN (Zeitraum) » |
|---|---|
| **l'une des deux éteinte** | le panneau n'est **pas monté** : rien à l'écran, et la liste des documents n'est même pas lue |
| **les deux « an »** | un panneau « Nie benutzte Vorbereitungen », pour qui a le droit d'écriture « ln » |

## Les serrures, toutes nécessaires

1. **les deux clés** — `ln:menage` (le fabricant) et `ln:menage_panel`
   (l'écran). La première est jugée par `menageArchivieren` **lui-même**, pas
   seulement par l'écran : même confirmé, clé éteinte = refus `schalter_aus` ;
2. **`bestaetigt === true`** — la confirmation explicite de la personne
   (`frage`, marquée `gefahr`) ;
3. **le re-jugement de chaque id** sur la liste du moment : une pièce devenue
   utilisée entre l'inventaire et le clic est sautée, jamais touchée ;
4. **l'auditoire** — le droit d'écriture « ln » déjà en place (ci-dessous).

Archivage **logique** (`ablage.archivieren`, état « archiviert », motif
obligatoire `MENAGE_GRUND`, trace au Verlauf) : aucune ligne n'est effacée,
rien ne passe par SQL.

## L'auditoire : aucun droit neuf

Décision M6 `4f5o`, qui tranche l'écart que j'avais déclaré : **on ne crée aucun
droit**. L'outil n'est montré qu'aux profils qui ont **déjà** le droit
d'écriture « ln » de cet écran (`darfSchreiben("ln", …)`).
`SCHREIB_BEREICHE.ln.standard` vaut `["master", "chefin", "lnb"]` : **si la
Verwaltung ne l'a pas, elle ne le voit pas**. Le banc le fige pour Verwaltung
(absent) et pour master (présent) — et le jour où le catalogue, ou la surcharge
des Stammdaten, donne ce droit à la Verwaltung, l'outil lui apparaît sans
qu'une ligne bouge ici.

## Fichiers

- `src/modules/ln/menageSchalter.js` — les deux gardes et l'auditoire.
- `src/modules/ln/components/LnMenagePanel.jsx` — l'appelant qui manquait.
- `src/modules/ln/components/LnManagementView.jsx` — le montage, gardé.
- `src/lib/dokument/menage.js` — le fabricant, **non touché**.

## Banc

`src/modules/ln/__tests__/p74-menage-appel-ecran.test.jsx` — il prouve
l'**appel depuis l'écran**, pas seulement la fonction : éteint, invisible pour
tous les profils ; l'auditoire ; le compte ; l'absence d'archivage sans
confirmation ; l'appel avec son motif pour la seule pièce encore inutilisée ;
le refus du fabricant clé éteinte ; et qu'**une seule des deux clés ne suffit
pas**, dans les deux sens.

## Allumage

La clé archive des pièces : son allumage passe par un essai de geste (R9), sur
un jeu réel, après lecture de l'inventaire. `ln:menage` étant déjà « an », c'est
`ln:menage_panel` seule qu'il restera à poser.

## Retour arrière

Retirer `ln:menage_panel` de `app_config.read_from`, ou la mettre à autre chose
que `an` : le panneau disparaît, le fabricant reste tel qu'il était. Les pièces
déjà archivées restent lisibles (archivage logique) ; rien à défaire.
