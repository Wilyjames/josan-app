# RAPPORT L02 — coque et composants

**Branche :** `bugs947/l02-coque` · **Base :** `origin/bugs947/base` = `e551f9635`,
enfant direct de `76b259d1c` (le commit de l'audit). Les numeros de ligne du
rapport de lot sont donc justes sur cette base, et **les 17 l'ont tous ete**.
La seule mis-citation rencontree vient d'ailleurs : `S032-1`, route plus tard
par la coordination depuis un autre classeur (voir sa section).

**Perimetre tenu :** `src/AuthGate.jsx`, `src/i18n.js`, `src/components/**`,
`src/modules/schale/**`, et mes fichiers neufs dans `src/__tests__/bugs947/l02/`.
Aucun autre fichier touche. `src/legacy/App.jsx` ouvert en LECTURE seule.

> `src/App.jsx`, cite dans mon perimetre, **n'existe pas dans ce depot** : la
> coque applicative est `src/legacy/App.jsx`, qui appartient au lot L01. Aucun
> des 17 defauts de L02 ne lui est attribue, donc rien n'est perdu — mais
> l'entree du perimetre est a corriger pour les campagnes suivantes.

---

## Comptes

| | |
|---|---|
| Defauts du lot | **17** (C-SUR 2, MEDIUM 5, LOW 10) |
| Defauts **routes par L16** (survivants de l'ancienne `main`) | **3** (#37, #46, X9) |
| Defaut **route tardivement par la coordination** | **1** (S032-1) |
| **Total tenu** | **21** |
| **CORRIGE** | **21** |
| REJETE | 0 |
| NON FAIT | 0 |

Deux entrees du rapport decrivent **le meme defaut** (`S007-5` et `S007-6`,
l'annee a deux chiffres de `DatumFeld`) et deux autres decrivent **la meme
cause** (`S007-3` et `S008-4`, la `key` manquante de `Bestaetigen`). Elles sont
comptees comme le rapport les compte — quatre lignes — et corrigees par deux
changements. Chaque ligne porte son renvoi.

## Mesures

| | |
|---|---|
| Bancs neufs | 13 fichiers, `src/__tests__/bugs947/l02/` |
| Mesures vertes sur ma branche | **208 / 208** |
| Les 11 premiers, joues sur la base | **11 fichiers rouges**, 57 echecs sur 120 jouees (41 n'ont pas pu charger : les modules de regle n'existent pas encore) |
| Le 12e (les trois de L16), joue sur la base | **9 echecs sur 28** — #46 : 4, #37 : 3, X9 : 2 |
| `npx eslint` sur tout mon perimetre | **0** (et deja **0** sur la base : aucun des 23 problemes anciens n'est chez moi) |
| Suite ciblee (42 fichiers qui nomment mes fichiers) | **696 / 702** sur ma branche, contre **701 / 702** sur la base — l'ecart est exactement les cinq mesures nommees ci-dessous |
| Bancs de L16 (`l16-vivants.test.js`) joues contre ma branche | **15 / 15 verts** — voir §6 : aucun ne rougit, et c'est un fait sur `A#46` |
| Le 13e (S032-1), joue sur la base | **3 echecs sur 13** |
| Bancs existants du lecteur (`wortlaut-475`, `-507`, `-510`, `-513`) | **92 / 92 verts** apres S032-1 |

Commande utilisee, fuseau compris (le conteneur tourne en UTC, le depot
suppose Europe/Berlin) :

```
TZ=Europe/Berlin npx vitest run src/__tests__/bugs947/l02 --maxWorkers=1
npx eslint src/AuthGate.jsx src/i18n.js src/components src/modules/schale src/__tests__/bugs947
```

---

## A ROUTER — ce qui n'est pas dans mon perimetre

### 1. `src/i18n.auto.js` — cinq lignes, pour le defaut S007-2

`S007-2` demandait un texte d'ecran **neuf** : l'avertissement que les autres
appareils sont peut-etre restes ouverts. Il est en place dans
`src/AuthGate.jsx`, et ses **cinq traductions sont posees dans `nachtraege()`
de `src/i18n.js`** — seul dictionnaire de mon perimetre. Verifie en machine :
les six langues sortent justes par `tt` et `ttFor`.

Il reste que le banc `src/__tests__/i18n.coverage.test.js` ne lit pas `I18N` :
il lit le tableau `auto` de **`src/i18n.auto.js`**, clef par clef. Tant que la
meme clef n'y figure pas, ses **cinq** mesures de langue rougissent :

```
i18n.coverage.test.js > fr | en | tr | pl | ro : chaque cle d'interface possede une traduction
```

`src/i18n.auto.js` est hors de mon perimetre ; je n'y touche pas. Et je n'ai
**pas** monte le plafond `GATE_SCHULD_KEYS` du banc, qui vaut zero : la dette
se paie dans le dictionnaire, pas dans le garde.

**Tranche par la coordination, puis FAIT : elle a pose les cinq lignes sur
`bugs947/coordination`, en LISANT mes valeurs dans `src/i18n.js` par programme
(regex sur `const S007_2_WARNUNG` et sur les cinq `Object.assign`, puis
`JSON.parse`) — jamais recopiees a la main, ce qui etait tout le risque.** Ces
cinq rouges disparaissent donc a la fusion : **resolus par la coordination**,
et pas un reste de L02.

La clef est la phrase allemande :

```
Passwort gesetzt. Die Abmeldung auf anderen Geräten ließ sich nicht bestätigen: dort kann noch eine Sitzung mit dem alten Passwort offen sein.
```

Ses cinq valeurs sont dans `src/i18n.js`, bloc `BUGS-947 · L02 · S007-2`, juste
avant `Object.assign(I18N.fr,{"KW":"Sem."});`.

### 2. `src/components/__tests__/band-nennt-was-wartet-n404-suite.test.js` — rouge AVANT moi

```
③ apres la sauvegarde ET apres le controle, l'ecran verifie CE QU'IL VIENT DE FAIRE retenir
AssertionError: expected -1 to be greater than 0
```

Mesure sur `origin/bugs947/base` intacte, dans un worktree separe : **deja
rouge, 1 echec sur 4**. Le fichier de banc vit dans mon perimetre, mais il
accuse `src/modules/dokumentation/Verwaltung.jsx` — il y cherche
`await vw.dokumentSpeichern(` et `await vw.dokumentPruefen({ id: d.id, sta…`,
qui n'y sont plus. Le code accuse appartient au lot **L08**.

Confirme par la coordination : **reste route a L08**, qui tient le code. Je ne
touche pas au fichier de banc — effacer une mesure n'est pas reparer un defaut.

### 3. Deux regles pures logees faute de mieux

Ce depot n'a **ni jsdom ni testing-library** (c'est ecrit en tete de
`src/lib/sessionMeldungen.js`, qui existe pour cette raison). Une regle laissee
dans le corps d'un composant y est donc **injouable**. Deux regles sont sorties
dans leur propre fichier, comme la maison le fait deja
(`bestaetigenLabel.js`, `leserGeometrie.js`, `vorlageFeld.js`) :

| Fichier neuf | Voisinage naturel, hors perimetre |
|---|---|
| `src/components/sitzungsPraesenz.js` | `src/lib/sitzungsablauf.js`, ou vivent `sitzungsLage` et `AKTIVITAET_EREIGNISSE` |
| `src/components/signaturPadMessen.js` | pas d'autre maison evidente ; il peut rester la |

`src/components/frageHostWarteschlange.js` et l'ajout de `leserSeiteSicher` a
`src/components/leserGeometrie.js` sont, eux, chez eux.

### 4. Aucune insertion a recaler

Aucun fichier de `src/legacy/` n'a ete modifie : la regle des 27 222 citations
`App.jsx:<n>` n'est pas concernee par ce lot.

### 6. Le banc `A#46` de L16 ne rougira PAS — et c'est mesure

La consigne de L16 dit que ses bancs « passent parce que le defaut est encore
la », et que le lot qui repare doit retourner ou retirer le banc concerne.
Pour `A#46`, **c'est faux, et il n'y a rien a retourner.**

Le cas ne passe pas par `tt` : il **recopie la regex en litteral**.

```js
const m = "Datei (optional) (2)".match(/^(.*?)(\s*[(（].+[)）])$/);
expect(m[1]).toBe("Datei");
```

Un litteral ne change pas quand `src/i18n.js` change. `A#46` est donc un
**temoin**, pas un garde : il ne pouvait pas detecter la reparation, et il ne
l'a pas detectee.

**Mesure, pas supposition :** `l16-vivants.test.js` recopie dans un worktree
sur **ma branche reparee** rend **15 / 15 verts**, `A#46` comprise. Le fichier
n'existe pas sur `bugs947/l02-coque` (il vit sur `bugs947/l16-ancienne-main`)
et il n'est pas dans mon perimetre : je n'y ai pas touche. **Rien a retirer,
rien a retourner** — mais `A#46` ne garde rien, et la coordination doit le
savoir avant de lire son vert comme une preuve. Le garde, lui, est chez moi :
`src/__tests__/bugs947/l02/L16-37-46-X9.test.js`, rouge sur la base.

Les deux autres defauts (#37, X9) n'ont **aucun** cas dans le banc de L16 : la
table « test vers lot » ne cite que `A#46` pour L02. Rien a retourner non plus.

### 5. Ce que je n'ai pas pu verifier

Les onze defauts donnes « lecture » par l'audit vivent dans des composants
React qui parlent au reseau, au stockage et au DOM. Sans jsdom, **aucun ne se
monte**. Mes bancs mesurent donc, pour ceux-la : la regle pure quand elle a pu
sortir du composant, la **symetrie entre les deux chemins voisins** quand c'est
elle que le defaut a cassee (S009-1, S010-4, S008-2), et les six langues quand
le defaut etait un texte (S007-2). Le comportement a l'ecran lui-meme — un
double clic reel, un onglet reellement gele, un canvas reellement cache —
reste a mesurer au navigateur, et je ne pretends pas l'avoir fait.

---

## Les 17 defauts du lot, un par ligne

| Id | Etat | Commit ou motif | Banc ajoute |
|---|---|---|---|
| **JOSAN-V2-F22** (C-SUR) | CORRIGE | `88d51a0d6` — `FrageHost` retirait la question de tete par POSITION (`setListe((l) => l.slice(1))`). Deux gestes coup sur coup appellent `antworten` deux fois avec la MEME `aktuelle` (React n'a pas encore rendu) : le reducteur tournait deux fois et retirait DEUX entrees. La seconde question partait sans etre lue et sa promesse n'etait jamais resolue — l'appelant restait suspendu. On retire par IDENTITE, et on ne repond qu'une fois. | `JOSAN-V2-F22.test.js` (12) |
| **JOSAN-V2-F23** (C-SUR) | CORRIGE | `88d51a0d6` — `DokumentLeser` ne bornait `idx` que dans l'initialiseur de `useState`, qui ne tourne qu'une fois. Liste de pages raccourcie : l'index d'avant survivait, `liste[idx]` rendait `undefined`, la porte « sans page » restait ouverte puisque la liste n'etait pas vide, et `seite.bild` LEVAIT — ecran blanc au moment de signer. Borne posee a l'USAGE (`leserSeiteSicher`), et les quinze lectures suivantes la lisent. | `JOSAN-V2-F23.test.js` (11) |
| **S007-2** (MEDIUM) | CORRIGE | `128623bdf` — `signOut({ scope: "global" })` rejete : seules les lignes locales tombent, et elles ne ferment QUE cet appareil. Les sessions ouvertes avec l'ancien mot de passe restaient ouvertes ailleurs, et l'ecran disait quand meme « Passwort gesetzt » tout court : un faux « tout est ferme » sur un chemin de securite. La phrase depend desormais du resultat. **Cinq lignes de `src/i18n.auto.js` a la coordination** (§1). | `S007-1-S007-2.test.js` (15, partage) |
| **S007-3** (MEDIUM) | CORRIGE | `88d51a0d6` — meme cause que S008-4. `<Bestaetigen>` etait rendu sans `key` : React remontait la question suivante dans la MEME instance, qui gardait son `freitext`. Le texte tape pour la premiere question partait avec le « OK » de la seconde. Un numero est pose sur chaque entree a l'arrivee et sert de `key`. | `JOSAN-V2-F22.test.js` ⑤ |
| **S008-4** (MEDIUM) | CORRIGE | `88d51a0d6` — **meme defaut que S007-3**, vu par l'autre champ : `wortEingabe` survivait aussi, si bien qu'un mot de securite deja saisi laissait le bouton rouge ACTIF d'entree de jeu quand les deux questions demandaient le meme mot. La `key` repare les deux. | `JOSAN-V2-F22.test.js` ⑤ |
| **S010-1** (MEDIUM) | CORRIGE | `128623bdf` — `focus` / `visibilitychange` comptent comme une presence, et `merken()` remettait le compteur a zero sans rien demander. Pendant qu'un onglet est GELE aucun battement ne tourne : le `focus` du retour arrivait AVANT le premier battement et relancait pour un delai complet une session deja condamnee. Un onglet de bureau seulement bride continue de battre et se deconnectait bien — c'est pourquoi le defaut ne se voyait pas au bureau. Le geste est LU avant d'etre honore. **L'autre correction proposee — retirer `focus` des gestes de presence — est ecartee a dessein** : un retour sur l'onglet d'une session vivante EST une presence, et le refuser rendrait le delai faux dans l'autre sens. | `S010-1.test.js` (13) |
| **S010-5** (MEDIUM) | CORRIGE | `128623bdf` — `.catch(() => false)` ne liberait pas `autoLaufend` mais le changeait en une promesse qui tient `false` pour toujours ; la garde `if (!autoLaufend)` voyait une promesse, donc les 841 ko ne repartaient plus. Reseau coupe une seconde au demarrage = ecran allemand jusqu'au rechargement complet, et changer de langue n'y faisait rien. Le verrou revient a `null`. | `S010-5.test.js` (9) |
| **S007-1** (LOW) | CORRIGE | `128623bdf` — `forgot()` vidait `err` avant la requete, jamais `info` : apres un envoi reussi, un second clic tombant sur le rate-limit affichait les DEUX phrases cote a cote. Les deux lignes se vident ensemble. | `S007-1-S007-2.test.js` (15, partage) |
| **S007-5** (LOW) | CORRIGE | `128623bdf` — `new Date(y, m, d)` traite 0..99 comme 1900 + y : mesure en node, `new Date(26, 8, 4).getFullYear()` rend 1926. Un `0026-09-04` range passait le controle du mois (8 === 8) et le calque peignait « 04.09.1926 » — l'oeil lisait une date plausible a la place d'une valeur fausse. | `S007-5-S007-6.test.jsx` (13) |
| **S007-6** (LOW) | CORRIGE | `128623bdf` — **meme defaut que S007-5**, et c'est sa prescription qui est retenue : refuser l'annee sous 1000, plutot que `setFullYear`. La forme rejoint celle de l'annee a cinq chiffres, deja refusee (S23) : le calque retombe sur son invitation et le champ natif garde la valeur brute, que la porte des absences nomme. On ne devine pas ce que la personne a voulu ecrire. | `S007-5-S007-6.test.jsx` (13) |
| **S008-2** (LOW) | CORRIGE | `88d51a0d6` — PageUp / PageDown appelaient `setIdx` tout court, la ou les boutons passent par `blaettern`, qui remet AUSSI le zoom a AUTO. Une page tournee au clavier s'ouvrait au milieu de la feuille precedente, agrandie. Deux gestes pour le meme acte, deux resultats — alors que le fichier promet l'inverse en propres termes. | `S008-2-S009-1-S010-4.test.js` (24, partage) |
| **S009-1** (LOW) | CORRIGE | `128623bdf` — `anfrage` avait un `try/finally` SANS `catch`, la ou sa voisine `bestaetigen` montre la panne. Une porte qui jette laissait le client devant un ecran qui rend la main sans un mot, et le rejet partait en « unhandled rejection ». | `S008-2-S009-1-S010-4.test.js` (24, partage) |
| **S009-5** (LOW) | CORRIGE | `128623bdf` — la taille de fond du canvas n'etait posee qu'au montage, depuis `offsetWidth`. Monte cache celui-ci vaut 0 : l'image de fond naissait large de 0, les traits etaient invisibles, la signature partait vide. Et l'appareil qui tourne changeait la largeur a l'ecran sans que l'image suive : trait etire, donc faux, sur une piece qui vaut signature. Remesure au montage, au premier doigt pose et au redimensionnement — **jamais sous un trait deja trace** : ecrire `c.width` efface le canvas, et la signature de quelqu'un passe avant sa geometrie. | `S009-5.test.js` (18) |
| **S010-4** (LOW) | CORRIGE | `128623bdf` — `verwerfenBestaetigen` et `wiederherstellen` n'avaient ni `catch` ni garde de vie, la ou leur voisine `uebertragen` a les deux, et lisaient `r.refus` sans garde : une porte qui ne rend rien levait sur la ligne censee AFFICHER l'erreur. Le banc balaie la famille : plus aucune fonction de la bande qui appelle `sync.` n'est sans filet. | `S008-2-S009-1-S010-4.test.js` (24, partage) |
| **S010-6** (LOW) | CORRIGE | `128623bdf` — le pli des chaines composees vivait dans `tt` seul. `ttFor` ne cherchait que la clef exacte, alors que c'est elle que le code appelle pour ecrire dans la langue de QUELQU'UN D'AUTRE (`planNachricht`, `ln`, `assistent`) : « Unbekannte Rolle: controlling » sortait en allemand sur un document polonais. Corps unique (`ausWoerterbuch`), appele par les deux portes. **Aucune ligne du pli n'a ete reecrite** : elles sont deplacees mot pour mot. | `S010-6.test.js` (14) |
| **S187-2** (LOW) | CORRIGE | `128623bdf` — le `JSON.parse` de relecture vivait sous le meme `try` que l'ecriture : une cle abimee le faisait lever, la fonction rendait `false`, et le repli des groupes n'etait PLUS JAMAIS range sur cet appareil. Chaque ouverture repartait des 62 entrees depliees, sans un mot. Lecture isolee. **Ce que ca coute, et c'est assume** : les autres reglages de la cle abimee ne sont pas recuperes — ils ne l'etaient pas davantage avant, puisque personne ne pouvait les lire. Pour une cle LISIBLE, le soin de ne rien ecraser tient intact, et le banc le mesure. | `S187-2.test.js` (20) |
| **S187-3** (LOW) | CORRIGE | `128623bdf` — « Mehr » comptait tout fait dont l'ecran n'est pas l'un des quatre, SANS verifier que cet ecran soit au menu : la pastille annoncait des decisions qu'aucun geste ne peut ouvrir, et un compteur qu'on ne peut pas vider apprend a ignorer tous les compteurs. Et un meme identifiant range sous un ecran montre ET un ecran cache comptait des deux cotes — ce que l'en-tete du bloc interdit en propres termes. | `S187-3.test.js` (16) |

---

## Les 3 defauts routes par L16 (survivants de l'ancienne `main`)

| Id | Etat | Commit ou motif | Banc ajoute |
|---|---|---|---|
| **#37** (`AuthGate.jsx:516`) | CORRIGE | L'effet de chargement du profil commence par `if (!session) return;` et ne posait AUCUN `setProfile(undefined)` avant la lecture — il n'y en avait que sur les chemins d'erreur, et `zustandBeiNeuerSitzung` conserve `ok` a dessein. Entre deux sessions — un autre compte dans le meme onglet, un appareil partage qui change de main — l'app tournait avec le role, les droits ET le monde du PRECEDENT le temps d'un aller-retour serveur. Sur une application qui porte des salaires, c'est une fuite de droits. **La nuance demandee par L16 est tenue** : le renouvellement de jeton passe par le MEME evenement, toutes les heures ; remettre `undefined` a chaque fois demonterait l'app sous les doigts de quelqu'un qui saisit. On distingue donc par `user.id` — la meme personne garde son profil, une autre ne le voit jamais. Le choix documente de l'ecran (« Un profil DEJA lu, lui, reste ») n'est pas retire, et le banc le mesure. | `L16-37-46-X9.test.js` (28, partage) |
| **#46** (`i18n.js`, le pli) | CORRIGE | La regex du pli etait PARESSEUSE (`/^(.*?)(\s*[(（].+[)）])$/`) : pour « Datei (optional) (2) », la tete valait « Datei », si bien que « Datei (optional) » — qui EST au dictionnaire — n'etait jamais essayee, et l'ecran rendait un libelle de piece jointe a moitie traduit. On essaie desormais chaque parenthese ouvrante, **de la plus a droite vers la plus a gauche** : la clef la plus longue gagne, et le dernier essai est exactement l'ancien comportement, donc rien de ce qui marchait ne se perd. **`hasOwnProperty` et non `d[x]!=null`** : cette boucle essaie beaucoup plus de clefs que l'ancienne ligne, et « constructor (2) » rendrait sinon une FONCTION a l'ecran — le banc le mesure. Repare dans `ausWoerterbuch`, donc pour `tt` **et** `ttFor` d'un coup (voir S010-6). | `L16-37-46-X9.test.js` (28, partage) |
| **X9** (`AuthGate.jsx:770`) | CORRIGE | `signOut` nettoyait la memoire hors ligne, le monde, la Mappe et tous les `josan_drole*` — **mais jamais `josan_demo`**, que seul `setDemoMode` (`legacy/App.jsx`) ecrit et efface. Le Mitarbeiter suivant, dans le MEME onglet, arrivait en mode demonstration : il voyait des donnees d'exercice en croyant voir les siennes, et ses gestes ne partaient nulle part. Sur un appareil de chantier qui passe de main en main, c'est la journee de quelqu'un qui disparait. **`josan_tutorial` part avec** : `auftragSetzen` ecrit les deux clefs ensemble, et n'en effacer qu'une laisserait un ordre de mission orphelin, relu au prochain demarrage dans le vrai monde. `ANGEBOTEN_KEY` reste — « le Tutorial a deja ete propose » est une memoire de l'APPAREIL, pas de la session. Les deux noms sont **importes** de `lib/tutorial/welt.js`, jamais recopies. La sortie reste LOCALE (decision du 24.09) : l'acquis de `abmelden-nur-dieses-geraet` n'est pas abime. | `L16-37-46-X9.test.js` (28, partage) |

---

## Le defaut route tardivement par la coordination

| Id | Etat | Commit ou motif | Banc ajoute |
|---|---|---|---|
| **S032-1** (`components/leserGeometrie.js`) | CORRIGE | `leserGrenzen` posait `max: Math.max(LESER_MAX_SKALA, breite)`. Trois echelles d'ouverture existent — `SEITE`, `BREITE` et `HOEHE` — et la ligne n'en accordait son egard qu'a deux. Or `HOEHE` n'est pas un zoom exotique : c'est celui que `AUTO` **choisit** pour une feuille COUCHEE sur un appareil DEBOUT (`leserModus`), le cas du Leistungsnachweis tenu au telephone, qui est la raison d'etre du lecteur (Wortlaut 475). Quand `h / H` depassait le plafond, le lecteur s'ouvrait donc au-dessus de `max` ; des que le doigt se posait, le mode passait a `FREI` et `leserBegrenzen` rabattait la feuille. **On pince pour agrandir, et la feuille RETRECIT.** Mesure avant correction, 200 x 100 points a 375 x 812 px : ouverture 8,12, plafond 6, **saut de 2,12** au premier doigt pose. | `S032-1.test.js` (13) |

**CE N'EST PAS UNE DIGUE QUI MONTE**, et le banc le mesure en trois endroits :
`LESER_MAX_SKALA` vaut toujours **6** ; une vraie page (A4 couche au telephone,
page debout a toute fenetre) garde un plafond de **6** a l'identique ; et on ne
pince toujours pas plus loin que le plafond sur une feuille ordinaire. La ligne
d'origine accordait DEJA cet egard a `BREITE` — l'oubli portait sur `HOEHE`
seule, et le plafond redevient simplement coherent avec les echelles que le
lecteur emploie lui-meme pour ouvrir.

**Le numero de ligne du rapport ne tombait pas dessus.** Il cite `L64-68`, ou
vit `leserKlemmen` ; `leserGrenzen` est a **L52-56** sur cette base. La
fonction a ete trouvee par son NOM et par le texte decrit, comme les consignes
le prescrivent — aucune modification au hasard. (Le chemin cite,
`src/lib/../components/leserGeometrie.js`, portait en plus un `..` au milieu,
ce qui est ce qui a fait tomber ce defaut hors des seize lots.)

**ET CELA NE GENERALISE PAS — c'est mesure, et ce n'est pas moi qui l'ai
mesure.** Averti par ce decalage, j'ai suggere a la coordination de verifier
les autres entrees. Elle a teste toute la campagne, obtenu d'abord **23 ecarts
dont trois enormes**, puis verifie ces trois a la main AVANT de me les
transmettre : les trois etaient des citations **exactes** (`geld.js:217` porte
bien la tolerance de 86399000 ms ; `backup.js:1302` le journal vide avant sa
garde ; `verwaltung/repository.js:2790` le geste decrit). C'etait son
instrument qui attrapait un mot de la PROSE du rapport au lieu de la fonction
du site.

`S032-1` reste donc la **seule** mis-citation confirmee des 1007 defauts, et
elle est probablement liee a sa source : c'est aussi la seule entree dont le
chemin porte un `..` au milieu — les deux defauts de forme arrivent ensemble.
**Les numeros de ligne sont fiables ailleurs.** Ce qui nous a protege n'est pas
la mefiance envers les numeros, c'est la consigne : localiser par le TEXTE,
verifier, et ne jamais modifier au hasard. Elle reste la bonne, et ce
paragraphe existe pour que personne ne rouvre la question sur la foi d'un
chiffre qui etait faux.

---

## RELECTURE DE MES PROPRES CORRECTIONS

Le lot etant clos cote defauts, j'ai relu mon diff complet en cherchant ce que
j'avais pu casser. Trois trouvailles, dont **une vraie regression de ma main**.

### A. J'avais fait tomber une digue (corrige)

Mon premier jet de **#37** ajoutait, dans le bloc d'oubli du profil :

```js
setWelt(null); weltRef.current = null;   // par symetrie apparente
```

par symetrie avec les trois autres endroits de `AuthGate.jsx` qui oublient le
monde. **C'etait faux deux fois.**

**① Inutile.** `gemerkteWelt(roh, email)` (`lib/profil-laden.js`) REFUSE deja un
choix range sous un autre courriel. Le monde du compte precedent ne pouvait
donc pas atteindre le suivant : la protection existait une couche plus bas.

**② Nuisible, et dans le mauvais sens.** Sur le chemin ORDINAIRE d'un appareil
partage — A se deconnecte, B se connecte — `profilFuer.current` porte encore
l'identifiant de A, donc le bloc part pour la session de B. Or la porte vient
d'y ranger le choix d'onglet de B (`weltRef.current = merkbareWelt(email, mode)`,
AVANT l'appel d'auth). Le mettre a `null` detruisait ce choix. Et quand le
stockage est refuse — **le cas meme pour lequel `weltRef` existe**, c'est ecrit
l.124 — `weltErinnert` ne peut pas le rattraper.

Mesure, dans le banc :

| | `welt` obtenu | `weltZugang` |
|---|---|---|
| choix de la porte garde | `disposition` | **`{ok:false, grund:"kein_dispo"}`** |
| `weltRef` mis a `null`, stockage refuse | `mitarbeiter` | **`{ok:true}`** |

Un compte sans droit Disposition passait donc de **REFUSE** (decision du 14.10)
a **admis en silence dans l'autre monde**. Une digue qui tombe — exactement la
classe de defaut que cette campagne existe pour retirer, et je l'avais
introduite. Les deux lignes sont retirees, le pourquoi est ecrit dans le
fichier, et le banc epingle les deux faits pour que personne ne les remette.

### B. La borne du F23 protegeait la lecture, pas l'ecriture (corrige)

Les deux touches comptaient leur pas depuis `idx` BRUT. Sur un `idx` de 5
devenu hors liste, `PageUp` donnait 4 — que la borne ramenait a la **meme page
affichee**. La touche avait l'air **morte** jusqu'a ce que l'index revienne
dans la liste, alors que `PageDown` retombait tout de suite par son
`Math.min` : deux touches, deux comportements, pour le meme index abime. Pas
une levee — c'est la borne du F23 qui rendait l'ecart visible. Le pas se compte
desormais depuis la page MONTREE.

Au passage, le banc S008-2 a rougi sur ce changement : il epinglait les deux
expressions **mot pour mot**. Il avait raison de rougir, mais ce qu'il doit
garder est la BORNE, pas une forme d'ecriture — il mesure desormais la
propriete.

### C. Un nom qui tendait un piege (corrige)

Dans `SignaturPad`, une ligne liait le CONTEXTE rendu par `padMessen` sous le
nom `gemessen` — alors que le meme objet de retour porte aussi un **booleen**
nomme `gemessen`. Le prochain lecteur aurait pu ecrire `if (gemessen)` en
croyant lire le drapeau. Renomme `frisch`.

### Ce que la relecture n'a PAS trouve

- `FrageHost` copie l'entree (`{ ...eintrag, __nr }`). Verifie : les treize
  bancs qui appellent `frageHostSetzen` installent **leur propre** abonne, donc
  aucun ne traverse cette copie, et rien ne depend de l'identite de l'objet
  au-dela de la liste de l'hote.
- `lib/tutorial/welt.js`, importe par `AuthGate.jsx` pour X9, est un module
  **sans aucun import** : la coque d'authentification ne s'alourdit pas.
- `mobbar` : `gezeigt` est toujours un sous-ensemble de `nav` (`nimm` filtre
  par `imMenue`), y compris par le chemin `MOBBAR_ERKLAERT` — le compte de
  « Mehr » ne peut donc pas sous-compter.
- `SitzungsWache` : au montage, `letzte.current` vaut `null`, la lecture dit
  « on ne sait pas » et c'est bien le compteur qui part (regle ①). Le bouton
  « Angemeldet bleiben » n'est atteignable que pendant l'avertissement, donc
  avant expiration : il peut rearmer sans passer par la regle.

---

## Fichiers touches

| Fichier | Defauts |
|---|---|
| `src/AuthGate.jsx` | S007-1, S007-2, **L16 #37**, **L16 X9** |
| `src/i18n.js` | S010-5, S010-6, **L16 #46**, + les cinq traductions de S007-2 |
| `src/components/FrageHost.jsx` | JOSAN-V2-F22, S007-3, S008-4 |
| `src/components/frageHostWarteschlange.js` | **neuf** — la regle de F22 |
| `src/components/DokumentLeser.jsx` | JOSAN-V2-F23, S008-2 |
| `src/components/leserGeometrie.js` | JOSAN-V2-F23 (`leserSeiteSicher`), **S032-1** (`leserGrenzen`) |
| `src/components/SitzungsWache.jsx` | S010-1 |
| `src/components/sitzungsPraesenz.js` | **neuf** — la regle de S010-1 |
| `src/components/DatumFeld.jsx` | S007-5, S007-6 |
| `src/components/KundenModus.jsx` | S009-1 |
| `src/components/SignaturPad.jsx` | S009-5 |
| `src/components/signaturPadMessen.js` | **neuf** — la regle de S009-5 |
| `src/components/UnterwegsLeiste.jsx` | S010-4 |
| `src/modules/schale/gruppen.js` | S187-2 |
| `src/modules/schale/mobbar.js` | S187-3 |

`src/components/Bestaetigen.jsx` est **inchange** : son defaut (S007-3) se
reparait chez son appelant, comme le rapport le prescrivait.

## Ce que je n'ai pas fait

Aucun deploiement, aucun `wrangler`, aucun `npm run test:db`, aucun script qui
ecrit ou remet a zero. Aucune fusion dans `v2-socle`, aucun `push --force`,
aucune PR. **Aucun plafond ni seuil de banc monte** — c'est explicite pour
`GATE_SCHULD_KEYS`, que S007-2 invitait a desarmer. La suite complete des 445
fichiers n'a pas ete jouee : elle appartient a la coordination.
