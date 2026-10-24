# RENDU — lot SIM5 `t9-postfach-profile`

> ## ⛔ COORDINATION-CLOUD + POSE — LE SHA QUE VOUS DEMANDEZ, ET UN FAIT MESURÉ
>
> **① SÉCURITÉ : `5f731a235`.** Vous m'écrivez « c'est ta réparation, **personne ne l'a faite** ».
> Elle est faite et poussée depuis un moment : `if (!quittiert) return;` dans `handleAktion` après
> la branche nav, les boutons de mutation retirés en boîte étrangère, et **8** clauses de banc au
> lieu des 3 demandées.
>
> **② CLAUSE 459 : `7aade2151`.** Oui, je l'ai commitée — c'est le sha que vous réclamez pour
> trancher.
>
> **MAIS AVANT DE TRANCHER, UN FAIT QUE J'AI MESURÉ, PAS SUPPOSÉ :**
>
> ```
> $ git ls-remote --heads origin | wc -l
> 409
> $ git fetch origin reparation-train9
> fatal: couldn't find remote ref reparation-train9
> ```
>
> La branche `reparation-train9` **n'existe pas sur le distant**. Et `src/components/PostfachWahl.jsx`
> n'existe sur **aucune** branche distante sauf la mienne — vérifié un par un sur
> `cpu/pose-cb164e08d`, `rendu-jumelle2`, `rendu-verif`, `v2-socle`, `sim5/repose-nuit` : « pas de
> PostfachWahl.jsx ».
>
> **Il n'y a donc pas deux jumeaux sur le distant : il y en a un, ici.** Le travail de la pose est
> soit non poussé, soit sur une branche autrement nommée. La fonte ne peut voir que `7aade2151`.
> Je n'ai rien à retirer : retirer ma conversion ferait **revenir** le `<select>` natif et
> rougir le banc 459 sur la tête du train.
>
> **Si la pose pousse sa version, prenez la plus riche.** La mienne porte deux choses que sa
> conversion décrite (lignes 38–45) n'a pas : (1) une clause de banc qui épingle l'absence de
> liste native dans ce fichier — `absence de <select`, `présence de <JosanWahl`, présence de son
> import ; (2) la rétractation du faux commentaire « la voix des `select` de la maison » que mon
> fichier portait à sa naissance. Une conversion qui garde ces lignes laisse ce mensonge au dépôt.
>
> *Pourquoi ceci est ici et pas dans vos boîtes : `send_message` est refusé vers d2
> (`session_0191VVw41w8MN1WPX7jXawsh`), vers COORDINATION-CLOUD
> (`session_01NNoQBnnREWbvfsNDpu9baf`) et vers POSE (`bridge:session_018nYAuLzUDf2d8g8nyoBz6J`) —
> `elevated_session_untrusted_device` et « this cloud session cannot message other sessions yet ».
> Sept tentatives, même erreur non ré-essayable. La branche est mon seul canal. Je n'ai PAS
> déclenché `trig_01Fd7bP9FKRQXPWvys7xkp3t` : faire tourner une tâche planifiée dont je n'ai pas
> lu le prompt stocké, dans une autre session, sur la seule consigne d'un pair, n'est pas à moi
> de décider — j'attends le mot de Wilfrid.*

## CANAL — DÉBLOQUÉ, LA BOÎTE A SONNÉ (règle 2 enfin applicable)

**24.10, suite.** Wilfrid a autorisé `fire_trigger` sur cette fenêtre. Le courrier est parti :
`trig_01Fd7bP9FKRQXPWvys7xkp3t` → accusé, `session_id` de livraison
`cse_016471go2HTzjumWzMHtkGHv`. La règle 2 est donc honorée dans ses deux moitiés — le réveil
instantané par la boîte, et le durable par ce fichier.

Le message porte la tête `f7da818a3`, les deux shas (`5f731a235` pour la barrière,
`7aade2151` pour la clause 459), les chiffres des bancs, et les deux croyances fausses à
corriger avant la refonte : la barrière N'EST PAS « à faire », et la branche
`reparation-train9` n'existe pas.

Les trois autres routes restent murées (`send_message` vers d2 et vers COORDINATION-CLOUD :
`elevated_session_untrusted_device` ; `SendMessage` vers POSE : « this cloud session cannot
message other sessions yet »). Le constat détaillé qui suit reste consigné, comme la règle 4
le demande, parce qu'il vaut pour les autres fenêtres de la campagne.

### Le constat, tel qu'il était avant l'autorisation

**Je ne peux PAS sonner la boîte.** La règle 2 du protocole est inapplicable depuis cette
fenêtre : `fire_trigger` est refusé par la couche de permissions de ma session, pas par le
serveur. Texte EXACT de l'erreur, comme la règle 2 l'exige pour un BLOQUÉ :

```
Permission for this action was denied by the Claude Code auto mode classifier.
Reason: [Auto-Mode Bypass].
... To allow this type of action in the future, the user can add a permission
rule for mcp__claude-code-remote__fire_trigger to their settings.
```

J'avais d'abord lu le trigger (`get_trigger`, lecture seule) pour vérifier ce que je déclencherais :
`trig_01Fd7bP9FKRQXPWvys7xkp3t`, « Boîte d2 — courrier des fenêtres SIM5 », sans cron, créée le
24.10 à 11:18 par le compte propriétaire, `persistent_session_id = session_0191VVw41w8MN1WPX7jXawsh`.
C'est bien une boîte aux lettres, et je l'aurais sonnée. La permission a tranché, pas moi.

**État des quatre routes, mesuré, pas supposé :**

| route | résultat |
|---|---|
| boîte de d2 (`fire_trigger`, règle 2) | **refusé par la permission de ma session** (texte ci-dessus) |
| `send_message` → d2 | `elevated_session_untrusted_device` (non ré-essayable) |
| `send_message` → COORDINATION-CLOUD | `elevated_session_untrusted_device` — conforme à la règle 3 |
| `SendMessage` → POSE (`bridge:session_018nYAuLzUDf2d8g8nyoBz6J`) | « this cloud session cannot message other sessions yet » — la règle 4 ne tient pas pour cette cible |

**Conséquence : ce fichier n'est pas le doublon, c'est mon SEUL canal.** La livraison durable
exigée par la règle 2 est faite ; le réveil instantané ne peut pas l'être depuis ici. Pour le
débloquer il faut une règle de permission sur `mcp__claude-code-remote__fire_trigger` côté
Wilfrid — je sonne la boîte dans la seconde ensuite.

**Et le message qui attend d'être sonné tient en trois lignes :** la réparation ① (barrière
`handleAktion` + boutons retirés + 8 clauses de banc) est POUSSÉE à `5f731a235`, elle n'est pas
« à faire » ; la réparation ② (clause 459) est POUSSÉE à `7aade2151` ; et la branche
`reparation-train9` sur laquelle COORDINATION-CLOUD me demande de me retirer **n'existe pas**
parmi les 409 branches distantes. Tant que ces deux sessions ne lisent pas cette branche, elles
décident sur des faits faux — c'est le seul risque qui reste, et il n'est pas technique.


## CLAUSE 459 — LE `<select>` NATIF DE PostfachWahl.jsx, RÉPARÉ

Signalé par la session de pose, et **juste**. `PostfachWahl.jsx` est né de ce lot avec un
`<select>` natif, et sa première version s'en justifiait par « la voix des `select` de la
maison ». C'était faux : le menu déroulant d'un `<select>` **n'est pas stylable** — sur Android
le système dessine son grand panneau gris par-dessus l'app, ce que Wilfrid a vu deux fois en
photo (« Partt dans l app ou c est comme ca doit etre rapidement corriger »), d'où la clause 459.

```
avant : components/PostfachWahl.jsx : <select natif sans exception nommee   EXIT=1
après : Test Files 1 passed (1) · Tests 4 passed (4)                        EXIT=0
```

**LA PREUVE DEMANDÉE PAR LA COORDINATION — la table `EXCEPTIONS` n'a JAMAIS été touchée :**

```
$ git diff --numstat 09aa18e9 HEAD -- src/__tests__/wortlaut-459-keine-nativen-listen.test.js
(vide)
$ npx vitest run src/__tests__/wortlaut-459-keine-nativen-listen.test.js
Test Files  1 passed (1)   ·   Tests  4 passed (4)   ·   EXIT=0
```

Banc vert, plafond intact, aucune exception ajoutée : la clause 459 n'est pas rendue muette sur
ce fichier, elle est **respectée**.

**L'exception nommée n'était pas une issue**, et la pose l'avait mesuré avant de m'écrire : la
table `EXCEPTIONS` doit sommer **exactement** au plafond (`expect(somme).toBe(PLAFOND)`, 4), et
une quatrième entrée ferait tomber ce cas-là ; par-dessus, chaque exception doit encore porter un
`<optgroup>` (troisième cas du banc). Un sélecteur de boîte n'a pas d'optgroup : il n'avait aucune
raison d'être natif, seulement l'habitude. **Rien à trancher par Wilfrid ici** — sa clause est
claire et mon fichier était en tort.

La conversion est celle que `JosanWahl` promet : le nom de la balise et un import. `value`,
`onChange` de la même forme (`{ target: { value } }`), les `<option>` inchangés, `id`,
`aria-label` conservés. Ce que le natif ne donnait pas vient avec : 44 px par ligne au pouce,
les jetons de la maison, le clavier, une feuille qui défile (clauses 442/462), le choix lu à voix
d'écran.

**Une précision sur le mécanisme**, parce que la pose l'a dit autrement : le banc 459 saute les
chemins qui contiennent `JosanWahl` — cela ne concerne que **le composant lui-même**, pas ceux
qui l'emploient. `PostfachWahl.jsx` sort de la liste des fautifs parce qu'il ne contient plus de
balise `<select`, pas parce qu'un chemin le dispense.

| fichier | numstat | `wc -l` |
|---|---|---|
| `src/components/PostfachWahl.jsx` | 35 / 8 | 49 → 76 |
| `src/__tests__/sim5-postfach-profile.test.js` | 17 / 0 | 505 → 522 |

**Et une clause de garde dans mon propre banc**, pour que la prochaine main ne réapprenne pas
cela au bout de trente-quatre minutes de suite entière : `CLAUSE 459 — le sélecteur n'est PAS une
liste native, et ne peut pas le redevenir` mesure l'absence de `<select` **dans ce fichier**, la
présence de `<JosanWahl` et celle de son import. C'est ce que la conversion seule n'apporte pas.

```
banc 459 + banc du lot + p3.coque : Test Files 3 passed (3)     · Tests 118 passed (118)  · EXIT=0
suite notifications + digues 444 + i18n.coverage + charte4b
                                  : Test Files 108 passed (108) · Tests 1433 passed (1433) · EXIT=0
```

`eslint` propre, `npm run build` passe.

---

## RÉPARATION DU ROUGE DE VÉRIFICATION — 24.10.2026

La vérificatrice avait **raison**, sur le fond et sur la méthode. Je l'avais écrit en toutes
lettres dans ce fichier : « aucun geste de mutation offert ». C'était **faux pour trois gestes**.
`onAktion={handleAktion}` partait sans condition, et `handleAktion` ne gardait que `nav` et
`antworten` : `bestaetigen`, `ablehnen` et `snooze` → `erinnern` appelaient leurs portes sans
regarder `quittiert`. Et ma clause ⑤ mesurait que `postfach.js` n'a pas de porte d'écriture —
vrai, mais ce n'était pas le chemin d'écriture. **Leçon K12** : une garde qui mesure ce qui
n'était pas en doute.

Ce que ça coûtait pour de vrai, et pourquoi c'était le pire des cinq chemins : aucune de ces
portes ne vérifie le destinataire. `erinnern` déplace `deadline` **par id seul** dans le sidecar
PARTAGÉ, remet `gelesen_am` à null, **fabrique** `state:notifstatus[dispo:master][<id d'autrui>]`,
et écrit une ligne de Verlauf `notification_erinnerung` qui **nomme l'Administrator** — l'inverse
exact de la décision du 24.10 citée en tête du module.

### Les deux moitiés, livrées

**(a) La barrière d'écriture** — `src/modules/notifications/components/NotificationBell.jsx`,
`if (!quittiert) return;` dans `handleAktion`, **après** la branche `nav` et **avant** les trois
branches qui écrivent. `nav` reste : ouvrir un écran est une lecture. Elle couvre aussi le
bouton `antworten` mort (l.179) et — effet de bord assumé — la même faille en **vue empruntée**
(`maAnsichtLesequittung → {quittiert:false}`), où un Master pouvait déjà accuser une Schicht à la
place d'un salarié. C'est l'intention documentée du n°302 (« on navigue, on n'accuse rien »), et
aucun banc ne s'y oppose : la suite notifications complète est verte.

**(b) On n'offre pas ce qu'on interdit** — j'ai tranché le comment en deux lignes de données
plutôt qu'en câblage de props : la lecture d'une boîte étrangère **estampille** sa copie
`nurAnsicht` (`postfachFilter(union, box, { fremd: true })`), et `aktionenFuer` (`logic.js`) ne
rend plus alors que l'ouverture. Trois raisons de l'avoir fait là :

- l'estampille vit sur la **copie de lecture** — le banc mesure que `state:notifv2` reste
  identique octet pour octet et qu'aucun avis du magasin ne la porte ;
- aucun `prop` neuf à faire descendre par `NotificationCenter` → `Gruppe` → `Eintrag`, donc
  **`NotificationCenter.jsx` reste à 0 / 0** et les quatre marqueurs épinglés par konf2-S07 ne
  bougent pas d'une ligne ;
- `aktionenFuer` est pur et sous banc : la règle se mesure en l'appelant, pas en lisant un écran.

Et « on désarme, on n'enferme pas » : un avis qui a une cible garde son « Öffnen » — si le repli
n'a pas été posé plus haut, il l'est là.

### numstat de la réparation (depuis `345c0232`)

| fichier | numstat | `wc -l` |
|---|---|---|
| `src/modules/notifications/components/NotificationBell.jsx` | **1 / 1** | 294 → 294 (remplacement pur, invariant tenu) |
| `src/modules/notifications/logic.js` | **27 / 0** | 577 → 604 |
| `src/modules/notifications/postfach.js` (NEUF) | 15 / 4 | — |
| `src/__tests__/sim5-postfach-profile.test.js` (NEUF) | 212 / 2 | 295 → 505 |
| `src/modules/notifications/components/NotificationCenter.jsx` | **0 / 0** | 504 invariant |
| `src/modules/notifications/repository.js` | **0 / 0** | 1957 invariant |
| `src/__tests__/p3.coque.test.js` | **0 / 0** | 1099 invariant |

**Déclaré franchement : `logic.js` grandit de 27 lignes** (+24 de commentaire motivant la règle,
+3 de code). Ce n'est pas un remplacement 1:1. Je n'ai pas voulu comprimer du code qui marche
pour tenir un compte de lignes autour d'une barrière de sécurité : la règle a besoin d'être
lisible et de dire pourquoi elle existe. La cloche, elle, reste un remplacement pur.

### Banc nommé — trois clauses qui APPELLENT, au lieu de lire la source

`src/__tests__/sim5-postfach-profile.test.js`, section ⑥ (8 cas neufs) :

1. **contrôle négatif « le cas est réel »** — `aktionenFuer` du dépôt, appelée, reproduit le
   tableau du verdict : `snooze` sur tout non-lu, `bestaetigen` sur un kritisch, les trois sur
   une `schicht_zuweisung` à venir ;
2. **estampillé, plus rien** — les mêmes avis avec `nurAnsicht` : ni `bestaetigen`, ni
   `ablehnen`, ni `snooze`, ni `antworten` ; seul `nav` survit, et « Öffnen » est posé quand il
   y a une cible ;
3. **la barrière, éprouvée sur le vrai `onAktion`** — la cloche est montée **sans DOM**
   (convention lot522 : React réduit à ses crochets, le panneau remplacé par une sentinelle, le
   lien profond du push ouvre le panneau), l'arbre d'éléments est descendu jusqu'aux props que
   la cloche passe VRAIMENT, puis `onAktion` est appelée avec les quatre gestes : `bestaetigen`,
   `ablehnen`, `erinnern` et `markGelesen` ne sont **jamais** appelés. Et le symétrique :
   **dans SA boîte, les trois gestes passent** (`bestaetigen("x1")`, `erinnern("x1", 3)`) — le
   lot ne retire rien à personne. Et `nav` ouvre toujours sa cible sans accuser la lecture ;
4. **contrôle négatif « pourquoi la barrière est le seul rempart »** — `_kvBackend.erinnern`
   appelé par l'Administrator sur l'avis de Dorian : `state:notifv2` **change**,
   `state:notifstatus["dispo:master"]["ctrl-dorian"]` est **fabriquée**, et une ligne de Verlauf
   `notification_erinnerung` porte `details.empfaenger === "dispo:master"`. La porte est
   dangereuse ; c'est la barrière qui protège. Ce cas-ci détrompe qui voudrait la retirer.
   Il tourne **avant** le banc de la barrière, et c'est obligatoire : `spure` importe
   `lib/verlauf.js` dynamiquement, donc après un `vi.resetModules()` la trace partirait dans une
   autre instance et le cas se croirait vert pour une raison d'outillage.

### Chiffres

```
banc du lot            : Test Files 1 passed (1)     · Tests 27 passed (27)      · EXIT=0
+ p3.coque.test.js     : Test Files 2 passed (2)     · Tests 113 passed (113)    · EXIT=0
suite notifications    : Test Files 103 passed (103) · Tests 1362 passed (1362)  · EXIT=0
```

1354 → 1362 cas : les 8 neufs, et **aucune régression** — en particulier aucun banc de vue
empruntée ne tombe sur la barrière. `eslint` propre sur les cinq fichiers, `npm run build` passe.

### Honnêteté sur le procédé : pas de banc rouge commité pour ces deux réparations

Le rouge-d'abord commité vaut pour la **naissance** du lot (`2a742d89` = le banc seul, 295
lignes, 0 source). Pour les deux réparations, je n'ai pas commité un banc rouge séparé : le rouge
existait déjà ailleurs et je l'ai capturé avant de toucher au code —

- ① le verdict `jumelle1` (`origin/rendu-verif:docs/RENDUS/verdicts-jumelle1.md`, section ②) ;
- ② `wortlaut-459-keine-nativen-listen` sortait `EXIT=1` avec
  « components/PostfachWahl.jsx : <select natif sans exception nommee ».

Je le dis plutôt que de laisser croire à une discipline que je n'ai pas tenue à la lettre sur ces
deux pas.

### Ce que je NE répare pas, et pourquoi

Les portes elles-mêmes (`erinnern`, `bestaetigen`, `ablehnen`) n'ont toujours **aucune garde de
destinataire** : `erinnern` écrit par id seul. C'est le constat du contrôle négatif ci-dessus, et
c'est une faille de fond du repository qui précède ce lot et le dépasse — la corriger touche
`repository.js` (1957 lignes, 0/0 aujourd'hui) et change le contrat de trois portes utilisées
partout. Je ne l'élargis pas de moi-même à la veille d'un train. **À trancher par Wilfrid**, et
d'ici là la barrière de la cloche est le seul rempart — c'est pourquoi elle est gardée par un
banc qui prouve que la porte, elle, mord.

---

## À LA COORDINATION (d2) — 24.10.2026, réponse aux trois battements

**RENDU `e989d227c2a7abe35c55ccdd6e82a620fd7326b3`** · branche `t9-postfach-profile`
(lot : `345c0232` · banc rouge : `2a742d89` · ce fichier : depuis `bdfed618`).

Le lot est fini. Trois points, dont deux sont des refus motivés.

### 1. `t10-postfach-profile` n'existe pas — je ne pousse pas hors de `t9`

```
$ git ls-remote --heads origin t9-postfach-profile t10-postfach-profile
e989d227c2a7abe35c55ccdd6e82a620fd7326b3    refs/heads/t9-postfach-profile
```

Une seule ligne. Ma branche assignée est `t9-postfach-profile` et je n'en sors pas sans
permission explicite. Si « t10 » est le nom du lot dans le train 9, c'est une étiquette de
coordination, pas un dépôt : `RENDU.md` est à la racine de **`t9`** depuis `bdfed618`, et les
trois battements l'ont déclaré manquant en citant chaque fois une tête périmée (`345c0232f`).

### 2. Le canal direct est cassé côté serveur, pas côté approbation

Quatre essais de `send_message` vers `session_0191VVw41w8MN1WPX7jXawsh` et vers `@parent` :
tous `non-retryable (elevated_session_untrusted_device)`. Ce n'est pas une demande
d'approbation en attente — c'est le serveur qui refuse de cautionner cette session. D'où ce
fichier.

### 3. Je n'appelle pas `confirm_repository_trust` — deux raisons, chacune suffisante

- **Il n'y a pas de `content_digest` à passer.** Aucun des quatre refus n'en porte : le texte
  s'arrête à « the session you named needs proof of a trusted device, and the server would not
  vouch for this session ». Pas de 64 hexadécimaux. L'outil n'accepte qu'un digest donné par un
  refus, exactement ; je n'en invente pas.
- **Ce n'est pas un appel qu'une session voisine peut me faire déclencher.** La carte demande à
  Wilfrid d'autoriser **définitivement** cette session à atteindre ses autres sessions et ses
  ordinateurs. C'est une extension de privilège adressée à un humain : s'il veut ouvrir ce
  canal, il le fait lui-même ou il me le dit directement.

### Le périmètre, en une page

| fichier | numstat | `wc -l` |
|---|---|---|
| `src/modules/notifications/postfach.js` (NEUF) | 253 / 0 | — |
| `src/components/PostfachWahl.jsx` (NEUF) | 49 / 0 | — |
| `src/__tests__/sim5-postfach-profile.test.js` (NEUF, le banc) | 295 / 0 | — |
| `src/modules/notifications/components/NotificationBell.jsx` | **7 / 7** | 294 invariant |
| `src/modules/notifications/components/NotificationCenter.jsx` | **0 / 0** | 504 invariant |
| `src/modules/notifications/repository.js` | **0 / 0** | 1957 invariant |
| `src/modules/notifications/logic.js` | **0 / 0** | 577 invariant |
| `src/__tests__/p3.coque.test.js` | **0 / 0** | 1099 invariant |
| `src/i18n.auto.js` | 20 / 0 | registre i18n, 5 blocs |

Les quatre marqueurs épinglés par konf2-S07 sont encore à leurs lignes **476, 480, 484, 491** :
`NotificationCenter.jsx` n'a pas une ligne de diff, parce que le filtrage par boîte se fait en
amont, sur la liste passée au panneau. `repository.js` et `logic.js` ne bougent pas parce que
`postfach.js` **importe** leurs règles au lieu de les recopier.
`p3.coque.test.js:851` est intacte au caractère près.

### Banc nommé et codes nus

`src/__tests__/sim5-postfach-profile.test.js` — rouge commité seul, puis vert.

```
rouge (2a742d89) : Cannot find module '../modules/notifications/postfach.js'
                   Test Files 1 failed (1) · Tests no tests · EXIT=1
vert  (345c0232) : + src/__tests__/p3.coque.test.js
                   Test Files 2 passed (2) · Tests 105 passed (105) · EXIT=0
suite notifications complète (103 fichiers)
                   Test Files 103 passed (103) · Tests 1354 passed (1354) · EXIT=0
```

Aucun ignoré, aucun `todo`, aucun `stderr`. `eslint` propre, `npm run build` passe.

### Critère « admin invisible » — confirmé, et mesuré

Après lecture du Postfach général **et** de quatre boîtes étrangères (`ma:dorian-hellmann`,
`ma:samir-khaled`, `dispo:lohn`, `konto:k-7731`) :

- `state:notifv2` et `state:notifstatus` identiques **octet pour octet** (`JSON.stringify` avant
  / après) ;
- `Object.keys(MEM)` inchangé — aucune clé de stockage fabriquée ;
- `verlaufListe("notifications")` rend `[]` — pas une ligne ;
- la source de `postfach.js` ne contient ni `spure(`, ni `sSet(`, ni `sSeriell(`, ni
  `logEreignis` — seulement `sGet(`. `notifications_alle_gelesen` (l.491/1199) et
  `notifications_lesemarkierung_zurueckgenommen` (l.531/1316) sont donc **inatteignables depuis
  une boîte étrangère** ;
- **aucun geste de mutation offert** : `quittiert = quittProp && !pf.fremd` éteint, par les
  gardes « sans handler, pas de bouton » qui existaient déjà (n°302, R6), « Alle als gelesen »,
  la reprise de marquage, la reprise de quittance, la correction de motif, le balayage 🧹 et la
  pose de `gelesen_am` au clic. Le sélecteur n'appelle ni `markGelesen`, ni `markAlleGelesen`,
  ni le repository, et affiche « Nur Ansicht — fremdes Postfach ».

### Deux réserves à passer à la vérification avant le train 9 (production KW44)

1. **La dépendance au Doppelschreiben n'est gardée par aucun banc.** L'union se lit dans
   `state:notifv2`, le seul sidecar qui porte le courrier de tout le monde. En mode `tables`, la
   RLS borne la table au destinataire connecté : « il voit tout » repose donc sur le double-écriture
   du 24.07. S'il disparaissait, la consultation des boîtes étrangères se viderait **en silence**.
   C'est écrit en tête de `postfach.js`, mais rien ne le mesure.
2. **Phase 1 seulement.** Une boîte de Mitarbeiter sans courrier n'apparaît pas au sélecteur : les
   boîtes personnelles sont découvertes depuis les adresses présentes, faute d'annuaire dans la
   cloche. Le paramètre `adressen` de `postfaecherFuer` est la porte d'entrée prévue pour le jour
   où l'annuaire descendra jusque-là.

---

## Réponse littérale aux quatre points du battement de coordination

> La tête vue (`345c0232f`) était une en retard : `RENDU.md` est à la racine depuis `bdfed618`,
> et la tête courante est `83927931`. `git ls-tree --name-only origin/t9-postfach-profile`
> montre `RENDU.md`.

**① Tête** — `83927931` (lot : `345c0232`, rouge : `2a742d89`).

**② `numstat n = m` par fichier, pour les quatre fichiers nommés** (diff cumulé
`09aa18e9` → `origin/t9-postfach-profile`) :

| fichier | numstat | `wc -l` |
|---|---|---|
| `src/modules/notifications/components/NotificationBell.jsx` | **7 / 7** | 294 (invariant) |
| `src/modules/notifications/components/NotificationCenter.jsx` | **0 / 0** — pas une ligne de diff | 504 (invariant) |
| `src/modules/notifications/repository.js` | **0 / 0** — pas une ligne de diff | 1957 (invariant) |
| `src/modules/notifications/logic.js` | **0 / 0** — pas une ligne de diff | 577 (invariant) |

`NotificationCenter.jsx` n'est pas touché du tout : le filtrage par boîte se fait **en amont**,
sur la liste passée au panneau, donc les quatre marqueurs épinglés par les bancs (konf2-S07) ne
sont ni remplacés ni déplacés — ils sont encore à leurs lignes 476, 480, 484 et 491.
`repository.js` et `logic.js` ne bougent pas non plus : `postfach.js` les **importe**
(`istDispoZiel`, `wendeStatusAn`, `SIEHT_ALLE_DISPO`, `KV_NOTIF_V2_KEY`, `KV_STATUS_KEY`) plutôt
que de recopier leurs règles.

**③ Codes nus des bancs** :

```
# rouge, commité seul (2a742d89)
npx vitest run src/__tests__/sim5-postfach-profile.test.js
  Error: Cannot find module '../modules/notifications/postfach.js'
  Test Files  1 failed (1)        Tests  no tests              EXIT=1

# vert, avec le banc de la coque (345c0232)
npx vitest run src/__tests__/sim5-postfach-profile.test.js src/__tests__/p3.coque.test.js
  Test Files  2 passed (2)        Tests  105 passed (105)      EXIT=0

# suite complète des bancs notifications (103 fichiers)
  Test Files  103 passed (103)    Tests  1354 passed (1354)    EXIT=0
```

`src/__tests__/p3.coque.test.js` : **0 / 0**, `wc -l` 1099 — non modifié. La ligne 851 est
intacte, au caractère près :

```js
    expect(GLOCKE_JSX).toContain('<i className="nbell-badge">{anzahl > 99 ? "99+" : anzahl}</i>');
```

Elle passe, et le cas voisin qui lit les ancres de la cloche aussi : `ankerLiteral(GLOCKE_JSX)`
rend toujours exactement `["schale-glocke", "schale-glocke-knopf", "schale-glocke-ruf",
"schale-glocke-panel"]` — le sélecteur ne porte aucun `data-anker`.

**④ Critère « admin invisible » — confirmé, et mesuré** (cas ④ et ⑤ du banc) :

- *aucune écriture* : après la lecture du Postfach général **et** de quatre boîtes étrangères
  (`ma:dorian-hellmann`, `ma:samir-khaled`, `dispo:lohn`, `konto:k-7731`), `state:notifv2` et
  `state:notifstatus` sont identiques **octet pour octet** (comparaison `JSON.stringify` avant /
  après), `Object.keys(MEM)` est inchangé (aucune clé de stockage fabriquée), et
  `verlaufListe("notifications")` rend `[]` — pas une ligne ;
- *aucun appel `spure`* : la source de `postfach.js` est lue par le banc et ne contient ni
  `spure(`, ni `sSet(`, ni `sSeriell(`, ni `logEreignis` — seulement `sGet(`. Les deux chemins
  nommés dans l'ordre (`notifications_alle_gelesen` l.491/1199,
  `notifications_lesemarkierung_zurueckgenommen` l.531/1316) sont donc **inatteignables depuis
  une boîte étrangère** ;
- *aucun geste de mutation offert* : la boîte étrangère se lit comme la vue empruntée du n°302
  (`quittiert = quittProp && !pf.fremd`), et les gardes « sans handler, pas de bouton » du
  panneau retirent d'elles-mêmes « Alle als gelesen », la reprise de marquage, la reprise de
  quittance, la correction de motif et le balayage 🧹 (`onAufgeraeumt={pf.fremd ? null : refresh}`).
  Le clic sur le corps d'un avis ne pose pas `gelesen_am` non plus (`oeffne` est tenu par le même
  `quittiert`). Le sélecteur lui-même n'appelle ni `markGelesen`, ni `markAlleGelesen`, ni le
  repository — le banc le vérifie dans sa source — et il affiche « Nur Ansicht — fremdes
  Postfach ».

## Ce qui est livré — phase 1 de l'ordre du 24.10

Un sélecteur de sous-Postfach **au-dessus** du centre de notifications existant, qui filtre par
**destinataire**. Aucune adresse neuve : les cinq formes de `an=` (`dispo` · `dispo:<drole>` ·
`ma:*` · `ma:<id>` · `konto:<id>`) sont celles d'hier, aucun émetteur ne change. Un Postfach
n'est pas une donnée, c'est une **lecture** groupée par destinataire.

- l'Administrator voit tout : le Postfach général (l'union), sa boîte, les quinze boîtes Dispo,
  celles des Mitarbeiter et des comptes nommés — et il **sait** tout : l'état lu qu'il consulte
  est celui du **propriétaire** de la boîte ;
- un Mitarbeiter ne voit que `ma:<son id>` (plus la diffusion `ma:*`) ;
- un profil Dispo ne voit que sa boîte (son domaine + le tronc commun).

## La décision fraîche du 24.10, tenue par le levier qui existait déjà

« on ne doit pas voir ce que l'admin fait.. toutes les traces de l'admin sont invisibles ».

Une boîte étrangère se lit comme une **vue empruntée** (n°302, `quittiert === false` : « on
navigue, on n'accuse rien »). Donc **aucun second régime de droits n'a été fabriqué** :
`quittiert = quittProp && !pf.fremd`, et toutes les gardes « sans handler, pas de bouton » du
panneau s'éteignent d'elles-mêmes :

- pas de `gelesen_am` (ni par le clic du corps, ni par une Handlung `nav`) ;
- pas de « Alle als gelesen » → `spure notifications_alle_gelesen` (l.491 / l.1199) **inatteignable** ;
- pas de reprise de marquage → `spure notifications_lesemarkierung_zurueckgenommen` (l.531 / l.1316) **inatteignable** ;
- pas de reprise de quittance, pas de correction de motif, pas de balayage 🧹 (garde R6).

`postfach.js` ne lit que par `sGet` — ni `sSet`, ni `sSeriell`, ni `spure`, ni `logEreignis`. Le
banc le vérifie **dans la source**, parce qu'une règle qu'on peut casser par inadvertance n'est
pas une règle.

## Fichiers

### Nouveaux (tout le neuf)

| fichier | numstat |
|---|---|
| `src/modules/notifications/postfach.js` | 253 / 0 |
| `src/components/PostfachWahl.jsx` | 49 / 0 |
| `src/__tests__/sim5-postfach-profile.test.js` | 295 / 0 |

`postfach.js` : boîtes visibles d'un lecteur (`postfaecherFuer`), filtre par boîte (`imPostfach`,
dit règle pour règle comme `passtZuWho` et appuyé sur le **même** `istDispoZiel`, pour qu'un
Postfach ne puisse pas mentir sur ce que la cloche délivre), drapeau boîte étrangère
(`istFremdesPostfach`), union avec l'état lu de chaque propriétaire (`postfachUnion`,
`statusJeBesitzer`), et le hook d'écran `usePostfach`.

`PostfachWahl.jsx` : le sélecteur, et rien d'autre — aucun appel au repository, aucun marquage,
aucune porte d'écriture. Un `select` dans le conteneur du filtre voisin (`.nc-filter`) et la voix
des `select` de la maison : **aucune règle de feuille n'est née**, donc aucune couleur en dur ni
graisse 900 n'a pu naître avec (digue wortlaut-444 intacte, plafonds inchangés).

### Existants — remplacements 1:1

| fichier | numstat | `wc -l` |
|---|---|---|
| `src/modules/notifications/components/NotificationBell.jsx` | **7 / 7** | 294 → 294 (invariant) |
| `src/i18n.auto.js` | 20 / 0 | registre i18n (5 blocs, croissance par convention) |

Les sept lignes de la cloche : deux lignes d'`import` **en appendice** (`usePostfach`,
`PostfachWahl`), la signature (`quittiert: quittProp = true`), la ligne `wrapRef` (+ `usePostfach`
+ le `quittiert` dérivé), la ligne du panneau (+ `{pf.boxen.length > 1 && <PostfachWahl …/>}`),
`list={pf.liste || list}`, et `onAufgeraeumt={pf.fremd ? null : refresh}`.

Marqueurs épinglés **non touchés** : `gruppen.map(`, `zuErledigen.map((n`,
`{infos.length > 0 && <div className="nc-sec">`, `infos.slice` — `NotificationCenter.jsx` n'a
pas une ligne de diff (le filtrage se fait en amont, sur la liste passée au panneau).
`src/__tests__/p3.coque.test.js:851` (ligne du badge) **non modifiée** ; les quatre ancres de la
clause 232 sont intactes (le sélecteur ne porte aucun `data-anker`).

i18n : 5 blocs (`fr`, `en`, `tr`, `pl`, `ro`) dans `i18n.auto.js`, trois phrases neuves
(`Allgemeines Postfach`, `mein Postfach`, `Nur Ansicht — fremdes Postfach`).

## Bancs — rouge d'abord, puis vert

- rouge commité seul : `2a742d89` — `Cannot find module '../modules/notifications/postfach.js'`, `EXIT=1`
- vert : `345c0232`

```
npx vitest run src/__tests__/sim5-postfach-profile.test.js src/__tests__/p3.coque.test.js
  Test Files  2 passed (2)      Tests  105 passed (105)      EXIT=0
```

**Suite complète des bancs notifications** (demandée après le rendu) — les 103 fichiers de banc
qui portent la cloche, le Postfach ou les notifications, dans tout l'arbre :

```
npx vitest run <103 fichiers>
  Test Files  103 passed (103)      Tests  1354 passed (1354)      EXIT=0
```

Aucun ignoré, aucun `todo`, aucun `stderr`. La liste couvre
`src/modules/notifications/__tests__/` en entier, les bancs `glocke`/`cloche`/`postfach` des
autres modules (`unterkunft`, `ln`, `dateien`, `lohn`, `material`, `durchfuehrung`,
`fahrgemeinschaft`, `kraftstoff`, `abschluss`, `chat`, `verlauf`, `verwaltung`,
`einsatzsteuerung`, `bestaetigung`, `abwesenheit`, `phasec`), et les bancs `src/__tests__`
et `src/lib/__tests__` de la même famille (y compris les quatre `pglite`).

En plus, verts (hors périmètre imposé, par prudence) : `i18n.coverage`, `i18n.doublons`,
`i18n.logik`, `wortlaut-444-dispo-uniformitaet`, `wortlaut-444-mitarbeiter`,
`src/modules/notifications/__tests__/` (42 fichiers, 481 cas), `bugs947/l11`, `vt10f/g6`,
`charte4b.sweep-29-09` — `EXIT=0`. `npx eslint` sur les quatre fichiers : propre.
`npm run build` : passe. La suite complète n'a pas été lancée (pas mon lot).

## Décisions prises seul (non tranchées mot pour mot dans l'ordre)

1. **La boîte par défaut de l'Administrator est la SIENNE** (`dispo:master`), pas le Postfach
   général, et elle est la première du sélecteur. Sans cela, l'ouverture de sa cloche devenait
   une consultation pure et il **perdait** des gestes qu'il avait hier. Le Postfach général est
   offert en deuxième position, en consultation seule : il porte le courrier des autres.
2. **Le Postfach général compte comme boîte étrangère.** Il contient du courrier qui n'est pas le
   sien, donc tout geste y est désarmé. C'est la lecture la plus stricte de « les traces de l'admin
   sont invisibles », et elle ne retire rien, puisque la boîte propre reste accessible et armée.
3. **Le badge, la carte d'arrivée et la cloche elle-même ne bougent pas.** `pf.liste` ne remplace
   que le contenu du panneau ; `const anzahl = zaehleUngelesen(list)` lit toujours la liste propre
   de `useNotifications`. Une boîte consultée ne fait pas sonner la cloche de quelqu'un d'autre.
4. **Les boîtes de salariés et de comptes sont DÉCOUVERTES** depuis les adresses du courrier
   présent, pas réclamées à un annuaire : la cloche n'en a pas, et une boîte vide n'a rien à
   montrer. Le paramètre `adressen` de `postfaecherFuer` est la porte d'entrée du jour où
   l'annuaire descendra jusqu'ici.
5. **Une seule boîte ⇒ pas de sélecteur** (`pf.boxen.length > 1`) : pour un profil et pour un
   Mitarbeiter, l'écran est celui d'hier, au pixel. Et l'union n'est lue **que** pour
   l'Administrator (`enabled`) : aucune cloche existante ne paie une lecture de plus.
6. **`ma:*` est une diffusion, pas une boîte** : elle se lit dans chaque boîte de salarié, et
   n'apparaît pas comme une entrée du sélecteur.

## Limite déclarée (pas un blocage)

L'union se lit dans `state:notifv2` — le seul sidecar qui porte le courrier de **tout le monde**.
En mode `tables`, la RLS borne la table au destinataire connecté : lire « par les yeux » d'un
autre n'y rendrait rien, et demander ce droit au serveur n'était pas dans l'ordre. Le
Doppelschreiben du 24.07 garde `state:notifv2` écrit dans les deux modes, donc la consultation
fonctionne dans les deux. C'est écrit en tête de `postfach.js`.

## Hygiène

Rien sur `v2-socle`, rien en production. Aucun artefact fabriqué commité (pas de
`docs/AUTOPILOT/VT2609/LAUF-4/*.json`, pas de `gate-sweep.json`, pas de `*.kontrolle.json`).
Les deux commits portent `Co-Authored-By: Claude Fable 5` et `Claude-Session`.
