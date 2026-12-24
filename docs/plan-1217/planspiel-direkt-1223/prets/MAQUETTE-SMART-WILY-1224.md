# MAQUETTE-SMART-WILY-1224 — une seule plateforme pour Wily, Smart et le Zwilling

Fenêtre MAQUETTE, 24.12.2026. Tenu à jour à chaque lot. Données des images : inventées.

## 1. Les mots du Chef

- « il faut des ecrans haut de games pour les concept smart et wily..ca doit etre une meme plateforme qui regroupe tout » ; « la planteforme doit porter tout le concept smart ainsi que Wily..et il doit egalement etre connecter au digital zwilling directement..et ce pour tout les profil..ca c est cote dektop » ; « cote mitarbeiter il doit etre directement integrer dans team..il ne faut pas un ecran supplementaire »
- « ce que tu fait dois etre infiniment plus beau et raffinee..+ premium »
- 24.12., vers 19:45, sur l'écran « Start » : « je valide deja..pour ne pasperdre le temps continue la construction directement dans l app »
- « tu dois integrer avec tout les donnes reel..smart et team sont entrain d etre optimiser et programmer..tout cela doit etre brancher au nouvel ecran »
- « il doit avoir peut etre un chat extra qui represente wily,..qui s appellera par exemple fragt wily..( avec l explication qu il sagut de l assistant cockpit) »
- Sur le premier dessin de l'intérieur du chat : « l interieur ci est trop moche ..c est pas premium » → refait (images `team-frag-wily-*`). Il n'a pas encore répondu sur la deuxième version.

Maquette (artefact privé du Chef, une seule adresse) : https://claude.ai/artifact/CsDzcA6XvkCDQvy2p6qLtQ

## 2. Les images (`bilder-MAQUETTE-WILY/`)

| Image | Écran |
|---|---|
| `start-1440-hell.jpg`, `start-1440-dunkel.jpg` | « Start » au bureau (accepté) |
| `start-390-hell.jpg` | le même, profil de bureau au téléphone |
| `team-chats-390-hell.jpg` | Mitarbeiter : Team › Chats, « Frag Wily » en premier |
| `team-frag-wily-390-hell.jpg`, `-dunkel.jpg` | Mitarbeiter : le chat ouvert · une réponse · un ordre qui attend le « Ja » · la dictée |

## 3. Les écrans, et les fichiers à changer

Aucune entrée de menu, aucune pilule, aucun onglet du bas, aucun droit en plus.

| Lot | Écran | Où dans l'app | Fichiers | Clé (éteinte) |
|---|---|---|---|---|
| 1 | « Start » au bureau, 15 profils | Cockpit › Wily | neuf : `src/modules/wilyPlattform1224/` ; complétées : `legacy/App.jsx` l.225 et l.5969 | `josan:wily_plattform_1224` |
| 2 | « Frag Wily » dans Team › Chats, et ses « Ja » dans « Für dich » | app du Mitarbeiter et de Sakra | neuf : `src/modules/wilyTeam1224/` ; complétées : `maTeamB1` (liste, ouverture, « Für dich »), `legacy/App.jsx` l.20012, l.20076 | `team:wily_faden_1224` |
| 3 | « Smart » : toutes les propositions au même endroit | onglet de la plateforme | `wilyPlattform1224/SmartReiter.jsx`, qui monte les pièces existantes (Ersatzpläne, bester Plan, Ein Ziel drei Pläne, Was wäre wenn, Folgen, Gelernt, Bericht, Entscheidungen), chacune avec sa clé | la même que le lot 1 |
| 4 | Aufträge, Verlauf, Favoriten | onglets de la plateforme | `wilyPlattform1224/stil/` | la même |

`AssistentFrage.jsx` (S5) n'est pas modifié : la plateforme est un cadre AUTOUR de lui (`ohneKopf`, `ohneReiter`, `ohneKi`, `reiter`, `onReiter`, `startFrage`, `onAntwort`).
Les nombres : la liste commune de la Lage (`smart/useLageListe.js`, `lageStand.js`, `zeilenWorte.js`) et le jour du métier (`smart/profil/tag.js`). Aucun second calcul ; chaque nombre ouvre ce qu'il compte ; pas lu = « Nicht gelesen: … », jamais 0.

## 4. Les règles d'apparence (pour que tout se ressemble)

**La signature de Wily, partout la même** : la nuit (la ville du Zwilling sous un voile bleu nuit `#071120`), la sphère, le fil d'or. Elle sert à l'en-tête et à l'accueil, jamais de fond derrière un texte long. Elle reste de nuit dans les deux thèmes.

**Deux écritures**
- Inter : tout.
- Newsreader (servie par l'app, licence OFL) = la voix de Wily. Au bureau, pour deux choses : le prénom du salut (italique, dégradé champagne) et les grands chiffres de « Heute im Blick ». Au téléphone aussi : la phrase de tête d'une réponse, le message qu'il propose d'envoyer (italique), les mots dictés.

**L'or est rare**
- Un trait fin (1 à 1,5 px, dégradé) au bord de la scène, du champ et d'une carte de réponse.
- Plein, il porte une seule chose : le « Ja » de la personne (et l'envoi du champ).
- « Voir » et « ouvrir » : bleu nuit plein en clair, contour discret pour le deuxième geste.

**Une décision = une carte de nuit au bord or** : « Wartet auf dein Ja », ce qui va se passer, pour qui, « Ja » en or et en premier, « Nein » en verre. Rien d'autre à l'écran n'a cette forme : on reconnaît une décision de loin.

**Une réponse** : la phrase de tête, puis les faits en lignes (icône or · mot gris · valeur au même bord), un bouton plein, un discret, la source en petit.

**Le reste suit les règles de CSS-BUERO et de MA-TELEFON** (tailles, pas de 4, une seule boîte, un bouton plein par panneau, 44 px au doigt, couleurs par variable).

Champ : pilule, 56 px au téléphone, texte 17 px, micro rond or 44 px. Coins : scène 28, feuille 30 en haut, carte 22 à 26, bouton 14 à 16. Mouvement : la sphère flotte lentement ; rien ne bouge si « mouvement réduit ».

## 5. État

| Lot | État (24.12., 20:20) |
|---|---|
| 1 | la porte, le cadre et les données sont écrits, 22 essais verts ; la scène et les cartes en cours |
| 2 | branchement en cours |
| 3, 4 | après |

Branche de code : `c4/maquette-smart-wily-1224` (rien de poussé pour l'instant).
