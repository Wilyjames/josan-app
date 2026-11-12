# TEST-ULTIME — FLAKY REGISTRY

| unité/sonde | fingerprint identique ? | résultat 1 | résultat 2 | divergences | hypothèses | état | défaut |
|---|---|---|---|---|---|---|---|
| `npx vitest run` (suite complète) — `n163`, `n171` et un 3ᵉ fichier i18n | oui, même commit | 17.08 · 7 tests FAIL, tous « Test timed out in 5000ms » | mêmes fichiers seuls : 21 tests PASS en 1,56 s | uniquement sous charge parallèle (`import 1053 s` cumulé sur la passe rouge) | ces bancs re-parsent `App.jsx` (≈ 2 Mo) ; sous 480 fichiers concurrents le budget de 5 s est dépassé. **Artefact d'instrument, pas défaut applicatif** | `EXPLIQUÉ` — pas d'investigation ouverte | — |
| même famille, tick T45-D (17.08) — `n147-storno`, `interaktion.cloche-tous-profils`, `sollist.f01-komplett`, `design.schrift-einheitlich` | oui, même commit | suite complète : 4 FAIL, tous « timed out in 5000ms » (`import 1711 s` cumulé) | mêmes 4 fichiers seuls : **105/105 PASS** en quelques secondes | uniquement sous charge parallèle ; d'autres FICHIERS que la 1ʳᵉ occurrence, même STRUCTURE (scans lourds de src/App.jsx) | même explication d'instrument ; la liste complète des FAIL a été relue — AUCUN vrai échec caché parmi les timeouts cette fois | `EXPLIQUÉ` — même ligne de famille, pas d'investigation ouverte | — |

**⚠ CE QUE CE TIMEOUT A FAILLI CACHER (17.08).** La passe rouge affichait
`3 failed | 477 passed`. Les trois fichiers étaient des timeouts — donc « rien
de réel ». C'était faux : la MÊME passe contenait un vrai échec,
`i18n.coverage.test.js` (5 langues sans traduction pour un libellé neuf), et
il n'est apparu qu'à la relance, une fois les timeouts partis. **Un banc rouge
pour cause d'instrument ne dispense pas de relire la liste complète des
FAIL** — le bruit et le défaut voyagent dans le même rapport.

Règle :
- 1 divergence : enregistrer et re-prouver différentiellement ;
- 2 divergences sans changement pertinent : `FLAKY_INVESTIGATION_REQUIRED` ;
- un retry heureux n'efface pas un FAIL ;
- `DONE` interdit tant qu'une ligne `FLAKY_INVESTIGATION_REQUIRED` reste ouverte.

**3ᵉ occurrence, tick T46 (17.08).** Suite complète : 14 FAIL — 12 « timed
out in 5000ms » (n173, lohn logic, stammdaten, szenario.15, n124,
design.schrift, audit.lohn ×2, n147, cloche-tous-profils) **+ 2 ASSERTIONS
DE DURÉE** (`audit.last-200` : « Lohnlauf dauerte 23034 ms » et « ratio
7.36 ») — nouveau sous-cas : les bancs de PERFORMANCE mesurés sous 484
fichiers concurrents échouent sur leurs seuils sans que l'app ait changé.
Les 10 fichiers rejoués SEULS : **141/141 verts en 4,98 s** (Lohnlauf 200
MA : 23 s → vert). Liste FAIL intégralement relue (leçon du 17.08) : aucun
vrai échec caché. Même ligne de famille EXPLIQUÉE ; règle pratique : un
verdict de performance ne se prend JAMAIS sur la passe complète (cf.
PERFORMANCE-BUDGETS, contexte de mesure).

**4e occurrence, tick T47 (17.08).** Suite complete : 1 FAIL —
« interaktion.kollision-cas > huit navigateurs : le budget de reprises
tient encore », timed out 5000 ms (5055 ms) sous 486 fichiers. Rejoue
SEUL : 7/7 verts en 1,58 s. Meme famille d'instrument (charge), liste
FAIL relue : aucun vrai echec cache. Aucun changement de la regle.

**5e occurrence, tick T48-n230 (17.08) — la preuve differentielle la plus
nette a ce jour.** CINQ passes completes de la suite sur le MEME code et le
MEME commit, sous 488 fichiers :

| passe | resultat |
|---|---|
| full1 | 10 FAIL, **tous** `Test timed out in 5000ms` |
| full2 | **488 fichiers / 7589 tests VERTS** |
| full3 | 6 FAIL, tous timeouts (dont un `vi.waitFor` qui rend `expected [] to have length 1` — un timeout deguise en assertion) |
| full4 | 2 FAIL, tous timeouts |
| full5 | **488 fichiers / 7590 tests VERTS** |

Ce qui tranche : **l'ensemble des fichiers concernes change a chaque passe**
(`design.schrift-einheitlich`, `n91-euro-in-den-texten`,
`interaktion.cloche-tous-profils`, `szenario.15-grenzfaelle`,
`szenario.27b-P08-lohn`, `data/planung`, `anschlaege/empfaenger`,
`n124-keine-systemfenster`, `n163`, `n170`, `lauf500.familie20`). Un defaut de
contenu frapperait les MEMES fichiers ; une charge machine frappe ceux qui
passent au mauvais moment. Les 13 fichiers concernes rejoues seuls, en deux
lots : **131/131 puis 88/88 verts**.

Sous-cas a retenir : `vi.waitFor` qui expire ne dit PAS « timeout », il dit
« expected [] to have a length of 1 ». Une liste de FAIL se relit
integralement, ligne par ligne — sinon un artefact de charge se lit comme une
regression de la persistance KV.

## 17.08 (tick n°232) — troisieme occurrence du meme artefact, un seul fichier

Suite complete apres le correctif i18n du n°232 : **490 fichiers / 7614 tests,
1 seul echec** — `interaktion.cloche-tous-profils` ⑦, « Test timed out in
5000ms » (5925 ms mesures sur le fichier). Rejoue ISOLE dans la foulee :
**27/27 verts en 1,97 s, dont 292 ms de test reel**. Facteur ~20 entre la
charge et l isole : c est la signature de la famille, pas un contenu.

Le fichier est deja nomme dans la liste du 17.08 ci-dessus. Le correctif de ce
tick ne touche QUE des valeurs de dictionnaire i18n ; aucun lien plausible avec
les destinataires de notification, et le fichier passe seul. **Artefact de
charge confirme — pas de FLAKY_INVESTIGATION_REQUIRED ouvert.**

Ce qui reste vrai : ne jamais lire « 1 failed » comme un verdict. La mesure qui
tranche est le rejeu ISOLE, et elle coute deux secondes.

---

## 17.08.2026 — TEST 49 · n°233 · 7 fichiers en timeout, 7 verts isolés

Suite complète après le correctif n°233 : **491 fichiers / 7628 tests, 7 échecs**,
tous « Test timed out in 5000ms », aucun `AssertionError` :

- `design.klassen-existieren`
- `design.schrift-einheitlich`
- `design.sektionen-koerper`
- `interaktion.cloche-tous-profils`  *(4e occurrence — déjà nommé les 3 fois)*
- `n163-die-glocke-spricht-die-sprache-des-lesers`
- `n147-storno-ruft-die-echte-aktion`
- **`n228-die-korrektur-hatte-keinen-rueckweg`**  ← dans le rayon du correctif

Rejeu ISOLÉ des 7 : **68/68 verts en 2,15 s**.

Le signe qui tranche : la durée de la suite complète est passée de **63,71 s** à
**243,45 s** entre deux exécutions du même tick, sans changement de code entre
les deux (seul le correctif de `lohnEinsatz` s'est intercalé, 12 lignes). Six des
sept bancs scannent des fichiers ; le septième touche l'AZK. Sous cette charge,
un `it()` de 2 s dépasse le budget de 5 s.

**n228 méritait la vérification et pas la supposition** : c'est le seul des sept
qui vit dans le module que ce tick a modifié. Il passe seul, et le correctif
n°233 ne touche ni `azkMonat`, ni `azkVormonatAuto`, ni le mémo — il ne change la
réponse que pour `w.lohn && !w.zuschl`, c'est-à-dire l'Ausfall bezahlt seul.

**Artefact de charge confirmé — aucun FLAKY_INVESTIGATION_REQUIRED ouvert.**

## 17.08 · tick n°234 — même signature, quatre fichiers

Suite complète après le correctif n°234 : **7642/7647**, quatre fichiers rouges
— `src/__tests__/interaktion.kollision-cas.test.js`,
`src/__tests__/n170-der-kalender-war-ein-heimlicher-eingang.test.js`,
`src/__tests__/szenario.15-grenzfaelle.test.js`,
`src/data/__tests__/planung.test.js`.

Rejoués ENSEMBLE et isolés : **41/41 verts en 2,47 s**. Aucun n'est dans le
rayon du correctif — celui-ci ne touche que `modules/notifications/*` et le
bloc `setDay` d'`App.jsx` ; les quatre vivent dans `src/__tests__` et
`src/data`, et trois d'entre eux attendent un `vi.waitFor` ou une horloge.
Même artefact de charge que les ticks n°232 et n°233 (durée de suite passée de
63 s à 95 s ici).

**Aucun FLAKY_INVESTIGATION_REQUIRED ouvert.**

---

## Tick du 18.08 (TEST 52 / n°237) — même artefact de charge, huit fichiers

Suite complète après le correctif n°237 : **7672/7680 verts, 8 fichiers
rouges** — `src/data/__tests__/planung.test.js`,
`src/modules/material/__tests__/n147-storno-ruft-die-echte-aktion.test.js`,
`src/__tests__/n163-die-glocke-spricht-die-sprache-des-lesers.test.js`,
`src/__tests__/interaktion.cloche-tous-profils.test.js`,
`src/lib/__tests__/stammdaten.test.js`,
`src/components/__tests__/n124-keine-systemfenster.test.js`,
`src/__tests__/n171-belegt-war-kein-gesamt.test.js`,
`src/__tests__/interaktion.backup-portee.test.js`.

**Rejoués isolés : 101/101 verts** (2 fichiers en 1,24 s, puis 6 en 2,64 s).

Le motif est lisible dans le journal : `Error: Test timed out in 5000ms`. Ces
huit-là sont des SCANNERS DE L'ARBRE SOURCE — ils ouvrent des centaines de
fichiers pour vérifier une règle globale. Sous seize workers en concurrence,
la lecture disque dépasse les 5 s ; seul `planung.test.js` échoue autrement
(`expected [] to have a length of 1`, un espion de console concurrent).

**Deux d'entre eux sont précisément ceux qui AURAIENT attrapé une traduction
manquante** (`n163` ⑫ « aucun titre muet NOUVEAU », `n171` ⑨ « ses cinq
traductions ») : rejoués isolés, ils sont **verts** — la clé
`Kein Abzug vom Lohn` part bien avec ses cinq langues.

Aucun des huit ne se trouve dans le rayon du correctif (`kraftstoff/repository.js`,
`i18n.auto.js`). Durée de suite : 137 s.

**Aucun FLAKY_INVESTIGATION_REQUIRED ouvert.**

| `npx vitest run` (suite complete), tick TEST 55 / n°242 | oui, meme arbre de travail | 18.08 04:37 · **4 fichiers FAIL**, dont `n91-euro-in-den-texten` et un test `SYNC_LOG_KEY` — tous « Test timed out in 5000ms », aucun echec d'assertion | 18.08 04:39 · **500 fichiers / 7737 tests, 0 echec** | aucune : rien n'a change entre les deux passages | **MEME FAMILLE que les lignes ci-dessus** : premier passage a froid, `import 1401,53 s` cumule sur 500 fichiers ; les cas a plafond 5 s tombent sous la contention du transform. Le second passage, cache chaud, est vert integralement | EXPLIQUE — pas d'investigation | — |

**Aucun FLAKY_INVESTIGATION_REQUIRED ouvert.**

| `npx vitest run` (suite complete), tick RETEST P1 / n°244 | oui, meme arbre de travail, aucun code retouche entre les deux | 18.08 06:12 · **1 fichier FAIL** — `src/data/__tests__/planung.test.js` (`vi.waitFor` sur `SYNC_LOG_KEY`) | 18.08 06:14 · **1 fichier FAIL, mais un AUTRE** — `src/__tests__/interaktion.backup-portee.test.js`, `Error: Test timed out in 5000ms`, le scan ayant pris **8070 ms** | le fichier qui tombe CHANGE d'un passage a l'autre : ce n'est donc pas une regle metier, c'est la contention | **MEME FAMILLE que toutes les lignes ci-dessus.** Les deux sont des cas a plafond 5 s ; `import` cumule **763 s** puis **1097 s** sur 502 fichiers — la machine porte en plus le navigateur du marathon. **Contre-epreuve decisive** : `backup-portee` rejoue ISOLE rend **9/9 en 276 ms** (contre 8070 ms sous charge, soit ×29), `planung.test.js` isole rend **18/18 en 1,36 s**. Verifie aussi structurellement : `lib/woche.js` n'importe que `lib/*` (aucun cycle), et **rien** dans `src/data/` ni `src/lib/` n'importe `antraege/logic` — le correctif du tick ne peut pas atteindre ces deux fichiers | EXPLIQUE — pas d'investigation | — |

**Aucun FLAKY_INVESTIGATION_REQUIRED ouvert.**

| `npx vitest run` (suite complete), tick TEST 57 / n°246 | oui, meme arbre de travail, aucun code retouche entre les deux passages | 18.08 07:25 · **1 fichier FAIL** — `src/data/__tests__/planung.test.js`, meme assertion exactement (`vi.waitFor` sur `SYNC_LOG_KEY`, l. 168 : `expected [] to have a length of 1`) | 18.08 07:29 · **504 fichiers / 7816 tests, 0 echec** | le MEME fichier, la MEME ligne, et il passe au second jet sans qu'une seule ligne ait bouge | **TROISIEME occurrence de la famille deja documentee ci-dessus** — plafond d'attente contre contention. Contre-epreuve refaite ce tick : `planung.test.js` rejoue ISOLE rend **18/18 en 1,42 s**. Verifie aussi structurellement : le correctif du n°246 ne touche que `modules/kraftstoff/logic.js` et `MitAutoRecap.jsx` ; **rien** dans `src/data/repositories/planung.js` n'importe le module kraftstoff, la reciproque n'existe pas non plus au niveau du journal de synchronisation. Le fichier neuf `n246-*.test.js` porte la suite de 503 a 504 fichiers, ce qui **augmente** la contention sans rien changer au metier | EXPLIQUE — pas d'investigation | — |

| `npx vitest run` (suite complete), tick RETEST P2 / n°247 | oui, meme arbre de travail, aucun code retouche entre les deux passages | 18.08 07:50 · **2 fichiers FAIL, 3 tests** — `src/data/__tests__/planung.test.js` (`vi.waitFor` sur `SYNC_LOG_KEY`, l. 168, **exactement la meme assertion** que les trois fois precedentes) ET `src/__tests__/n170-der-kalender-war-ein-heimlicher-eingang.test.js` (`echeanceAm("2026-08-15")` rend `2026-09-15` au lieu de `2026-08-15`) | 18.08 07:52 · **505 fichiers / 7830 tests, 0 echec** | les MEMES fichiers passent au second jet sans qu'une ligne ait bouge | **QUATRIEME occurrence de la famille deja documentee** — plafond d'attente contre contention (`import` cumule 845 s puis 644 s sur 505 fichiers, la machine portant en plus le navigateur du marathon). **Les deux fichiers etaient DEJA nommes dans cette page** (l. 116 pour `n170`, l. 118 pour `planung.test.js`) : ce n'est pas une famille neuve. **Contre-epreuve decisive refaite ce tick** : les DEUX rejoues ensemble en ISOLE rendent **0 echec**. Verifie aussi structurellement : le correctif du n°247 ne touche que `modules/statistik/logic.js` ; `n170` mesure `abzugFaellig` de `antraege/repository.js` sous `vi.useFakeTimers()` + `vi.setSystemTime`, et **rien** dans `src/modules/antraege/` ni `src/data/repositories/planung.js` n'importe `modules/statistik` — la reciproque n'existe pas davantage. `n170` est en outre sensible a l'HORLOGE et au registre de modules (`await import` apres purge de `MEM`), donc au voisinage d'execution : c'est le meme mecanisme de contention, vu par un autre symptome. Le fichier neuf `n247-*.test.js` porte la suite de 504 a 505 fichiers, ce qui **augmente** la contention sans rien changer au metier | EXPLIQUE — pas d'investigation | — |
| `npx vitest run` (suite complete), tick TEST 58 / n°248 | oui, meme arbre de travail, aucun code retouche entre les deux passages | 18.08 08:15 · **4 fichiers FAIL par TIMEOUT** (`Test timed out in 5000ms`) — `src/__tests__/design.schrift-einheitlich.test.js`, `src/__tests__/interaktion.cloche-tous-profils.test.js`, `src/lib/__tests__/n91-euro-in-den-texten.test.js`, `src/lib/__tests__/stammdaten.test.js`. **Duree totale du passage : 102,95 s** | 18.08 08:18 · **506 fichiers / 7836 tests, 0 echec** — duree **69,63 s** | quatre fichiers differents des occurrences 1-4, mais **meme signature** : ce sont tous des bancs qui BALAIENT l'arborescence des sources (lecture disque massive), et ils tombent par timeout, jamais par assertion | **CINQUIEME occurrence de la famille de contention** — et la premiere ou les membres sont nommes par ce qu'ils FONT plutot que par leur nom : *bancs a balayage de fichiers*. Contre-epreuve faite ce tick : les quatre rejoues ENSEMBLE et ISOLES rendent **48/48 en 2,33 s** — contre un plafond de 5000 ms atteint sous charge. Le passage rouge durait 103 s, le vert 70 s : la machine etait ~1,5x plus chargee. **Aucune assertion metier n'a diverge** ; la premiere execution n'est pas effacee, elle est ici avec sa contre-epreuve. **A ne PAS confondre avec un defaut** : un banc qui lit 500 fichiers en 5 s de budget est un banc a budget serre, pas une application qui ment. |

| `npx vitest run` (suite complete), tick RETEST P2 / n°249 | oui, meme arbre de travail, aucun code retouche entre les passages | 18.08 08:49 · **4 fichiers FAIL, 8 tests, TOUS « Test timed out in 5000ms »** — `interaktion.cloche-tous-profils`, `n215-das-erfundene-minus`, `stammdaten`, `n163-die-glocke…` ; puis 09:14 · **3 fichiers / 4 tests**, dont `n170-der-kalender…` (`echeanceAm`) et `planung.test.js` — les memes suspects que les six fois precedentes | 18.08 08:59 puis 09:20 puis 09:28 · **507 fichiers / 7847 puis 7848 puis 7849 tests, 0 echec** | les memes fichiers passent au jet suivant sans qu une ligne ait bouge ; contre-epreuve ciblee faite : les quatre suspects joues ENSEMBLE et isoles rendent **58/59 en 3,85 s** | **SIXIEME et SEPTIEME occurrences de la famille de contention deja documentee** — plafond d attente de 5000 ms contre le cout d import/transform quand 507 fichiers montent en parallele. ⚠ **UN des « echecs » de la premiere passe n en etait PAS un** : `n163` tombait par **assertion** (`titre muet non declare : Tankbeleg nachgereicht — bitte erneut prüfen · Tankbeleg-Konto angepasst`) — deux titres de cloche NEUFS que je venais d ecrire sans les traduire. **La lecon** : dans cette famille, ne jamais classer un fichier « contention » sur le seul fait qu il revient vert ; lire le motif. Un timeout et une assertion ne se ressemblent pas |

## 18.08 · `interaktion.cloche-tous-profils.test.js` — 8ᵉ occurrence de la famille de contention

Pendant le tick du n°250, la suite complète a rendu **1 échec / 508 fichiers** sur ce banc, puis **508/508 verts** au re-run immédiat, sans qu'une seule ligne de code ait bougé entre les deux.

**LE MOTIF A ÉTÉ LU AVANT DE CLASSER** (leçon du 18.08 : dans cette famille, `n163` tombait en réalité par ASSERTION). Ici :
- en isolation, **27/27 en 2,32 s** ;
- dans la suite complète au 2ᵉ passage, vert ;
- aucun rapport avec les modules touchés par le n°250 (`dateien`, `datencenter`) — ce banc lit les cloches de tous les profils.

Classé **contention**, pas défaut. Aucun blocage : `FLAKY_INVESTIGATION_REQUIRED` non déclenché (une seule divergence sur ce banc, non reproductible en isolation).

## 18.08 · 10 fichiers d'un coup — 9ᵉ occurrence, et la plus large

Tick RETEST P2 (après n°250) / défaut n°251. Suite complète : **12 échecs / 10 fichiers**
sur 509 fichiers · 7877 tests. Durée du passage : **374,53 s**, dont `import` cumulé
**4 237,65 s** — soit ~4× la charge des passages précédents (la machine portait le
navigateur du marathon *et* le serveur Playwright).

**LES MOTIFS ONT ÉTÉ LUS AVANT DE CLASSER** (leçon du n°163 : dans cette famille,
un banc peut tomber par ASSERTION et n'avoir rien de commun avec la contention) :

| motif | nb | lecture |
|---|---|---|
| `Test timed out in 5000ms` | **10** | signature classique de la famille |
| `AssertionError: 100→200 hat den Aufwand ver-6.5facht: expected 6.5 to be less than 6` | 1 | `audit.last-200` ⑤ — une assertion de **performance**, donc contention-sensible **par construction** : elle mesure un RATIO de temps sur une machine chargée |
| `AssertionError: expected [] to have a length of 1 but got +0` | 1 | `planung.test.js`, `vi.waitFor` sur `SYNC_LOG_KEY` — **exactement l'assertion déjà nommée aux occurrences 1 à 4** de cette page |

**Aucune assertion métier n'a divergé.**

**CONTRE-ÉPREUVE DÉCISIVE, faite ce tick** : les **10 fichiers rejoués en isolation**
rendent **139/139 verts** — 27 tests en 1,96 s pour les trois bancs sensibles à la date
(`n170`, `n215`, `n228`), 112 tests en 3,72 s pour les sept autres. Contre un plafond de
5 000 ms atteint sous charge.

**VÉRIFICATION STRUCTURELLE** — le correctif du n°251 ne change qu'un **formatage de
date** (`toISOString().slice(0,10)` → `isoDay`) dans `ln/hooks.js`,
`ln/components/LnPruefPanel.jsx` et `dateien/components/BaustellenPostfach.jsx`.
Le seul suspect plausible était `n170-der-kalender-war-ein-heimlicher-eingang`, qui
mesure des **échéances de calendrier** : il est vert en isolation, et il est **déjà nommé
deux fois** dans cette page (occurrences 4 et 6-7) pour la même raison — il dépend de
`vi.useFakeTimers()` et du registre de modules, donc du voisinage d'exécution. Aucun des
neuf autres fichiers n'importe `lib/dates.js` par un chemin que ce correctif modifie.

Le fichier neuf `n251-*.test.js` porte la suite de 508 à 509 fichiers : il **augmente**
la contention sans rien changer au métier.

Classé **contention** — `FLAKY_INVESTIGATION_REQUIRED` non déclenché : aucune divergence
n'est restée inexpliquée, et aucun de ces bancs n'a changé d'issue en isolation.

---

## 18.08 · n°252 — **10ᵉ occurrence** de la famille de contention

Trois passages complets de la suite dans le même tick, **trois sous-ensembles
DIFFÉRENTS en échec** — la signature même de la contention, pas d'un défaut :

| passage | fichiers | échecs | motifs |
|---|---|---|---|
| ① après correctif (avant remise en LF) | 510 | **14** | dont `n136` ⑫ — voir ci-dessous, celui-là était RÉEL |
| ② même code | 510 | **6** | `design.klassen-existieren`, `interaktion.cloche-tous-profils`, `stammdaten` ×2, `n221`, `n136` |
| ③ après remise en LF | 510 | **9** | `interaktion.kollision-cas` ×3, `n163` ⑫, `n166` ⑦, `n91` ①, `stammdaten` ×2, `planung` (dual) |

**Rejoués en isolation : 61/61 verts** (les 6 fichiers du passage ③), et
`src/modules/fuhrpark` **101/101**. Motifs lus un par un comme l'exige la leçon du
n°163 : collisions de clés concurrentes, file hors ligne, écriture duale, scans de
source — **aucune assertion métier**. `FLAKY_INVESTIGATION_REQUIRED` **non déclenché** :
aucune divergence n'est restée inexpliquée.

### Un faux frère qu'il ne faut pas confondre avec la contention

`n136` ⑫ échouait aux passages ① et ② de façon **reproductible en isolation** — donc
pas de la contention. Cause trouvée : mon propre `git stash push` / `pop` (utilisé pour
mesurer le rouge-avant) a fait **récrire les 25 fichiers par git**, qui les a rendus en
**CRLF** alors qu'ils étaient en LF dans la copie de travail. Le banc `n136` ⑫ scanne le
TEXTE SOURCE de `VerlaufView.jsx` avec un motif contenant `\n` : `\r\n` ne correspond
plus. Le dépôt, lui, n'a jamais bougé (git normalise en LF — le `git diff` restait
propre à 80 insertions), mais **la copie de travail suffit à faire mentir la suite**.

Remise en LF des 25 fichiers → `n136` ⑫ vert. **Leçon** : dans ce dépôt les fins de
ligne sont MIXTES (`durchfuehrung/repository.js` en LF, `einsatzsteuerung/logic.js` en
CRLF) ; tout aller-retour par git peut donc basculer un fichier et casser un banc qui
lit du source, sans que le diff n'en montre rien. Vérifier après tout `stash`/`checkout`.

## 18.08 — la suite complète est ROUGE sous charge disque, et le jeu d'échecs CHANGE à chaque tour

Constaté pendant le n°253, deux tours complets de `npx vitest run` :

| tour | durée | échecs | dont `Test timed out in 5000ms` | assertions réelles |
|---|---|---|---|---|
| 1 | 417 s (transform 2042 s) | 27 | **25** | 2 |
| 2 | 458 s (transform 1617 s) | 19 | **18** | 1 |

**Le jeu d'échecs n'est pas le même d'un tour à l'autre** (`design.klassen-existieren`,
`szenario.17`, `n228` apparaissent au tour 2 ; `n166`, `szenario.14/15/27b`, `n124`
disparaissent). Rejoués **isolément**, ils passent tous :
`planung.test.js` 18/18 en 2,7 s (contre un timeout à 5,3 s en groupe) ;
`n166` vert ; `n247` vert en 1,6 s (contre 9,9 s en groupe) ;
`src/modules/unterkunft` + `src/modules/statistik` : **547/547**.

Les deux « assertions réelles » sont elles-mêmes des courses :
`planung` attend un journal via `vi.waitFor`, et `n166` ⑧ lisait l'état laissé par
son frère ⑦ qui venait de **timeouter** — cascade, pas défaut.

**Cause probable identifiée le jour même** : le propriétaire installait Capacitor pendant la
campagne (9 paquets `@capacitor/*` apparus dans `package.json` en cours de tick). Un
`npm install` concurrent affame le disque, et les bancs qui **scannent tout l'arbre
source** (`design.schrift`, `n91-euro`, `stammdaten`, `n163-glocke`) dépassent la
limite de 5 s.

**Règle pour les prochains tours** : un échec de la suite complète **ne se déclare
jamais défaut** sans avoir été rejoué isolément. Ce qui décide, c'est le module touché
joué seul — et l'écran. Aucun de ces échecs n'a jamais touché `unterkunft` ni
`statistik`, les deux modules modifiés.


---

## 18.08 · tick n°255 — la liste des rouges sous charge RÉTRÉCIT à un seul

Suite complète pendant le tick du n°255 : **7933 / 7934**, **un seul fichier rouge** —
`src/data/__tests__/planung.test.js` › « écrit le KV même si l'écriture tables échoue, et
journalise l'échec », un `vi.waitFor` sur `SYNC_LOG_KEY` qui attend une longueur `1` et
reçoit `0`. **Rejoué isolément : 18 / 18.**

C'est la même famille que les six déjà consignées — un `waitFor` qui expire quand la
machine porte 513 fichiers de test en parallèle — et le même verdict : **pas un défaut**.
La règle tient sans changement : *un échec de la suite complète ne se déclare jamais
défaut sans avoir été rejoué isolément.*

Ce qui est neuf et mérite d'être noté : le tick précédent en comptait **six**, celui-ci
**un**. Rien dans le code de ces fichiers n'a bougé entre les deux ticks. La différence
est donc dans la charge de la machine, pas dans le produit — ce qui **confirme** la
lecture « artefact de banc » plutôt que « défaut intermittent », et interdit de compter
la variation elle-même comme un signal produit.

Aucun de ces échecs n'a jamais touché `unterkunft`, le module modifié ce tick.

| suite complète, tick n°256 (18.08) — 1ʳᵉ passe : `interaktion.kollision-cas`, `n163`, `n166`, `szenario.15-grenzfaelle`, `data/planung`, `n91-euro`, `stammdaten` ; 2ᵉ passe : `i18n.coverage`, `lauf500.familie03`, `lauf500.familie20`, `n163`, `szenario.27b`, `stammdaten`, `anschlaege/empfaenger` | oui, même commit, même arbre | passe 1 : **8 FAIL** (6 timeouts 5 000 ms + 2 assertions, dont `['A','B','C','C',…]` du CAS à cinq navigateurs) | passe 2 : **9 FAIL, TOUS timeouts**, et un ENSEMBLE DIFFÉRENT de fichiers | les deux listes ne se recouvrent que par `n163` et `stammdaten` ; les 7 fichiers de la passe 1 rejoués SEULS : **68/68 PASS** | même famille d'instrument que les deux lignes ci-dessus, aggravée ici par un navigateur Playwright + un build concurrents. **PREUVE DIFFÉRENTIELLE DÉCISIVE** : la même suite relancée avec `--testTimeout=25000` rend **7 945 / 7 946**, un seul rouge — `interaktion.kollision-cas > huit navigateurs : le budget de reprises tient encore`, un timeout dans la simulation de concurrence la plus lourde, verte en isolement et étrangère au module touché | `EXPLIQUÉ` — la liste COMPLÈTE des FAIL des deux passes a été relue conformément à l'avertissement ci-dessus : **aucun vrai échec ne s'y cachait** (passe 2 : zéro assertion ; passe 1 : les 2 assertions sont des bancs de concurrence, verts seuls) | — |
| `npx vitest run --testTimeout=25000` (suite complete), tick TEST 59 / n°257 | oui, meme arbre de travail, aucun code retouche entre le passage complet et la contre-epreuve | 18.08 17:48 · **1 fichier FAIL** — `src/data/__tests__/planung.test.js`, `mode 'dual'` → « ecrit le KV meme si l ecriture tables echoue », **exactement la meme assertion** que les occurrences 1 a 5 (`vi.waitFor` sur `SYNC_LOG_KEY`, l. 168, `expected [] to have a length of 1`) | 18.08 17:56 · rejoue **ISOLE** : `18/18 en 1,73 s` | le meme fichier, la meme ligne, vert des qu il est seul | **SIXIEME occurrence de la famille de contention deja documentee** — plafond d attente contre le cout d import quand 515 fichiers montent en parallele (`import` cumule **5 478 s**, la machine portant en plus le navigateur du marathon). Verifie aussi structurellement, en suivant la lecon de la page (lire le MOTIF, pas la couleur) : le motif est un `waitFor` qui expire, pas une assertion metier ; et le correctif du n°257 ne touche que `modules/material/logic.js`, `modules/dateien/logic.js`, deux composants et `legacy/App.jsx` — **rien** dans `src/data/repositories/planung.js` n importe le module material ou dateien, la reciproque n existe pas davantage. Le fichier neuf `n257-*.test.js` porte la suite de 514 a 515 fichiers, ce qui **augmente** la contention sans rien changer au metier | EXPLIQUE — pas d investigation | — |
| `npx vitest run` (suite complète, timeout par défaut **5 000 ms**), tick d'adoption du n°258 — 18.08 20:45→21:24 | oui, même arbre, aucun code retouché pendant le passage | **45 FAIL / 7 839** répartis sur 37 fichiers | **44 des 45 rouges sont `Test timed out in 5000ms`** ; le 45ᵉ est `data/planung.test.js` › `mode 'dual'` › `vi.waitFor` sur `SYNC_LOG_KEY` (`expected [] to have a length of 1`) — **7ᵉ occurrence** de la famille déjà consignée six fois | **ZÉRO assertion métier en échec**, et **aucun** fichier de `modules/material/**` dans la liste — le banc `n258` joué seul rend `16/16 en 1,78 s` | **MÊME FAMILLE, MAIS À UNE ÉCHELLE NEUVE, ET LA CAUSE EST MESURÉE, PAS SUPPOSÉE** : `Duration 2311 s` (**38 min de mur**) pour une suite qui en prend quelques-unes, `transform 7 008 s` et `import 26 235 s` **cumulées** — la machine était affamée. L'aggravation a une source nommée : la suite tournait **pendant que le serveur navigateur partagé du marathon vivait sur le même processeur**, et ce serveur est **mort** dans la même fenêtre (drapeau `BROWSER-WEDGED` posé le même tick). Les deux faits ne sont pas indépendants : la campagne s'est coupé le bras avec lequel elle mesure. **LEÇON OPÉRATOIRE, à appliquer dès le prochain tick** : ne JAMAIS lancer la suite complète dans le même tick qu'une mesure d'écran de production ; et quand elle doit tourner, la lancer avec `--testTimeout=25000` (la contre-épreuve décisive du n°256 l'a déjà établi). Une suite affamée ne prouve rien — **ni dans un sens ni dans l'autre** : elle ne condamne pas le produit, et elle ne l'absout pas non plus. Celle-ci est donc **NON CONCLUANTE** et doit être rejouée au calme **avant tout déploiement** du n°258 | `NON CONCLUANT` — non « expliqué », non « défaut » : le passage est à refaire. La règle de la page tient (le motif, pas la couleur) et elle est ici renforcée d'un corollaire : **un banc qui affame la machine cesse d'être un instrument de mesure** | — |
| `npx vitest run --testTimeout=25000` (suite complète), tick de re-mesure du n°258 — 18.08 21:40→21:46 | oui, **exactement le même arbre** que le passage NON CONCLUANT de la ligne précédente : aucun code retouché entre les deux, `HEAD = faa2bc0` dans les deux cas | **0 FAIL** — `516 fichiers / 7 976 tests, tous verts`, `EXIT=0` | `Duration 361,79 s` (**6 min de mur**, contre 2 311 s / 38 min à la passe affamée) ; `import` cumulé **4 530 s** contre 26 235 s, `transform` **1 246 s** contre 7 008 s | la seule variable changée entre les deux passages est **la charge de la machine** : ici le navigateur partagé était AU REPOS (aucun appel `browser_*` pendant le passage) et le plafond d'attente à 25 000 ms | **LA LIGNE PRÉCÉDENTE EST DONC TRANCHÉE : les 45 rouges étaient DE LA FAMINE, PAS DU PRODUIT.** C'est une preuve différentielle propre — même code, même arbre, même commit, seule la ressource change : 45 rouges → 0. La 7ᵉ occurrence de la contention `planung.test.js` disparaît elle aussi. Et le compte de tests MONTE de 7 839 à 7 976 (+137) : à la passe affamée, des fichiers entiers expiraient **avant d'avoir déclaré leurs cas** — une suite affamée ne compte même pas ce qu'elle prétend mesurer. **La leçon opératoire écrite au tick précédent est confirmée par l'expérience et devient une règle : suite complète et mesure d'écran ne partagent jamais le même processeur, et le plafond reste à 25 000 ms.** | `EXPLIQUÉ` — la ligne `NON CONCLUANT` ci-dessus est **résolue** : elle n'a jamais rien dit du produit, et le passage au calme l'établit. Aucun blocage `FLAKY_INVESTIGATION_REQUIRED` ne subsiste | `faa2bc0` → déployé `15d14533-19b6-4cd5-9427-d87004cc8f2b` |

| `npx vitest run` (suite complète, timeout par défaut **5 000 ms**), tick du n°260 — 18.08 23:20→23:22 | oui, même arbre, aucun code retouché entre les deux passages | **2 FAIL / 8 000** — `n163 ⑫ « la DETTE est nommée »` (**Test timed out in 5000ms**, il scanne toutes les sources) et `data/planung.test.js` › `mode 'dual'` (`vi.waitFor` sur l'écriture best-effort) | **RE-JOUÉS EN ISOLEMENT DANS LE MÊME TICK : 2 fichiers, 30 tests, 0 échec.** Même signature que les lignes précédentes de ce registre : les deux rouges sont des **délais sous charge** (le passage complet affichait `transform 255 s / import 878 s` — la machine tournait un build en parallèle), jamais des assertions métier. Aucun des deux fichiers ne touche `projekte/logic.js`. **Pas d'enquête FLAKY ouverte** : le motif est connu, documenté trois fois, et la règle de la maison est écrite — la suite se juge **au calme**, sinon elle ne juge rien |

| `npx vitest run` (suite complète, timeout par défaut **5 000 ms**), tick du `n°263` — 19.08 01:48→01:53 | oui, **même arbre exactement** : les deux passages portent le correctif `n°263`, aucun code retouché entre eux | passe 1 (`Duration 136,49 s`, `import` cumulé **1 466 s**) : **4 FAIL / 8 038** sur 3 fichiers — `interaktion.cloche-tous-profils ⑦`, `n170 ⑥` et `⑦` (bornes de calendrier), `data/planung.test.js` › `mode 'dual'` (`vi.waitFor` sur `SYNC_LOG_KEY`) | passe 2 (`Duration 62,71 s`, `import` cumulé **512 s**) : **521 fichiers / 8 038 tests, 0 échec** | **PREUVE DIFFÉRENTIELLE À QUATRE PASSAGES, et elle disculpe le correctif ligne par ligne** : ① les 3 fichiers rejoués SEULS **sans** le correctif → `3 fichiers / 54 tests verts` ; ② les 3 fichiers rejoués SEULS **avec** le correctif → `3 fichiers / 54 tests verts` ; ③ la suite COMPLÈTE **sans** le correctif → **seul le banc `n263` est rouge** (10/11, le rouge-avant attendu), les 3 fichiers y **passent** ; ④ la suite COMPLÈTE **avec** le correctif, au calme → **tout vert**. Le correctif ne touche que `material/logic.js#echtzeitUebersicht` : ni `interaktion.cloche-*`, ni `n170` (échéances de Lohn), ni `data/repositories/planung.js` n'importent ce module | **HUITIÈME occurrence de la famille de contention déjà consignée sept fois** — le rapport de durées le dit seul : 136 s contre 63 s pour la même suite, `import` cumulé 1 466 s contre 512 s. La machine portait encore le build et le navigateur du marathon au premier passage. `n170` est en outre un banc de **bornes de dates** (« le 15 est encore du bon côté ») : sous famine, `await` + horloge est exactement ce qui glisse. **La règle de la maison tient et a été appliquée** : la suite se juge au calme, et c'est le passage au calme qui a autorisé le déploiement | `EXPLIQUÉ` — aucune enquête ouverte, aucun `FLAKY_INVESTIGATION_REQUIRED` | `n263` → déployé `1bfbc438-9184-4a18-b8f2-78302f6cf768` |

| `npx vitest run` (suite complete, timeout par defaut **5 000 ms**), tick du `n°266` — 19.08 04:09→04:13 | oui, **meme arbre exactement** : les deux passages portent le correctif `n°266`, aucun code retouche entre eux | passe 1 (`Duration 83,19 s`, `import` cumule **782 s**) : **1 FAIL / 8 092** — `szenario.27b-P14-alltag.test.js` › `J5 · la Verwaltung documente PENDANT que le Statistiker decide`, **`Test timed out in 5000ms`** (mesure : 6 001 ms) | passe 2 (`Duration 90,91 s`, `import` cumule **929 s**) : **524 fichiers / 8 092 tests, 0 echec** | **PREUVE DIFFERENTIELLE EN TROIS TEMPS** : ① le fichier rejoue SEUL, meme arbre → `100/100 en 139 ms` (`Duration 2,37 s`) ; ② la suite complete rejouee sans rien toucher → tout vert ; ③ le correctif ne touche que `notifications/{ereignisse,repository}.js` et les quatre `*Waechter.jsx` — `szenario.27b` ne charge aucun Waechter et son cas J5 est une concurrence Verwaltung/Statistiker. Le nom du cas le dit lui-meme : il **attend** deux ecritures concurrentes, c est exactement ce qui glisse sous famine | **NEUVIEME occurrence de la famille de contention deja consignee huit fois** — 6 001 ms mesures contre 139 ms au calme pour le meme fichier. La machine portait le serveur navigateur partage du marathon pendant la passe 1. La regle de la maison tient et a ete appliquee : **c est le passage au calme qui a autorise le deploiement** | `EXPLIQUE` — aucune enquete ouverte, aucun `FLAKY_INVESTIGATION_REQUIRED` | `n266` → deploye `5b9975e2-02e1-4877-bdc5-6de26f90bc0a` |

## 19.08 · tick n°267 — 10ᵉ occurrence de la famille de contention, et la plus instructive

Deux passages COMPLETS de la suite, **sans qu'une ligne de code bouge entre les deux** :

| passage | échecs | fichiers |
|---|---|---|
| 1 | **1** / 525 fichiers · 8104 tests | `interaktion.cloche-tous-profils` ⑦ |
| 2 | **3** / 525 fichiers · 8104 tests | `n170` ⑥ et ⑦, `data/planung` |

**Les fichiers ne sont pas les mêmes d'un passage à l'autre** — celui qui tombe au
premier est vert au second, et réciproquement. Signature de contention, pas de défaut.

**LES MOTIFS ONT ÉTÉ LUS AVANT DE CLASSER** (leçon du n°163) :

| motif | lecture |
|---|---|
| `Test timed out in 5000ms` (`cloche-tous-profils` ⑦, `n170` ⑥) | signature classique de la famille |
| `AssertionError: expected [] to have a length of 1 but got +0` (`data/planung`) | **exactement** l'assertion `vi.waitFor` sur `SYNC_LOG_KEY` déjà nommée aux occurrences 1–4 et 9 |
| `AssertionError: expected '2026-09-15' to be '2026-08-15'` (`n170` ⑦) | **une assertion métier — donc examinée, pas classée d'office.** Elle suit IMMÉDIATEMENT le timeout de ⑥ *dans le même fichier* : ⑥ manipule la date du jour (« posé le 10 → août ; posé le 20 → septembre ») et, tué en vol, n'a pas rendu son horloge. ⑦ hérite d'un « aujourd'hui » de septembre. **Cascade du timeout, pas divergence de règle** |

**CONTRE-ÉPREUVE** : les deux fichiers du 2ᵉ passage rejoués ensemble en isolation →
**27/27 verts en 619 ms de tests** ; `cloche-tous-profils` seul → **27/27 en 683 ms**.
Aucune assertion métier ne diverge quand le banc a le processeur.

**AUCUN LIEN AVEC LE TICK** : le n°267 touche `kraftstoff/logic.js` (un export ajouté)
et `LeitstandAnfragen.jsx` (une ligne de filtre). Ni `n170` (calendrier / échéances de
salaire), ni `planung` (double écriture KV/tables), ni `cloche-tous-profils` (routage
des cloches) n'importe ces fichiers. Le banc `n267` lui-même : **12/12 aux deux
passages**, et **7/12 en échec** contre le code d'avant.

Classé **contention**. `FLAKY_INVESTIGATION_REQUIRED` non déclenché : chaque divergence
est expliquée (charge machine, et pour `n170` ⑦ une cascade lisible), et aucune n'est
reproductible en isolation.

## 19.08 (tick n°268) — 11ᵉ occurrence de contention, de la SUITE cette fois

Trois exécutions de `npx vitest run` sur le MÊME arbre, à quelques minutes :
· exécution 1 — `6 failed | 520 passed (526)` fichiers, `6 failed (8120)` tests ;
· exécution 2 et 3 — `1 failed (526)`, et c'était un VRAI rouge (`n142` ⑧, une
  assertion sur le TEXTE SOURCE du call site, cassée par l'ajout légitime du
  champ `artikelId` — corrigée, la règle des trois champs restant exigée) ;
· exécution 4, après correction — `7 failed`, mais une famille TOUTE AUTRE :
  `design.kontrast-kopfzeile`, `interaktion.backup-portee`, `n163` ⑫, `n170` ⑥⑦,
  `planung.test` (mode dual), `stammdaten` (numéros de portable). Aucune ne
  touche au matériel ni aux notifications.

**PREUVE DIFFÉRENTIELLE** : les six fichiers rejoués ENSEMBLE et SEULS →
`6 passed (6) · 58 tests passed`. Puis la suite entière relancée avec
`--maxWorkers=4` → **526/526 fichiers, 8120/8120 tests**. La variable est la
CHARGE, pas le produit : ces bancs-là lisent l'arborescence `src/` entière et
souffrent quand tous les workers tirent en même temps.

Classé **contention du banc**, comme les dix précédentes.
`FLAKY_INVESTIGATION_REQUIRED` non déclenché : la divergence est expliquée,
non reproductible en isolation, et la mesure de référence de ce tick est celle
à 4 workers. **RÈGLE POUR LES PROCHAINS TICKS** : un rouge de suite complète se
rejoue en isolation AVANT d'être nommé défaut — et le verdict de déploiement se
prend sur la course à 4 workers.

---

## 19.08 08:12 — TICK `n°269` : DEUX ROUGES DE SUITE COMPLÈTE, DEUX FICHIERS DIFFÉRENTS, AUCUN DÉFAUT

La règle du tick précédent (« un rouge de suite complète se rejoue en isolation
AVANT d'être nommé défaut ») a été appliquée, et elle a payé deux fois.

| course | commande | rouge | verdict isolé |
|---|---|---|---|
| A — AVEC le banc `n269` | `npx vitest run` | `n170` ⑥ et ⑦ (**8136/8138**) | `n170` seul : **9/9 vert** |
| B — SANS le banc `n269` (fichier déplacé) | `npx vitest run` | `data/planung.test.js` « écrit le KV même si l'écriture tables échoue » (**8119/8120**) | les deux ensemble : **27/27 vert** |

**Ce que la course B tranche** : le rouge n'est PAS attribuable au correctif du
n°269 — sans lui la suite est rouge AILLEURS. Deux courses, deux fichiers
différents, aucun des deux reproductible seul : c'est de la **contention de
banc** (forks parallèles sous Windows, avec le navigateur de campagne et le
superviseur en concurrence), pas un défaut produit.

**La signature du rouge `n170`** mérite d'être écrite, parce qu'elle est
diagnostique : `echeanceAm("2026-08-15")` rendait `"2026-09-15"`, c'est-à-dire
EXACTEMENT ce que donne l'horloge RÉELLE du jour (19.08, après le 15). Le
`vi.setSystemTime` du fichier n'avait donc pas pris — un artefact d'horloge
feinte sous charge, jamais une règle métier fausse. Le même fichier repasse au
vert dès qu'il court seul.

`FLAKY_INVESTIGATION_REQUIRED` **non déclenché** : la divergence est expliquée,
non reproductible en isolation, et elle ne touche aucune unité de ce tick.
Elle est portée en file `P3` pour être traitée pour elle-même.

---

## 19.08 — RÉSOLUTION : la divergence avait un nom, `n°271`

Les entrées ci-dessus décrivaient une suite qui rougissait « sur un fichier
différent à chaque course ». La **4ᵉ mesure** (19.08 09:28, course à froid)
a donné la réponse, et ce n'était pas une flakiness :

* **11 rouges sur 8148**, dont **DIX `Test timed out in 5000ms`**, mesurés
  entre **5.3 s et 6.3 s** — tous à quelques centaines de ms de la ligne ;
* `vite.config.js` n'avait **aucune section `test`** : toute la suite courait
  sur le `testTimeout` de **5 s par défaut**, quand la même course annonce
  **`import 1860.74s`** pour 177 s de tests.

**Le fichier changeait parce qu'il n'avait aucune raison d'être le même.**
Un seuil global, une victime tirée au sort parmi les bancs coûteux. Ce que
les trois premières entrées lisaient comme trois défauts distincts était un
seul réglage absent.

Deux symptômes qui semblaient indépendants s'y rattachent :

* `n170` ⑥⑦ — « `vi.setSystemTime` sans effet, la valeur rendue est celle de
  l'horloge RÉELLE ». L'horloge n'était pas démentie : le test était **avorté
  en plein vol** pendant ses `await import()`. **Conséquence, pas cause.**
* `planung.test.js` — seul rouge non-timeout, même cause sous un autre délai :
  `vi.waitFor` attend **1000 ms par défaut** et le chemin d'échec traverse un
  `import()` **à froid** du client Supabase.

### Ce qui reste honnêtement ouvert

Le différentiel **ne se ferme pas**. Rejouée avec `--testTimeout=5000`, la
suite est restée **VERTE** dans quatre conditions de charge croissante
(`import` 692 s → 823 s → 1346 s, cette dernière avec un build concurrent et
le navigateur ouvert). La condition qui produisait les rouges — `import`
**1860 s** — ne s'est pas représentée.

`FLAKY_INVESTIGATION_REQUIRED` **non déclenché**, mais pour une raison qu'il
faut dire : la divergence n'est plus inexpliquée, elle est expliquée **et non
contre-mesurée**. La vérification est portée en file `P3` avec son critère de
lecture — *à la prochaine course rouge sous charge, lire la durée de chaque
rouge avant tout autre geste* : proche de 20 s → le délai n'était pas la
réponse, rouvrir.

---

## 19.08 (tick `n°276`) — 2ᵉ MESURE DE LA FAMILLE « TIMEOUT SOUS CHARGE ». LE DÉLAI DU `n°271` N'A PAS SUFFI.

**Course** : suite complète pendant le tick du `n°276`, navigateur de campagne ouvert.
**Résultat** : `8219 passed | 2 failed (8221)`, 534 fichiers.
**Charge** : `import` **2465,92 s** — *la plus lourde jamais enregistrée*, **32 % au-dessus**
des 1860 s de la course qui avait produit les 11 rouges d'origine.

| banc | durée | verdict |
|---|---|---|
| `interaktion.cloche-tous-profils` ⑦ | **32929 ms** | `Test timed out in 20000ms` |
| `lib/stammdaten` (« aucun numéro de portable… ») | **28359 ms** | `Test timed out in 20000ms` |

**RELANCÉS SEULS** : `34/34` verts en **8,82 s** (`import` **12,18 s**).

**LECTURE, FAITE AVANT TOUT AUTRE GESTE** — c'est ce que la file `P3` exigeait :

* dépassement relatif **1,65×** et **1,42×** l'échéance. Le précédent que le `n°271` avait
  déjà attribué à la famine (`n163`, **12815 ms** sous une échéance de **5000 ms**) valait
  **2,56×** : ces deux-ci dépassent **moins**. La signature « worker affamé, pas arrêté » ne
  change donc pas de nature — un blocage réel resterait bloqué, et ils finissent en 8,82 s dès
  qu'on leur laisse la machine ;
* la **population n'a pas changé** : ce sont deux des six bancs d'**analyse statique** que le
  `n°271` avait nommément listés (ils relisent l'arbre des sources à chaque course) ;
* **aucun défaut produit** : ni argent, ni écran, ni règle métier.

**CE QUE CETTE MESURE INFIRME, ET QUI EST ÉCRIT SANS ARRANGEMENT** : relever l'échéance de
5 s à 20 s (`n°271`) **n'a pas empêché les rouges** à cette charge. Le mécanisme tient ;
**la marge, non**. La ligne `P3` reste `OPEN` et gagne le fait qui lui manquait : **le seuil
n'est pas une constante à choisir** — c'est une course entre une échéance fixe et un coût
d'import qui, lui, croît avec la suite. Un `testTimeout` plus grand ne ferait que déplacer le
point de rupture, et finirait par masquer un vrai rouge, ce que la file cherchait justement à
empêcher. **Le correctif est du côté du coût d'import** (mettre en cache ou hisser la lecture
de l'arbre des sources de ces six bancs), pas du chronomètre.

**ÉTAT** : `FLAKY` documenté, cause mécanique établie, **pas** `FLAKY_INVESTIGATION_REQUIRED`
— les deux issues sont expliquées par la même cause mesurée, et l'isolation les départage
sans ambiguïté. Aucune preuve de campagne ne repose sur ces deux bancs.

---

## 19.08.2026 — 3ᵉ MESURE DE LA FAMILLE « TIMEOUT SOUS CHARGE » (tick `n°277`)

**Ce qui a été mesuré, sans rien changer au chronomètre** :

* suite complète, après le correctif `n°277` : **8239 passed / 1 failed (8240)** — l'unique
  rouge est `src/data/__tests__/planung.test.js > mode 'dual' … > écrit le KV même si
  l'écriture tables échoue`, `Test timed out in 20000ms` à **20 601 ms** ;
* **le même fichier, seul : `18 passed (18)` en `1,56 s`** — soit un facteur **~13 000** entre
  les deux contextes sur le même test.

**CE QUE CETTE 3ᵉ MESURE APPREND.** Le tick précédent avait **deux** rouges de cette famille,
celui-ci en a **un** — sur une suite qui a *grandi* de 19 tests. Le nombre de victimes n'est
donc pas monotone avec la taille de la suite : il dépend de l'ordonnancement des workers, ce
qui **confirme** la cause déjà établie (famine d'un worker pendant une phase d'import coûteuse)
et **infirme** définitivement l'hypothèse d'un test lent en soi. La marge posée par le `n°271`
reste insuffisante — la ligne `P3` de la file garde donc son motif, enrichi de cette mesure.

**ÉTAT** : inchangé — `FLAKY` documenté, **pas** `FLAKY_INVESTIGATION_REQUIRED`. Aucune preuve
du `n°277` ne repose sur ce banc : le banc `n277` est vert en isolation (`19/19`) **et** dans
la suite complète.

---

## 20.08.2026 — CONTENTION `n°271`, 4ᵉ MESURE : **6 rouges, 5 fichiers, tous verts seuls**

Suite complète lancée pendant le tick `n280` : **8 274 passed / 8 280**
(538 fichiers), durée **697,47 s** (`transform` 2 144,93 s, `import`
8 024,40 s cumulés — la signature même de la famine).

Les 6 rouges, **tous** des expirations de délai, aucun échec d'assertion
métier :

| fichier | cas | symptôme |
|---|---|---|
| `src/__tests__/n170-…heimlicher-eingang` | ⑥ et ⑦ | `Test timed out in 20000ms` |
| `src/__tests__/n163-…sprache-des-lesers` | ⑫ | `Test timed out in 20000ms` (39 575 ms observés) |
| `src/__tests__/interaktion.cloche-tous-profils` | ⑦ | `Test timed out in 20000ms` |
| `src/__tests__/design.schrift-einheitlich` | 1 | `Test timed out in 20000ms` |
| `src/data/__tests__/planung.test.js` | 1 | `vi.waitFor` 15 000 ms épuisé |

**PREUVE DIFFÉRENTIELLE, FAITE DANS LE MÊME TICK** : ces **5 fichiers rejoués
SEULS** → **74/74 verts en 3,28 s**. Le même code, la même minute, sans les
537 autres fichiers : deux cent fois plus rapide et intégralement vert. La
cause reste celle du `n°271` — famine d'un worker pendant une phase d'import
coûteuse — et non un test lent en soi.

Un run antérieur du même soir (00:25) s'était même terminé par
`Worker exited unexpectedly` après deux `Timeout terminating forks worker`.

**ÉTAT** : inchangé — `FLAKY` documenté, **pas**
`FLAKY_INVESTIGATION_REQUIRED`. **Aucune preuve du `n°280` ne repose sur ces
bancs** : aucun des 5 fichiers ne touche `datev.js`, `geld.js` ni
`StatistikBereich.jsx`, et le banc `n280` est vert en isolation (`13/13`)
**comme** dans la suite complète. La ligne `P3` de la file garde son motif,
enrichie de cette quatrième mesure.

---

## 20.08.2026 (tick `n°281`) — CONTENTION `n°271`, 5ᵉ MESURE : **LA SUITE ENTIÈRE, DEUX FOIS, MÊME CODE**

C'est la mesure différentielle la plus nette obtenue jusqu'ici, parce qu'elle ne
porte pas sur cinq fichiers rejoués à part : elle porte sur **la suite
complète, deux fois de suite, sur le même arbre de travail**.

| passage | fichiers | tests | durée | `import` cumulé | verdict |
|---|---|---|---|---|---|
| 1ᵉʳ | 533 / **539** | 8 286 / **8 293** | **802,18 s** | 9 151,36 s | **7 rouges** |
| 2ᵉ | **539 / 539** | **8 293 / 8 293** | **212,43 s** | 2 420,60 s | **`EXIT=0`** |

Les **7 rouges** du premier passage sont **tous** `Test timed out in 20000ms` —
**aucune assertion métier**. Deux d'entre eux sont nommés au journal :
`src/modules/ln/__tests__/warnung.test.js` (« le Sakra (150/175) et le BÜP
(325/350) ») et `src/modules/notation/__tests__/repository.test.js` (« ajoute un
événement manuel »). **Ce ne sont pas les mêmes fichiers qu'au 4ᵉ passage** — la
famine se déplace, ce qui **confirme** le mécanisme (un worker affamé pendant
une phase d'import coûteuse) et **infirme** une nouvelle fois l'hypothèse d'un
test lent en soi.

**Le même code, la même minute, sans rien changer : quatre fois plus vite et
intégralement vert.** Le premier passage tournait pendant que rien d'autre ne
tournait — c'est la charge de la suite elle-même qui produit la famine.

**ÉTAT** : inchangé — `FLAKY` documenté, **pas**
`FLAKY_INVESTIGATION_REQUIRED`. **Aucune preuve du `n°281` ne repose sur ces
bancs** : ni `warnung.test.js` ni `notation/repository.test.js` ne touchent
`globalSuche.js`, `GlobalSearch.jsx` ou `geld.js`, et le banc `n281` est vert
en isolation (`13/13`) **comme** dans la suite complète des deux passages. La
ligne `P3` de la file garde son motif, enrichie de cette cinquième mesure.

---

## 20.08 · contention `n°271` — **SIXIÈME** mesure (tick `n°282`)

Même signature, encore : **1ᵉʳ passage** de la suite complète après la
rétractation → `3 failed | 8290 passed`, dont **UN SEUL** rouge sans assertion
métier — `interaktion.cloche-tous-profils.test.js > ⑦ … destinataire d'un
événement de son métier`, **`Test timed out in 20000ms`** (le fichier annonce
`22229ms` pour 27 tests). Les deux autres rouges du même passage étaient de
VRAIS retours de banc à faire (`n134` huitième porte, `szenario200.01` régime
ÜZ) — traités, pas ignorés.

**2ᵉ passage, même code, quelques minutes plus tard** : **8 293/8 293**,
539/539 fichiers, `EXIT=0`, **149 s** — le fichier de la cloche vert, sans
qu'une ligne de lui ait changé.

**ÉTAT** : inchangé — `FLAKY` documenté, **pas**
`FLAKY_INVESTIGATION_REQUIRED`. **Aucune preuve du `n°282` ne repose sur ce
banc** : `interaktion.cloche-tous-profils.test.js` ne touche ni `vertrag.js`,
ni `lohn.js`, ni `modules/lohn/**` ; le banc `n282` est vert en isolation
(`9/9`, 3,05 s) **et** dans les deux passages complets. La ligne `P3` de la
file garde son motif, enrichie de cette sixième mesure.

## `n°283` — UNE COURSE N'EST PAS UNE INSTABILITÉ (20.08)

Ce défaut se présentait comme un cas d'école de FLAKY : le **même** geste, sur
le **même** écran, avec le **même** état, donnait deux résultats. La 2ᵉ saisie
manuelle disparaissait le 20.08 (`n°281`, différentiel `B′`) et **ne
disparaissait pas** quand on la rejouait au début de ce tick (`P-N283-B`,
tenue 130 s).

**Ce n'était pas de l'instabilité : c'était une fenêtre.** La sonde posée sur
le pont réel a montré la variable cachée — l'instant du geste **par rapport à
une lecture déjà en vol**. Mesurée sans perturbation : **131 ms** d'écart entre
un GET du cycle et un SET de saisie. Sur un cycle de 15 s et un aller-retour de
~150 ms, cela fait environ **1 %** des saisies ; sur un téléphone de chantier,
davantage.

**LEÇON, à relire avant de classer quoi que ce soit FLAKY** : avant d'écrire
« divergence inexpliquée », chercher l'**horloge**. Deux résultats pour un même
geste ne veulent pas dire « non reproductible » — ils veulent souvent dire
qu'une variable n'est pas encore nommée. Ici il a fallu **instrumenter le
pont** pour la voir, puis **la commander** (latence maîtrisée, unique,
réversible) pour la mesurer. Une fois nommée, la reproduction est devenue
déterministe des deux côtés du correctif.

**Aucune ligne FLAKY ouverte pour le `n°283`.** La contention du `n°271` reste
la seule divergence documentée de la campagne, et elle n'a **pas** reparu ici :
suite complète **8 302/8 302** en un seul passage.

---

## 20.08 · contention `n°271` — **SEPTIÈME** mesure : **ON A ENFIN CHRONOMÉTRÉ CE QU'ON ACCUSAIT**

Les six mesures précédentes décrivaient toutes le **symptôme** (des expirations
qui se déplacent de fichier en fichier) et convergeaient vers une **cause
nommée mais jamais chiffrée** : « les six bancs d'analyse statique relisent
l'arbre des sources ». Ce tick a fait la seule chose qui manquait — **mesurer
cette dépense** au lieu de la supposer.

### ① l'arbre, et ce qu'il coûte vraiment

| grandeur | valeur mesurée |
|---|---|
| fichiers `.js/.jsx` sous `src`, hors `__tests__` | **289** — 7 536 680 octets |
| fichiers `.js/.jsx` sous `src`, bancs compris | **830** — 12 994 509 octets |
| lecture INTÉGRALE à vide, 1ᵉʳ passage | **213,6 ms** |
| … 2ᵉ et 3ᵉ passages (cache disque chaud) | **41,3 ms** · **36,8 ms** |

### ② les six scanners joués SEULS, avec `stammdaten`

`76/76` verts — **`Duration 3,22 s`** (`transform 5,79 s`, `import 6,16 s`,
`tests 4,07 s`).

| test | coût mesuré |
|---|---|
| `cloche-tous-profils ⑦` — **la victime du 19.08 (32 929 ms) et du 20.08 (22 229 ms)** | **60 ms** |
| `stammdaten`, son test le plus cher | **148 ms** |
| `n173 ⑩` · `n171 ⑨` · `n124 ①` | 1 081 ms · 887 ms · 845 ms |

### ③ la même lecture d'arbre, 14 fois, PENDANT la suite complète

médiane **183 ms** · min **46,5 ms** · max **3 938,7 ms**.

### ④ ce que ça réfute

Mettre l'arbre en cache économiserait **au mieux ~4 s** sur un test mort à
**32 929 ms**. Il manque un facteur **8**. **La lecture d'arbre n'est pas la
dépense qui tue** — et le correctif que la file prescrivait depuis le 19.08
(« leur donner une lecture d'arbre mise en cache ») **n'a donc PAS été écrit** :
il aurait produit un vert qui ne prouve rien.

**ET IL Y A PLUS FORT, INDÉPENDANT DE TOUT CHRONOMÈTRE : LES DEUX VICTIMES DU
19.08 PORTAIENT DÉJÀ CETTE CORRECTION.**

* `interaktion.cloche-tous-profils.test.js` **l. 49** : `let _cache = null;`, et
  le commentaire au-dessus dit mot pour mot « **On le calcule UNE fois.** » — la
  mémoïsation est là depuis le `n°53`. Ce banc est mort à **32 929 ms** le 19.08
  et à **22 229 ms** le 20.08 (6ᵉ mesure), **avec son cache**.
* `stammdaten.test.js` **l. 38** : `const FICHIERS = produktionsDateien();` — le
  parcours de l'arbre est **hissé au niveau module**, exactement la seconde
  branche prescrite (« hissée en `beforeAll` partagé »). Ce banc est mort à
  **28 359 ms** le 19.08, **avec son parcours hissé**.

La file prescrivait donc, depuis le 19.08, d'appliquer aux deux victimes une
correction **qu'elles portaient déjà**. Personne ne l'avait vérifié : il aurait
suffi d'ouvrir les deux fichiers. C'est la même faute que la mesure ⑦ ci-dessous
nomme — **déduire au lieu de regarder**.

### ⑤ ce que ça révèle, et qui est neuf

La machine porte **16 CPU logiques mais 7,7 Go de RAM**, et vitest 4 lance
jusqu'à `CPU−1` processus. Relevé pendant les courses : mémoire libre
**0,18–0,24 Go** au plus bas, `WorkingSet` cumulé des processus node au pic
**1,85 Go**.

Et la corrélation est directe, relevé par relevé :

| lecture d'arbre | mémoire libre au même instant |
|---|---|
| **3 938,7 ms** | **0,22 Go** |
| **2 474,6 ms** | **0,24 Go** |
| 164–295 ms | 0,33–0,68 Go |
| **46,5–52,6 ms** | **1,18–1,26 Go** |

« Worker affamé » cesse d'être une image : la variable qui covarie est la
**pression mémoire**, pas le coût de scan. Le CPU n'a jamais été la ressource
rare ici — la RAM l'est.

### ⑥ la condition rouge ne s'est pas représentée — et la charge n'était pas équivalente

| passage | fichiers | tests | durée | `import` cumulé | expirations |
|---|---|---|---|---|---|
| A | 540 | 8 302 | **76,80 s** | **706,00 s** | **0** |
| B | 540 | 8 302 | **71,84 s** | **635,65 s** | **0** |

Le 19.08 annonçait `import` **2 465,92 s** — **3,5× plus lourd**. Ces deux
courses **ne confirment rien et n'infirment rien** sur le seuil : c'est écrit
tel quel, comme la ligne `P3` l'exigeait.

**ÉTAT** : inchangé — `FLAKY` documenté, **pas**
`FLAKY_INVESTIGATION_REQUIRED`. **Aucune preuve de ce tick ne repose sur ces
bancs** : ce tick n'a touché aucune ligne de code applicatif.

**LA CONTRE-MESURE QUI RESTE À FAIRE**, et qui n'a **jamais** été essayée :
borner le pool (`--maxWorkers` / `poolOptions`) et rejouer sous charge, mémoire
libre relevée à chaque passe. `vite.config.js` l'écarte explicitement — « brider
les workers rendrait chaque verdict plus lent alors que le probleme n etait pas
la charge mais l echeance » — mais c'est une **hypothèse**, et c'est celle que
la 2ᵉ mesure (19.08) a déjà démentie : relever l'échéance de 5 s à 20 s n'a pas
empêché les rouges.

### ⑦ leçon de méthode

Six mesures ont décrit le symptôme avec de plus en plus de précision sans
jamais chronométrer l'accusé. **Une cause nommée n'est pas une cause mesurée**
— et une correction déduite d'une cause non mesurée est un vert qui ne prouve
rien. Le seul geste qui a fait avancer cette ligne, c'est un chronomètre posé
sur la dépense elle-même, à vide **et** sous charge.

---

## 8ᵉ MESURE — 20.08 · LA DIVERGENCE A UNE CAUSE, ET ELLE EST CORRIGÉE (`n°285`)

La contre-mesure annoncée ci-dessus comme « jamais essayée » **a été essayée**.
Trois courses de la suite complète, même machine, même session, sonde mémoire
toutes les 8 s.

| pool | `Duration` | `import` cumulé | mémoire libre (plancher) | lecture d'arbre (max / médiane) |
|---|---|---|---|---|
| **défaut** (`CPU−1` = 15) | 106,20 s | **1 069,43 s** | **0,033 Go** | **20 956,3 ms** / 869,6 ms |
| `--maxWorkers=4` | **72,06 s** | 146,92 s | 0,224 Go | 331,3 ms / 168,7 ms |
| `--maxWorkers=2` | 99,94 s | **94,24 s** | **0,325 Go** | 245,7 ms / 60,9 ms |

**CE QUI EST DÉMONTRÉ, PAS DÉDUIT.** La lecture d'arbre est une **E/S pure** :
289 fichiers, 7 391 594 octets, exactement le même travail à chaque passe, quel
que soit le pool. Elle coûte **46 ms machine au repos**. Sous pool libre elle
atteint **20 956 ms** — **455×**, sans qu'un octet de travail change. Ce n'est
pas une dépense qui augmente, c'est un accès qui est refusé. Et l'`import`
cumulé s'effondre de **1 069 s à 147 s** sans qu'un seul `import` disparaisse :
**l'`import` cumulé mesurait la famine, pas le graphe**.

**LA VALEUR QUE PERSONNE NE LISAIT — famille (ii).** 16 CPU logiques pour
**7,21 Go** de RAM. vitest dimensionne son pool sur les CPU **seuls** ; le
plafond mémoire est un fait disponible (`os.totalmem()`) qu'aucun réglage ne
consultait. Plus de CPU que de gigaoctets : le défaut était structurel.

**LA PHRASE QUI A COÛTÉ DEUX JOURS.** `vite.config.js` portait, au présent de
l'indicatif : « brider les workers rendrait chaque verdict plus lent alors que
le probleme n etait pas la charge mais l echeance ». Mesuré : brider à 4 rend le
verdict **34,14 s PLUS VITE**. C'est cette phrase — une hypothèse habillée en
fait, dans un commentaire — que les 6ᵉ et 7ᵉ mesures citaient pour écarter la
seule contre-mesure qui marchait. Elle est conservée dans le fichier, mais
**citée et marquée réfutée**, et un banc (`n285` ③) interdit qu'elle y
reparaisse comme règle.

**ÉTAT** : la divergence garde son statut `FLAKY` **documenté** — jamais
`FLAKY_INVESTIGATION_REQUIRED` — et elle a désormais **une cause mesurée et un
correctif posé**. Ce qui reste ouvert n'est plus la cause mais la **preuve par
reproduction** : la course rouge du 19.08 (`import` 2 465,92 s) ne s'est pas
représentée et, l'`import` étant maintenant borné à ~145 s, elle est
probablement devenue inatteignable. **C'est une inférence** — une ligne `P3`
neuve la surveille : trois courses sous `import` 200 s sans expiration pour
clore, une seule expiration pour rouvrir.

### ⑧ leçon de méthode, suite

La 7ᵉ mesure disait « une cause nommée n'est pas une cause mesurée ». La 8ᵉ en
ajoute une : **un commentaire de code qui écarte une piste est un verdict sans
preuve**. Celui-ci a survécu à quatre mesures parce qu'il était écrit au
présent, dans le fichier même que la campagne relisait à chaque tour. Une
hypothèse doit se lire comme une hypothèse, ou elle finit par gouverner.

### ⑨ compteur de la surveillance (ligne `P3` l.134)

- **course 1/3** — 20.08, tick `n°286` : `import` **131,85 s**, zéro expiration
  (mémoire libre **non relevée** — manque nommé).
- **course 2/3** — 20.08, tick suivant : `import` **159,74 s**, zéro expiration
  (`timed out` = 0 occurrence au journal), plancher mémoire **0,254 Go** sur
  7,21 Go, palier **0,718 Go** après libération du pool.

- **course 3/3** — 20.08, tick suivant : `import` **191,36 s**, zéro expiration
  (`timed out` = 0 occurrence), plancher mémoire **0,075 Go**, palier **0,454 Go**
  après libération du pool. **Ligne `P3` l.134 `CLOSED`.**

⚠ **`+21,2 % d'`import` à volume identique** (542 fichiers / 8 323 tests aux
deux courses) : la marge au budget de 200 s est de **20 %**, pas plus. Si la
3ᵉ course approche le seuil **sans expiration**, c'est le seuil qui se rouvre —
pas la borne qui s'accuse.

**CE QUI S'EST PASSÉ À LA 3ᵉ COURSE — exactement le cas prévu ci-dessus.**
`import` **191,36 s**, soit **95,7 %** du seuil, **sans une seule expiration**.
Le seuil s'est donc **rouvert, puis retiré** — pas franchi en silence :

- à volume **rigoureusement identique** aux trois courses, l'`import` monte
  **131,85 → 159,74 → 191,36 s** (**+45,1 %**), et `transform` (+82,8 %) comme
  `tests` (+35,8 %) montent avec lui : **c'est la machine qui dérive** ;
- une 4ᵉ course au même rythme tomberait vers **229 s**, donc « rouge »,
  **sans une seule expiration** — le critère aurait accusé la borne pour du
  bruit ;
- **verdict conservé = le compte de `timed out`** (0 · 0 · 0 sur trois courses) ;
  **contexte obligatoire = le plancher de mémoire libre** (`< 0,05 Go` ⇒ course
  en famine, non interprétable) ; l'`import` se relève sans porter de verdict.
  Détail au ledger `PERFORMANCE-BUDGETS`, récit au `SZENARIEN`.

⚠ **La 3ᵉ course est la preuve la plus forte des trois**, pas la plus faible :
plancher **0,075 Go** — **3,4×** plus bas que la course 2, à **2,3×** seulement
de la famine du `n°285` — et **zéro expiration**. La borne a tenu dans l'état
machine le plus étroit du lot.

⚠ **NON EXPLIQUÉ, ET NON DÉGUISÉ EN DÉFAUT** : le palier de mémoire libre
d'après-course tombe de **0,718 à 0,454 Go** d'un tick à l'autre (≈ 35 min,
dépôt inchangé). Le recensement des processus a été **refusé par la couche de
permissions** de la session. Aucun `n<NNN>` n'est ouvert là-dessus — une cause
supposée sans chronomètre est ce que le `n°271` a puni. C'est la règle de
lecture ci-dessus qui l'attrapera si elle devient nuisible.

---

## 22.08 · tick d'ADOPTION du `n°324` — `n298` ⑨, et la règle de la maison prise en défaut par moi

| passage | mesure | verdict |
|---|---|---|
| `npx vitest run` (suite complète), **pendant que le serveur navigateur partagé du marathon tournait** | **1 FAIL / 8 935** — `src/__tests__/n298-registre-ausloeser.test.js` ⑨ « le garde se tait quand le Wortlaut n'est pas dans le commit », **`Test timed out in 20000ms`** mesuré à **28 274 ms** ; le fichier entier a pris **106 931 ms** ; `Duration 243,15 s`, `transform 153,41 s`, `import 526,75 s` cumulés sur 579 fichiers | rouge |
| le même fichier **rejoué SEUL**, **même arbre**, aucune ligne touchée entre les deux | **exit 0** | vert |

**MÊME FAMILLE DE CONTENTION, déjà consignée une dizaine de fois sur cette page**, et
la signature est celle du registre : **expiration de délai, jamais une assertion**.
Le cas ⑨ construit de **vrais dépôts git** (`baueDepot`) — il paie des processus,
pas du calcul ; c'est exactement le profil qui glisse sous famine.

⚠ **ET LA CAUSE EST DE MON FAIT, DITE PLUTÔT QUE TUE.** Cette page porte depuis le
`n°258` une règle explicite : « ne JAMAIS lancer la suite complète dans le même tick
qu'une mesure d'écran de production ». Je l'ai enfreinte : la suite tournait pendant
que le serveur navigateur partagé vivait sur le même processeur. La contre-épreuve
au calme a été faite **dans le même tick**, et c'est elle qui autorise la lecture.

⚠ **CE QUE CE ROUGE NE DIT PAS** : il ne concerne **ni** `verwaltung`, **ni** le
`n°324` adopté ce tick. Les **deux cas neufs** du banc adopté **PASSENT** (8 933
cas avant adoption, **8 935** après, **8 934 verts**). Le rouge est ailleurs, et il
est nommé ici plutôt que dilué dans un total.

`EXPLIQUÉ` — aucune enquête ouverte, aucun `FLAKY_INVESTIGATION_REQUIRED`.
