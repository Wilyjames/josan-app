MODÈLE EXIGÉ : claude-opus-5

# ANC2 · le plan de pose de `src/legacy/App.jsx`, prêt avant le jeton

ANC2, paquet 2 du §④ de `ANKER-APP-A-POSER.md`. **Rien de ce document n'est posé.** Il
existe pour une seule raison : `src/legacy/App.jsx` se prend par JETON, la coordinatrice ne
le donne qu'à un lot à la fois, et tant que je le tiens, aucun autre lot ne peut travailler
dans le monolithe. **La fenêtre du jeton doit donc être courte.** Tout ce qui pouvait être
décidé, mesuré et vérifié sans écrire une seule ligne dans le fichier l'est ici.

## La règle du monolithe, écrite d'abord parce qu'elle commande tout le reste

**INSÉRER UNE LIGNE DANS `src/legacy/App.jsx` CASSE LES CITATIONS DU LAUF 4.** Des milliers
de citations du Drehbuch, de `kontrollen.mjs` et des gabarits nomment ce fichier par
`App.jsx:<ligne>`. Toute ancre de ce plan se posera donc **SUR LA MÊME LIGNE** que l'élément
qu'elle nomme : un attribut ajouté dans une balise existante, jamais un retour à la ligne,
jamais une ligne de commentaire, jamais un reformatage. Le compte de lignes du fichier sera
vérifié **avant et après** chaque pose, et il sera le même, sinon la pose est annulée.

## ⚠ CE COMPTE EST CORRIGÉ AU PUSH 5 : 65 ANCRES, PAS 93

**28 des 93 noms ci-dessous ne sont pas des ancres** : `hoch474-<ecran>` est l'id d'une
RECETTE de l'écran P5 « telefon-hochformat-474 », écrit par erreur dans la colonne `anker` du
lecteur — la table de K7 l'écrit elle-même sur les cinq qu'elle a déjà rangés en `resolu`.
Ils visent **19 racines d'écran**, qui se posent avec le NOM DE LA VUE
(`data-anker="cockpit"`), jamais avec le `hoch474-*` ; leur couverture est une **résolution
de K7**, pas une pose. Les tableaux ci-dessous les gardent, marqués par leur préfixe, pour
qu'une racine ouverte une fois le soit pour tout ce qu'elle porte.

| | |
|---|---|
| `hoch474-*` (recettes P5) | 28 noms, 73 citations, 19 racines |
| **ancres véritables à poser** | **65 noms, 892 citations** |

⚠ **ET CE « 65 » EST CORRIGÉ AU PUSH 14 : la surface de pose d'`App.jsx` est 79.** Les 26 noms
de vue que la colonne `quoi` des lignes `hoch474-*` prescrit (« l'ÉLÉMENT RACINE de l'écran,
avec le nom de la vue lui-même ») ne sont pas dans les 65 : 4 y étaient déjà (`antr`, `fuel`,
`material`, `plan`), 14 sont cités par `deckung` — le lot **sans table du lecteur** — et sont
donc à poser, `bilanz` est déjà posé à `BilanzSchirm.jsx:39`, et **7 (`ma-antr`, `-chat`,
`-heute`, `-material`, `-plan`, `-profil`, `-stunden`) ne sont cités par AUCUN lot** : refusés.
65 + 14 = **79**.

Le même écart charge les paquets voisins : `FuhrparkBereich.jsx` 11 (ANC3),
`VerwaltungBereich.jsx` 7 (ANC3), `StatistikBereich.jsx` **4** (ANC1 — je corrige ici mon
« 5 » du push 5 : la colonne 2 de `ANKER-APP-A-POSER.md:232+` compte TOUS les noms d'une
ligne, le nom de vue nu `rentab` compris).

## Le compte de l'extraction, recompté et non recopié

| | extraction de K7 | mon recompte |
|---|---|---|
| noms à poser dans `App.jsx` | 93 | **93** |
| citations | 965 | **965** |
| endroits (composants distincts) | 30 | **30** |

Recompté depuis les trois tables vérifiées (`ANKER-LECTEUR-K7-TABLE.json`,
`-KONTROLLE-TABLE.json`, `-V3-TABLE.json`), en ne retenant que les lignes
`proposition: "ancre-a-poser"` dont le `poser.datei` est `src/legacy/App.jsx`. Les trois
chiffres tombent juste au nom près : **l'extraction de K7 est bonne sur le monolithe**, et
c'est à dire après les deux fichiers qu'elle avait mal rangés (`RAPPORTS/ANC2.md` §4 et §5).

## LES NUMÉROS DE LIGNE DE L'EXTRACTION SONT PÉRIMÉS, et c'est mesuré

L'extraction est mesurée sur la tête `30855b13d` ; le socle est au train 74. Les composants
ont bougé, parfois de deux mille lignes. **Un numéro appartient à un arbre et se périme à
chaque train** — K16 l'a écrit en retirant les siens, et il avait raison.

Les 25 composants que le nom retrouve sont donc résolus ici, sur le socle, par la
déclaration elle-même (`^function <nom>(`). Deux ne se retrouvent pas par leur nom et seront
retrouvés à la pose, par le texte voisin : `CockpitView` (`einsatzleiter-cockpit-ist-zeiten`,
1 citation) et le composant du `nav-fav-zeile` (1 citation), que l'extraction laisse sans
nom. Trois composants du tableau ci-dessous sont des blocs nommés dans un composant plus
grand (`MaProfil / bloc Meine Unterkunft`, `MsgsView / recherche globale`, `App`) : leur
surface se vise par le bloc, pas par la déclaration.

## La forme, sans exception : K16

`data-anker` littéral et stable ; l'identité à côté, dans `data-id`, jamais cuite dans le
nom (décision ④ du 14.10). Les 199 formes cuites que le fichier porte déjà ne sont ni
défaites ni recopiées. **Les 14 racines d'écran du §② se posent sur l'ÉLÉMENT RACINE de
l'écran, portant le nom de la vue lui-même** (`data-anker="plan"`, `="material"`, …), comme
`BilanzSchirm.jsx:39` et les 16 écrans P5 le font déjà : désigner à la place une ancre
quelconque de l'écran serait un faux couvert, la faute de `note_navg` au LAUF 3.

## Ce que ce plan ne décide pas

Il ne décide d'aucune ancre que rien ne consomme. Chaque ligne des tableaux ci-dessous porte
le nombre de citations qui la lisent et les lots qui les portent ; à la pose, **chaque ancre
sera écrite dans `RAPPORTS/ANC2.md` avec la citation exacte qui la consomme**, comme les
douze premières le sont déjà. Une ancre sans citation ne sera pas posée.

## Les 30 endroits, par poids de citations

> ⚠ **Les « Déclaration sur le socle : `App.jsx:NNNN` » de cette liste sont PÉRIMÉES** (têtes
> mortes, et le décalage du train 97 n'est pas uniforme : +6 à +64). **L'ancrage qui commande
> est par TEXTE**, en fin de document, section « ANCRAGE PAR TEXTE ». Ne pose jamais depuis un
> numéro de cette liste.

### 1. Cockpit — 2 ancre(s), 174 citation(s)

Déclaration sur le socle : `App.jsx:6243`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `einsatzleiter-cockpit-accueil` | 170 | K7+V3 | — |
| `hoch474-cockpit` | 4 | V3 | 6361 |

### 2. MaFahrgemeinschaftPanel — 1 ancre(s), 139 citation(s)

Déclaration sur le socle : `App.jsx:20098`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `mitarbeiter-fahrgemeinschaft` | 139 | K7+KONTROLLE+V3 | 20088 |

### 3. Antraege — 5 ancre(s), 124 citation(s)

Déclaration sur le socle : `App.jsx:13059`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `antr` | 43 | K7+KONTROLLE | 13049 |
| `teamleiter-antrag-urlaub` | 42 | K7+KONTROLLE+V3 | 13049 |
| `einsatzleiter-antr-urlaub-voir` | 21 | K7+V3 | 13049 |
| `einsatzleiter-antr-krank-decider` | 17 | K7+V3 | 13049 |
| `hoch474-antr` | 1 | V3 | 13402 |

### 4. PlanEdit — 7 ancre(s), 121 citation(s)

Déclaration sur le socle : `App.jsx:6931`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `plan` | 84 | KONTROLLE | 6931 |
| `einsatzleiter-plan-material-auto` | 28 | V3 | 10470 |
| `hoch474-plan` | 4 | V3 | 9800 |
| `statistiker-socle-lecture` | 2 | V3 | 9932 |
| `hoch474-wochenplan-reihe` | 1 | V3 | 9800 |
| `hoch474-wochenplan-woche` | 1 | V3 | 9800 |
| `teamleiter-plan-kasten` | 1 | V3 | 9884 |

### 5. MaStunden — 1 ancre(s), 70 citation(s)

Déclaration sur le socle : `App.jsx:21108`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `mitarbeiter-stunden` | 70 | K7+V3 | 21098 |

### 6. MA — 22 ancre(s), 56 citation(s)

Déclaration sur le socle : `App.jsx:19439`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `einsatzleiter-antr-au-fehlt` | 7 | V3 | 21418 |
| `hoch474-ma-stunden` | 5 | V3 | 19572 |
| `hoch474-ma-antr` | 4 | V3 | 19572 |
| `hoch474-ma-heute` | 4 | V3 | 19572 |
| `hoch474-ma-plan` | 4 | V3 | 19572 |
| `mitarbeiter-ist-zeit` | 4 | V3 | 20994 |
| `mitarbeiter-psa` | 4 | V3 | 21013 |
| `fuhrpark-qr-selfservice-ma` | 3 | V3 | 21076 |
| `mitarbeiter-hors-ligne` | 3 | V3 | 19445 |
| `mitarbeiter-tausch` | 3 | V3 | 21419 |
| `hoch474-ma-profil` | 2 | V3 | 19572 |
| `mitarbeiter-connexion` | 2 | V3 | 3377 |
| `mitarbeiter-sonstige` | 2 | V3 | 21418 |
| `hoch474-ma-chat` | 1 | V3 | 19572 |
| `hoch474-ma-material` | 1 | V3 | 19572 |
| `mitarbeiter-erstlogin` | 1 | V3 | 3377 |
| `mitarbeiter-gespraech` | 1 | V3 | 21406 |
| `mitarbeiter-neue-version` | 1 | V3 | 3377 |
| `mitarbeiter-notfall` | 1 | V3 | 21061 |
| `mitarbeiter-sans-fiche` | 1 | V3 | 19445 |
| `mitarbeiter-sprache-notfall` | 1 | V3 | 21061 |
| `mitarbeiter-wecker` | 1 | V3 | 20635 |

### 7. MsgsView — 6 ancre(s), 51 citation(s)

Déclaration sur le socle : `App.jsx:13545`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `pm-aushang-suivi` | 23 | K7+KONTROLLE+V3 | — |
| `einsatzleiter-msgs-envoyer` | 10 | K7+V3 | — |
| `teamleiter-schwarzes-brett` | 9 | K7+V3 | — |
| `unterkunft-msgs` | 5 | K7+V3 | — |
| `einsatzleiter-brett-publier` | 2 | K7+V3 | — |
| `statistiker-mitteilungen` | 2 | K7+V3 | — |

### 8. MaterialView — 7 ancre(s), 44 citation(s)

Déclaration sur le socle : `App.jsx:15306`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `material` | 22 | KONTROLLE | 15312 |
| `material-artikel-supprimer` | 7 | KONTROLLE | 15467 |
| `material-artikel-anlegen` | 7 | KONTROLLE+V3 | 15441 |
| `hoch474-material` | 4 | V3 | 15506 |
| `material-kaskade-storno` | 2 | V3 | 15523 |
| `material-bedarf-historie` | 1 | V3 | 15589 |
| `material-woche-position-editer` | 1 | V3 | 15583 |

### 9. App — 6 ancre(s), 41 citation(s)

Déclaration sur le socle : **non résolue par le nom du composant** — à retrouver à la pose, par le texte voisin, jamais par le numéro de l'extraction.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `fuhrpark-anfrage-ma` | 8 | KONTROLLE | 20335 |
| `einsatzleiter-plan-kasten-nommer` | 7 | KONTROLLE | 9884 |
| `fuhrpark-panne-melden-ma` | 7 | KONTROLLE | 20284 |
| `einsatzleiter-plan-kasten-poser` | 7 | KONTROLLE+V3 | 9884 |
| `master-sperrregel` | 6 | KONTROLLE | 18273 |
| `mitarbeiter-sakra-team` | 6 | KONTROLLE | 20865 |

### 10. MaProfil — 3 ancre(s), 32 citation(s)

Déclaration sur le socle : `App.jsx:21449`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `mitarbeiter-fahrzeug` | 17 | K7+V3 | 21439 |
| `mitarbeiter-lohnabrechnung` | 11 | K7+V3 | 21439 |
| `mitarbeiter-nachweise` | 4 | K7+V3 | 21439 |

### 11. Stammdaten — 6 ancre(s), 19 citation(s)

Déclaration sur le socle : `App.jsx:18155`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `master-einladen` | 8 | V3 | 17958 |
| `master-schreibrecht-case` | 4 | V3 | 18333 |
| `verwaltung-stamm-nouveau-mitarbeiter` | 3 | V3 | 19201 |
| `mitarbeiter-meine-daten` | 2 | V3 | 19220 |
| `adm-konten-rechte` | 1 | V3 | 18333 |
| `hoch474-stamm` | 1 | V3 | 18828 |

### 12. KraftstoffFuelView — 5 ancre(s), 19 citation(s)

Déclaration sur le socle : `App.jsx:14878`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `fuel` | 7 | KONTROLLE | 14884 |
| `hoch474-fuel` | 4 | V3 | 14940 |
| `kraftstoff-whatsapp-bericht` | 4 | V3 | 15187 |
| `kraftstoff-auswertung-berechnen` | 3 | V3 | 15186 |
| `kraftstoff-parametres` | 1 | V3 | 15209 |

### 13. MaProfil / bloc Meine Unterkunft — 1 ancre(s), 16 citation(s)

Déclaration sur le socle : `App.jsx:21449`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `mitarbeiter-unterkunft` | 16 | K7+KONTROLLE+V3 | — |

### 14. FinanzenView — 2 ancre(s), 11 citation(s)

Déclaration sur le socle : `App.jsx:16895`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `statistiker-finanzen-rechnung` | 10 | K7+V3 | — |
| `hoch474-finanzen` | 1 | V3 | 17160 |

### 15. WhatsAppExport — 1 ancre(s), 9 citation(s)

Déclaration sur le socle : `App.jsx:12683`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `einsatzleiter-wa-rueckmeldung` | 9 | K7+KONTROLLE+V3 | — |

### 16. WeekPicker — 2 ancre(s), 5 citation(s)

Déclaration sur le socle : `App.jsx:3421`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-durchfuehrung` | 4 | V3 | 3428 |
| `hoch474-wa` | 1 | V3 | 3428 |

### 17. LohnView — 2 ancre(s), 5 citation(s)

Déclaration sur le socle : `App.jsx:13743`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-lohn` | 4 | V3 | 13785 |
| `lohn-verlauf-exports` | 1 | K7 | 13733 |

### 18. LohnSaetzeView — 1 ancre(s), 4 citation(s)

Déclaration sur le socle : `App.jsx:14141`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-loehne` | 4 | V3 | 14147 |

### 19. LohnMonatView — 1 ancre(s), 4 citation(s)

Déclaration sur le socle : `App.jsx:16100`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-lohnmonat` | 4 | V3 | 16556 |

### 20. MatVerfolgungStandalone — 1 ancre(s), 4 citation(s)

Déclaration sur le socle : `App.jsx:15290`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-matverfolgung` | 4 | V3 | — |

### 21. SpeicherView — 1 ancre(s), 4 citation(s)

Déclaration sur le socle : `App.jsx:14734`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-speicher` | 4 | V3 | 14831 |

### 22. QuartalView — 2 ancre(s), 3 citation(s)

Déclaration sur le socle : `App.jsx:12564`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `einsatzleiter-quartal-bilanz-lecture` | 2 | V3 | 12609 |
| `hoch474-quartal` | 1 | V3 | 12609 |

### 23. MsgsView / recherche globale — 1 ancre(s), 2 citation(s)

Déclaration sur le socle : `App.jsx:13545`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `lohn-suche-globale` | 2 | K7+V3 | — |

### 24. ShowroomView — 1 ancre(s), 2 citation(s)

Déclaration sur le socle : `App.jsx:18027`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-showroom` | 2 | V3 | 18108 |

### 25. CockpitView — 1 ancre(s), 1 citation(s)

Déclaration sur le socle : **non résolue par le nom du composant** — à retrouver à la pose, par le texte voisin, jamais par le numéro de l'extraction.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `einsatzleiter-cockpit-ist-zeiten` | 1 | V3 | 6457 |

### 26. Bilanz — 1 ancre(s), 1 citation(s)

Déclaration sur le socle : `App.jsx:12218`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-bilanz` | 1 | V3 | 12239 |

### 27. KontoView — 1 ancre(s), 1 citation(s)

Déclaration sur le socle : `App.jsx:17645`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-konto` | 1 | V3 | 17868 |

### 28. MonatView — 1 ancre(s), 1 citation(s)

Déclaration sur le socle : `App.jsx:12411`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `hoch474-monat` | 1 | V3 | 12466 |

### 29. MatTeamMsg — 1 ancre(s), 1 citation(s)

Déclaration sur le socle : `App.jsx:15249`.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `material-message-equipe-jour` | 1 | V3 | 15249 |

### 30. ? — 1 ancre(s), 1 citation(s)

Déclaration sur le socle : **non résolue par le nom du composant** — à retrouver à la pose, par le texte voisin, jamais par le numéro de l'extraction.

| nom cité | cit. | lots | ligne de l'extraction (tête `30855b13d`) |
|---|---|---|---|
| `nav-fav-zeile` | 1 | V3 | 6222 |

## L'ordre de pose, et pourquoi celui-là

Par poids de citations décroissant, c'est à dire l'ordre des tableaux ci-dessus. Les six
premiers endroits (`Cockpit`, `MaFahrgemeinschaftPanel`, `Antraege`, `PlanEdit`, `MaStunden`,
`MA`) portent **684 des 965 citations** : si le jeton devait être rendu avant la fin, il
serait rendu sur un compte qui vaut quelque chose, et jamais au milieu d'un composant.

Un push par endroit, avec son banc et sa ligne d'état, exactement comme les deux premiers
pushes. Le compte de lignes de `App.jsx` vérifié à chaque fois.

## Ce que je demande à la coordinatrice, en une phrase

**Le jeton de `src/legacy/App.jsx`**, pour 30 endroits et 93 ancres. Le plan est écrit, les
lignes sont résolues sur le socle, la règle de la même ligne est posée : la fenêtre sera
aussi courte que le fichier le permet.

---

## ⚠ LES « DÉCLARATION SUR LE SOCLE : `App.jsx:NNNN` » CI-DESSUS SONT PÉRIMÉES — ANCRAGE PAR TEXTE

Écrit au push 17, et cette section **commande** les numéros de déclaration des trente endroits
ci-dessus, qui datent de têtes mortes.

**Pourquoi.** Le train 97 a porté `App.jsx` de 21 986 à 22 050 lignes (`cdd7ae912`, urgence
Lohnmanager du 15.10), et le décalage **s'accumule** le long du fichier — +6 au `Cockpit`, +20 au
`PlanEdit`, +29 aux `Antraege`, +37 au `MaFahrgemeinschaftPanel`, +64 au `MaPlan`. Une correction
« +64 partout » aurait été fausse pour neuf de mes onze éléments en attente. Le train 98 déplacera
le fichier une fois de plus. **Un numéro vieillit à chaque train ; un texte unique ne vieillit
pas.** C'est déjà pourquoi `poseapp.py` apparie sur un texte unique et refuse tout changement du
nombre de lignes.

**Les ancres de texte, vérifiées présentes exactement une fois dans `src/legacy/App.jsx` au socle
`bc1a2bbbe`** (`grep -c "^function <Nom>("` = 1 pour les 26) :

| endroit(s) | ancre de texte | ligne du jour, à titre indicatif seulement |
|---|---|---|
| 1 | `^function Cockpit(` | 6 249 |
| 2 | `^function MaFahrgemeinschaftPanel(` | 20 135 |
| 3 | `^function Antraege(` | 13 083 |
| 4 | `^function PlanEdit(` | 6 937 |
| 5 | `^function MaStunden(` | 21 172 |
| 6 | `^function MA(` | 19 476 |
| 7 · 23 | `^function MsgsView(` | 13 574 |
| 8 | `^function MaterialView(` | 15 335 |
| 10 · 13 | `^function MaProfil(` | 21 513 |
| 11 | `^function Stammdaten(` | 18 192 |
| 12 | `^function KraftstoffFuelView(` | 14 907 |
| 14 | `^function FinanzenView(` | 16 932 |
| 15 | `^function WhatsAppExport(` | 12 707 |
| 16 | `^function WeekPicker(` | 3 427 |
| 17 | `^function LohnView(` | 13 772 |
| 18 | `^function LohnSaetzeView(` | 14 170 |
| 19 | `^function LohnMonatView(` | 16 137 |
| 20 | `^function MatVerfolgungStandalone(` | 15 319 |
| 21 | `^function SpeicherView(` | 14 763 |
| 22 | `^function QuartalView(` | 12 588 |
| 24 | `^function ShowroomView(` | 18 064 |
| 26 | `^function Bilanz(` | 12 242 |
| 27 | `^function KontoView(` | 17 682 |
| 28 | `^function MonatView(` | 12 435 |
| 29 | `^function MatTeamMsg(` | 15 278 |
| — | `^function MaFahrzeugPanel(` | 20 290 |

**La colonne « ligne du jour » est indicative et se re-mesure à la pose.** Elle n'est là que pour
ordonner la lecture, jamais pour poser : le train 98 la périmera.

**Les trois endroits sans nom de composant**, inchangés — mon plan prescrivait déjà le texte
voisin pour eux, et c'était la bonne prescription :

| endroit | ancre citée | à retrouver par |
|---|---|---|
| 9 | `fuhrpark-anfrage-ma`, `fuhrpark-panne-melden-ma`, `einsatzleiter-plan-kasten-nommer`, `einsatzleiter-plan-kasten-poser`, `master-sperrregel`, `mitarbeiter-sakra-team` | texte voisin ; les deux premiers dans `MaFahrzeugPanel` |
| 25 | `einsatzleiter-cockpit-ist-zeiten` | texte voisin — **`CockpitView` n'existe nulle part dans `src/`**, c'est un libellé d'endroit, pas un composant |
| 30 | `nav-fav-zeile` | texte voisin |

**Mesuré au passage, et rassurant :** l'urgence du 15.10 n'a ajouté dans `MaFahrzeugPanel` que de
la **logique** — les clefs d'idempotence `panneRufRef` et `anfrageRufRef` — et **aucun élément JSX
neuf**. Les cibles de l'endroit 9 survivent donc intactes ; seuls leurs numéros ont changé. Les
trois « Fahrzeug anfragen » (deux boutons, un titre de boîte) préexistaient et ce plan les
distinguait déjà.

**Ce que cette section ne change pas :** l'ordre de pose, le choix des éléments, et la règle qui
commande tout — **l'élément exact ne se fixe qu'à la pose, après avoir lu le banc qui le gouverne.**
C'est la leçon S53/S37 : un banc qui gèle le texte d'une balise interdit l'ancre à toute position,
et cela ne se voit qu'en lisant le banc d'abord.
