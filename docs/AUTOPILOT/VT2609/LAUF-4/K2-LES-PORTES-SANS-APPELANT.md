# LOT K2 · les portes sans appelant — **trois mesurées, et un compte que je refuse de publier**

Tête `40c4f339b`. Ce document contient une mesure, et le récit d'une mesure que j'ai jetée.

## CE QUE J'AI VÉRIFIÉ EN LISANT, PORTE PAR PORTE

Cinq portes de mon lot n'ont **aucun appelant hors de leur propre fichier de dépôt** — relevé à la main,
sur tout `src/`, hors tests :

| porte | déclarée | appelants hors de son dépôt |
|---|---|---|
| `dokumentationRepository.archivieren` | `dokumentation/repository.js:1031` | **aucun** (4 appels internes : `:1111, 1138, 1142, 1220`) |
| `todoRepository.aufgabeErinnerungenSenden` | `todo/repository.js:97` | **aucun — pas même interne** (un commentaire, `:12`) |
| `dokumentregisterRepository.ablegen` | `dokumentregister/repository.js` | **aucun** |
| `dokumentregisterRepository.ficheZuruecknehmen` | idem | **aucun** |
| `dokumentregisterZeigerRepository.zeigerSetzen` | idem | **aucun** |

Ces cinq-là ne reçoivent pas de gabarit, et ce n'est pas un manque : **une porte qu'aucun écran
n'appelle ne se joue pas à l'écran.** Elles reçoivent un motif écrit, comme la répartition de CET le
prévoit pour les portes sans bouton. Elles pèsent **17 fautes** (7 + 2 + 3 + 3 + 3) sur mon lot.

## ⚠ ET LE COMPTE AUTOMATIQUE QUE J'AI ÉCRIT POUR LES TROUVER TOUTES EST FAUX

J'ai voulu étendre ce relevé aux 57 portes du lot par une recherche. Elle a rendu **13 portes « sans
appelant »** — et la liste contenait **`backup.dashboardsZuruecksetzen`, `backup.adminProtokolleLoeschen`,
`global.globalDemoAktivieren` et `global.globalDemoDeaktivieren`.**

**Ce sont quatre portes pour lesquelles j'ai posé un gabarit il y a une heure, en lisant leurs appelants
dans `DiagnoseView.jsx` de mes propres yeux.** Elle oubliait au passage
`dokumentationRepository.archivieren`, qui est pourtant le cas d'école du dossier.

**La cause est bête et elle est entière dans mon motif de recherche** : je cherchais `\.<methode>(`,
c'est-à-dire un appel QUALIFIÉ. Or l'app importe ces portes en les déstructurant —
`import { globalDemoAktivieren, globalDemoDeaktivieren … } from "../../demo/global.js"` (`:43`) — puis
les appelle **nues** : `await dashboardsZuruecksetzen({ wer, grund })` (`:751`). **Pas de point, pas de
correspondance.** Le filtre était faux dans les deux sens : des faux positifs ET un faux négatif.

**CE QUI L'A ATTRAPÉ N'EST PAS MA MÉTHODE, C'EST LA CONTRADICTION.** Le chiffre disait « sans appelant »
de portes dont j'avais lu l'appelant une heure plus tôt. Sans ce travail antérieur, **je publiais 13.**

> **Je ne publie donc pas de compte pour les 57 portes. Je publie les cinq que j'ai lues.**
> Un relevé qui ne suit pas les imports déstructurés ne peut pas répondre à la question « qui appelle
> cette porte », et `codeAnker` m'avait déjà appris ce matin qu'un relevé doit déclarer ce qu'il ne
> suit pas. Le mien ne le déclarait pas : je l'ai jeté.

## ET UNE SCORIE DANS MA PROPRE LISTE DE PORTES, TANT QUE J'Y SUIS

La même sortie contenait **`stammdaten.funktionen`**, qui n'est pas une porte : c'est une ANCRE, que
mon extraction de la table de CET a ramassée en même temps que les noms de portes. **Effet sur les
chiffres déjà publiés : nul** — tous mes comptes apparient les gestes par `geste.tor`, et aucun geste
ne porte cette valeur. Je le note quand même, parce qu'une liste de travail qui contient une ligne
fausse finira par en faire sortir une.

## LE COMPTE DU JOUR, LUI, TIENT

`4 060 → 4 098 jouables pour de bon`, **+38**, dix gabarits posés, 1 833 → 1 795 à reprendre. Celui-là
est pris par le JUGE sur la MÊME tête avant et après, et il ne dépend d'aucune de mes recherches.
