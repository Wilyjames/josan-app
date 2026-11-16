# Visuel du profil GF — carte cible V2 `0c3bc821d52a`
M6.nav37 · 2026-11-16 · demande M4 `dr0c`

## 1. Conditions

- **Un seul arbre** : le gel **4672bbf22b** (le code du 43, celui qui est en prod).
- **Un seul dist**, celui que le HARNAIS a bâti (`index-DqPuksop.js`) — le même que pour le
  visuel V1. Jamais `npm run build` : ce bundle-là ouvre la page mais ne monte pas la coque.
- **Build local, sans clés `VITE_SUPABASE_*` réelles.** Je n'ai ouvert ni le staging ni la prod.
- **Deux cartes, deux gardes qui tuent le run** si l'une ne tombe pas juste :

      [carte-prod] cles=540 md5contenu=8d946037a86e
      [carte]      md5=0c3bc821d52a cible=574 prod=540 neuves=34 valeursChangees=0 clesPerdues=0

  La carte cible V2, je l'ai **refaite** (carte V1 + les 8 clés POSER de la table V2 de
  `VAGUES-43.md`), je ne l'ai pas copiée : son md5 est celui que M4 annonce, au caractère près.
- **Grille** : 6 bancs × 390 et 1440 × clair et sombre × 2 moitiés = 48 relevés par passe.
- **Deux passes** sur la carte V2 (le bruit), **une passe sur la carte V1** (ce que les 8 clés
  de V2 ajoutent, et rien d'autre).

## 2. Les bancs, et pourquoi ceux-là

Les quatre écrans de la GF ne sont **pas des vues** : ce sont des ONGLETS de la vue `gfcockpit`
(`gfKontrolle.js:187` `GF_NAV_ANSICHTEN`, `GF_REITER` ; décision M4 `44fl`). Le banc clique donc
le `data-anker` de l'onglet, il ne change pas de vue.

| banc | drôle | vue | geste |
|---|---|---|---|
| g1-atterrissage-chefin | chefin | — | aucun : l'écran d'arrivée |
| g2-cockpit | chefin | gfcockpit | aller au cockpit |
| g3-lagebild | chefin | gfcockpit | onglet Lagebild |
| g4-abteilungen | chefin | gfcockpit | onglet Abteilungen im Blick |
| g5-steuerung | chefin | gfcockpit | onglet Steuerung & Leitlinien |
| g6-master-temoin | **master** | gfcockpit | aucun — le témoin |

Le témoin est là parce que `gfReiterAktiv` exige `akteur === "chefin"` : si le master bouge,
l'écart ne vient pas du profil GF, et je dois trouver quelle autre clé le fait. **Il a bougé.**

## 3. Atteignabilité — prouvée AVANT toute capture

Règle de méthode `irpl`/`v8ul` : je prouve d'abord dans la source que le code visé est
atteignable à l'écran.

- `gfKontrolle.js:198` — `gfReiterAktiv(view, akteur, an, gastgeber)` veut les quatre à la fois :
  hôte, `view === "gfcockpit"`, `akteur === "chefin"`, clé « an ».
- `App.jsx:6101-6102` — `GfCockpit` est monté pour `gfcockpit`, `berichte`, `entscheidungen`,
  avec `gfReiter` et `akteur={drole}`.
- `rechteSpeicher.js:16` — `geschaeftsfuehrung → "chefin"` ; `welt.mjs:30` crée un compte par
  rôle : **la chefin existe dans mon monde de banc**.
- `roles.js:223` — `chefin` a bien `gfcockpit` dans ses droits.

Et le code dit l'atterrissage en toutes lettres (`roles.js:670`) :

    if(drole==="chefin" && menu.includes("gfcockpit") && read_from["gf:profil_v2"]==="an") return "gfcockpit";
    /* la GF atterrit sur son cockpit, onglet Aufgabenblick (la Lage sort de son menu) ;
       AUS : la règle de la Lage, inchangée */
    if(menu.includes(LAGE_ANSICHT)) return LAGE_ANSICHT;

## 4. Le bruit

Deux passes complètes sur la même carte, les deux moitiés.

| moitié | paires | champs d'écart |
|---|---|---|
| AUS (p1 contre p2) | 24 | **24 — tous `texteMd5`, et rien d'autre** |
| EIN (p1 contre p2) | 24 | **8 — tous `texteMd5`** (g3 et g6 seuls) |

Le champ de bruit est donc **nommé et unique : `texteMd5`**. Il bouge parce que ces écrans
portent une horloge (« Aktualisiert 13:01 ») : la minute tourne entre deux captures.
`texteLang`, la longueur, **ne bouge pas** — c'est elle qui sert. Tous les autres champs sont
identiques d'une passe à l'autre, sur les 48 relevés.

(Ce champ vient de la sonde corrigée ce matin pour E78 : elle ne recopie plus le texte de
l'écran, elle en donne la longueur et l'empreinte. Dépôt `6d64d6ab3f`.)

## 5. Contrôles du montage

| contrôle | attendu | mesuré |
|---|---|---|
| AUS(carte V2) contre AUS(carte V1) | identique : même carte prod, même dist | **24 écarts, tous `texteMd5`** → identique hors horloge |
| carte V1 : AUS contre EIN, sur les bancs GF | identique : V1 ne porte aucune clé `gf:` | **24 paires, 4 écarts, tous `texteMd5`** → identique hors horloge |

Donc : **tout ce que ce visuel montre vient des clés de V2, et d'aucune clé de V1.**
C'est l'assertion A6, écrite avant lecture, et elle tient.

## 6. Ce que la vague V2 fait aux écrans de la GF

Chiffres de la passe 1, identiques à la passe 2 sur tous les champs sauf `texteMd5`.
« grp » = groupes du menu, « ids » = entrées de menu, « per » = boutons du sélecteur de période.

| banc | moitié | onglets | per | grp | ids | visibles | boutons | hors écran (390) |
|---|---|---|---|---|---|---|---|---|
| g1 atterrissage | AUS | 0 | 0 | 19 | 70 | 942 | 257 | 2 |
| g1 atterrissage | **EIN** | **4** | 0 | **4** | **19** | 123 | 66 | **0** |
| g2 cockpit | AUS | 0 | 0 | 19 | 70 | 897 | 200 | 16 |
| g2 cockpit | **EIN** | **4** | 0 | **4** | **19** | 123 | 66 | **0** |
| g3 Lagebild | AUS | 0 | 0 | 19 | 70 | 897 | 200 | 16 |
| g3 Lagebild | **EIN** | **4** | **5** | **4** | **19** | 877 | 121 | **0** |
| g4 Abteilungen | AUS | 0 | 0 | 19 | 70 | 897 | 200 | 16 |
| g4 Abteilungen | **EIN** | **4** | 0 | **4** | **19** | 307 | 75 | **0** |
| g5 Steuerung | AUS | 0 | 0 | 19 | 70 | 897 | 200 | 16 |
| g5 Steuerung | **EIN** | **4** | 0 | **4** | **19** | 143 | 64 | **0** |
| g6 master témoin | AUS | 0 | 0 | 20 | 71 | 897 | 203 | 16 |
| g6 master témoin | **EIN** | **0** | **5** | 20 | 71 | 904 | 208 | 16 |

(Les colonnes « visibles », « boutons », « grp », « ids » sont à 1440 ; « hors écran » à 390.
Les deux schémas, clair et sombre, donnent les mêmes nombres.)

### Ce que ça dit, banc par banc

**L'atterrissage change (g1).** Sous AUS la chefin arrive sur **Assistenz › Lage**, pas sur le
Zahlen-Cockpit : mesuré, et `roles.js:670` le dit. Sous EIN elle arrive sur son cockpit GF,
onglet Aufgabenblick. g1 et g2 sous EIN sont **identiques au champ près** : elle y est déjà,
donc y naviguer ne change rien.

**Le menu perd quinze groupes.** 19 → 4 (`GESCHÄFTSFÜHRUNG` 1 entrée, `PLANUNG` 7,
`KOMMUNIKATION` 6, `UNTERKUNFT & FAHRTEN` 2), 70 entrées → 19. C'est exactement
`gfMenuGruppe` + le `.filter(g=>g[1].length)` d'`App.jsx:4040`. Les DROITS ne bougent pas :
la liste `allow` de la chefin est la même ; c'est le menu qui se vide.

**Les quatre onglets sont là, dans l'ordre figé** : `gfaufgaben`, `gfcockpit`, `gfkontrolle`,
`gfsteuerung`, l'Aufgabenblick actif à l'arrivée (`GF_REITER_START`).

**Le sélecteur de période n'est que sur le Lagebild** : 5 boutons (Monat, Quartal, Jahr, ‹, ›).
Zéro sur les trois autres onglets. C'est la branche `default` du switch
(`GfCockpit.jsx:1257`), la seule à recevoir `periode`/`onPeriode`.

## 7. Bissection : quelle clé fait quoi

V2 pose 8 clés. Trois sont les clés GF. Je les ai posées une par une, avec le MÊME instrument
pour les quatre runs (le jeu `gfsolo` est un ajout de 19 lignes au harnais de la grille,
**0 ligne retirée** — je peux le montrer par un `diff`). 1440, clair : ce qu'on cherche ici est
la présence d'un champ nommé, et ces champs sont des comptes, pas une mise en page.

| run | clés posées sous EIN |
|---|---|
| A | `gf:profil_v2` |
| B | `gf:profil_v2` + `gf:cockpit_periode` |
| C | `gf:profil_v2` + `gf:kachel_nicht_gemessen` |
| D | `gf:cockpit_periode` seule |

### `gf:profil_v2` — tout l'échafaudage vient d'elle, et d'elle seule (run A)

Les 4 onglets, le menu 19 groupes → 4, l'atterrissage sur le cockpit, les quatre écrans :
tout est là avec cette seule clé. **Et le banc témoin `master` ne bouge pas d'un champ**
(0 onglet, 20 groupes, 897 nœuds visibles, identiques dans les deux moitiés). C'est
`gfReiterAktiv` qui exige `akteur === "chefin"`, et ça se voit.

### `gf:cockpit_periode` — le sélecteur, et il n'est pas réservé à la GF (runs B et D)

B moins A, c'est exactement ceci, sur DEUX bancs :

| banc | boutons de période | boutons | nœuds visibles | caractères |
|---|---|---|---|---|
| g3 Lagebild (chefin) | 0 → **5** | 116 → 121 | 870 → 877 | 14 672 → 14 700 |
| g6 **master** témoin | 0 → **5** | 203 → 208 | 897 → 904 | 15 028 → 15 056 |

Même contrôle, même géométrie dans les deux cas : 281,3 × 52 px, posé à x = 812,7.

Et le run D le dit encore plus nettement : **`gf:cockpit_periode` posée SEULE**, sans
`gf:profil_v2`, met le sélecteur sur **tous** les bancs qui ouvrent le Zahlen-Cockpit — les
quatre de la chefin et celui du master — avec la même géométrie au dixième de pixel.
Seul `g1` (l'atterrissage sur *Assistenz › Lage*) n'est pas touché, parce que ce n'est pas le
cockpit. La clé n'est donc liée ni au profil GF, ni à la chefin : elle est liée à l'ÉCRAN.

**C'est le point à regarder.** `gfCockpitPeriodeAn()` (`gfPeriode.js:25`) ne lit que la clé ;
elle ne regarde pas l'acteur. `GfCockpit.jsx:1257` passe `periode`/`onPeriode` dans la branche
`default` du switch, celle que reçoit **quiconque** ouvre `gfcockpit` — et `roles.js:222` donne
`gfcockpit` au `master`. La fiche dit « la GF choisit Monat / Quartal / Jahr » ; le code le donne
aussi à l'Administrator. Je ne dis pas que c'est un défaut : je dis que le visuel ne montre pas
ce que la fiche décrit, et que c'est à M4 de trancher.

### `gf:kachel_nicht_gemessen` — aucun champ nommé ne bouge (run C)

C moins A : **0 écart sur tous les champs nommés** — mêmes tuiles (3 blocs, 14 tuiles),
même nombre de « nicht gemessen » (4), même géométrie, partout.

Les 4 « nicht gemessen » de *Abteilungen im Blick* sont déjà là **sous `gf:profil_v2` seule** :
ils viennent de `GfKontrolle`, pas de cette clé.

#### Mais elle n'est PAS sans effet — et c'est la sonde corrigée qui l'a attrapée

En comparant C à A, **un seul champ bougeait : `texteMd5` sur `g4-abteilungen`**. Or ce champ
est STABLE sur ce banc : il est identique entre les deux passes de bruit, et identique entre A
et B. Un texte de **même longueur** et de contenu différent, là où rien d'autre ne bouge : ce
n'est pas l'horloge.

J'ai donc ajouté un banc (`g9-kachelspur`) qui, pour chacune des 14 tuiles, garde le libellé de
son Abteilung (un terme métier), la LONGUEUR de sa valeur de tête et son EMPREINTE —
**jamais la valeur**. Trois runs : A, C, et C répété.

| | tuiles identiques |
|---|---|
| A contre C | **13 sur 14** |
| C contre C répété | **14 sur 14** |

La quatorzième est **Einsatzleitung**, et elle se reproduit : `33201d2bb5ff` sous A,
`4b3eee67cbc3` sous C et sous C répété. Même longueur (11 caractères), même hauteur.

La cause est dans le code, et le code l'annonce (`GfCockpit.jsx:295`) : sous « an », la tuile
Einsatz compte `einsatzKachelSchichten(week)` au lieu de `computeWeek(week).schichten` — et
`einsatzKachelSchichten` (`GfCockpit.jsx:1287`) est `computeWeek(week, e => e.ab || e.gm,
{ basis: "geplant" }).schichten`, c'est-à-dire **une autre base de comptage**.

Sur l'écran, dans mon monde de banc : **« 3 Schichten » devient « 7 Schichten ».**

**Donc, pour M4 :** cette clé n'est pas seulement cosmétique. Son effet visible dans un monde
SAIN n'est pas « nicht gemessen » — c'est **un nombre différent sur la tuile Einsatzleitung**.
Si la fiche ne décrit que les « nicht gemessen », elle décrit la moitié de la clé.

**Ce que la clé ne montre pas ici :** `kachelLuecke`
(`GfCockpit.jsx:1273`) n'écrit « nicht gemessen » que si `geldStumm` (= `zahlen.geldFehler`)
est vrai pour une tuile d'argent, ou si la valeur est déjà absente ; et `geldFehler`
(`GfCockpit.jsx:204-227`) n'est posé que si `firmenErgebnis` lève ou si une source est tombée.
**Dans mon monde de banc les sources d'argent sont saines et la semaine existe**, donc ni la
branche `undefined` ni `kachelLuecke` ne mordent. Ce que ça demanderait pour être observable :
une source d'argent tombée (`ui:fehlerzustand` + une source coupée), ou un monde sans `week`.
Je ne l'ai pas fabriqué : ce serait un monde que la prod n'a pas.

## 8. Les assertions écrites avant lecture

Elles sont dans `ASSERTIONS-ECRITES-AVANT.md`, horodatées 12:03Z, avant tout relevé complet.
Aucune n'a été retirée.

| | affirmation | verdict |
|---|---|---|
| A1 | sous AUS, 0 onglet GF sur les 5 bancs chefin, 2 largeurs, 2 schémas | **tient** |
| A2 | sous EIN, 4 onglets dans l'ordre figé, Aufgabenblick actif | **tient** |
| A3 | sous EIN, menu de la chefin = 4 groupes (1 / 7 / 6 / 2) ; AUS = 19 | **tient** |
| A4 | le banc témoin `master` ne bouge pas | **FAUSSE** |
| A5 | le sélecteur de période n'est que sur le Lagebild, sous EIN | tient **pour la chefin**, et pas plus |
| A6 | sur la carte V1, les bancs GF ne bougent pas | **tient** (24 paires, 4 écarts, tous `texteMd5`) |

### A4 est fausse — ce que j'avais mal jugé

J'avais écrit : « si ce banc bouge, l'écart ne vient pas du profil GF et je dois trouver quelle
autre clé le fait ». Il a bougé, et j'ai trouvé : **`gf:cockpit_periode`**. Mon erreur n'est pas
dans la mesure, elle est dans la prémisse : j'ai rangé les trois clés `gf:` sous « profil GF »
parce que la vague les range ainsi, alors que j'avais lu `gfPeriode.js:25` et que cette fonction
ne regarde pas l'acteur. J'avais la preuve sous les yeux et j'ai écrit l'assertion quand même.

### A5 tient, mais moins largement que je ne le croyais

Pour la chefin, oui : le sélecteur n'est que sur le Lagebild. Mais c'est une conséquence des
onglets, pas une règle du sélecteur : sans `gf:profil_v2`, il est sur le cockpit de n'importe
qui l'ouvre. J'ai écrit une règle d'écran en croyant écrire une règle de clé.

## 9. Deux défauts de mise en page — vus à l'image, puis MESURÉS

Je ne rends pas un défaut sur la foi d'une capture. Pour chacun j'ai ajouté un banc
(ajouts purement additifs au harnais, **0 ligne retirée**, montrable par `diff`).

**Bruit de ces deux bancs** : deux passes complètes, 16 paires. Un seul champ bouge,
`texteMd5` (12 paires sur 16), toujours l'horloge. Les 11 cartes sur 11, les boîtes au dixième
de pixel et la liste des éléments coupés se reproduisent **à l'identique**.

### 9.1 La case à cocher est détachée de son libellé — aux DEUX largeurs (banc g7)

Onglet *Steuerung & Leitlinien*, bloc « Schwerpunkte je Abteilung · Ampel-Schwellen ».

| largeur | cartes | case et libellé sur la même ligne | écart vertical | grille |
|---|---|---|---|---|
| 390 | 11 | **0 sur 11** | 65 px | 1 colonne de 340 px |
| 1440 | 11 | **0 sur 11** | 54 px | 4 colonnes de 258,5 px |

Ce n'est donc pas un effet du 390 : la case est sur sa propre ligne partout, et le libellé de
l'Abteilung arrive 54 à 65 px plus bas. La grille, elle, se comporte bien (4 colonnes à 1440,
1 colonne à 390, `gap` 12 px, pas de `wrap`).

**Un point que je ne tranche pas.** La BOÎTE de la case mesure 24 × 24 px à 390 mais
**215,5 × 13 px à 1440**, c'est-à-dire étirée à la largeur de la colonne et écrasée en hauteur,
alors que la capture montre un petit carré. J'ai mesuré la boîte de mise en page, pas le pixel
peint. Ce qu'il faudrait pour trancher ce que l'utilisateur peut réellement cliquer :
un `elementFromPoint` le long de la boîte. **Je ne l'ai pas fait, donc je ne le dis pas.**

### 9.2 Ce que je croyais et qui est FAUX : les champs sans nom accessible

En regardant la capture, j'ai cru que les petits champs numériques de ce bloc n'avaient pas de
nom accessible. **La mesure me contredit** : 23 champs sur l'écran, **un seul** sans nom
(ni `aria-label`, ni `title`, ni `placeholder`, ni `aria-labelledby`, ni `<label>` parent ou
associé), et c'est un `input[type=file]`. Les champs du bloc Ampel-Schwellen sont nommés.

### 9.3 Qui est coupé sur le Zahlen-Cockpit, et ce que le profil GF en fait (banc g8)

Le gabarit ne donnait qu'un compte. Le banc g8 garde, pour chaque élément tronqué, sa classe,
sa boîte et son débordement — **jamais son texte** (le cockpit porte des noms de personnes).

| largeur | moitié | coupés | hors écran | qui |
|---|---|---|---|---|
| 1440 | AUS | **7** | 0 | 7 × `span.zentrale-glied-u`, **largeur 1 px**, débordement 60 à 162 px, `nowrap` + `clip` |
| 1440 | EIN | **0** | 0 | — |
| 390 | AUS | 1 | **16** | 1 `thead` (débordement 362 px) ; les 16 sont `zentrale-kopf`, `zentrale-text`, `zentrale-titel`, `nav.zentrale-glieder`, posés à **x = −337 à −228**, donc hors de l'écran à gauche |
| 390 | EIN | 1 | 0 | le même `thead` |

Trois choses, et il faut les séparer :

1. **Les 7 éléments coupés à 1440 existent dans la prod d'aujourd'hui.** Ce sont des
   `span.zentrale-glied-u` réduits à **1 pixel de large** pour 60 à 162 px de contenu, en
   `white-space: nowrap` et `text-overflow: clip` : le texte n'est pas abrégé, il est rogné à
   un pixel. Même chose pour le panneau Zentrale posé hors écran à gauche en 390.
2. **Le profil GF ne corrige rien de tout ça : il le fait disparaître.** Sous EIN le menu de la
   chefin perd ces entrées, donc les nœuds `zentrale-*` ne sont plus rendus, donc le compte
   tombe à 0. Pour tout autre profil — le master, par exemple — c'est inchangé.
3. **Le `thead` coupé à 390 est là dans les deux moitiés** : il ne doit rien aux clés de V2.

## 10. Ce que ce visuel NE dit PAS

- **Rien sur les 5 autres clés de V2** (`smart.auftragsbuch_server`, `josan.gedaechtnis`,
  `plan.sperre_serveur`, `plansperre.je_funktion`, `funktion.code_normalisieren`). Elles sont
  dans la carte EIN de la grille, donc elles sont posées pendant mes captures — mais la
  bissection montre que **tout** ce que je rapporte s'explique par les clés `gf:` seules.
  Dire qu'elles ne font rien ailleurs serait abusif : je ne les ai pas regardées sur leurs
  propres écrans.
- **Rien sur les montants.** Les chiffres du Lagebild viennent des données du jeu local. Je
  mesure des géométries et des comptes, pas des euros.
- **Rien sur le comportement du sélecteur de période.** Je le vois apparaître et je le mesure
  au repos ; je n'ai pas cliqué Monat / Quartal / Jahr ni les flèches, donc je ne dis rien de
  ce qu'il affiche ensuite.
- **Rien sur `gf:kachel_nicht_gemessen` en situation de panne.** « Non observable » ici veut
  dire : pas observable **dans un monde sain**. Le dire autrement serait écrire « 0 défaut »,
  ce que la règle interdit.
- **Rien sur le staging ni la prod.** Build local, sans clés `VITE_SUPABASE_*` réelles.
  Je n'ai ouvert aucune des deux applications. Si quelqu'un veut la correspondance avec le
  bundle du staging, le champ `bau` donne le nom du bundle que j'ai mesuré
  (`index-DqPuksop.js`) — c'est une empreinte, **pas un contrôle d'écran**.
- **Rien sur ce que l'utilisateur peut cliquer** dans le bloc Ampel-Schwellen (§ 9.1) : j'ai
  mesuré la boîte de mise en page, pas la cible du clic.

## 11. Ce qui mérite une décision de M4

Je mesure, je ne tranche pas. Trois points sortent de ce visuel :

1. **`gf:cockpit_periode` n'est pas une clé du profil GF.** Posée seule, elle met le sélecteur
   de période sur le Zahlen-Cockpit de **quiconque** l'ouvre, le master compris. La vague la
   range sous « profil GF » (M4 `oj7d`) ; le code ne la range nulle part. Si l'intention est
   « la GF choisit », il manque une condition sur l'acteur.
2. **`gf:kachel_nicht_gemessen` change un nombre, pas seulement un libellé** : la tuile
   Einsatzleitung passe de « 3 Schichten » à « 7 Schichten » parce que la base de comptage
   change. Dans un monde en panne elle écrirait aussi « nicht gemessen », mais ce n'est pas ce
   qu'on verra en prod si tout va bien.
3. **La classe `gf-periode` n'est définie par aucune feuille de style.** Mesuré sur l'écran
   (le champ `ohne` du harnais liste les classes utilisées qu'aucune règle ne définit), pas par
   un `grep` : la classe apparaît dans `mass.ohne` exactement quand la clé est posée. Le
   sélecteur n'a donc que le style de `.seg`. C'est mon couloir, je le signale ; c'est à M3/CSS
   de dire si c'est voulu.

Et un défaut qui ne doit rien à V2, mais que ce visuel a mis au jour (§ 9.3) : sur le
Zahlen-Cockpit en prod aujourd'hui, 7 `span.zentrale-glied-u` sont réduits à **1 pixel de
large** pour 60 à 162 px de contenu, et en 390 le panneau Zentrale est posé hors écran à
gauche. Le profil GF ne corrige pas ça ; il le retire de l'écran de la chefin seule.

## 12. Le détail qui a failli me faire écrire « 0 défaut »

Si je m'étais arrêté aux champs nommés, `gf:kachel_nicht_gemessen` serait sortie « aucun
écart ». Ce qui m'a retenu est un champ de la sonde **corrigée ce matin pour E78** :
`texteMd5`. L'ancienne sonde recopiait 1500 caractères d'écran — elle aurait vu ce changement
aussi, mais au prix d'un prénom dans la mesure. La nouvelle l'a vu **sans recopier un mot**,
et il a fallu un banc de plus pour nommer la tuile.

La leçon, pour les fenêtres qui mesureront V3 à V6 : **un champ de bruit nommé n'est pas un
champ à jeter.** `texteMd5` est du bruit sur les écrans qui portent une horloge, et un signal
partout ailleurs. Il faut savoir sur quel banc il est l'un et sur quel banc il est l'autre —
c'est à ça que servent les deux passes.

## 13. Fichiers

- `ASSERTIONS-ECRITES-AVANT.md` — écrit 12:03Z, avant tout relevé complet.
- `mesures/gf-p1.json`, `gf-p2.json` — les deux passes de la grille (carte V2).
- `mesures/gf-v1base.json` — la même grille sur la carte V1.
- `mesures/gfsolo-A/B/C/D.json` — la bissection des clés `gf:`.
- `mesures/gfext-p1.json`, `gfext-p2.json` — les bancs g7 (Ampel-Schwellen) et g8 (coupés).
- `mesures/gfspur-A/C/C2.json` — la trace des tuiles.
- `rendu-38-gf.mjs` — l'instrument, dans l'état qui a produit les bancs g7/g8/g9.
- `read-from-cible-43-apres-V2.json` — la carte cible V2 (574 clés, md5 `0c3bc821d52a`).

**Aucun relevé ne contient de texte d'écran** : la sonde ne le lit plus (E78, dépôt
`6d64d6ab3f`). Contrôle « sans nom » passé sur tout le dépôt avec 29 noms du seed et de
`demoData` sur la ligne de commande : **0 trouvé**.
