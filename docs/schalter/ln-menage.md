# `ln:menage` — le ménage des pièces nées du Wochenplan et jamais utilisées

**État livré : AUS.** La clé existait depuis le 11.11
(`src/lib/lnZeitraum.js`, `SCHALTER_MENAGE`) et n'avait **aucun appelant** :
elle promettait un comportement qui n'arrivait pas. T44, lot 41 P74, part
ménage. Décision M6 du 16.11.2026 (message bus
`20261116T153433Z-M6-M3_ma-b-g8ar`).

## Ce que la clé commande

| | LN-Management, onglet « Ohne LN (Zeitraum) » |
|---|---|
| **AUS** | le panneau n'est **pas monté** : rien à l'écran, et la liste des documents n'est même pas lue |
| **AN** | un panneau « Nie benutzte Vorbereitungen » pour **Verwaltung et master** |

## Les trois serrures, toutes nécessaires

1. **la clé** `ln:menage` — jugée par `menageArchivieren` lui-même, pas
   seulement par l'écran : même confirmé, clé éteinte = refus `schalter_aus` ;
2. **`bestaetigt === true`** — la confirmation explicite de la personne
   (`frage`, marquée `gefahr`) ;
3. **le re-jugement de chaque id** sur la liste du moment : une pièce devenue
   utilisée entre l'inventaire et le clic est sautée, jamais touchée.

S’y ajoute **l’auditoire**, qui n’est pas un droit neuf : `darfSchreiben("ln", …)`, celui de l’écran (voir plus bas).

Archivage **logique** (`ablage.archivieren`, état « archiviert », motif
obligatoire `MENAGE_GRUND`, trace au Verlauf) : aucune ligne n'est effacée,
rien ne passe par SQL.

## L’auditoire : aucun droit neuf

Décision M6 du 16.11 (message `20261116T161626Z-M6-M3_ma-b-4f5o`), qui tranche
l’écart que j’avais déclaré : **on ne crée aucun droit**. L’outil n’est montré
qu’aux profils qui ont **déjà** le droit d’écriture « ln » de cet écran
(`darfSchreiben("ln", …)`). `SCHREIB_BEREICHE.ln.standard` vaut
`["master", "chefin", "lnb"]` : **si la Verwaltung ne l’a pas, elle ne le voit
pas**. Le banc le fige pour Verwaltung (absent) et pour master (présent) — et le
jour où le catalogue, ou la surcharge des Stammdaten, donne ce droit à la
Verwaltung, l’outil lui apparaît sans qu’une ligne bouge ici.

## Fichiers

- `src/modules/ln/menageSchalter.js` — la garde et l'auditoire.
- `src/modules/ln/components/LnMenagePanel.jsx` — l'appelant qui manquait.
- `src/modules/ln/components/LnManagementView.jsx` — le montage, gardé.
- `src/lib/dokument/menage.js` — le fabricant, **non touché**.

## Banc

`src/modules/ln/__tests__/p74-menage-appel-ecran.test.jsx` — il prouve
l'**appel depuis l'écran**, pas seulement la fonction : AUS invisible pour tous
les profils, AN avec un mauvais profil toujours rien, le compte, l'absence
d'archivage sans confirmation, l'appel avec son motif pour la seule pièce
encore inutilisée, et le refus du fabricant clé éteinte.

## Allumage

La clé archive des pièces : son allumage passe par un essai de geste (R9), sur
un jeu réel, après lecture de l'inventaire.

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Les pièces déjà archivées restent lisibles (archivage logique) ; rien à défaire.
