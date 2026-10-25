# Les trois passes de la porte 3, jouées au cloud

**21 écrans prouvés sur 42**, une abstention tenue, et chaque dossier passé au
juge de M3 — qui rend **zéro DIVERGENT et zéro NON_VÉRIFIABLE** sur les trois.

| passe | prouvés | formes | reste |
|---|---|---|---|
| `einsatzleiter` | **7 sur 20** | 4 par le pas · 3 à l'arrivée | 1 abstention · 12 non prouvés |
| `master` | **11 sur 16** | 4 par le pas · 2 par navigation · 5 à l'arrivée | 5 non prouvés |
| portail du salarié | **3 sur 6** | 3 à l'arrivée | 3 non prouvés |
| **total** | **21 sur 42** | **8 par le pas · 2 par navigation · 11 à l'arrivée** | 1 abstention · 20 non prouvés |

> **Les formes sont celles de la règle du train 14** : *la forme compte le
> GESTE, jamais son effet.* `OUVERT_PAR_NAVIGATION` est réservé aux portes dont
> le geste **est** un acte de navigation — entrée de menu, onglet, adresse
> tapée — et un clic ordinaire qui change l'adresse reste `OUVERT_PAR_LE_PAS`,
> le changement étant porté par l'attribut `adresse_changee`.
>
> Une seule de mes lignes a été reclassée sous cette règle, **sans remesurer** :
> l'observation ne change pas, seule l'étiquette change. `datencenter-fiche`
> passe de navigation à **pas**, parce que son geste est le bouton « Details »
> et non un onglet ; `datencenter-zu-klaeren` et `datencenter-dossiers` tiennent
> leur forme, parce que leur geste **est** un onglet (`BlickTab` porte
> `role="tab"`). Les trois portent `adresse_changee: true`. Le juge officiel
> accepte le dossier reclassé à l'identique.

Le mot et le dénominateur, comme la coordination l'a tranché : ces 21 sont
**JOUÉS à l'écran** sur les 42 du registre. « JOUABLE » dirait tenu au banc
*et* à l'écran, et ce n'est pas ce que je mesure ici.

Et le cadrage avait raison : **onze des vingt et un sont `OUVERTE_A_L_ARRIVEE`**,
la forme que l'ancienne version du vérificateur comptait en échec.

## Le sol, daté avant chaque passe

| | |
|---|---|
| arbre **JOUÉ** | `ae71918fa` — ma fusion du socle `5f81b9dcb` (train 10) et de la branche de M3 `020615f29` |
| serveur | `node node_modules/vite/bin/vite.js --port 5199 --strictPort` depuis **mon** arbre, ouvert **par URL** — jamais `preview_start` par nom |
| garde de provenance | **`ok: true`, sortie 0 lue sans redirection** · `serveur: "vite-dev"` · barre ① nommée par la garde · 4 marqueurs vus sur 7 · 194 morceaux · `zero_fiable: true` |
| référence | `4fb68befc`, l'arbre même du piège, matérialisé par `git worktree add` |
| marqueurs barre ①, relevés AVANT | `kastenFortsetzen` **2** · `WOCHENPLAN_DICHTE_KEY` **3** · `uebersetzungenLaden` **3** · `zeilenOrdnen` **2** |
| ancres de porte relues | **52 vivantes, 0 morte, 0 composée** |
| horloge | **aucune injection** : la date du conteneur (13.10.2026) tombe dans KW42, la semaine peuplée. L'app a rendu `/plan/kw42-2026`. |
| densité du Wochenplan | posée à `detail` par `addInitScript` — écriture dans le **navigateur**, pas en base, pour que la mesure ne dépende pas de ce qu'un navigateur traîne |
| fautes de page | **0** sur les trois passes |

**L'instrument est le mien, par la route du harnais**, et la note le dit :
l'officiel refuse faute d'états de session, qui portent des jetons et ne
voyagent pas — c'est sa propre phrase de refus qui renvoie au harnais. Pour les
six écrans du portail, la route est écrite dans chaque ligne :
`?dev=ma&mid=dorian-hellmann`, **qui n'est pas une vraie session de salarié**.
Le brief a raison de préférer une vraie session ; l'écart est écrit, il n'est
pas comblé par un secret qui voyage.

## Ce que le juge officiel en dit

Les trois dossiers sont au format que `p5-juger-les-mesures.mjs` lit, et
jugés par lui :

- **portail** : « aucun constat : rien à remonter ».
- **master** : un seul A_LIRE — `datencenter.suche.volltext` n'est pas une
  ancre de porte du registre. C'est vrai, et c'est la **chaîne corrigée que la
  coordination m'a donnée** parce que celle du registre était creuse : le
  registre est en retard, je n'ai pas deviné.
- **einsatzleiter** : six A_LIRE, qui sont deux constats répétés —
  `wochenplan.karte` hors registre (c'est le **préalable** que la chaîne omet,
  voir plus bas) et un `ARRIVEE_AVEC_DES_PAS` sur `wochenplan-zelle-zusatz`,
  juste lui aussi : le pas joué est le préalable, pas un maillon de la chaîne,
  et le dossier le dit maintenant dans la donnée.

**Aucun verbe d'exécution n'a été cliqué, aucune des six ancres-panneaux non
plus, et l'abstention de `kontrolle-vorbereiten` est tenue.** Le juge le
vérifie mécaniquement sur chaque pas et ne relève rien.

---

## Les 21 prouvés

**einsatzleiter (7)** — `schicht-detail` (pas) · `wochenplan-zelle-zusatz`
(arrivée) · `unterkunft-entscheidung` (arrivée) · `unterkunft-uebersicht`
(pas) · `nk-register` (arrivée) · `josan-tiroir` (pas) · `assistent-heute`
(pas).

**master (11)** — `stammdaten-kombinationen` (arrivée) ·
`kraftstoff-verbrauch-woche` (pas) · `unterkunft-haeuser` (pas) ·
`datencenter-nachweis-paket` (arrivée) · `datencenter-blicke-suche` (pas, par
la chaîne corrigée) · `datencenter-zu-klaeren` (navigation) ·
`datencenter-dossiers` (navigation) · `datencenter-fiche` (navigation) ·
`qm-uebersicht` (arrivée) · `audit-mappe` (arrivée) · `bilanz-listen`
(arrivée).

**portail (3)** — `sakra-mappe` (arrivée) · `ln-unterwegs` (arrivée) ·
`ma-abweichung` (arrivée).

Trois remarques sur ces 21 :

- **`bilanz-listen` tombe bien en `OUVERTE_A_L_ARRIVEE`**, la forme que le
  brief annonçait, et sous master — le profil qui porte `BILANZ_PROFILE`.
- **`datencenter-fiche` est un PAS**, et la question que cette mesure avait
  posée est tranchée. Mon instrument l'avait d'abord classé
  `OUVERT_PAR_NAVIGATION` parce que l'adresse change
  (`/datencenter/dc-dok-<id>`), alors que M3 avait corrigé sa propre forme en
  « un PAS, non une navigation » : les deux lectures étaient vraies à la fois,
  et deux fenêtres honnêtes rendaient donc deux formes pour une même
  observation. La coordination a tranché au train 14 — **la forme compte le
  geste, jamais son effet**, parce que le geste est reproductible et l'adresse
  en découle. La ligne est reclassée en **pas**, avec `adresse_changee`.
- **`datencenter-blicke-suche` est prouvé par la chaîne corrigée**, et par elle
  seule : `datencenter.suche.stand` naît du bascule
  `datencenter.suche.volltext`. La correction de la coordination était juste.

## Les 20 non prouvés, par cause nommée

Jamais « échec » seul.

**`PORTE_PAS_NEE` — aucun maillon de la chaîne n'était jouable à l'arrivée
(13 écrans).** C'est la cause dominante, et elle dit presque toujours la même
chose : *la chaîne du registre commence à l'intérieur de quelque chose qui
n'est pas encore ouvert.* `baustellen-checkliste`, `import-vorschau`,
`nachweis-panel`, `nav-favoriten`, `nav-tasten`, `telefon-hochformat-474`,
`buero-kalender`, `lnw-vorbereitung`, `bericht-leser`, `lnw-bearbeiten`,
`pflichten-deckung`, `kraftstoff-meine-woche`, `kraftstoff-anfrage-motiv`,
`ma-dokument`.

**`ABSENTE_DU_DOM` après la chaîne jouée (3 écrans)** — `dokument-ansicht`,
`wochenplan-material` (avec l'état de la base en regard : le conteneur n'est
rendu que si `rows.length`), `assistent-befehl`.

**`COUVERTE` (1 écran)** — `nav-lupe` : un voile à l'arrivée. Ce n'est pas une
absence, et mon compte la verrait si elle était là : il n'y a rien à conclure
sur l'ancre.

**L'hôte n'est pas au menu du profil (2 écrans)** — `ln-postfach` et
`erfahrung-karte` sous einsatzleiter, voir `P3-PASSE-1-A-BLANC.md` §A.1.

**Et un cas qu'il faut lire à part** : `assistent-befehl` est compté non prouvé
**ici**, par la chaîne du registre (`assistent.faden`, un conteneur). Or il
**est** prouvé — au train 4, par la voie sûre : taper une phrase dont le verbe
est au catalogue. La conclusion n'est pas « l'écran ne s'ouvre pas », c'est
**la chaîne du registre ne décrit pas sa porte** : cette porte est une phrase,
pas un clic.

---

## Ce que ces trois passes apprennent sur le registre

Quatre constats, tous mesurés, qui valent plus que les 21 verdicts :

1. **La chaîne du registre omet parfois son préalable, et le préalable n'a
   aucune ancre.** Cinq écrans de la famille `plan` l'ont montré : leur chaîne
   commence dans une case ouverte, et le geste qui ouvre une case
   (`wochenplan.karte`) n'est pas une ancre de porte au registre. Le juge le
   signale six fois — à juste titre, et ce signalement **est** le constat.
2. **Une ancre de porte est souvent un conteneur**, et le geste est l'un de ses
   enfants (`assistent.reiter` → `assistent.reiter-heute`).
3. **Et la balise ne suffit pas à reconnaître un geste** : `wochenplan.karte`
   est un `<div>` au curseur pointeur, et c'est la case elle-même.
4. **Deux hôtes du registre ne sont pas des entrées de menu** pour le profil
   qu'on leur donne : `ln` sous einsatzleiter, `kalender` sous master.

Aucun de ces quatre n'est un défaut de l'app. Ce sont des écarts entre **ce que
le registre décrit** et **ce que l'écran offre** — exactement ce qu'une passe
d'écran est censée trouver.

---

# LE REJEU AU TRAIN 15 — 22 prouvés sur 42

Arbre **JOUÉ `beee16b74`** (ma fusion du socle `c0029a2b4`, train 15). Sol daté
avant chaque passe, `ok: true`, **codes lus sans redirection** : `--selbsttest`
onze cas → 0, garde de provenance → 0. 52 ancres vivantes, 0 morte. Marqueurs
barre ① : 2 · 3 · 3 · 2. Zéro faute de page sur les trois passes.

| passe | prouvés | formes |
|---|---|---|
| `einsatzleiter` | **8 sur 19** | 5 par le pas · 3 à l'arrivée · 1 abstention |
| `master` | **11 sur 17** | 3 par le pas · 3 par navigation · 5 à l'arrivée |
| portail | **3 sur 6** | 3 à l'arrivée |
| **total** | **22 sur 42** | **8 pas · 3 navigation · 11 arrivée** |

**Jugés par `p5-juger-les-mesures.mjs` : zéro DIVERGENT, zéro NON_VÉRIFIABLE
sur les trois.** Le portail ne rend aucun constat. Les A_LIRE restants disent
le retard du registre, pas une faute de mesure.

## Trois choses que ce rejeu a corrigées chez moi

**① Mon critère de départ a rendu un FAUX ROUGE.** Il lisait `portes[].anker`
et ne regardait `anker` que si `portes` était vide. Or la correction de
`datencenter-blicke-suche` a été posée **dans `anker`** tandis que `portes`
gardait l'ancienne chaîne : j'ai donc conclu « correction absente » sur un
registre qui la portait, et j'ai failli dire à la coordination que son train
était vide. C'est le miroir exact des deux faux verts que j'avais attrapés plus
tôt, et la même faute de fond — **tester une forme possible de la correction au
lieu de la chercher là où elle peut être.** Le critère lit désormais les deux,
plus les blocs de provenance.

**② Ma règle de forme testait le NOM de l'ancre, quand la doctrine dit de
tester l'ÉLÉMENT.** Mon crible comptait `.seg-` et `.reiter` comme des onglets.
Mesuré sur l'élément, comme la doctrine le demande (`role=tab`, `data-view`,
`a[href]`, la coque) : **seuls trois gestes sur onze sont des actes de
navigation** — `datencenter.blick.situationen`, `datencenter.blick.dossiers` et
`kraftstoff.reiter-verbrauch`, tous `role="tab"`. `unterkunft.seg-uebersicht`,
`unterkunft.seg-haeuser` et `assistent.reiter-heute` sont de simples `<button>`
sans rôle. Quatre lignes ont été reclassées depuis la mesure, et mes
navigations étaient gonflées de trois.

> Au passage, un petit constat d'interface : **la barre d'onglets de
> l'assistant ne porte pas `role="tab"`** sur ses boutons, contrairement aux
> `BlickTab` du Datencenter et au réglet du carburant. Ce n'est pas un écart de
> mesure, c'est une sémantique manquante.

**③ Le juge a trouvé un vrai défaut dans ma mesure, et j'ai mesuré plutôt que
relabelliser.** Il a rendu `PREUVE_VIDE` sur `wochenplan-zelle-zusatz` : ma
ligne disait « par le pas » sans nommer d'ancre née, parce que je relevais
l'état **après** le préalable. Mesuré à part, sur l'arrivée nue de l'hôte :
`wochenplan.zelle.zusatz.leer` vaut **0 à l'arrivée et 1 après le préalable**.
L'ancre naît donc du geste, la forme est juste, et la ligne porte maintenant la
mesure. Le défaut était le mien, pas celui de la forme.

## L'état réel des cinq corrections, mesuré

**2 posées structurellement sur 5**, et je le dis parce que le compte annoncé
était de cinq :

| correction | état au train 15 |
|---|---|
| `datencenter-blicke-suche` | ✔ `anker` porte `datencenter.suche.volltext` — mais `portes[].anker` garde l'ancienne chaîne : **le registre est incohérent avec lui-même** |
| famille `plan` | ✔ bloc `prealable` posé, nommant `div.wm-card[data-anker="wochenplan.karte"]`, avec ma mesure pour provenance |
| `buero-kalender` | ✘ `hote` vaut toujours `kalender` |
| `erfahrung-karte` | ✘ `hote` vaut toujours `ln`, sans mention de profil |
| `assistent-befehl` | ✘ **décrite, pas portée** : le bloc dit « la porte se dit en mots » et porte lui-même la mention « à porter au registre » ; la chaîne reste `assistent.faden` |

Et **`src/diagnose/schirme-nach-abbildung.json`, la table que le JUGE lit, n'a
pas bougé d'une ligne.** C'est pourquoi les A_LIRE sur `wochenplan.karte` et
`datencenter.suche.volltext` subsistent : ils mesurent l'écart entre le registre
de docs et la table de l'app, et non une ancre devinée.

Les deux hôtes non corrigés ont été joués **sur la décision de la coordination**
(`erfahrung-karte` sous master, `buero-kalender` sous `lohnmonat`), et chaque
ligne porte la mention que le registre est en retard.

## Et un gain net sur la cause dominante

Le préalable nommé a ouvert la famille des cases : `wochenplan-zelle-zusatz`
passe de non prouvé à **prouvé**. Mais la mesure dit aussi où s'arrête ce gain —
après l'ouverture de la case, `wochenplan.material.zeile`, `nw`, `nw-kasten`,
`schicht-detail` et `checkliste.schirm` valent encore **0** : ces panneaux
demandent **un pas de plus à l'intérieur de la case**, que leur chaîne ne nomme
pas non plus. Le préalable était la première marche, pas la seule.
