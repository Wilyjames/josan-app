# BALAYAGE FAMILLE (i) : LES ÉCRITURES NÉES D'UN MONTAGE

Généré le 2026-09-02 par scripts/v10/balayage/familie-i.mjs. 293
fichiers de production parcourus ; 117 blocs useEffect ou setInterval
lus, 0 perdus par le marcheur de parenthèses ; 6
blocs contenant au moins un marqueur d'écriture (sSet, spiegelSchreiben,
insert, upsert, update, delete, rpc, <x>Repository.<verbe d'écriture>),
dont 1 en toutes lettres dans le bloc et 5
au bout d'un appel (colonne « voie »).

AVERTISSEMENT : des CANDIDATS, pas des condamnés. Une écriture de montage
peut être légitime et voulue (réparation au chargement, version du
Service Worker, session). Pour chaque ligne, la question d'instruction
est : quel FAIT du monde justifie cette écriture, et « le composant
s'est monté » est-il ce fait ? Les précédents payés : n°302 (naviguer
écrivait « il a lu ») et n°307 (deux sessions se ré-écrivaient sans fin).

CE QUE CE RAPPORT NE VOIT PAS, dit sans détour : deux niveaux
d'indirection (`useEffect(a)` → `a()` → `b()` qui écrit) ; une fonction
qui écrit et vient d'un AUTRE fichier ; une écriture derrière un nom
calculé. Les bancs agenten-<territoire>-*.test.js et les tests en général
sont écartés du balayage : ils prouvent un défaut par `it.fails(...)` et
écrivent exprès ce qui est ici dénoncé. `0 perdus` est le
témoin de santé du parseur : s'il quitte zéro, l'instrument est devenu
aveugle quelque part et ce chiffre le dit.

| fichier | ligne | déclencheur | écritures vues | voie | taille du bloc |
|---|---|---|---|---|---|
| src/legacy/App.jsx | 531 | useEffect | sSet | directe | 5071 |
| src/legacy/App.jsx | 614 | useEffect | sSet | via conf2Geladen() | 7592 |
| src/legacy/App.jsx | 5683 | useEffect | spiegelSchreiben | via setMsgs() | 194 |
| src/legacy/App.jsx | 8662 | useEffect | spiegelSchreiben | via setDispoMsgs() | 342 |
| src/legacy/App.jsx | 9094 | useEffect | spiegelSchreiben | via setMsgs() | 468 |
| src/legacy/App.jsx | 10053 | useEffect | spiegelSchreiben | via setMsgs() | 224 |

---

<!-- SOUS LE TRAIT : écrit à la main, né dans la NUIT DU 02 AU 03.09.2026 (tick
     d'adaptation doc-BALAYAGE-FAMILIE-I). CE QUI L'A FAIT NAÎTRE : le rapport
     ne portait aucun verdict sur ses candidats et datait du monde d'AVANT les
     32 agents de mesure (245 défauts, 73 graves confirmés, K-1452..K-1524) et
     les 45 agents de réparation. AVERTISSEMENT DE MÉTHODE : familie-i.mjs
     RÉÉCRIT ce fichier en entier à chaque ronde (ronde.mjs l.201, tâche
     « balayage (i) ») ; tout ce qui suit disparaîtra au prochain lauf tant que
     le générateur n'aura pas appris à recopier ce qu'il trouve après ce trait.
     C'est un défaut de l'INSTRUMENT, nommé plus bas ; il se répare dans le
     .mjs, qui n'est pas la propriété de ce tick. -->

## La date de l'en-tête est celle de Greenwich (03.09.2026, nuit)

L'en-tête dit « Généré le 2026-09-02 ». Le générateur horodate en
`new Date().toISOString()`, c'est-à-dire en **UTC** : à 01h34 heure de la
maison, le 03.09, il écrit la veille. La date n'est donc pas figée dans le
fichier — elle est bien lue à l'horloge — mais à la mauvaise horloge. **Moment
vrai de la mesure ci-dessus : nuit du 02 au 03.09.2026**, sur le src tel qu'il
est après les 45 agents de réparation.

## Les six candidats, instruits sur pièces (lecture seule, aucun navigateur)

Les six vivent dans le MÊME fichier, `src/legacy/App.jsx` (10 543 lignes cette
nuit) : ce n'est pas six écrans, c'est un seul organe historique.

- **l.531 — le chargeur de boot, écriture DIRECTE.** `sSet("state:hinweise", S.hinweise)`.
  Triplement conditionnée : seulement si `planungRepository.listWeeks()` ne rend
  RIEN, **et** que `window.__SEED__` existe, **et** que la semence porte
  `weeks` + `hinweise` ; elle suit un `await persistAll(nd)`. C'est la reprise
  d'une semence importée, pas une écriture spontanée. Reste à prouver à
  l'écran : un boot SANS `window.__SEED__` ne doit rien écrire du tout.
- **l.614 — la synchronisation temps réel, via `conf2Geladen()`.** L'effet sort
  immédiatement hors mode équipe et en démo (`if(!istTeamModus()||DEMO)return;`) ;
  le fait du monde n'est pas « le composant s'est monté » mais « une
  notification distante est arrivée ». Candidat le plus probablement légitime.
- **l.5683, l.8662, l.9094, l.10053 — les messages, via `setMsgs()` /
  `setDispoMsgs()`.** Quatre blocs courts (194 à 468 caractères) qui miroitent
  des messages par `spiegelSchreiben`. La question à leur poser est celle du
  n°302 (naviguer marquait « lu ») : **un montage y vaut-il « l'utilisateur a
  vu » ?** Aucun des quatre ne se juge sans écran.

<!-- Note née le 03.09.2026 : un en-tête qui raconte un état disparu se met à
     jour, il ne s'efface pas. docs/TEST-ULTIME/RETEST-QUEUE.md (P3, 27.08)
     nomme encore « legacy/App.jsx l.519 » et « 1 candidat ». Le bloc n'a pas
     changé, le fichier a grossi : le boot est à 531, et l'instrument, devenu
     capable de suivre UN appel, en voit 6 au lieu d'1. -->

**Ce qui a bougé depuis le 27.08** : la queue de retest (P3) dit encore
« l.519 » et « 1 candidat ». Lire **l.531** et **6 candidats (1 directe,
5 au bout d'un appel)** — la ligne a glissé, et l'instrument voit plus loin.

## L'angle mort des déclencheurs, mesuré et non supposé (03.09.2026)

Le balayage n'écoute que `useEffect(` et `setInterval(`. Rejoué cette nuit
avec `setTimeout(`, `useLayoutEffect(` et `queueMicrotask(` à la place :
**29 blocs lus, 0 perdu, 0 candidat**. L'angle mort est réel mais **VIDE**
aujourd'hui (`useLayoutEffect` n'existe nulle part dans src, mesuré). Sans
conséquence non plus : src ne contient **aucun `.ts` ni `.tsx`** (mesuré, 0
fichier), alors que le marcheur ne ramasse que `.js` et `.jsx`.

## Les faits de la nuit, et ce qu'ils changent pour cette famille

- **245 défauts** rapportés par 32 agents de mesure (144 agents avec les
  refutateurs), **112 graves**, **73 graves CONFIRMÉS** — registre
  **K-1452..K-1524**, bilan `docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md`.
  Le **dossier des règles K-1525..K-1542 est CLOS** : Wilfrid a retenu toutes
  les recommandations (décisions Q22..Q30 comprises). Puis **45 agents de
  réparation** ont réparé la quasi-totalité — listes
  `docs/AUTOPILOT/V10/INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json` et `-2.json`.
- **Lire un bilan vitest sans se tromper de rouge** : les bancs des agents
  s'appellent `src/**/__tests__/agenten-<territoire>-*.test.js` et prouvent un
  défaut par `it.fails(...)` — le test PASSE tant que le défaut vit et se
  retourne en `it(...)` à la réparation. Un « expected fail » **n'est pas un
  rouge**. La suite fait ~770 fichiers / ~10 700 tests et dure **6 à 10
  minutes** : un timeout taré sur deux minutes ment sur l'application.
  Vérifié cette nuit : **aucun banc du dépôt ne lit ce rapport** (aucun test ne
  cite `BALAYAGE-FAMILIE`), donc rien ici ne peut rougir la Porte.
- **La chasse voisine, n°158** (`src/__tests__/n158-kein-akt-ohne-spur.test.js`)
  couvre désormais **TOUS les repositories**, avec une liste `BEKANNT`. Les deux
  familles se croisent exactement ici : une écriture née d'un montage est une
  écriture que personne n'a demandée — et son Verlauf ne pourra nommer aucun
  auteur. Les six candidats écrivent hors Verlauf ; c'est cohérent avec un boot
  ou un miroir de messages, jamais avec un ACTE.
- **Deux migrations posées le 02.09** — `20260902180000` (droit d'écrire
  `state:verwaltung`) et `20260902190000` (l'Einsatzleitung lit la paie) ;
  **garde des migrations à 53** ; une migration nommée s'applique par
  `scripts/v10/balayage/migration-anwenden.mjs`. Elles élargissent le terrain de
  cette famille (les marqueurs `.insert(` / `.upsert(` / `.rpc(` peuvent viser
  `state:verwaltung`) : le balayage rejoué cette nuit n'en voit **aucun** dans
  un montage.

## Ce qui reste ouvert — ne se juge pas d'ici

1. **Le verdict des six exige un écran** : un boot sans `window.__SEED__` qui
   n'écrit rien (l.531) ; quatre miroirs de messages qui ne marquent pas « vu »
   au seul montage (l.5683, 8662, 9094, 10053). Sans navigateur, aucun de ces
   faits ne se prouve.
2. **Le générateur horodate en UTC** — une date lue à l'horloge locale
   réparerait l'en-tête. Le .mjs n'appartient pas à ce tick.
3. **Le générateur écrase ce fichier en entier** à chaque ronde : ce qui est
   sous le trait est perdu au prochain lauf. Répare : recopier ce qui suit le
   séparateur, pour que le rapport soit annoté et non repeint.
4. **Deux niveaux d'indirection, l'autre fichier, le nom calculé** restent
   invisibles (l'en-tête le dit) et aucun chiffre ne les borne : il y faudrait
   un balayage qui suive le graphe des appels.
5. **`docs/TEST-ULTIME/RETEST-QUEUE.md` (P3) porte encore « l.519 » et
   « 1 candidat »** — mise à jour due par qui possède ce fichier.
