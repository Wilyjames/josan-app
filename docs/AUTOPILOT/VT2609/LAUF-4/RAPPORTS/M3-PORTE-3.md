# M3 · PORTE 3 — l'ouverture des 42 écrans P5

**13.10.2026.** La porte 3 demande, pour chacun des 42 écrans P5 sans adresse,
l'écran **hôte** et l'**ancre du pas qui l'ouvre**. État : **42 ouvertures
remplies, 0 nulle, 0 exclusion**, toutes **lues** et non devinées ; **aucune
prouvée à l'écran** pour l'instant, et la raison est nommée au bout de ce
rapport.

---

## 1. La porte 3 n'avait rien à deviner : elle avait une table à lire

`src/diagnose/schirme-nach-abbildung.json` (généré le 30.09) tient, pour les
**52** écrans P5 de l'app, exactement ce que la porte 3 réclame :

| champ | ce qu'il donne |
|---|---|
| `tueren[].sicht` | la **vue hôte** |
| `tueren[].anker` | les **ancres du volet** à ouvrir, dans l'ordre |
| `tueren[].weg` | le **chemin en clair** (« KOMMUNIKATION > Durchfuehrung > volet "Zeiterfassung" ») |
| `tueren[].wirt` | le fichier qui héberge |
| `anker` | les **ancres propres du panneau** |
| `datei` | son composant |

K9 la lit déjà, dans `scripts/v10/lauf4/ecran/p5.mjs` (`p5TuerenLesen`), et son
en-tête le dit en clair : « l'app dit elle-même où est la porte de chaque P5 ».
**Je ne l'avais pas ouverte.**

## 2. Ce que ma devinette du 12.10 valait, maintenant qu'il y a de quoi la juger

Ma première passe déduisait l'hôte du **titre** que l'inventaire donne au P5, et
cherchait une ancre **portant l'id** du panneau. Confrontée au registre :

| verdict | nombre |
|---|---|
| accord complet (hôte **et** ancre) | **10** |
| bon hôte, autre ancre | **12** |
| **hôte faux** | **19** |
| mon ouverture était nulle, le registre en a une | **1** |

Dix-neuf hôtes faux sur quarante-deux. Chaque ligne de `P5-A-OUVRIR.json` garde
mon hypothèse et son verdict sous `mon_hypothese_12_10` : un motif de refus
voyage avec son lot, et une erreur effacée ne s'apprend pas.

Quelques corrections parlantes : `buero-kalender` n'est pas sous `loehne` mais
sous `kalender` ; `dokument-ansicht` n'est pas sous `dokumente` mais sous
`datencenter` ; `baustellen-checkliste` et `kontrolle-vorbereiten` sont tous
deux sous `plan` ; `kraftstoff-meine-woche` et `kraftstoff-anfrage-motiv` sont
dans le portail **Mitarbeiter**, pas sous `fuel` ; `bilanz-listen` est sous
`lage`, pas sous `bilanz`.

## 3. Mon exclusion était fausse, et je l'ai retirée

J'avais écarté `telefon-hochformat-474` en soutenant que ce n'est pas un écran
mais une largeur : « aucune ancre du code ne porte son nom, aucun composant ne
le monte ».

Le registre dit le contraire, et il a raison : le composant est
`src/modules/einsatzsteuerung/components/DispoFalten.jsx`, les ancres sont
`dispo.falten`, `dispo.falte`, `dispo.falte.kopf`, `.zahl`, `.koerper`, et il a
**trois portes** — `plan` (Wochenplan au téléphone en portrait, ancre
`wochenplan.raster`), `lage` (chaque entrée du menu, `schale-schirm-titel`) et
`ma` (`?dev=ma`, `ma-tabbar`). La largeur est la **condition** de son rendu, pas
sa nature.

**Où ma preuve a échoué** : je cherchais une ancre portant l'**id** du panneau.
Les siennes s'appellent `dispo.*`, donc ma recherche ne trouvait rien, et j'ai
lu cette absence comme l'absence d'un écran. Une preuve d'absence se cherche
**chez le lecteur**, et le lecteur était ce registre.

**Et j'avais détruit le registre de la porte 6 pour y écrire cette exclusion.**
226 éléments mesurés et la signature de le propriétaire du 12.10, remplacés par mon
propre format à une entrée, parce que j'ai appelé `writeFileSync` sur un fichier
partagé sans l'avoir lu. Rendu depuis `0a8d30c99` et vérifié ligne à ligne :
les 226 identiques, `titel`, `regel`, `gemessen`, `quelle`, `summe`,
`unterschrift_proprietaire` intacts. **Aucune ligne n'y est ajoutée** : il n'y a plus
d'exclusion à signer.

## 4. Le critère de preuve, et mes deux premiers qui mentaient

| critère | pourquoi il mentait |
|---|---|
| « le DOM a grandi » | deux ancres **différentes** de la coque donnaient le **même** delta (175 → 188 ancres) : je mesurais la même chose deux fois |
| « une ancre contenant un mot de l'id apparaît » | un mot générique ne désigne personne, et `telefon-hochformat-474` n'a **aucune** ancre portant son nom bien qu'il soit un vrai écran |
| **celui qui tient** | une des ancres **propres** du panneau — celles que le registre **nomme** — apparaît, et elle n'était **pas là avant** le geste |

Trois choses de plus dans `p5-verifier-ouverture.mjs` :

- **une porte est une chaîne**, pas un clic : le registre donne plusieurs ancres
  par porte (`df-volet`, `df-volet-board`, `df-volet-zeit`), jouées dans
  l'ordre ; un P5 à plusieurs portes essaie la suivante si la première échoue ;
- **la cause d'un échec se distingue** : le relevé compte les lignes de
  Wochenplan rendues par l'hôte, « Wird geladen » est distingué d'un sol vide, et
  des ancres **déjà** présentes avant le geste disent « rendu d'office », pas
  « ouvert » ;
- **éprouvé à sec** avant de dépenser un navigateur : les **47** portes des 42
  écrans construisent toutes leur adresse, 0 illisible. Au tour précédent, 3 de
  mes 5 premiers hôtes étaient faux et je l'apprenais à l'écran.

## 5. Ce que la porte 3 débloque : 242 gestes, mesurés

Au Drehbuch, **242 gestes sur 7236** portent un `ecran.spielbar: false` dont le
motif **cite mon fichier** :

> « lecteur sur un écran P5 sans chemin d'ouverture confirmé (P5-A-OUVRIR.json :
> hôte deviné du titre, "A CONFIRMER", ouverture:null pour les 42 écrans) :
> deviner l'ancre inventerait ce que personne n'a encore vérifié »

Ce motif est **circulaire** : il dit non à l'écran *parce que* mon fichier était
vide. **234 des 242 sont jouables au banc** — c'est l'écran seul qui les retient.
Ils représentent **17 %** des 1455 gestes non jouables à l'écran, nomment **27**
écrans P5, viennent tous de `DREHBUCH-14-TAGE.json` (`quelle: v3`), et se
répartissent du 26.11 au 02.12 (105 chez `mitarbeiter`, 74 chez
`einsatzleiter`).

**J'ai failli lire ce drapeau à l'envers.** Voyant que 13 des 42 P5 ne sont
couverts que par des gestes `ecran.spielbar: false`, j'ai d'abord cru pouvoir
les écarter : il n'y aurait rien à ouvrir. Dix de ces treize motifs sont le
motif circulaire ci-dessus — c'est-à-dire **mon propre travail inachevé cité
comme preuve**. Les trois autres motifs, eux, sont substantiels et restent
vrais : `wochenplan-zelle-zusatz` et `assistent-befehl` butent sur la grille du
Kasten, qui n'a **pas d'ancre stable par champ** (le `<select>` Funktion n'a
aucun `data-anker` ; `kasten-uhrzeit`, `k2-gemeldet` et `k2-abgerechnet` se
répètent sur chaque ligne de toute la semaine), et `lnw-bearbeiten` est une
porte de longue traîne non relue.

## 6. Pourquoi aucune n'est encore prouvée : deux empêchements nommés

**(a) La RAM est sous le plancher de la consigne.** Huit mesures de
`FreePhysicalMemory` en deux séries : 267 / 492 / 17 puis 329 / 334 / 40 / 2 /
115 Mo. Maximum **492 Mo**, plancher **500 Mo**. La machine a 7,2 Go, dont 1,2 Go
en *Memory Compression* et six processus `claude` résidents. **Aucun navigateur
n'a été lancé** : une garde se respecte, elle ne se contourne pas, et je ne
cherche pas l'échantillon favorable.

**(b) Le serveur de la copie figée est mort** (`http://lauf4.staging.localhost:4609`
ne résout plus). Il se relance, mais sans RAM pour un navigateur c'est sans
objet.

**(c) Et il faudra la bonne semaine.** Relevé de M7 : `plan:index` est **vide**
dans le monde du 26.11 — aucune semaine. Les volets du Wochenplan n'auraient
donc rien à ouvrir, et l'échec serait porté au compte du **monde**, pas de
l'ancre. La semaine qui porte des chantiers est **KW42, le 12.10** (relevé lors
de l'essai d'heure nominale). Le vérificateur sépare donc maintenant la
**semaine** (`--tag`) de l'**horloge** (`--uhr`) : on va chercher la semaine là
où elle est, sans confondre les deux.

La commande prête, dès que la RAM le permet :

```bash
cd "C:/Users/wilfr/josan-app/.claude/worktrees/clever-gates-270b7a" && node scripts/v10/lauf4/harmonie/p5-verifier-ouverture.mjs --base http://lauf4.staging.localhost:4609 --profil einsatzleiter --tag 2026-10-12 --uhr 2026-11-26 --ecrire
```

## 7. Ce qui reste, nommé

1. **Prouver les 42 à l'écran** sur KW42, profil par profil : les hôtes `ma` et
   `heute` demandent le portail Mitarbeiter, pas la coque du bureau.
2. **Les 242 motifs circulaires du Drehbuch** sont à relire par le lot qui tient
   `DREHBUCH-14-TAGE.json` : leur raison d'être a disparu. Ce n'est pas mon
   fichier.
3. **La grille du Kasten n'a pas d'ancre stable par champ** — constat substantiel
   de deux gestes écartés, qui ne se résout pas par la porte 3.
4. **474 px n'est pas parmi les quatre largeurs mesurées** (375, 768, 1366,
   2560) : la contrainte de `telefon-hochformat-474` n'est donc pas encore
   couverte à l'écran. Une passe à 474 px la couvrirait.

---

## 8. Le protocole à trois formes (décision de la coordination, 13.10)

Le critère de preuve s'élargit à **trois** formes d'ouverture, et je les ai
posées dans le vérificateur :

| forme | ce qui la prouve |
|---|---|
| `OUVERT_PAR_LE_PAS` | le clic déplie, et une ancre propre du panneau apparaît |
| `OUVERT_PAR_NAVIGATION` | l'adresse change **et** l'arrivée porte une ancre propre du panneau — une ancre `<vue>.tor` **naît** avec la vue, donc la navigation **est** l'ouverture |
| `OUVERTE_A_L_ARRIVEE` | le panneau est monté sans condition : ses ancres sont là **avant** tout pas |

**La troisième corrige une faute de lecture de ma part.** Ma version précédente
appelait un panneau déjà présent « rendu d'office, pas ouvert » et le comptait
en **échec**. Un panneau déjà là **est** ouvert. Le vérificateur ne clique
désormais même plus dans ce cas : un clic pourrait le refermer ou nous emmener
ailleurs, et détruirait la preuve qu'on vient d'obtenir.

**Ce que l'élargissement n'élargit pas : ce qui est prouvé.** Mes trois lignes
classées « a navigué » le 12.10 deviennent des **candidates**, pas des preuves,
et aucune n'est promue :

- `datencenter-blicke-suche` : l'arrivée était `/unterkunft`, **un autre
  écran**. La condition « l'arrivée porte l'ancre du panneau » y est
  visiblement fausse, et l'ancre que j'essayais (`schale-suche`) était
  générique. À refaire avec celle du registre (`datencenter.blick.dokumente`).
- `datencenter-zu-klaeren` et `datencenter-fiche` : les trajets
  (`/datencenter → /datencenter/dc-situationen`, `→ /datencenter/dc-dok-1rnzs68`)
  mènent à des adresses qui portent le nom de l'objet, **mais ma passe du 12.10
  ne mesurait pas les ancres propres du panneau à l'arrivée**. La condition n'a
  donc jamais été vérifiée. À mesurer.

Et `A_NAVIGUE_SANS_LUI` reste un échec **nommé** : naviguer sans que l'arrivée
porte une de ses ancres ne prouve rien.

## 9. Les profils, et les trois passes

**Les écrans du portail Mitarbeiter ne se prouvent jamais sous un rôle du
bureau** : leur hôte n'est pas au menu de la coque, et sous `master` l'essai du
12.10 rendait « l'hôte ma/plan n'est pas au menu de master ». Il y a **quinze
vraies sessions de salarié** (`p-vt2609-m01` … `m15`) à côté des quinze rôles,
et le vérificateur accepte maintenant les deux formes de nom. Une vraie session
vaut mieux que le commutateur `?dev=ma&mid=<id>` approuvé en repli : le portail
est alors celui d'un salarié qui existe, avec ses données.

Le plan des passes, calculé depuis les profils que le registre donne à chaque
écran — **un navigateur par passe, fermé après** :

| profil | écrans |
|---|---|
| `einsatzleiter` | **20** |
| `master` | **16** |
| `p-vt2609-m01` | **6** |

`telefon-hochformat-474` a trois portes dont une au portail : sa première
(`plan`) se joue sous `einsatzleiter`, et la porte `ma` reste en repli sous une
session de salarié.

## 10. Deux tranches de la coordination, vérifiées chez leur lecteur

**`erfahrung-karte` : LN seul.** Son titre le dit — « la leçon et la statistique
avec son périmètre, **à la préparation** ». Les deux autres montages
(`unterkunft`, `matverfolgung`) portent la **même** ancre `erfahrung.wirt` : ce
n'est pas une autre porte du panneau, c'est le même composant monté ailleurs.
Notés, pas prouvés ici.

**`bilanz-listen` : un emplacement de la Lage, pas une vue autonome** — et deux
ancres qu'il ne faut pas confondre :

- `lage.bilanz-tor` est l'**emplacement** dans la Lage (la ligne unique
  `bilanz={bilanzSichtbar ? <div data-anker="lage.bilanz-tor">` de `App.jsx`) ;
- `bilanz.tor` est la **section du panneau lui-même**
  (`BilanzWoche.jsx:38`). Le registre donnait la seconde comme ancre de porte :
  elle est **dans** ce qui apparaît, donc elle ne peut pas être le geste qui
  ouvre.

La forme attendue est donc `OUVERTE_A_L_ARRIVEE` :
`bilanzSichtbar = aufLage && BILANZ_PROFILE.includes(drole)`, unique dans `App.jsx`,
aucun pas à jouer. Et le **profil décide** : `BILANZ_PROFILE` vaut `master`,
`chefin`, `teamleiter`, `qm` (`bilanzRepository.js:29`) — sous
`einsatzleiter` il ne se monterait pas, et l'échec serait dû au profil, pas à
l'ancre. Un désaccord à dire à l'écran s'il se confirme : le registre nomme
`BilanzSchirm.jsx` et ses ancres (`bilanz`, `bilanz-liste`, `bilanz-zahl`)
alors que la Lage monte `BilanzWoche`.

**Toujours aucun navigateur lancé** : la RAM est sous le plancher, et la
coordination place mes preuves d'écran après les cinq lectures de la fenêtre
Plugin. Les 45 portes des 42 écrans construisent toutes leur adresse, éprouvées
à sec.

---

## 11. L'arbre servi : confirmé bon, et le test de marqueurs corrigé

**Mon chaîne de service ne passe par aucun `preview_start`, aucun Vite, aucun
`launch.json`.** Le piège mesuré par la fenêtre Plugin (commit `f1b4dc6e2`)
ne peut donc pas s'y appliquer. Deux serveurs, deux provenances, toutes deux
vérifiées.

### Le port 4609 — la copie figée, et c'est elle qui a tout servi

`scripts/v10/lauf4/ecran/kopie.mjs` (K9) sert
`C:\Users\wilfr\JosanV10\lauf4-dist-B5qs7fIN`, relisant chaque empreinte
avant de servir. `COPIE-FIGEE.json` en donne la provenance :

| | |
|---|---|
| paquet | `index-B5qs7fIN.js` |
| source | `AppData\Local\Temp\josan-537\dist`, build du 11.10 déployé vers 19 h 06 **sur les deux mondes** |
| méthode | sha256 de chaque fichier, **et le même chemin lu en GET sur les deux mondes, comparé octet pour octet** |
| assets | 250 fichiers, 20 520 722 octets |
| écarts | **aucun** |

Ce n'est donc ni mon arbre ni celui de le propriétaire : c'est le paquet que les deux
mondes servent, prouvé tel. Provenance plus forte qu'un test d'arbre.

### Le port 4610 — le build frais, ancré à son commit

`juge-les-muets.mjs` exige son `--commit` et l'écrit dans chaque verdict
(« un build sans son commit ne prouve rien »). La vague 5 porte `227736c00` =
`Merge remote-tracking branch 'origin/v2-socle' into claude/lauf4-m3-phase-d-d97f3c`.
Ancêtre de **ma** tête ; **pas** ancêtre de la tête de le propriétaire (`4fb68befc`).
Ce build ne pouvait pas venir de son arbre.

### Le test des quatre marqueurs ne discrimine PAS un bundle construit

Je l'ai joué comme demandé, et avec un témoin — mon propre `dist`, bâti d'une
source qui porte les quatre :

| paquet | `kastenFortsetzen` | `WOCHENPLAN_DICHTE_KEY` | `uebersetzungenLaden` | `zeilenOrdnen` |
|---|---|---|---|---|
| copie figée `index-B5qs7fIN` | 0 | 0 | 1 | 0 |
| **mon** `dist` `index-uctmxLFG` | 0 | 0 | 1 | 0 |
| `dist` de le propriétaire `index-BIlUxuse` | 0 | 0 | 1 | 0 |

**Les trois lisent pareil.** Le minificateur mâche ces noms : une fenêtre qui
applique les quatre à un `dist` et lit zéro concluerait « arbre principal »
alors que le build de son propre arbre lit zéro aussi. Le test reste juste là où
la fenêtre Plugin l'a employé — sur la **source**, et sur un serveur Vite qui
sert des modules non minifiés. Sur la source il est net : 2, 3, 3, 2 chez moi
(App.jsx de 1 628 911 octets) contre **0, 0, 0, 0** chez le propriétaire (1 477 670).

### Les marqueurs qui datent un bundle : des littéraux

Un littéral survit à la minification. J'ai extrait les clefs `josan:…` que ma
source porte et que celle de le propriétaire n'a pas — **onze** — et j'en ai gardé sept :

| paquet | marqueurs portés |
|---|---|
| **copie figée `index-B5qs7fIN`** (ce que j'ai servi) | **6 / 7** |
| **mon** `dist` | **7 / 7** |
| `dist` de le propriétaire | **0 / 7** |

Les sept : `josan:wochenplan:dichte`, `josan:assistent:dauerauftraege`,
`josan:plan-satz`, `josan:smart:aufschuebe`, `josan:tutorial:integriert`,
`josan:notify-abgewiesen`, `josan:navigation`. Le seul que la copie figée n'a
pas (`josan:tutorial:integriert`) date d'après le build du 11.10 : la copie est
plus jeune que ma tête, et très loin de l'arbre principal.

### Le second piège : déjà couvert

Je n'emploie jamais `?dev=dispo`. Et `seite.ankommen` traite déjà le choix de
profil : si `.pw-h1` est là sans la maison, il **exige qu'une seule tuile** soit
offerte — sinon il refuse en nommant leur nombre — clique, puis attend la
maison. Un choix de profil ne peut donc pas se lire chez moi comme un écran à
zéro ancre.

### Et il n'y a aucune preuve à rejouer

Mon compte est **0 ouverture prouvée**, pas 33. Les 42 sont **déclarées**, lues
au registre de l'app ; aucune n'est encore mesurée à l'écran. Il n'y a donc
rien à rejouer — ce qui reste à faire est la première passe.
