# MAQUETTE-SMART-WILY-1224 — une seule plateforme pour Wily, Smart et le Zwilling

Fenêtre MAQUETTE, 24.12.2026. Tenu à jour à chaque lot. Données des images : inventées.

## 1. Les mots du Chef

- « il faut des ecrans haut de games pour les concept smart et wily..ca doit etre une meme plateforme qui regroupe tout » ; « la planteforme doit porter tout le concept smart ainsi que Wily..et il doit egalement etre connecter au digital zwilling directement..et ce pour tout les profil..ca c est cote dektop » ; « cote mitarbeiter il doit etre directement integrer dans team..il ne faut pas un ecran supplementaire »
- « ce que tu fait dois etre infiniment plus beau et raffinee..+ premium »
- 24.12., vers 19:45, sur l'écran « Start » : « je valide deja..pour ne pasperdre le temps continue la construction directement dans l app »
- « tu dois integrer avec tout les donnes reel..smart et team sont entrain d etre optimiser et programmer..tout cela doit etre brancher au nouvel ecran »
- « il doit avoir peut etre un chat extra qui represente wily,..qui s appellera par exemple fragt wily..( avec l explication qu il sagut de l assistant cockpit) »
- Sur le premier dessin de l'intérieur du chat : « l interieur ci est trop moche ..c est pas premium » → refait (images `team-frag-wily-*`). Il n'a pas encore répondu sur la deuxième version.
- 24.12., 20:35, sur mon dessin de la conversation au bureau (la ville en fond, trois images) : « suis pas daccord..trop de photo et d image ca fait trop je veux quelque chose de raffinee » ; puis « non ne change rien sur le start..j aime bcp le start..change juste sur l image de la photo rien que ca » → la conversation est refaite sans aucune image, « Start » ne bouge pas.
- 24.12., 20:50 : « le stadt la est tres reducteur au lieu de stadt tu vas mettre le nom Digital zwilling » → l'onglet s'appelle « Digitaler Zwilling », le bouton « Zwilling öffnen ».
- 24.12., 20:53 : « cette page de start sera l ecran d acceuil de l app » → « Start » est la première page après la connexion, pour les profils du bureau (clé `josan:wily_startseite_1224`, §3).
- 24.12., 20:55 et 20:57, sur la police des phrases : « attention a la police d ecriture », puis « il faut la changer cette police » → la police de l'app partout, plus d'italique (§4). Une question lui reste posée : le prénom doré et les grands chiffres de « Start », qu'il a dit de ne pas changer.

Maquette (artefact privé du Chef, une seule adresse) : https://claude.ai/artifact/CsDzcA6XvkCDQvy2p6qLtQ

## 2. Les images (`bilder-MAQUETTE-WILY/`)

| Image | Écran |
|---|---|
| `start-1440-hell.jpg`, `start-1440-dunkel.jpg` | « Start » au bureau (accepté) |
| `start-390-hell.jpg` | le même, profil de bureau au téléphone |
| `team-chats-390-hell.jpg` | Mitarbeiter : Team › Chats, « Frag Wily » en premier |
| `team-frag-wily-390-hell.jpg`, `-dunkel.jpg` | Mitarbeiter : le chat ouvert · une réponse · un ordre qui attend le « Ja » · la dictée |
| `fein-gespraech-1440-hell.jpg`, `-dunkel.jpg` | la conversation au bureau, sans image |
| `fein-heute-1440-hell.jpg`, `fein-auftraege-1440-hell.jpg`, `fein-dreiplaene-1440-hell.jpg`, `fein-modulwily-1440-hell.jpg` | Heute · Aufträge · Ein Ziel, drei Pläne · le tiroir sur le Wochenplan |
| `smart-1440-hell.jpg` | l'onglet « Smart » |
| `app-frag-wily-390-hell.jpg`, `-dunkel.jpg`, `app-frag-wily-360-hell.jpg`, `-dunkel.jpg` | la vraie app, monde inventé : Team › Chats · le chat ouvert · une réponse · un ordre qui attend le « Ja » · la dictée |
| `app-frag-wily-tastatur-390-hell.jpg`, `-360-dunkel.jpg` | la même, clavier ouvert (accueil · réponse), puis refermé ; clavier simulé au banc, pas un vrai téléphone |
| `app-frag-wily-sakra-390-hell.jpg`, `-360-dunkel.jpg` | la même chez un Sakra : Chats · accueil · réponse · « Ja » |
| `app-frag-wily-1440.jpg` | la même sur un écran large : la liste et le chat côte à côte, clair et sombre |
| `app-smart-1440-hell.jpg` | la vraie app : « Smart » sur les vrais calculs, monde inventé |

## 3. Les écrans, et les fichiers à changer

Aucune entrée de menu, aucune pilule, aucun onglet du bas, aucun droit en plus.

| Lot | Écran | Où dans l'app | Fichiers | Clé (éteinte) |
|---|---|---|---|---|
| 1 | « Start » au bureau, 15 profils | Cockpit › Wily | neuf : `src/modules/wilyPlattform1224/` ; complétées : `legacy/App.jsx` l.225 et l.5969 | `josan:wily_plattform_1224` |
| 2 | « Frag Wily » dans Team › Chats, et ses « Ja » dans « Für dich » | app du Mitarbeiter et de Sakra | neuf : `src/modules/wilyTeam1224/` ; complétées : `maTeamB1` (liste, ouverture, « Für dich »), `legacy/App.jsx` l.20012, l.20076 | `team:wily_faden_1224` |
| 3 | « Smart » : toutes les propositions au même endroit | onglet de la plateforme | `wilyPlattform1224/SmartReiter.jsx`, qui monte les pièces existantes (Ersatzpläne, bester Plan, Ein Ziel drei Pläne, Was wäre wenn, Folgen, Gelernt, Bericht, Entscheidungen), chacune avec sa clé | la même que le lot 1 |
| 4 | Aufträge, Verlauf, Favoriten | onglets de la plateforme | `wilyPlattform1224/stil/` | la même |
| 1b | « Start » est la page d'accueil | première page après la connexion, et à chaque ouverture de l'app | `lib/roles.js` (`startAnsicht`, une condition), `wilyPlattform1224/index.js` (le code part en avance, une attente de nuit à la bonne taille) | `josan:wily_startseite_1224`, avec celle du lot 1 |

Page d'accueil : le Mitarbeiter garde la sienne. Le choix personnel « direkt auf den Plan » passe avant. La Lage reste sous « Cockpit › Lage ».
`AssistentFrage.jsx` (S5) n'est pas modifié : la plateforme est un cadre AUTOUR de lui (`ohneKopf`, `ohneReiter`, `ohneKi`, `reiter`, `onReiter`, `startFrage`, `onAntwort`).
Les nombres : la liste commune de la Lage (`smart/useLageListe.js`, `lageStand.js`, `zeilenWorte.js`) et le jour du métier (`smart/profil/tag.js`). Aucun second calcul ; chaque nombre ouvre ce qu'il compte ; pas lu = « Nicht gelesen: … », jamais 0.

## 4. Les règles d'apparence (pour que tout se ressemble)

**La signature de Wily, partout la même** : la nuit (la ville du Zwilling sous un voile bleu nuit `#071120`), la sphère, le fil d'or. Elle sert à l'en-tête et à l'accueil, jamais de fond derrière un texte long. Elle reste de nuit dans les deux thèmes.

**Une seule écriture : la police de l'app** (`var(--jf)`), droite, jamais en italique. La phrase de Wily se distingue par la taille et la graisse : 28 px au bureau, 24 au téléphone, graisse 600 ; le titre d'une carte « Ja » 22 px ; au téléphone du Mitarbeiter 21 px (réponse), 20 px (« Ja »), 25 px (mots dictés). Le prénom du salut garde le dégradé or. Seule exception, en attente de la réponse du Chef : sur « Start », le prénom et les trois grands chiffres.

**L'or est rare**
- Un trait fin (1 à 1,5 px, dégradé) au bord de la scène, du champ et d'une carte de réponse.
- Plein, il porte une seule chose : le « Ja » de la personne (et l'envoi du champ).
- « Voir » et « ouvrir » : bleu nuit plein en clair, contour discret pour le deuxième geste.

**Les écrans fins (ordre du Chef, 20:35)** : au bureau, la nuit et la ville n'existent que sur « Start » et en tête de « Smart ». La conversation, Heute, Aufträge, « Ein Ziel, drei Pläne » et le tiroir de Wily sur un module n'ont aucune image : une colonne (deux au plus), des filets d'un pixel au lieu de cadres, la phrase de Wily en 28 px, les faits en lignes, les gestes en boutons au bord fin.

**Une décision** : « Wartet auf dein Ja », ce qui va se passer, pour qui, « Ja » en or et en premier, les autres en texte. Au bureau : une surface claire avec un filet doré. Au téléphone du Mitarbeiter et en tête de « Smart » : une carte de nuit au bord or. Rien d'autre à l'écran n'a cette forme.

**Une réponse** : la phrase de tête, puis les faits en lignes (icône or · mot gris · valeur au même bord), un bouton plein, un discret, la source en petit.

**Le reste suit les règles de CSS-BUERO et de MA-TELEFON** (tailles, pas de 4, une seule boîte, un bouton plein par panneau, 44 px au doigt, couleurs par variable).

Champ : pilule, 56 px au téléphone, texte 17 px, micro rond or 44 px. Coins : scène 28, feuille 30 en haut, carte 22 à 26, bouton 14 à 16. Mouvement : la sphère flotte lentement ; rien ne bouge si « mouvement réduit ».

## 5. État

| Lot | État (24.12., 21:40) |
|---|---|
| 2 « Frag Wily » | **dans le train 36 : `eb96a6ec6b9` (`c4/frag-wily-1224`)** ; fini dans la vraie app, 390, 360 et 1440, clair et sombre, Mitarbeiter et Sakra, clavier ouvert ; 336 essais verts ; clé éteinte : Team identique à hier à l'octet (18 écrans) ; une petite suite arrive (retouches de `stil/`) |
| 1 « Start » | dans la vraie app, vrais chiffres ; le nombre de « Bei dir » est celui de « Heute », de la Lage et de « Mein Überblick » (quatre profils) |
| 1b page d'accueil | la connexion et chaque ouverture mènent à « Start » ; plus aucun saut à l'écran (mesuré 0,51 → 0,0008) ; reste : l'alléger au démarrage |
| 3 « Smart » | vit sur les vrais calculs (bester Plan, Ersatzpläne, Entscheidungen, Bericht, Ein Ziel drei Pläne) |
| 4 | la vraie conversation au bureau est en cours ; Aufträge avec la porte de S2 |

Branches de code : `c4/frag-wily-1224` (lot 2), `c4/maquette-smart-wily-1224` (lots 1, 1b, 3, 4).
