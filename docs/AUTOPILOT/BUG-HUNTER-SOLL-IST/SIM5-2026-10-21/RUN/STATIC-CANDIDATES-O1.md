# O1 · la coque — relecture adverse du périmètre

Ligne **O1**, branche `sim5/korrektur-o1`. Périmètre : `src/legacy/App.jsx`
(seul intégrateur), `src/modules/schale/`, `src/modules/navigation/`,
`src/AuthGate.jsx`.

Lu contre : `RUN/paket/02-SOLL-144-ETAPES.json` (144 étapes, 84 routes de menu,
20 transversaux), `docs/ANFORDERUNGEN-WORTLAUT.md`,
`docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md` §4A (les sept règles des
menus, qui sont l'ordre par la clause 219), et
`docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4.jsonl`.

> **CE FICHIER NE CONTIENT AUCUN DÉFAUT DÉMONTRÉ.** Point 0 des consignes :
> « la campagne doit être axée directement sur la preuve à l'écran avant la
> correction ». Ce sont des **suspicions** nées d'une lecture de code. Elles ne
> comptent dans aucun total, et **aucune ne se corrige avant qu'un écran du
> staging l'ait montrée**. Les lignes de `RUN/DEMANDES-ECRAN.jsonl` disent
> lesquelles méritent un écran, et laquelle.

État du banc au départ, pour que la suite se compare à quelque chose :
`npx vitest run src/__tests__/p3.coque.test.js src/__tests__/bugs947/l02
--maxWorkers=1` → **18 fichiers, 359 tests, verts**, le 21.10.2026 à 11:31
(Berlin), sur `sim5/korrektur-o1` = `origin/sim5/kampagne` (775f1d707).

---

## Ce que la relecture N'A PAS trouvé, et qu'il faut dire

Un relevé adverse qui ne nomme que ses trouvailles laisse croire que le reste
n'a pas été regardé. Quatre contrôles sont **passés** :

1. **L'inventaire du menu est exact.** Les 68 entrées `menu_bureau_annexe` du
   contrat (`appendix_menu_routes`) et les 68 entrées de `NAVG`
   (`App.jsx:3447-3521`) se recouvrent **exactement** : aucune manquante,
   aucune en trop, libellé pour libellé.
2. **Aucun écran sans porte, aucune porte sans écran.** Pour les quinze
   profils, toute vue de `ansichtenVon(drole)` possède une entrée de menu, et
   aucune entrée de `NAVG` n'est hors de l'union des droits. (Le doublon de
   libellé « Bestätigungen » — `unbest` sous KOMMUNIKATION, `bestaetigungen`
   sous PERSONAL & KOSTEN — est connu, nommé dans `App.jsx:5345-5360`, et
   désambiguïsé par `data-view`.)
3. **Les sept onglets du salarié** (`App.jsx:19977` : heute, plan, stunden,
   chat, material, antr, profil) correspondent aux sept
   `onglet_salarie_annexe` du contrat, dans le même ordre.
4. **`AuthGate.jsx` — le monde choisi tient.** Les trois endroits qui oublient
   le monde (l.467 `SIGNED_OUT`, l.494 `beiSitzungTot`, l.878 `signOut`) et le
   quatrième qui ne doit PAS l'oublier (l'effet de relecture du profil,
   l.564-586) sont en place, avec leur mesure écrite. La piste « le courriel
   saisi n'est pas normalisé comme celui de la session » a été **réfutée** :
   `merkbareWelt` et `gemerkteWelt` (`lib/profil-laden.js:341-354`) passent
   toutes deux par `kleinTrim`.

---

## C-O1-01 · le jeton « HEUTE IM EINSATZ » est vert quel que soit l'état

**Où** `src/legacy/App.jsx:6391-6397` (Cockpit Einsatzleitung, section
« HEUTE IM EINSATZ »).

**Ce que je lis**

```
const l=a.st==="vorort"?"🟢 vor Ort":a.st==="unterwegs"?"🚗 unterwegs":"🏁 Feierabend";
…
return<span className="wchip green">{tt(l)}</span>;
```

Deux choses, dans la même expression : la classe est `wchip green` **sans
condition**, et tout état qui n'est ni `vorort` ni `unterwegs` est **nommé**
« 🏁 Feierabend ». Un `abwesend` constaté s'affiche donc en vert, sous le mot
d'un état de trajet qu'il n'est pas.

**Pourquoi ce n'est pas une trouvaille de plus** Ce constat est déjà au
registre du LAUF 4 : `BEFUNDE-M4.jsonl`, 4ᵉ ligne, classe **`defaut-app`**,
banc `src/__tests__/lauf4/befunde-04-fahrtstatus-als-praesenz.test.js`
(14 clauses, vert). Sa réparation y est nommée en deux moitiés :
`src/modules/zeitbefund/adapter.js:184` (ne recopier `aw.st` que s'il est dans
`PRAESENZ_STATUS`) **et** « App.jsx:6314 — teinter le jeton selon l'état au
lieu d'un `wchip green` fixe, et ne pas nommer "Feierabend" ce qui n'est pas un
état de trajet ». Le numéro a bougé depuis la mesure (6314 → 6391) ; la ligne,
non.

**Le partage du travail** La moitié `App.jsx` est à **O1**. La moitié
`src/modules/zeitbefund/adapter.js` est à **O3** : elle partira dans
`RUN/ROUTAGE.jsonl` le jour où l'écart sera prouvé, pas avant.

**Ce qui manque pour que ce soit un défaut** Un écran du staging qui montre un
salarié dont l'état n'est ni `vorort` ni `unterwegs`, et le jeton vert
« Feierabend » posé dessus. → `DEMANDES-ECRAN.jsonl`.

---

## C-O1-02 · `src/modules/schale/` n'est servi par aucun écran

**Où** `src/modules/schale/` — sept fichiers, 759 lignes : `gruppen.js`,
`mobbar.js`, `zaehler.js`, `anker.js`, `components/Mobbar.jsx`,
`components/SeitenGruppe.jsx`, `components/SchirmKopf.jsx`.

**Ce que je lis** Aucun fichier de production n'importe l'un de ces sept. Les
seuls importateurs sont des bancs (`src/__tests__/p3.coque.test.js`,
`src/__tests__/bugs947/l02/S187-2.test.js`, `…/S187-3.test.js`). La coque
réellement rendue appelle **d'autres** modules, nommément :

| ce que P3 a livré | ce que `App.jsx` appelle |
|---|---|
| `schale/gruppen.js` (`istOffen`, `umschalten`, champ `gruppen`) | `lib/menue.js` (`istGruppeZu`, `menueZuSchalten`, champ `menue`) — `App.jsx:20` |
| `schale/mobbar.js` (`mobbarBauen`, quatre places, règle déclarée) | `lib/menue.js#mobbarAnsichten` (usage mesuré, 2 ou 3 places) — `App.jsx:4265` |
| `schale/zaehler.js` (`zaehlerFuerMenue`) | `lib/entscheidungen.js#zaehlerFuerMenue` — `App.jsx:22` |
| `schale/components/Mobbar.jsx` | le `<nav className="mobbar">` écrit dans `App.jsx:6224` |
| `schale/components/SeitenGruppe.jsx` | le `<div className="side-grp">` écrit dans `App.jsx:5314` |

Ce n'est pas un oubli d'intégration : `lib/menue.js` est **postérieur** et porte
une doctrine plus forte (l'ordre par l'usage mesuré au Verlauf, règle 4A.3, que
`schale/mobbar.js` dit lui-même ne pas pouvoir tenir — « ce dépôt ne porte
aucune mesure de ce genre »). `schale/zaehler.js` écrit « la file unique
n'existe pas dans cette base » ; elle existe aujourd'hui
(`lib/entscheidungen.js`). Les **ancres** et le **bloc CSS** de P3, eux, ont
bien été repris : `App.jsx` porte `data-anker="schale-schirm-titel"` et
`"schale-suche-oeffnen"`, `GlobalSearch.jsx` porte `schale-suche*`.

**Pourquoi c'est un blanc et pas seulement du code mort** Point 0 : « Un blanc
qu'on laisse derrière soi se lit plus tard comme un vert. » Les groupes ①, ③,
④, ⑨, ⑩ et ⑭ de `p3.coque.test.js` sont verts **sur du code que personne ne
sert**. Une reprise qui lit « la coque est couverte » lit un vert qui ne dit
rien de l'écran. Ce blanc se nomme ; il ne se referme pas par une suppression
décidée ici (ce serait corriger avant l'écran, et retirer du vert existant).

---

## C-O1-03 · le registre des ancres nomme des ancres que l'écran ne porte pas

**Où** `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json:15093-15120`.

**Ce que je lis** Le registre déclare trois composants de `schale` avec leurs
ancres :

* `Mobbar.jsx` → `schale-mobbar`, `schale-mobbar-*`, `schale-mobbar-mehr`
* `SeitenGruppe.jsx` → `schale-eintrag-*`, `schale-gruppe-*`
* `SchirmKopf.jsx` → aucune

Ce que l'écran porte réellement (`App.jsx`) :

* la barre : `mobbar` (l.6224), `mobbar-<vue>` (l.6227), `mobbar-mehr`
  (l.6233), `mobbar-platz` (l.6223)
* le groupe : `menue-gruppe-<nom>` (l.5319), `menue-gruppe-kopf-<nom>`
  (l.5332), `menue-gruppe-pin-<nom>` (l.5338), `menue-gruppe-b-<nom>`
  (l'`aria-controls`)

Aucune ancre `schale-mobbar*` ni `schale-gruppe*` n'existe dans le code servi.

**Pourquoi ça compte pour la mesure, pas seulement pour la propreté**
CONSIGNES §5 : « un clic sur l'emballage ou hors écran passe sans rien faire,
donc relis toujours l'effet ». Une recette qui vise `[data-anker="schale-mobbar"]`
ne trouve rien : selon la façon dont la ligne de mesure l'écrit, elle rend un
blanc (« écran introuvable ») ou — pire — un geste qui ne lève pas d'erreur.
C'est un piège posé **devant** les lignes de mesure, et il vaut d'être dit
avant qu'elles y tombent.

---

## C-O1-04 · un drehbuch attend du Mitarbeiter une barre qui n'est pas la sienne

**Où** `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-14.woche3.json`, entrée
`2026-12-14|mitarbeiter|menue-mobbar|M16#woche3` ; même ancre dans
`LESEPLAN-P5.json:34068`.

**Ce que je lis** Le drehbuch attend, pour un **Mitarbeiter** sur
« téléphone, 430 px » : `{"was":"barre du bas","wert":"4 entrées et Mehr"}`, à
lire sur l'ancre `schale-mobbar`, écran `ma:heute › mobbar`.

Trois raisons distinctes font que rien ne peut satisfaire cette attente :

1. **L'ancre.** `schale-mobbar` n'existe pas (C-O1-03).
2. **Le nombre.** `App.jsx:4279` passe `anzahl: mobbarSchmal?2:3` — deux
   entrées jusqu'à 430 px, trois au-delà, **jamais quatre**. Et ce n'est pas
   une dérive : c'est une décision mesurée, écrite en toutes lettres
   l.4266-4278 (à 375 px un bouton offre 89,8 px utiles pour le mot
   « Entscheidungen » qui en demande 93,1 ; quatre cases ne tiennent qu'à
   partir de 389 px), prise sous la clause 301 qui donne à la fenêtre 1 le
   pouvoir de trancher. La règle 4A.5 du concept (« quatre entrées ») est donc
   **renversée par une décision postérieure**, pas trahie. Je le dis ici pour
   qu'aucune ligne ne la relève comme un écart.
3. **Le monde.** Le `<nav className="mobbar">` est rendu dans le composant
   `Dispo` (`App.jsx:4004`). L'écran du salarié a **sa propre** barre :
   `<nav className="tabbar" data-anker="ma-tabbar">` avec sept onglets
   (`App.jsx:19976-19981`). Un Mitarbeiter n'a jamais de `mobbar`, et le
   concept ne lui en promet pas — §4A, ligne MEINE AUFGABEN : « pour le
   Mitarbeiter, Sakra-Mappe devient la page d'accueil du jour ».

**Ce que je ne fais pas** Un artefact du LAUF 4 n'est pas dans mon périmètre de
fichiers, et je ne le réécris pas. Je le nomme pour que la ligne qui jouera
cette étape ne la compte ni en rouge ni en vert sans l'avoir regardée.

---

## C-O1-05 · le quinzième métier tombe dans « Weitere » au choix du profil

**Où** `src/legacy/App.jsx:3535-3540` (`PW_FAMILIEN`), rendu par `ProfilWahl`
l.3553.

**Ce que je lis** Les quatre familles de la page de choix du profil nomment
quatorze rôles :

```
fuehrung : master, chefin, teamleiter
einsatz  : einsatzleiter, unterkunft, fahrgemeinschaft
buero    : lohn, verwaltung, lnb, statistiker, projektmanager
technik  : kraftstoff, fuhrpark, material
```

`qm` (Qualitätsmanagement) n'y est pas. C'est le **quinzième profil**, né le
01.10.2026 des clauses 286/287 du Wortlaut, treize jours après l'écriture de
`PW_FAMILIEN` (12.09.2026). `pwGruppiere` le range donc dans « Weitere ».

**Ce qui n'est PAS un défaut, et qu'il faut dire d'abord** Le filet marche
exactement comme son commentaire le promet (l.3531-3532 : « Un rôle qu'aucune
famille ne nomme tombe dans "Weitere" — il paraît quand même, il n'est jamais
avalé »). Un compte QM voit sa tuile, avec son icône `🔍` et sa fiche
(`DROLE_LABEL.qm`, `DROLE_IC.qm`, `DROLE_DESC.qm` existent tous les trois dans
`roles.js`). **Rien n'est perdu.**

**Ce qui reste une suspicion** L'étape S001 du contrat nomme les quinze métiers
sur le même rang, Qualitätsmanagement compris. Sur l'écran que l'on voit avant
d'entrer, quatorze ont une famille et le quinzième est « autre ». C'est une
question de rangement, visible, et le lot Q6/QM3 a déjà corrigé la même sorte
d'oubli ailleurs (l'Übersicht en tête de son groupe de menu). Sa place
naturelle serait `buero`. Mais c'est une place à l'écran, donc ça se regarde à
l'écran — et la décision appartient à Wilfrid, pas à moi.

---

## C-O1-06 · les favoris et les récents suivent l'appareil, pas le compte

**Où** `src/lib/navigation/merkliste.js:20` (`MERK_KEY = "josan:navigation"`),
rendu par `src/legacy/App.jsx:5302-5311` (groupe FAVORITEN) et l.5628 (les
récents du tiroir).

**Ce que je lis** La clé porte deux listes d'entrées `{pfad, titel}`. Le
`titel` est construit par `ortTitel` (`App.jsx:5025`) depuis le fil d'Ariane,
et il porte donc le **nom de la chose** : le titre du Kasten
(`blockTitel`, l.4992), « Akte · <Baustelle> », « Dossier », une pièce du
Datencenter. Le menu le rend en clair : `<span>{f.titel}</span>`.

La clé n'est scopée par rien :

* pas par `user.id` (contrairement à `PROFIL_OFFLINE_KEY`, dont
  `merkbaresProfil(benutzerId, profil)` porte l'identifiant) ;
* pas par courriel (contrairement à `ANMELDE_WELT_KEY`, dont `merkbareWelt`
  et `gemerkteWelt` refusent un choix rangé sous un autre courriel) ;
* pas effacée au départ : `signOut`/`SIGNED_OUT` (`AuthGate.jsx:465-472`)
  appelle `profilVergessen()`, `weltVergessen()` et `mappeVerwerfen()` — jamais
  `josan:navigation`.

Sur un appareil partagé — le cas que cet écran modélise nommément, « L'APPAREIL
PARTAGÉ » —, A se déconnecte, B se connecte, et B lit dans son propre menu le
groupe FAVORITEN de A, avec les noms que A y a mis.

**Ce qui tient quand même, et qu'il ne faut pas confondre** L'**adresse** reste
gardée : `ortOeffnen` → `ortAnwenden` → `go`, qui refuse une vue hors du profil
avec son motif et l'écrit au Verlauf (`App.jsx:4711-4740`). B ne peut pas
**ouvrir** ce qu'il n'a pas le droit de voir. C'est le **nom** qui est déjà à
l'écran avant le moindre clic — et `merkliste.js` le dit lui-même en tête :
« le titre, lui, reste sur l'appareil de la personne qui l'a vu ».

**Contre quoi je le lis** X14 (« Déconnexion/reconnexion M01→M02 : caches,
pièces et commandes restent au bon propriétaire ») et X02. Et contre la
doctrine que cette maison s'est donnée le 14.10 en déplaçant la mémoire des
refus de droit pour qu'elle **suive le compte** (`lib/recht-gedaechtnis.js`,
`kontoMelden`) : la mémoire de navigation est restée en arrière de ce
mouvement-là.

**Où tombe la cause** À décider par l'écran. Si la clé doit être scopée, cela
touche `src/lib/navigation/merkliste.js` — **hors de mon périmètre**, donc
`RUN/ROUTAGE.jsonl`. Si l'effacement au départ suffit, cela touche
`src/AuthGate.jsx` — **à moi**. Je ne tranche pas avant la preuve.

---

## C-O1-07 · au premier jour, les quinze profils ont la même barre de téléphone

**Où** `src/legacy/App.jsx:4265-4280`, qui appelle
`lib/menue.js#mobbarAnsichten(NAVS, nutzung, {aktuell: view, anzahl})`.

**Ce que je lis** Le choix des entrées vient de l'usage mesuré au Verlauf
(`nutzungJeAnsicht`, règle 4A.3/4A.5). Tant que rien n'est mesuré,
`nutzung.gemessen` vaut `false` et `mobbarAnsichten` retombe sur « l'ordre que
le profil a déjà, celui de `NAVG` » — repli déclaré, et honnête.

Mais la tête de `NAVG` est le groupe **SMART** (`lage`, `assistent`,
`entscheidungen`, l.3461), et `lage` comme `assistent` sont dans `STATS_BASE`,
donc **communs aux quinze profils**. Et depuis la clause 384,
`startAnsicht(drole)` rend `lage` pour tout le monde
(`roles.js:670`), donc l'entrée `aktuell` est `lage` pour tout le monde aussi.

Calculé depuis le code, monde neuf, aucun usage mesuré :

| largeur | ce que les quinze profils reçoivent |
|---|---|
| ≤ 430 px (2 places) | **`[Lage, Josan-Assistent]` + Mehr — identique pour les quinze** |
| 431-1020 px (3 places) | `[Lage, Josan-Assistent, X]`, où X vaut `Entscheidungen` (master, chefin, qm), `Koordination` (teamleiter), `Cockpit` (einsatzleiter) et **`Monat & Statistik` pour les dix autres** |

Conséquence : pour **douze profils sur quinze**, la barre du téléphone ne porte
pas l'écran de métier de ce profil (`metierAnsicht`). La Lohnbuchhaltung n'a ni
`lohnauto` ni `lohn` ; la Materialwirtschaft n'a pas `material` ; le Fuhrpark
n'a pas `fzliste` ; le Kraftstoff n'a pas `fuel`. Tous ont « Monat &
Statistik », qui n'est l'écran de travail de personne.

**Ce que je ne dis pas** Je ne dis pas que la règle est fausse : « choisies par
l'usage » est la règle, et l'usage finira par remplir la barre. Je dis que **le
premier jour d'un compte neuf — qui est exactement l'état de la simulation —**
l'effet « par profil » de la règle 4A.5 est absent, et que le repli de
`NAVG` ne le rend pas parce que la tête de `NAVG` est commune. Si la règle doit
tenir dès le premier écran, le repli devrait partir de l'écran de métier
(`metierAnsicht`, qui existe déjà dans `roles.js:674` précisément pour « l'écran
par lequel il entrait avant la Lage »). Mais c'est un changement de doctrine du
menu, donc une décision de Wilfrid — et, avant tout, un écran à regarder à
375 px.

---

## Ce qui est ÉCARTÉ, et pourquoi (pour qu'on ne le re-trouve pas)

* **« La barre mobile n'a pas quatre entrées. »** Décision mesurée, clause 301,
  écrite dans `App.jsx:4266-4278`. Ce n'est pas un écart. Voir C-O1-04 ②.
* **« `DROLE_START.qm` devrait être `qmcockpit`. »** Tranché à l'inverse par la
  clause 287, et la raison est écrite dans `roles.js:639-648`. On n'y touche
  pas.
* **« Le courriel n'est pas normalisé avant `merkbareWelt`. »** Réfuté :
  `kleinTrim` des deux côtés (`lib/profil-laden.js:341-354`).
* **« `droleList` ne se rafraîchit qu'au rechargement » (X03).** Non : AuthGate
  relit `profiles` à chaque changement d'objet session, renouvellement de jeton
  compris (≥ 1×/h), et `rechtNochDa()` (`App.jsx:4686`) est le filet du geste
  lui-même. La latence est la décision Q20 du 03.09, écrite l.4673-4685.
* **`src/modules/navigation/` (`NavFaden.jsx`, `Tastenblatt.jsx`).** Les deux
  sont bien montés (`App.jsx:5615` et `5623`) et ne calculent rien : la
  décision vit dans `lib/navigation/`. **Zéro banc ne les importe** — c'est un
  blanc de couverture, pas une suspicion de défaut ; il est nommé dans
  `RUN/BLANCS.jsonl`.
