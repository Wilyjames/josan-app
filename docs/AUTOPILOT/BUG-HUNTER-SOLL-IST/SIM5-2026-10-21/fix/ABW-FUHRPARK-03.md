# ABW-FUHRPARK-03 · le véhicule qui ne tenait qu'au miroir

**Ligne** O6 (« les moyens »), session cloud · **branche** `sim5/korrektur-o6`
**Périmètre touché** `src/modules/fuhrpark` uniquement (logic, repository, un site d'appel)
**Verdict** CORRIGÉ DANS MON PÉRIMÈTRE — la règle existe, benchée. **La lecture
d'écran est à O1** (`src/legacy/App.jsx:20415`, interdit absolu pour moi) : une
ligne, routée. Sans elle, M01 et M03 voient toujours le même bandeau.

## Ce que l'écran a montré

Deux lignes indépendantes, deux passes chacune, **même `build_servi`**
(`index-DDW1eYaE.js`). Je n'ai pas joué l'écran — je n'ai ni compte de staging
ni navigateur ; je m'appuie sur les deux dossiers primaires, lus en entier.

| ligne | compte | ce qui a été lu | source primaire |
|---|---|---|---|
| S1-ma | `p-sim5-m01` | section `[data-anker="fuhrpark-qr-selfservice-ma"]` : « Aktuell ist dir kein Fahrzeug zugeordnet » ; `vehicule_affiche=false`, `bouton_rueckgabe_protokoll=0`. 22.10 **08h32** puis **12h52** | `ist/abw-s054-mon-fahrzeug.json` (branche `sim5/kap-ma`) |
| train Fuhrpark | `p-rolle-fuhrpark` | carte de SIM5-VA : « NIEMAND ZUGEORDNET » / « FREI » → `fahrzeug.mitarbeiterId = null`, **deux relectures concordantes**, et aucun protocole Rückgabe en regard | `ist/kapitel-11.json` (branche `sim5/kap-11-fuhrpark`) |

Le fait côté Fuhrpark : **l'Übernahme de SIM5-VA est signée** (100 km,
21.10.26) pour Alice Muster (M01). Elle ne la voit pas.

### Le contrôle positif, qui est ce qui désigne la cause

**M05** (Elena Beispiel, SIM5-VC, Übernahme signée 50 km) **VOIT son
véhicule**, bouton « Rückgabe / Protokoll » compris. Même écran, même code,
même sorte d'affectation. L'écran *sait* afficher. Ce n'est donc pas une limite
de la vue — c'est l'**autorité** qu'elle interroge. Ce contrôle est ce qui
interdit de refermer l'écart en « l'écran ne prévoit pas ce cas ».

### Deuxième instance, SOLL tranché

**M03** (Cem Muster, SIM5-VB) : protocole **papier** déposé au Postfach (scan,
catégorie Übergabeprotokoll). Même bandeau, carte « FREI ». Tranché par le
coordinateur (22.10 14 h 45, point 5), Wortlaut **« rien n'est perdu en
silence »** : *« il doit au moins VOIR que son protocole existe ; son absence
est le même écart, deuxième instance »*. Ce n'est donc plus un point ouvert.

## La cause, lue et non devinée

`src/legacy/App.jsx:20415`, verbatim :

```js
const meins=(fp.fahrzeuge||[]).find(f=>f.mitarbeiterId===me?.id)||null;
```

Cette ligne lit **exclusivement le miroir** `fahrzeug.mitarbeiterId`, jamais les
`protokolle` signés — qui sont, eux, les **actes**. Or ce miroir est *dérivé*,
et il se perd. Les quatre endroits qui l'effacent, lus au code :

| où | ce qui arrive au miroir |
|---|---|
| `repository.js:1259-1261` `protokollAnlegen` | une **Rückgabe** le met à `null` ; une Übernahme ne le pose que si `p.maId` est là (`p.maId \|\| f.mitarbeiterId`) |
| `repository.js:1353` `protokollWiderrufen` | il est **réécrit** à `mitarbeiterIdVorher` |
| `repository.js:486, 521` périodes | la suppression / l'édition d'une période le **vide** |
| `repository.js:421` `zuordnungPeriodeSpeichern` | seule une période **ouverte** le pose ; une période bornée, non |

Une seule autorité, et fragile : **quand elle tombe, la prise en charge signée
devient invisible à celui même qui l'a signée.** Pour SIM5-VA, le champ est
retombé à `null` *sans protocole Rückgabe correspondant* — le train Fuhrpark
rattache cette perte à la même famille qu'ABW-FUHRPARK-02 (le volet de
signature qui se fermait sur un clic au fond, sans jamais appeler
`protokollAnlegen`, ou en appel partiel). **Cet écart-là est corrigé depuis mon
lot précédent** : ce qui ne l'était pas, c'est que l'écran ne **survit** pas à
un miroir tombé.

### La deuxième instance a une cause DISTINCTE, et elle est structurelle

`protokollAnlegen` n'est appelé **que** par le chemin numérique. Un dépôt au
Fahrzeugpostfach (`fahrzeugDokumentAnlegen`) ne touche jamais `mitarbeiterId`,
et l'enregistrement qu'il écrit — `{id, fahrzeugId, art, titel, dateiId,
dateiName, clientRequestId, wer, ts}` — **ne portait aucun champ de
conducteur** ; `wer` est le *déposant*. Donc : aucune signature numérique =
aucune chance que le champ soit jamais posé, quel que soit l'état des
protocoles ailleurs. Ce n'est pas une perte, c'est une **absence par
construction**.

### Ce que la cause n'est pas — hypothèses éliminées

- **Un droit, un `nurLesen`, un fieldset.** Écarté par le contrôle positif M05 :
  le même écran, sous le même genre de compte, affiche.
- **Un chargement (`fp.laedt`).** L'écran a un squelette explicite pour ce cas
  (`App.jsx:20495-20497`) ; les deux passes ont lu le bandeau *définitif*, à
  vingt minutes d'écart et à quatre heures d'écart.
- **M02 / M04.** Passagers (fixture) : même bandeau, **conforme** — pas un
  écart. Aucune affectation Fuhrpark n'est prévue pour un passager.
- **Les `zuordnungen` comme remède.** Tentant, et faux : une période **ouverte**
  pose déjà le miroir (`repository.js:419-421`) — elle n'ajouterait rien ; une
  période **bornée** est de l'historique, la maison le dit mot pour mot
  (« une période bornée ne retire la voiture à personne », `repository.js:416-418`)
  et le **DÉFAUT n°330** a déjà été payé pour l'avoir oublié. Les trois périodes
  de la fixture sont justement bornées (Alice/VA 02.11→02.11, Cem/VB
  03.11→03.11, Elena/VC 04.11→05.11) : les lire rendrait « bei mir » des
  véhicules que personne ne conduit. **Elles ne sont donc pas dans la règle**,
  et la clause ⑧ du banc l'empêche d'y revenir.

## Le correctif

### ① La règle — `src/modules/fuhrpark/logic.js`, 89 lignes **ajoutées en fin de fichier**

Deux fonctions **pures**, ajoutées *après* la ligne 1228, donc après la plus
haute citation LAUF-4 de ce fichier (1041) : les 23 citations ont été relues
une par une contre HEAD, **aucune ne diverge**.

`meinFahrzeug(bestand, wer)` lit le véhicule « bei mir » dans cet ordre :

1. **le miroir** — l'autorité déjà lue ; *rien ne change pour qui l'a* (M05) ;
2. **le dernier protocole non révoqué du véhicule**, s'il est une Übernahme à
   son nom — exactement la lecture que `protokollWiderrufen` fait déjà pour
   savoir si un protocole est encore le dernier (`repository.js:1337`).

Elle rend `{fahrzeug, grund:"zugeordnet"|"uebernahme", protokoll}` ou `null` :
le **motif** et la **pièce** voyagent avec, pour que l'écran puisse dire *d'où*
il le sait sans refaire le raisonnement.

`meineFahrzeugProtokolle(bestand, wer)` répond à la deuxième instance. Deux
autorités, **aucune inventée** : la pièce qui **nomme** son conducteur
(`maId`/`maName`, que la porte sait désormais écrire), et la **période** qui lie
ce véhicule à cet homme — ici elle ne rend pas la voiture « bei mir », elle dit
seulement que **la pièce le concerne**. C'est cette seconde clause qui ferme le
cas de M03 **sans aucune reprise de données** : sa période Cem/VB existe déjà.

L'identité se compare par l'idiome de la maison, `maIdOderName` : **l'id
d'abord, le nom ensuite** — parce que `protokollAnlegen` écrit `maId: p.maId ||
null` et qu'un protocole peut ne porter que le nom (clause ⑦).

### ② La porte du dépôt papier peut enfin nommer son conducteur

**2 lignes remplacées, 0 ajoutée** dans `src/modules/fuhrpark/repository.js`
(1764 → 1764 lignes) :

| ligne | citée LAUF-4 ? | changement |
|---|---|---|
| 1067 | non | la signature accepte `maId = null, maName = null` |
| 1088 | non | l'enregistrement porte `maId: clean(maId) \|\| null, maName: clean(maName) \|\| null` |

Les lignes **citées** de ce voisinage — 1065, 1072, 1073, 1079, 1084, **1086,
1087, 1089** — ont été relues une par une contre HEAD : **identiques au
caractère**. La façade `l.1637` passe `args` en bloc, le champ traverse ; le
garde K035 et l'idempotence `clientRequestId` ne sont pas touchés.

**1 ligne remplacée, 0 ajoutée** dans `FuhrparkBereich.jsx` (2319 → 2319) : le
dépôt (l.1093, non citée) nomme le conducteur du véhicule **quand il y en a
un** — ainsi le protocole lui reste visible même après que le miroir est
retombé.

### Ce que je n'ai PAS fait, et pourquoi

**Je n'ai pas ajouté de sélecteur de conducteur au dépôt.** `FahrzeugPostfach`
ne reçoit aucune liste de Mitarbeiter et il a **quatre** sites de montage
(l.1350, 1381, 1436, 1487) ; enfiler la liste dans les quatre, sans ajouter une
ligne à un fichier cité de 2319 lignes, serait une refonte d'écran — pas un
correctif. Et ce n'est pas nécessaire pour fermer le SOLL : la clause
« période » y suffit. **La question reste donc nommée et routée**, pas inventée
par moi : *un protocole papier déposé pour un conducteur qui n'est pas le
conducteur courant du véhicule n'a aucun moyen de le nommer.*

## Le banc

`src/modules/fuhrpark/__tests__/sim5-abw-fuhrpark-03-das-fahrzeug-das-nur-im-spiegel-stand.test.js`
— **rouge d'abord, 16/16 en échec**, puis **16/16 vert**. Le rouge a été
capturé avec le banc **définitif** (aucune clause ajoutée après).

| # | ce que la clause tient | rouge → vert |
|---|---|---|
| ① | **contrôle positif figé** : M05, miroir posé, voit SIM5-VC | ✗ → ✓ |
| ② | **L'ÉCART** : miroir `null`, Übernahme signée → SIM5-VA est à Alice, `grund:"uebernahme"`, km 100 | ✗ → ✓ |
| ③ | une Rückgabe postérieure rend la voiture | ✗ → ✓ |
| ④ | une Übernahme **révoquée** ne nomme personne | ✗ → ✓ |
| ⑤ | une Rückgabe révoquée laisse l'Übernahme debout (ce que fait `protokollWiderrufen`) | ✗ → ✓ |
| ⑥ | l'Übernahme d'un autre ne me rend pas sa voiture | ✗ → ✓ |
| ⑦ | identité par le **nom** quand `maId` est tombé à `null` | ✗ → ✓ |
| ⑧ | **DOCTRINE n°330** : une période bornée ne rend la voiture à personne | ✗ → ✓ |
| ⑨ | dossier vide, dossier absent, `wer` absent : rien ne jette | ✗ → ✓ |
| ⑩ | **garde-fou** : la lecture du seul miroir, *telle qu'App.jsx:20415 la fait*, échoue là où la règle réussit | ✗ → ✓ |
| ⑪ | **2ᵉ INSTANCE** : pièce papier sur VB + période au nom de Cem → il la voit | ✗ → ✓ |
| ⑫ | la pièce qui **nomme** son conducteur se voit sans aucune période | ✗ → ✓ |
| ⑬ | seules les pièces de **protocole** le concernent — pas le Fahrzeugschein | ✗ → ✓ |
| ⑭ | une pièce sur une voiture jamais liée ne le regarde pas ; dossier absent → liste vide | ✗ → ✓ |
| ⑮ | la porte du dépôt **enregistre** `maId`/`maName`, et cela tient au dossier | ✗ → ✓ |
| ⑯ | un dépôt qui ne nomme personne est **exactement** ce qu'il était ; `wer` reste le déposant | ✗ → ✓ |

La clause ⑩ est délibérément un **garde-fou** : elle rejoue la ligne 20415 à
l'identique sur le même dossier et montre qu'elle rend `null` là où la règle
rend SIM5-VA. Elle ne teste pas le fichier d'O1 — elle fige *pourquoi* la
routage existe, pour que personne ne « simplifie » la règle en revenant au
miroir seul.

## Aucun vert perdu

| ce qui a été rejoué | fichiers | tests | résultat |
|---|---|---|---|
| le banc de cet écart | 1 | 16 | **16 vert** |
| `src/modules/fuhrpark` en entier | 54 | 626 | **626 vert** |
| `fahrgemeinschaft` + `kraftstoff` + l'importateur `notifications/n344` | 94 | 1131 | **1131 vert** |
| `datencenter` + `material` + `unterkunft` | 197 | 2589 | **2589 vert** |

Les importateurs **hors** du module ont été cherchés et joués :
`fahrgemeinschaft` (logic, repository, `FgVorschlaege.jsx`, 2 bancs),
`datencenter/logic.js` + son banc K2, `notifications/n344`, `kraftstoff`
(`LeitstandAnfragen.jsx`). Restent `koordination/GfCockpit.jsx` — lecture
d'écran, aucun banc propre.

**Gate Sweep** (`scripts/v10/gardes/gate-sweep.mjs`) : 673 portes, 4206 gruen,
**0 rot**, 3197 ohne, `ohneTor` **69 → 68** — la porte du dépôt papier porte
désormais un banc (clauses ⑮/⑯), ce qu'elle n'avait pas.

**Discipline de ligne** — `repository.js` 1764 → 1764, `FuhrparkBereich.jsx`
2319 → 2319, `logic.js` 1229 → 1318 (tout en fin, après la citation la plus
haute 1041 ; 23 citations relues contre HEAD, aucune divergence).

**Effets de bord** : un seul, connu — `docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json`,
dont un banc réécrit `node`/`platform` avec ceux de ce conteneur (v22 / linux
au lieu de v24 / win32). **Remis à HEAD**, nommé ici, comme au lot précédent.
Aucune dépendance ajoutée ; aucun timeout haussé ; aucun rouge masqué.

## Hors de mon périmètre — ROUTAGE

### → O1, `src/legacy/App.jsx` (interdit absolu pour moi)

**Une ligne**, l.20415 :

```js
// avant
const meins=(fp.fahrzeuge||[]).find(f=>f.mitarbeiterId===me?.id)||null;
// après — la règle est déjà là, benchée, et importable
const meins=meinFahrzeug(fp,{id:me?.id,name})?.fahrzeug||null;
```

`meinFahrzeug` s'importe depuis `../modules/fuhrpark/logic.js` ; `me` et `name`
sont déjà dans la portée du composant. **Sans cette ligne, l'écart reste
entier** : la règle existe mais personne ne l'interroge.

**Facultatif, et c'est ce qui ferme proprement la 2ᵉ instance pour un
conducteur papier qui n'aurait aucun véhicule « bei mir »** : lister
`meineFahrzeugProtokolle(fp,{id:me?.id,name})` sous la même section — chaque
entrée porte `{fahrzeug, dokument, grund}`, de quoi écrire une ligne « ton
Übergabeprotokoll du <date> pour <kennzeichen> est au dossier ». Avec la seule
ligne ci-dessus, M03 voit déjà son véhicule dès que la pièce **nomme** son
conducteur ; par la période seule, il faut cette liste.

### → train Fuhrpark (`sim5/kap-11-fuhrpark`), question d'écran

Un protocole **papier** déposé pour un conducteur qui n'est **pas** le
conducteur courant du véhicule n'a aucun moyen de le nommer : la porte sait
désormais l'écrire (`maId`/`maName`), mais aucun écran ne le demande. Faut-il
un champ « Fahrer » au dépôt, ou le dépôt suit-il toujours une affectation ?
C'est leur écran et leur chapitre — je ne l'invente pas.

### Ce qui n'est PAS à moi et que je n'ai pas touché

La **Rückgabe de 145 km « rapportée réussie » mais absente du dossier**
(`ist/kapitel-11.json#S054-M01.P04`) est un **écart candidat distinct**, non
confirmé, du train Fuhrpark. Ma règle le rend sans effet sur l'affichage (le
dernier acte reste l'Übernahme, donc la voiture est bien à Alice), mais elle ne
le **corrige pas** et ne le masque pas : si cette Rückgabe se pose un jour, la
clause ③ dit exactement ce qui se passera.

## Ce qui reste nommé

1. **L'écart n'est pas fermé tant qu'O1 n'a pas changé la ligne 20415.** Mon
   verdict porte sur la règle et la porte, pas sur l'écran.
2. **Les enregistrements déjà déposés** ne portent pas de conducteur (le champ
   n'existait pas) : pour eux, c'est la clause « période » qui travaille. Un
   dépôt fait **avant** ce correctif sur un véhicule **sans** période au nom du
   conducteur reste invisible — il faut le redéposer, ou nommer son conducteur.
3. **Je n'ai joué aucun écran.** Pas de compte de staging, pas de navigateur :
   les deux preuves sont celles de S1-ma et du train Fuhrpark, lues dans leurs
   fichiers primaires sur leurs branches (récupérées en **lecture seule** ;
   je n'ai écrit sur aucune branche autre que la mienne).
4. **ABW-FUHRPARK-03 lui-même reste à écrire par le train Fuhrpark**, avec ses
   deux preuves — c'est ce que les CONSIGNES lui demandent. Ce fichier-ci est
   un dossier de **correction**, pas l'écart.
