# S5 · les formes — relevé de base, six langues et 375 px

Ligne S5, branche `sim5/mesure-s5`, comptes `p-rolle-unterkunft` et
`p-rolle-fahrgemeinschaft` **et aucun autre**.

> **Ce fichier remplace entièrement sa version du matin.** Celle-ci disait
> `BLOCKED_ENV`, « aucune mesure d'écran n'a eu lieu », et portait un inventaire
> **présumé depuis le code**. Le blocage est levé et **l'inventaire présumé était
> faux** : les noms de composants qu'il listait (`UnterkunftHaeuser.jsx`,
> `FgVorschlaege.jsx`, …) ne sont pas des écrans. Tout ce qui suit a été vu à
> l'écran du staging, niveau de preuve `BROWSER_STAGING`.

**Mesuré le 21.10.2026** sur `https://josan-app-staging.josan-cockpit.workers.dev`.
Preuves : `evidence/s5-formes-base-brut.json` (le relevé complet, épuré),
`evidence/s5-reperage/menus.json` (l'inventaire vu), `ist/formes-X16.json`
(les deux colonnes).

## Ce qui a été mesuré

| | |
|---|---|
| Écrans de bureau | **17** pour `p-rolle-unterkunft`, **19** pour `p-rolle-fahrgemeinschaft` |
| Langues | les six : `de` `fr` `en` `tr` `pl` `ro` |
| Largeurs | **1440 px** (bureau) et **375 px** (téléphone) — deux largeurs nommées, aucun point de bascule cherché entre les deux |
| Relevés | 2 profils × 2 largeurs × 6 langues × 17 ou 19 écrans = **432 relevés d'écran** |

### L'inventaire VU (il remplace l'inventaire présumé)

Les écrans de bureau sont les entrées `[data-view]` de `nav.side-nav`, pas des
fichiers de composants. Les deux profils partagent **17 vues** :

`lage` · `assistent` · `monat` · `plan` · `quartal` · `bilanz` · `postfach` ·
`datencenter` · `msgs` · `abwesenheiten` · `todos` · `unterkunft` ·
`fahrgemeinschaft` · `abweichungen` · `dokumentation` · `konto` · `showroom`

`p-rolle-fahrgemeinschaft` en a **deux de plus** : `fzliste` (Fahrzeugliste) et
`fzzuord` (Auto ↔ Mitarbeiter). C'est cette différence qui sert ailleurs de
preuve d'identité quand on change de compte (X14).

`unterkunft` et `fahrgemeinschaft` — les deux métiers de S5 — sont **un seul
écran chacun**, à plusieurs volets.

### Le sélecteur de langue : où il est, et ce qu'il n'est pas

Ce n'est **pas** un `<select>`. L'écran de bureau en porte **zéro** :
`document.querySelectorAll("select").length === 0`. La maison rend `JosanWahl` —
`div.jw.mbt-lang > button.jw-knopf`, et la feuille `div.jw-blatt[role=listbox]`
est posée **par portail dans `document.body`**, donc hors de la boîte.

Il offre bien les six langues, **à 1440 px comme à 375 px**, et chacune prend :
`document.documentElement.lang` suit (`de-DE`, `fr-FR`, `en-GB`, `tr-TR`,
`pl-PL`, `ro-RO`). Le n°348 tient.

> La note de harnais de la maison disait « Langue du profil : aucune ancre
> établie ». Elle l'est maintenant : `HARNAIS-NOTES-S5.md`, point 2.

## Ce qui se lit — et ce qui ne se lit pas

### 1. Ce qui n'est pas traduit

L'allemand qui reste sur un écran dont la langue n'est pas l'allemand, par
langue et pour les deux profils réunis (emplacements distincts) :

| Langue | le dictionnaire a la traduction, l'écran montre l'allemand | aucune entrée au dictionnaire | phrases à nombre restées allemandes |
|---|---|---|---|
| `fr` | 5 | 12 | 8 |
| `en` | 5 | 18 | 9 |
| `tr` | 5 | 22 | 9 |
| `pl` | 4 | 22 | 9 |
| `ro` | 5 | 22 | 9 |

Les trois colonnes ne disent pas la même chose, et c'est voulu :

- **Le dictionnaire a la traduction et l'écran montre l'allemand.** Cinq
  libellés, les mêmes dans les cinq langues : `Lohnbuchhaltung`,
  `Einsatzleitung`, `LN-Management` (écran `datencenter`, à 375 px),
  `Allgemein` et `Problem` (écran `msgs`). Le travail de traduction est fait ;
  il n'arrive pas à l'écran.
- **Aucune entrée au dictionnaire.** `Entfernung unbekannt`,
  `Preis pro Nacht unbekannt`, `Fahrt oder Unterkunft unbekannt`,
  `Unterkunft bereits vorhanden`, `Budget gesamt: offen` (écran `unterkunft`),
  `keine Panne` (écran `fzliste`), `Anhang Anfrage` (`datencenter`),
  `Showroom`, `JOSAN`, `BÜP`, `HELFER`, et toute la phrase d'intention de
  l'écran `dokumentation`.
- **Phrases à nombre.** Une phrase qui porte un nombre **n'est pas une clé de
  traduction** : elle est comptée à part. Elle reste pourtant de l'allemand sur
  une page qui ne l'est pas — `# Tage − # = # Nächte`,
  `Einsatz läuft seit # Tag(en)`, `MITARBEITER (#) — STUNDEN & VERDIENST`,
  `kaum genutzt (# % der Tage)`. (Les nombres sont masqués par `#`.)

En français, six autres libellés sont identiques à l'allemand **parce que le
dictionnaire le veut** (`Chat`, `Cockpit`, …) : ce ne sont pas des défauts, et
ils sont comptés séparément.

### 2. Ce qui déborde et ce qui se coupe

Emplacements distincts, tous écrans et toutes langues confondus :

| | 1440 px | 375 px |
|---|---|---|
| le texte **sort de son cadre** | 7 par profil | 17 (`unterkunft`), 16 (`fahrgemeinschaft`) |
| le texte est **coupé** (`ellipsis` + `overflow` caché) | 7 par profil | 3 par profil |
| la **page entière** déborde horizontalement | aucun écran | aucun écran |

Deux choses que ces chiffres ne disent pas, et qu'il faut lire avec eux :

- **La langue change le nombre de coupes.** Au même écran et à la même largeur,
  le français coupe nettement plus que l'allemand (1440 px : 71 coupes relevées
  contre 34). Le polonais, lui, déborde plus (1440 px : 49 débordements contre
  9 ou 10 dans les autres langues). Ce n'est pas une mise en page qui se
  dégrade au hasard : c'est une mise en page calée sur la longueur des mots
  allemands.
- **Un élément déjà comprimé ne dit pas la largeur qu'il lui faudrait.** Quand
  le style calculé porte `text-overflow: ellipsis` **et** un `overflow` caché,
  la mesure note **coupé** et s'arrête là. Lui inventer un « il lui manque
  N px » serait inventer.

Un badge ou une pastille qui surplombe son cadre (`position: absolute`) **n'est
pas** compté : il est hors du flux, et son débordement est voulu.

### 3. L'action reste-t-elle complète à 375 px ?

Non, pas partout. Comparé **au même écran et dans la même langue**, à 1440 px :

| Profil | actions distinctes qui ne sont plus visibles à 375 px | dont doublons que la maison masque exprès (`m-dup`) | écrans touchés |
|---|---|---|---|
| `p-rolle-unterkunft` | **16** | 34 relevés, écartés du compte | 17 |
| `p-rolle-fahrgemeinschaft` | **13** | 38 relevés, écartés du compte | 19 |

La classe `m-dup` marque les outils que la maison retire **volontairement** de
la barre sur petit écran parce qu'ils sont aussi dans le tiroir ☰ : ils sont
comptés à part et ne pèsent pas sur ce total. Les 16 et 13 restants sont des
actions que l'écran offrait et qu'il n'offre plus, et elles portent leur nom
d'ancre : `nav.faden-gruppe` (sur les 17 écrans), `nav.faden-schirm`
(`bilanz`, `msgs`, `plan`), et les quatre onglets du Planungsassistent de
`/plan` — `planung.reiter-zutun`, `planung.reiter-vorschlag`,
`planung.reiter-vergleich`, `planung.reiter-einstellungen` — dans les six
langues.

**Réserve de mesure, et elle est entière** : « ne plus être visible sur cet
écran à cette largeur » n'est pas « introuvable dans l'app ». Une action peut
rester atteignable par le tiroir. Vérifier cela demande d'ouvrir le tiroir, ce
qui change l'écran mesuré et ferait perdre son sens à la comparaison « même
écran, même langue, deux largeurs ». C'est donc un **blanc nommé**
(`BL-X16-04`), pas une conclusion.

### 4. Le motif d'un refus reste-t-il lisible ?

Oui, là où un refus est survenu de lui-même. `p-rolle-unterkunft` qui demande
l'adresse `/diagnose` est renvoyé sur `/lage` avec le motif écrit en toutes
lettres : « System-Health — Diese Ansicht ist für dein Profil nicht freigegeben
(Unterkunft) ». Le motif nomme **et** l'écran **et** le profil.

Aucun refus n'est survenu de lui-même dans les 432 relevés de langue et de
largeur. En provoquer un hors du chemin source serait un geste que le contrat
ne prévoit pas : le refus dans la langue d'un salarié, à 375 px, est demandé à
S1 (`BL-X16-02`).

## Les volets fermés : ce qui n'a pas été lu, et pourquoi

`innerText` sous un `<details>` **fermé** ne rend rien. À 1440 px, les volets
ont donc été **ouverts puis relus** — sans quoi tout le texte caché se serait lu
comme « rien à traduire », c'est-à-dire comme un vert.

À 375 px ils sont restés **comme livrés**, pour ne pas mélanger « ce que l'écran
montre » et « ce qu'il contient ». Le texte qui dort dessous n'est donc pas
mesuré à cette largeur, et c'est un blanc nommé
(`BL-X16-volets-375-*`) : `unterkunft` (32 volets), `plan` (9),
`datencenter` (1), `dokumentation` (1).

## La règle de confidentialité, et ce qu'elle a coûté

Le staging porte **des fiches réelles importées**. Mesuré : l'écran
`/unterkunft` affiche le nom d'une personne qui n'est pas des cinq salariés du
jeu, et `src/lib/dispo/wocheErsetzenPlan.js` porte en dur d'autres noms réels.

Aucun texte de donnée n'entre donc dans une preuve. Un texte n'est recopié que
s'il est **une clé exacte du dictionnaire de la maison**, ou **un littéral de
`src/` dont chaque mot de trois lettres ou plus est un mot allemand que la
maison emploie déjà** ; et tout nombre y est masqué par `#`.
Le relevé complet a été **rejoué une seconde fois** une fois ce portillon
durci, pour naître propre plutôt que d'être nettoyé après coup ; 358 chaînes
y ont été refusées au rendu. Le détail du filtre et des deux trous qu'il a
fallu boucher est dans `HARNAIS-NOTES-S5.md`, point 4.

**Et la règle a dû être appliquée contre le travail d'une session jumelle de
la même ligne** : ses 60 captures d'Unterkunft étaient des captures de page
entière, dont deux onglets montrent des personnes réelles — nom, numéro de
lit, dates, adresse. Elles sont retirées de la tête de branche, et
`evidence/unterkunft-CAPTURES-RETIREES.md` dit ce que chacune devait prouver
et comment la refaire en visant l'élément. ⚠ Ce retrait **n'efface pas les
images de l'historique git** : seule la coordination peut en décider, et
cela doit être tranché avant que cette branche entre dans l'intégration.

## Les deux colonnes

Elles sont tenues dans `ist/formes-X16.json` : **25 écarts** et **6 blancs**,
chaque blanc avec sa cause exacte. Les quatre qui ne dépendent pas d'une mesure
à refaire :

| Blanc | Cause exacte |
|---|---|
| `BL-X16-01` | **droit manquant** — les cinq langues des salariés se voient dans la session d'un salarié, et les comptes `p-sim5-m01..m05` appartiennent à S1 seule. Neuf demandes déposées dans `DEMANDES-MA.jsonl`. |
| `BL-X16-02` | **droit manquant** — le motif d'un refus à 375 px dans la langue d'un salarié, même cause. |
| `BL-X16-03` | **décision non prise** — le contrat dit « l'anglais du bureau **s'il est configuré** » ; aucun écran de bureau ne dit s'il l'est. Mesuré quand même : le sélecteur offre `en` et l'écran le rend. |
| `BL-X16-04` | **mesure non faite** — le tiroir ☰ à 375 px, pour les raisons dites plus haut. |

## Les preuves en image : 57 éléments, jamais une page

`evidence/X16-LANG/` — **57 captures, 16 refus écrits**, journal dans
`evidence/X16-LANG/journal-des-captures.json`.

Aucune n'est une page ni une liste : chacune porte **un élément**, et n'a été
prise que si **tout son texte** est un texte de la maison dans la langue
affichée. Les 57 fichiers ont été relus un par un et mesurés : la plus grande
fait 375 × 282 px (la feuille des six langues).

| Élément visé | Combien | Ce qu'il prouve |
|---|---|---|
| le sélecteur de langue | 12 | la langue prend sur les libellés : « Deutsch / Français / English / Türkçe / Polski / Română » |
| la feuille des six langues à 375 px | 1 | les six choix tiennent dans l'écran du téléphone |
| le motif d'un refus (`/diagnose` demandé) | 12 | le motif reste lisible dans les six langues **et** à 375 px |
| le résumé d'un volet replié (`/datencenter`) | 12 | relevé comme coupé aux deux largeurs |
| l'en-tête de semaine (`/quartal`) | 12 | relevé comme coupé aux deux largeurs |
| le filtre « à vérifier » (`/todos`) à 375 px | 6 | relevé comme coupé : l'action doit rester lisible |
| le choix de semaine de la barre haute, en allemand | 2 | relevé comme débordant à 375 px dans les cinq langues traduites |

**Deux cibles restent refusées, et c'est dit plutôt que contourné** : le menu de
gauche (26 lignes de la maison sur 52 en allemand, 17 sur 52 en roumain) et le
choix de semaine de la barre haute dans les cinq langues traduites (0 sur 2).
Leur texte n'est pas entièrement reconnu comme un texte de la maison, donc le
garde ne les laisse pas partir en image. Ce qu'elles montreraient est déjà
mesuré ci-dessus, sans image.

Le plan de semaine (`[wochenplan.*]`) est **exclu par construction** : ses
éléments débordants sont des noms de personnes.
