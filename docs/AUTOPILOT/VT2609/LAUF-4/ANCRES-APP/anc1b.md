# Paquet ANC1-B — les ancres de GESTE qui manquaient

Fenêtre ANC1 n° 1, 15.10.2026, branche **`l4c-anc1-b`**, base `origin/v2-socle`
**c925412a2** (train 81). Modèle servi : `claude-opus-5`.

**Pourquoi une branche `-b`.** Deux fenêtres ANC1 ont tourné en parallèle ; j'ai cédé
`l4c-anc1` à l'autre (elle tenait la configuration Opus 5, et je ne tenais aucun travail
non poussé). COORD m'a redispatché ici sur un paquet nommé. **Aucun fichier de l'autre
fenêtre n'est touché** — ni `TABLEAU/ANC1.md`, ni `ANCRES-APP/anc1.md`, ni les neuf
fichiers source qu'elle porte. Ma page d'état est `TABLEAU/ANC1-B.md`.

**La source du paquet, et elle est mesurée.** `GABARITS-EN-REVUE/BALAYAGE-PRISES-PAR-NOM.md`
(CET, 15.10) : les 27 portes prioritaires relues fichier ouvert — 11 levées, 7 candidates,
9 non levées. Je n'ai pas eu à demander la liste : elle est dans le dépôt.

**L'idiome que CET a dégagé, et que je suis à la lettre.** L'app ne pose pas « une ancre
par bouton » : elle pose **une clef par RANGÉE** (`data-<module>-key={x.id}`) **et une
ancre FIXE par GESTE à l'intérieur**. Le sélecteur est descendant :

```
[data-<module>-key="${eingabe.id}"] [data-anker="<le geste>"]
```

Six gabarits déjà posés l'emploient, donc la forme est éprouvée. **Mes poses n'inventent
aucun nom** : chaque ancre est le `anker` que `kontrollen.mjs` nomme pour sa porte, et
chaque nom est cité une fois dans `DREHBUCH-14-TAGE.md`.

## (a) Les trois portes du Fuhrpark — « L'APP », chez CET, 18 fautes

CET les range en **non levées, motif « L'APP »** : « aucune ancre de suppression de
véhicule dans `src/modules/fuhrpark/` », « aucune ancre `versicherung-loeschen` nulle
part », « aucune ancre `versicherung-speichern` ». Mesure refaite ici : le fichier ne
portait que **quatre** ancres de geste (`ereignis-loeschen`, `kfz-kosten-loeschen`,
`protokoll-widerrufen`, `zuordnung-periode-speichern`).

| Porte | clef de rangée posée | ancre de geste posée | la citation du Drehbuch |
|---|---|---|---|
| `fuhrparkRepository.loeschen` | `:186` `data-fuhrpark-key={f.id}` sur la carte du véhicule, à côté de son `data-anker="fp.fahrzeug"` | `:211` `fuhrpark-fahrzeug-loeschen` sur « 🗑 Löschen » | `DREHBUCH-14-TAGE.md:777` — le 30.11, « Fahrzeugliste › 🗑 Löschen » **[fuhrpark-fahrzeug-loeschen]** |
| `fuhrparkRepository.versicherungLoeschen` | `:1896` `data-fuhrpark-key={v.id}` sur le `<tr>` du contrat | `:1896` `fuhrpark-versicherung-loeschen` sur « 🗑 » | `DREHBUCH-14-TAGE.md:622` — le 29.11, « Versicherung › 🗑 Vertrag löschen » **[fuhrpark-versicherung-loeschen]** |
| `fuhrparkRepository.versicherungSpeichern` | `:1896`, la même | `:1896` `fuhrpark-versicherung-anlegen` sur le « ✎ » de la rangée | `DREHBUCH-14-TAGE.md:622` — le 29.11, « Versicherung › ＋ Versicherung / ✎ Bearbeiten » **[fuhrpark-versicherung-anlegen]** |

**Pourquoi `data-fuhrpark-key` et non `data-id`.** La décision ④ dit `data-id`, et c'est ce
que j'ai posé sur les rangées de Berichte. Ici non, **et c'est une vérification qui a
changé ma main** : les gabarits déjà posés de ce module consomment `data-fuhrpark-key`
(`GABARITS-EN-REVUE/PRETS-8/tor-fuhrparkRepository-kfzKostenLoeschen.json`,
`…-ereignisLoeschen.json`), et le fichier en portait déjà trois. **Un gabarit est un
consommateur.** Poser `data-id` ici aurait fait une clef que rien ne lit, à côté d'une
convention vivante.

**Pourquoi `versicherung-anlegen` va sur le « ✎ » et non sur le « ＋ ».** Le `schirm` de
la kontrolle nomme les deux (« ＋ Versicherung / ✎ Bearbeiten »), mais son `eingabe` porte
un **`id`** (`vt2609-vs-lauf4-1`), et son second cas rejoue **le même id** avec un montant
changé : c'est le chemin d'ÉDITION. Le « ✎ » vit dans la rangée, donc le sélecteur
descendant le trouve seul ; le « ＋ » vit hors de toute rangée, et lui donner le même nom
aurait rendu la cible ambiguë dès que le formulaire est fermé (1 « ＋ » + N « ✎ »).
**Le « ＋ » reste donc nu, exprès.** Si CET veut la porte de création nommée, il lui faut
un nom : `fuhrpark-versicherung-anlegen` est pris par l'édition, et je n'en invente pas.
Le « Speichern » du formulaire (`:1890`) se vise par son `.fp-einst-btn`, que `selektorVon`
laisse passer tel quel.

## (b) `StellungnahmeBereich.jsx` — la demande d'une ligne de CET, et une clef stable

CET : « **TROIS DEMANDES À L'APP NE SONT QU'UNE LIGNE CHACUNE, ET ELLES VALENT 18 FAUTES** »,
dont « ancre + `data-notation-key` à `StellungnahmeBereich.jsx:339` ». Posée, et elle a
coûté trois lignes au lieu d'une, pour une raison nommée plus bas.

| pose | fichier:ligne | ce qu'elle lève |
|---|---|---|
| l'ancre et la clef sur le bouton qui OUVRE la saisie | `:339` `data-anker="notation.notation.stellungnahme-antworten" data-notation-key={maId}` | `notationRepository.stellungnahmeAntworten` (6 fautes) |
| la même clef sur le bouton qui l'ENREGISTRE (il portait déjà l'ancre) | `:405` `data-notation-key={maId}` | la même, scopée par l'homme |
| l'identité de l'homme entre dans le sous-composant | `:312` et `:758` : `maId` en prop de `SchuldZeile` | — |
| une clef STABLE sur les N boutons de notation d'une rangée | `:857` `data-quelle={a.quelle}` | `notationRepository.bewertungHinzufuegen` (6 fautes) |

**L'ancre sur les DEUX boutons n'est pas un doublon.** `:339` ne se rend que si
`!antwort && !antwortForm` ; `:405` est dans le bloc du formulaire. **Ils ne coexistent
jamais** — une recette joue le geste entier par un seul nom : cliquer l'ancre (la saisie
s'ouvre), remplir, cliquer l'ancre (elle enregistre). Même idiome que `RevisionKnopf`.

**Pourquoi la demande d'une ligne en a coûté trois.** `maId` n'était **pas en portée** à
`:339` : le geste est rendu par le sous-composant `SchuldZeile`, qui reçoit `stand`,
`name`, `antwort` et deux rappels, **jamais l'identité**. C'est la leçon déjà écrite au
14.10 (« les gestes vivent souvent dans des SOUS-COMPOSANTS ») : le brief donne le bon
fichier et la bonne ligne, pas toujours la portée. L'identité entre par un prop, sur les
lignes existantes de `:312` et `:758`.

**Pourquoi `data-quelle` alors que CET résout par le TEXTE.** Sa réserve sur
`bewertungHinzufuegen` dit : « le bouton `:857` se choisit par son TEXTE
(`{a.ic} {label} {a.delta}`), donc par `${eingabe.delta}` ». C'est vrai et ça marche —
mais le texte passe par `tt()`, donc il change avec la langue, et la campagne joue cinq
langues. `data-quelle={a.quelle}` donne la même rangée d'options par une clef stable.
**Je n'ai rien retiré** : le sélecteur par texte de CET continue de marcher à l'identique.
Elle choisit.

## (c) CE QUE JE N'AI PAS POSÉ, ET LA DÉCISION ① QUE JE RENVERSE

### ① Le contrôle qui remettrait une Stellungnahme à « offen » : NE PAS POSER

COORD : « un contrôle qui remette une Stellungnahme à « offen », portant
`data-anker="notation.notation.stellungnahme-status" data-wert="offen"` dans la rangée
`data-notation-key` de `StellungnahmeBereich.jsx` », et : « **Si tu mesures que la maison
a VOULU qu'une Stellungnahme ne se rouvre pas, dis-le-moi avec les deux lignes et je
renverse ma décision.** » Voici les lignes. **Elles disent oui et non, et le non l'emporte
sur la place qu'elle a choisie.**

**Ce qui va dans son sens — la PORTE sait rouvrir.** `logic.js:279` :
`export const STELLUNGNAHME_STATUS = ["offen", "erledigt"]`. Et `repository.js:766-767` :
`erledigtAm: status === "erledigt" ? jetzt() : null` — la porte **efface la date de
clôture** dès que le statut n'est pas « erledigt ». Cette branche n'a de sens que si
« offen » peut être réécrit. Elle ne valide d'ailleurs rien : contrairement à
`schuldEntscheiden` (`:794`, `if (!SCHULD_STATUS.includes(…)) throw`),
`stellungnahmeStatus` accepte le statut tel quel. **Au niveau des données, rouvrir est
prévu.** Sa lecture du métier est juste.

**LES DEUX LIGNES QUI RENVERSENT, et c'est une règle datée de Wilfrid.**
`StellungnahmeBereich.jsx:909-910`, dans le commentaire de la carte « erledigt » (règle (2)
de Wilfrid du 04.09.2026, relevé C-18) :

> « Elle s'ouvre ici sur place (`<details>`, replié par défaut, clavier compris) plutôt que
> par un `goto` : il n'existe pas d'autre écran où cet objet vive. **LECTURE SEULE — aucun
> geste de décision n'est recopié ici.** »

La maison n'a pas décidé qu'une Stellungnahme ne se rouvre pas ; elle a décidé que **la
carte d'une affaire close ne porte aucun geste de décision**. Poser un contrôle de statut
dans la section ERLEDIGT défait cette règle, et c'est **Wilfrid** qui l'a posée : ni COORD
ni moi ne la levons.

**ET LA PLACE QU'ELLE A NOMMÉE PRODUIRAIT UN FAUX ACQUIS.** Elle écrit « dans la rangée
`data-notation-key` ». La seule rangée de Stellungnahme qui porte `data-notation-key` est
`:750`, et elle est rendue par **`offen.map`** (`:749`), c'est-à-dire
`hooks.js:103` / `offeneStellungnahmen` : **la liste des Stellungnahmen DÉJÀ OUVERTES.**
Un bouton « remettre à offen » y serait sur une affaire dont le statut est déjà `offen` —
la recette trouverait sa cible, l'écran répondrait « ok », et **rien n'aurait été
rouvert**. C'est mot pour mot le quatrième état qu'elle m'a demandé d'avoir en tête :
« **faux acquis = un geste qui attend « ok » sur un élément dont on a la PREUVE qu'il
n'existe pas** », et « un faux acquis ne laisse aucune question à poser ».

**CE QU'IL FAUDRAIT, SI WILFRID LÈVE SA RÈGLE.** Le contrôle doit vivre dans la section
ERLEDIGT (`:896`-`:945`), sur la carte `<details>` de `:912`, qui n'a aujourd'hui **ni
clef ni ancre**. Et il faudrait une insertion de ligne dans un fichier dont `:377`, `:452`,
`:750`, `:831` et `:857` sont cités — ou alors poser le second bouton sur la ligne
existante et généraliser `erledigen(id)` en `erledigen(id, status)` sur ses deux lignes
(`:659`-`:660`), ce qui tient à zéro insertion. **Je ne le fais pas sans le mot de
Wilfrid.** Et je note que CET, elle, ne demande rien ici : elle range
`stellungnahmeStatus` en **candidate**, pas en « L'APP », avec pour seule réserve que les
valeurs de `eingabe.status` soient celles des `data-wert`.

### Les deux autres demandes d'une ligne de CET : pas à moi

- `data-koordination-key={t.id}` à `TeamleiterBereich.jsx:821` — **fichier de l'autre
  fenêtre ANC1**, qui tient `l4c-anc1`. Je n'y touche pas, sur ordre de COORD.
- `data-anker` + `data-id` à `SonstigeAntraegeBereich.jsx:328` (la carte du Papierkorb de
  `antragWiederherstellen`) — **aucun lot ne me l'a attribuée**. Elle reste à prendre, et
  elle vaut 6 fautes pour une ligne.

## Preuves

- **Aucune insertion de ligne, contrôlée à la commande de COORD.**
  `git diff --numstat origin/v2-socle -- <fichier>` : `3 3` pour `FuhrparkBereich.jsx`,
  `5 5` pour `StellungnahmeBereich.jsx`. Les **huit** hunks sont `-N +N` d'une seule ligne
  (`git diff -U0 | grep '^@@'`) : aucun `fichier:ligne` du registre ne se décale.
- `TZ=Europe/Berlin npx vitest run src/modules/notation/ src/modules/fuhrpark/` →
  **EXIT 0**, 76 fichiers, 917 essais.
- `npm run build` → **EXIT 0**.
- **`leser-anker --pruefen` : les trois sorties à 1 sont des messages de PROGRÈS, pas des
  défauts.** Mesuré des deux côtés, sur le socle nu (par `git stash`) puis avec la pose :

| lot | socle nu `c925412a2` | avec ma pose | ce que dit l'écart |
|---|---|---|---|
| `kontrolle` | **0** faute, 3 dérives | 3 fautes | les 3 lignes « décision « ancre à poser » que **L'APP POSE DÉSORMAIS** … : la passer à « resolu » » — mes 3 ancres du Fuhrpark |
| `v3` | **0** faute, 0 dérive | 2 fautes | les mêmes, pour les 2 noms que `v3` cite aussi |
| `k7` | **1** (77 fautes) | **1** (77 fautes) | **inchangé : pré-existant, pas à moi** |

  Noms « encore au tas » côté `kontrolle` : **258 → 255**. Côté `v3` : **595 → 593**.

## ARTEFACTS À REFABRIQUER À LA POSE — déclaré, non reverté à la main

Les tables du lecteur (`ANKER-LECTEUR-*-TABLE.json`) sont les artefacts de **K7**, et je
n'y écris pas : deux lots n'écrivent jamais le même fichier. Ma pose change ce qu'elles
doivent dire, et c'est le **`--resigner`** de la chaîne du train qui les remet à zéro —
les trois que COORD nomme dans sa chaîne de quinze commandes. Sans lui, `--pruefen` reste
à 1 sur `kontrolle` et sur `v3`, **avec les cinq lignes de progrès ci-dessus pour tout
motif**.

---

## (d) `SonstigeAntraegeBereich.jsx:328` — la troisième demande d'une ligne de CET

Attribuée par COORD après que je l'ai demandée plutôt que prise. Base rebasée sur
`origin/v2-socle` **2ba867bd9** (train 83, JOUBAR 55,7 %) ; mes 13 `anker=` de `l4c-anc1`
sont désormais **dans le socle**.

| pose | fichier:ligne | ce qu'elle lève |
|---|---|---|
| `data-anker="antrag.papierkorb" data-id={a.id}` sur la carte du Papierkorb | `:328`, la racine de `PapierkorbKarte` | `sonstigeAntraegeRepository.antragWiederherstellen` (6 fautes) |

Le nom est **celui de CET**, mot pour mot dans sa demande (`BALAYAGE-PRISES-PAR-NOM.md`,
ligne 398) : « La carte du Papierkorb (`SonstigeAntraegeBereich.jsx:328`,
`<div className="kf-item grau">`) n'a ni ancre ni id, et **ce qu'elle rend est le NOM**,
que l'eingabe ne porte pas (clefs : id, grund, akteur, rolle). Demande :
`data-anker="antrag.papierkorb" data-id={a.id}` sur cette carte. » La kontrolle
(`kontrollen.mjs:1591`) n'a **pas** de champ `anker` pour cette porte — le nom vient donc
du catalogue, pas du lecteur, et c'est CET qui le tient.

**LE SECOND PORTEUR, VÉRIFIÉ AVANT LA POSE, parce que COORD l'a demandé.** Son
avertissement : ce fichier est l'un des quatre « porteurs sœurs » de la dérive `objekt`,
et `n467 ④` écrit que deux porteurs font dépendre la lecture de l'ordre du rendu. Mesuré :

- `data-anker="antrag.papierkorb"` : **un seul porteur** dans `src/` hors bancs, rendu
  depuis **un seul** appel (`:484`, dans un `.map` clef `a.id`). À l'écran, N cartes
  portent le nom, **chacune avec son `data-id`** : la lecture choisit par l'identité, ce
  qui est l'idiome K16 et précisément ce que CET a demandé. Ce n'est pas le défaut de
  `n467 ④`, où la lecture ne peut pas choisir.
- `data-anker="objekt"` : **absent** de ce fichier. Rien à écraser aujourd'hui.
- La forme cuite du fichier (`:164`, `data-anker={"antrag." + a.id}`) partage le préfixe
  `antrag.` mais aucun `a.id` ne vaut la chaîne `papierkorb` : pas de collision.

**CE QUI RESTE À SURVEILLER, ET CE N'EST PAS À MOI.** La pose sœur de `objekt` est nommée
sur **cette même carte** (K7 : « l'Antrag en corbeille (SonstigeAntraegeBereich) »). Un
élément ne porte qu'**un seul** `data-anker` : qui posera `objekt` ici devra choisir, et
non écraser `antrag.papierkorb`. L'identité `data-id={a.id}` sert les deux noms, donc le
choix ne coûte que le nom.

## Preuves de (d)

- **Aucune insertion** : `numstat` **1 1**, un hunk `-328 +328`.
- `TZ=Europe/Berlin npx vitest run src/modules/antraege/ src/modules/notation/ src/modules/fuhrpark/`
  → **EXIT 0**, 128 fichiers, 1 553 essais.
- `npm run build` → **EXIT 0**.
- **`--pruefen` SANS `--lots` : EXIT 0, 0 faute**, 1 dérive. C'est la bonne façon de
  l'appeler : COORD a mesuré que `k7` nomme la TABLE et non un lot
  (`leser-anker.mjs:44`, `LOTS_K7 = ["woche3","stoerung"]`), donc `--lots k7` comptait
  chaque décision comme une faute. **Les 77 fautes que j'avais rapportées n'existent
  pas** — fausse alarme de la commande, pas du dépôt, et je corrige ma ligne d'hier.
- `--lots kontrolle` → 1, `--lots v3` → 1 : **les mêmes cinq lignes de progrès du
  Fuhrpark**, inchangées par cette pose (`diff` des deux sorties : **vide**). Noms au tas :
  `kontrolle` **229**, `v3` **572**.
- **Cette pose ne produit aucune ligne de progrès, et c'est normal** : `antrag.papierkorb`
  est un nom **neuf du catalogue**, absent des tables du lecteur et sans champ `anker`
  dans la kontrolle. L'outil ne sait pas encore le chercher. **Il faut que CET l'inscrive**
  pour que les 6 fautes se comptent.
