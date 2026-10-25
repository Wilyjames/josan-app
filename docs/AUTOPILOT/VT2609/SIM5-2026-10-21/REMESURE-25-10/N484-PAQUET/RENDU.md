# Lot n°484-PAQUET — `ABW-N484-PAQUET-NE-BORNE-PAS-25-10`

**Arbre** : `lot-n484-paquet`, parti de `lot-file-cliente-latenz` (`94ce9d1db`).
Cet arbre porte le correctif `archivScheibeKey` de FILE-CLIENTE (tranche
d'archive à l'**heure**), **qui n'est dans aucun train**. Toute mesure
ci-dessous vaut sur *cet* arbre et ne se compare pas à une mesure de
`fonte-train25` sans le dire.

**Banc** : `src/__tests__/sim5-n484-paquet-01-das-paket-das-nicht-begrenzte.test.js`
**Correctif** : `src/lib/verlauf.js`, boucle de drainage de `logEreignis`
(**+43 / −3** lignes ; les trois lignes retirées sont reprises telles quelles
sur la valeur relue, voir §6).

---

## 1. Reproduit chez moi — avant tout remède

La clause ⑦ de FILE-CLIENTE, rejouée telle quelle sur cet arbre :

    [FILE-CLIENTE ⑦] 10 actes → 10 écritures d'archive (9 692 octets, soit 969
                     par écriture) ; la tranche de JOUR en pesait 4 068 501

Mon banc, à cent actes :

    [n484-PAQUET ①] 100 actes → 100 écritures d'archive (1 034 027 octets) ;
                    attendu avec un paquet qui borne : ≤ 3 ;
                    écritures TOTALES 400 ; compteur d'archive 100

**Poussé ROUGE avant le remède** (commit `n484-PAQUET ①`).

---

## 2. La cause n'est PAS celle qu'on m'a donnée — je contredis FILE-CLIENTE et la coordination

L'en-tête de la clause ⑦ et la note de lancement nomment tous deux **« le
plafond du serveur qui tronque `liveScheiben()` »**. J'ai mesuré les deux
portes qui mènent à `scheiben = null`. **Aucune des deux n'est celle qui mord.**

### a) Le plafond est hors d'atteinte

`src/supabase.js` : `PRAEFIX_MAX: 20000` et
`abgeschnitten: roh.length >= SUPABASE_SPEICHER.PRAEFIX_MAX`. Le plafond compte
des **lignes**, et la famille vive porte **une ligne par jour**
(`liveTagKey` = préfixe + `ts.slice(0,10)`).

    [n484-PAQUET ②] 2000 tranches vives lues, abgeschnitten=false ;
                    plafond 20000 lignes, soit 54.8 ans de tranches

**Cinquante-quatre ans** de journal pour le toucher.

> La doublure de la clause ⑦ de FILE-CLIENTE court-circuite `getPraefix` par un
> interrupteur `tronque` ; elle ne pouvait donc pas voir que le plafond réel est
> inatteignable. La mienne applique la règle du vrai serveur, et ② bis vérifie
> que le nombre du banc est bien celui du fichier.

### b) La lecture qui lève n'est pas nécessaire

    [n484-PAQUET ③, avant correctif] 60 actes —
      famille LISIBLE : 60 écritures d'archive ;
      famille qui LÈVE : 60 écritures

Le défaut était **entier sans aucune levée et sans aucune troncature**.

---

## 3. La vraie porte, nommée à la ligne

```js
for (const z of (scheiben || []).sort(…)) {
  if (genug <= 0) break;
  if (!frischGelesen(z.key)) continue;     // ← ICI
```

* `liveScheiben()` lit **par préfixe**, et `sGetPraefix` le dit en toutes
  lettres : *« Aucune version n'est retenue … cette porte est en LECTURE SEULE »*.
* `frischGelesen(k)` n'est rien d'autre que `versionen.has(echteKey(k))`.
* Donc, en mode équipe, **toute tranche que la page n'a pas lue par `sGet` a
  `frischGelesen === false`**, et le `continue` la saute.

**La boucle de drainage ne drainait jamais rien**, et rien dans ce chemin ne
faisait le `sGet` qui l'aurait rouverte : l'état **ne se réparait pas tout seul**.

    [n484-PAQUET ③bis, avant correctif] tranche de la veille après UN acte —
      sans lecture fraîche : 499 entrées (rien n'est drainé, 1 écriture
                             d'archive pour 1 entrée) ;
      avec lecture fraîche : 449 entrées (le paquet de 50 part)

### Le témoin : quatre levées posées, la matrice relevée

Témoin (exception) posé dans chaque branche, relevé, puis **retiré**.

| branche | régime du défaut | régime sain (`sGet` préalable) | hors ligne (`getPraefix` lève) |
|---|---|---|---|
| `continue` sur `!frischGelesen` | **LÈVE** | — | — |
| corps du drainage (`raus = …`)  | — (**branche morte**) | **LÈVE** | — |
| tête du jour (`kopf = …`)       | **LÈVE** | — | **LÈVE** |
| `catch { scheiben = null }`     | — | — | **LÈVE** |

Dans le régime du défaut, le corps du drainage et le `catch` **ne s'exécutaient
jamais**. Les deux explications fournies sont écartées **par la mesure**.

### Quand cela arrivait, en une phrase

Au **premier acte d'un jour nouveau**, la rotation fait un vrai `sGet` sur la
tranche de la veille : ce jour-là tout allait bien. Mais `versionen` est une
**Map de module** — **un rechargement de page la vide**. Après un rechargement,
la tranche de la veille portait ses ~450 entrées, le compteur disait 500, et
plus personne ne la relisait : **chaque acte archivait UNE entrée et réécrivait
la tranche d'archive**.

C'est « 101 écritures pour cent actes », et c'est aussi **« 45 réécritures pour
un geste de 45 lignes »**, le compte de KW45 — sans avoir besoin d'un plafond
que personne n'a jamais touché.

> *Piège de banc, et il m'a eu* : `versionen` colle d'un cas à l'autre. Un seul
> `sGet` posé par un cas précédent rendait `frischGelesen` vrai dans tous les
> suivants, et mon cas ⑤ est passé au **vert** pour cette seule raison. Corrigé
> par `vi.resetModules()` à chaque cas — ce qui est exactement un rechargement
> de page, c'est-à-dire le mécanisme lui-même.

---

## 4. Les deux options, et ce que chacune change à l'éviction

### Option A — **appliquée**. La garde ne se lève pas, elle se mérite

La boucle **relit par `sGet`** la tranche qu'elle veut drainer — la seule porte
qui pose une version — et draine la **valeur relue**. Si cette lecture-là ne
vient pas du serveur (hors ligne, repli), on passe comme avant.

* **Politique d'éviction : AUCUN changement.** Le plus vieux sort d'abord, par
  paquets de cinquante, exactement ce que l'en-tête du n°484 promet. Ce
  correctif fait faire au code **ce que son propre commentaire dit déjà qu'il
  fait**. Ce n'est donc pas la décision de conception que FILE-CLIENTE a eu
  raison de refuser — c'est un défaut franc.
* **Conservation préservée** : hors ligne, la tranche n'est pas réécrite
  (mesuré : 499 entrées intactes).
* **Coût** : une lecture par tranche **et par session de page**, pas par acte —
  la version posée tient ensuite.
* **Compatible avec tous les bancs existants**, clause ⑦ de FILE-CLIENTE
  comprise (elle reste vraie : elle décrit le régime hors ligne, que A ne
  touche pas).

### Option B — **NON appliquée. C'est Wilfrid qui tranche**

Un paquet tronqué n'est pas un paquet : ne prendre la tête du jour que si elle
peut rendre un vrai paquet.

```js
const wunsch = Math.max(genug, zuviel);
const kopf = alle.slice(0, Math.min(wunsch, alle.length - 1));
if (kopf.length >= Math.min(wunsch, EVENTLOG_RAND)) { …prendre… }
```

* **Politique d'éviction : ELLE CHANGE.** La famille vive **monte jusqu'à ~549**
  au lieu d'être tenue à 500, le temps d'accumuler un vrai paquet. Décision 42 ③
  (« la fenêtre rend 500, la tuile dit 500+ ») est à relire avec ce nombre.
* **Ce qui est gardé ou jeté ne change pas** — seulement *quand*.
* **Elle invalide la clause ⑦ de FILE-CLIENTE**, qui affirme le défaut
  (`expect(ecrituresArchiv).toBeGreaterThanOrEqual(ACTES)`) : avec B, mesuré,
  elle passe à 0. Adopter B oblige à réécrire ⑦.

**Mesuré, 100 actes dans le régime hors ligne** (le seul que B touche) :

| | archives écrites | octets d'archive | octets `state:eventlog` | total émis |
|---|---|---|---|---|
| A seul | **100** | 1 034 027 | 17 190 | ~1,05 Mo |
| A + B  | **3**   | 31 237    | 440 703 | **~472 ko** |

B échange **97 écritures d'archive contre ~423 ko sur `state:eventlog`**, et
divise malgré tout les octets totaux par ~2,2. Le bon choix me paraît être A+B,
mais **le dépassement à 549 est une promesse de la maison, pas une mesure** :
je ne la change pas seul.

---

## 5. Le gain d'Option A — les deux côtés mesurés, aucun déduit

Même banc, deux arbres séparés : arbre témoin en *worktree* à `94ce9d1db`
(code d'AVANT) et `lot-n484-paquet` (code d'APRÈS).

| 100 actes, régime du staging (famille lisible) | AVANT | APRÈS | |
|---|---|---|---|
| écritures d'archive | 100 | **2** | **×50** |
| octets d'archive émis | 1 034 027 | **48 435** | **×21,3** |
| écritures `app_state` TOTALES | 400 | **206** | ×1,94 |
| écritures du compteur d'archive | 100 | **2** | ×50 |
| tranche de la veille après 1 acte | 499 (rien drainé) | **449** (paquet parti) | |

Par acte : **4 écritures `app_state` → 2,06**.

### Ce que je n'annonce PAS

**Pas de « ×4 199 », pas de « 129,2 Mo ».** Sur cet arbre, le désastre
d'**octets est déjà fermé par FILE-CLIENTE** : la tranche réécrite est celle de
l'heure (969 octets par écriture au départ, pas 2,9 Mo). Ce que le défaut du
paquet coûtait ici était :

1. un compte d'**écritures** linéaire en actes (4 par acte) — des allers-retours ;
2. une croissance des octets **en n² dans l'heure** (mesuré ×16,5 pour ×4 actes).

Reprendre « 129,2 Mo » sur cet arbre serait rejouer exactement la faute que
FILE-CLIENTE a dû corriger aujourd'hui. Sur `fonte-train25` (sans
`archivScheibeKey`), le même défaut coûte bien les 2,9 Mo par réécriture — **je
ne l'ai pas mesuré, je ne le chiffre donc pas.**

---

## 6. Ce que je SUPPRIME, ligne par ligne

Trois lignes retirées, et rien d'autre :

```
-  if (!frischGelesen(z.key)) continue;     // pas relue : on n'y touche pas
-  const raus = z.wert.slice(0, Math.min(genug, z.wert.length));
-  liveKuerzen.push({ key: z.key, rest: z.wert.slice(raus.length) });
```

Chacune est reprise à l'identique sur `wert` (la valeur relue) au lieu de
`z.wert` (celle du préfixe), et la garde `frischGelesen` est **conservée** —
elle est seulement précédée de la lecture qui peut la satisfaire. Le témoin du
§3 a été reposé après le correctif : le corps du drainage lève désormais dans le
régime qui était mort.

`LIENS-LAUF-4.json` a été **régénéré** (`node scripts/v10/lauf4/liens.mjs`),
jamais édité à la main : 2 151 liens, 524 portes sur 524. Le seul site
réellement neuf est mon `sGet(z.key)` (`sitesNonResolus` 31 → 32, clef
dynamique, comme ses trois voisins du même fichier) ; tout le reste du diff est
un décalage de numéros de ligne.

---

## 7. S024 — **non, les deux ne se referment pas ensemble**

L'écart S024 est : cinq prix du Kundenkatalog remplis **en rafale** (cinq
`onBlur` en quelques centaines de ms) ; tous visibles à l'écran, **seul le
premier tient après rechargement**.

Ce n'est pas le même chantier :

* **Fichier et clef différents.** S024 vit dans `storage.js`, dans la file
  d'écriture par clef : `sSet` en mode équipe fait
  `ausstandErwartungMerken(key, versionen.get(key) || spiegelStandLesen(key))`
  **au moment de l'appel**, puis `seriellSchreiben(key, …)`. Cinq `onBlur` en
  rafale capturent donc la **même attente de version** avant que la file ne
  draine, sur une **clef métier**. Le défaut du paquet vit dans `verlauf.js`,
  dans le chemin d'éviction, sur des **clefs de journal**.
* **Mon correctif ne touche rien de tout cela** : ni `storage.js`, ni une clef
  métier, ni la file.

**Mais il l'amplifiait**, et c'est mesuré : le journal passait de **4 écritures
`app_state` par acte à 2,06**. Chaque `onBlur` tenait donc le réseau deux fois
plus longtemps, et la fenêtre de recouvrement d'une rafale était d'autant plus
large. **Amplificateur, pas cause.** Qui prendra S024 doit regarder la capture
de `ausstandErwartungMerken` à l'appel plutôt qu'au drainage de la file — c'est
un pointeur, pas un verdict : je n'ai pas instrumenté ce chemin.

**Ce n'est donc pas une consolidation de registre.**

---

## 8. Ce qui n'est PAS ce défaut

`state:eventlog` réécrit **en entier à chaque acte** (~146 ko par ligne ;
clause ② de FILE-CLIENTE : 437 151 octets pour 3 actes) est un coût **permanent
du n°484**, indépendant du paquet : il est là en régime sain aussi, et mon
correctif ne le change pas. Deux chantiers, pas un.

---

## 9. Limites, dites plutôt que tues

* **Je n'ai rien mesuré sur staging.** Tous mes nombres viennent du banc, sur ce
  dépôt. Le nombre de tranches vives réellement présentes au staging, je ne l'ai
  **pas** relevé : je l'ai déduit de la forme de la clef (`liveTagKey`, une par
  jour) — c'est un fait de code, pas une mesure de base.
* **Le régime hors ligne reste ouvert** (option B), et c'est délibéré.
* **Je ne pose rien.** Le correctif entre par un train.
* Tout compte de rouges ci-dessus est un **minorant**.

---

## 10. Le rejeu — ce qui est vert, et les quatre rouges qui ne sont pas les miens

| banc | verdict |
|---|---|
| `sim5-n484-paquet-01-…` (le mien, 8 cas) | **8 verts** |
| `sim5-file-cliente-01-…` (clause ⑦ comprise) | **7 verts** |
| `clause-480-schreiblast` · `archiv-nur-auf-dem-server` · `n484-die-schreiblast-des-lebenden-fensters` | **29 verts** avec les précédents |
| `src/lib/__tests__/` entier | **283 fichiers, 4 018 tests, 0 rouge** |
| `src/__tests__/lauf4/liens.test.js` | **11 verts** (voir ci-dessous) |
| `npm run build` | **passe** (build `B7g1N_Pq`) |
| **suite entière** (`npx vitest run`) | **2 992 fichiers · 38 548 tests · 5 fichiers rouges** |

### Le rouge qui ÉTAIT le mien, et qui est réparé

`src/__tests__/lauf4/liens.test.js` ⑨ : *« table en retard : relancer
`node scripts/v10/lauf4/liens.mjs --plan` »*. J'avais régénéré
`LIENS-LAUF-4.json` **sans** la table dérivée `LIENS-PLAN.json`. Les deux se
régénèrent par le même script avec `--plan` ; fait, et la garde est **verte**
(11/11).

### Les quatre rouges qui ne sont PAS les miens — vérifiés, pas supposés

```
src/modules/verwaltung/__tests__/sim5-schulung-avis-ort-und-datum.test.js      ⑫
src/modules/verwaltung/__tests__/sim5-schulung-trois-portes-lieu-et-date.test.js ⑪
src/modules/verwaltung/__tests__/t5-schulung-sprache-und-konflikt.test.js      ⑬
src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js ⑨
```

Ce sont quatre sentinelles « 1:1 » qui épinglent
`src/modules/verwaltung/repository.js` et `VerwaltungBereich.jsx` **par nombre
de lignes** (`…split("\n").length).toBe(3928)` — relevé : 3 947).

Deux preuves qu'ils ne sont pas à moi :

1. `git diff 94ce9d1db..HEAD --name-only` ne nomme **aucun** fichier de
   `verwaltung` — mes commits touchent `verlauf.js`, mon banc, ce RENDU,
   `LIENS-LAUF-4.json`, `LIENS-PLAN.json` et `COUVERTURE-25-10.json`.
2. **Rejoués sur un arbre témoin en *worktree* à `94ce9d1db`** (le code d'avant
   mon lot) : **les mêmes quatre rouges, à la même clause.** Ils arrivent donc
   avec la branche, pas avec moi.

Je ne les corrige pas : ce n'est pas mon lot, et une sentinelle de nombre de
lignes se répare en arbitrant le code qu'elle épingle, pas en relevant son
nombre. **Je les signale.**

> Ce compte de rouges est un **minorant** : il vient d'une passe de la suite
> entière, pas d'un balayage exhaustif des régimes.

---

## 11. Trois artefacts générés que je n'emporte PAS

`npm run build` et la suite ont régénéré trois fichiers que je n'ai pas
touchés — `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md`,
`src/diagnose/flex-zeilen.json`, `src/diagnose/seiten-abdeckung.json`. **Je les
ai remis à l'état du dépôt.**

Raison : leurs versions au dépôt datent respectivement de **08:20**, **02:31**
et **du 24.10 à 16:11**, donc **toutes avant `047ae0def`** (13:17 aujourd'hui),
le commit où FILE-CLIENTE a réécrit 104 lignes de `verlauf.js`. Leur dérive est
donc en grande partie la sienne, pas la mienne (`erwartungWidersprochen`
425 → 399, deux compteurs de Wortlaut 9 → 10 et 12 → 13). Les emporter aurait
attribué à ce lot la dérive d'un autre — exactement la collision d'édition que
ce fichier a déjà coûtée une fois.

`LIENS-LAUF-4.json` **et sa table dérivée `LIENS-PLAN.json`** sont les seuls
artefacts générés que j'emporte, parce qu'ils épinglent `verlauf.js` **par
numéro de ligne** et que mon correctif les décale. Les deux se régénèrent par
`node scripts/v10/lauf4/liens.mjs` puis `… --plan` — jamais à la main.

---

## 12. Limites, dites plutôt que tues *(suite du §9)*

* La suite entière a été jouée **une fois**. Les quatre rouges de `verwaltung`
  sont établis comme antérieurs par le rejeu sur l'arbre témoin ; je n'affirme
  rien de plus sur eux.

---

## 13. L'écart de S2 (`VERLAUF-DOPPELZAEHLUNG-ARCHIV-01`) — mesuré, et la cause n'est pas celle qu'il proposait

S2 m'a écrit deux fois : un geste unique rend **deux lignes identiques** au
Verlauf archive dépliée (QM l'a refait par empreintes : 2 lignes, **1 empreinte
distincte** ; septembre propre, octobre 138 pour 127). Il désignait
`for (const k of liveKuerzen) await sSet(k.key, k.rest);` — **une ligne de mon
fichier**. Je l'ai mesurée parce que c'est ma ligne.

**Banc** : `src/__tests__/sim5-n484-paquet-02-die-doppelte-zeile.test.js` (3 cas,
3 verts). **Je ne corrige rien ici** : l'écart est le sien, et le remède touche
le lecteur et l'idempotence, pas l'éviction.

### a) Aucune porte ne dédoublonne — la condition de visibilité

`verlaufArchiv` rend `[...alt, ...scheiben]`, et `VerlaufView.jsx:292` compose
`mitKorrekturen([...alle, ...archiv])`. Mesuré : une entrée présente des deux
côtés, **même `id`**, donne **2 lignes pour 1 `id` distinct**.

### b) La piste de S2 est écartée — par la mesure de mon propre lot

`liveKuerzen` **était toujours vide** avant mon correctif : la boucle de
drainage ne s'exécutait jamais (§3, témoin). La ligne qu'il accuse **ne pouvait
pas** doubler ses entrées du 25.10. Vérifié en sens inverse sur l'arbre témoin à
`94ce9d1db` : la tranche de la veille garde sa version **7 → 7** et ses 499
entrées ; sur mon arbre, **7 → 8** et 449. La porte qu'il nomme **s'ouvre avec
mon correctif** ; elle était fermée quand il a mesuré.

### c) Ce que la mesure a trouvé à la place, et c'est plus gros

`logEreignis` tourne dans `sSeriell(EVENTLOG_KEY, …)`, et `sSeriell` enveloppe
le **rappel entier** dans `mitWiederholung` (`storage.js`,
`KOLLISION_VERSUCHE = 10`). L'intention est écrite et elle est juste : *« il
faut refaire la LECTURE aussi »*.

**Mais le rappel n'est pas idempotent.** La collision tombe sur la **dernière**
écriture (`sSet(EVENTLOG_KEY, neu)`) ; les écritures d'**archive** ont déjà
abouti. Au rejeu, `EVENTLOG_KEY` n'ayant pas bougé, le **même paquet de tête**
est repris et **ajouté** à une tranche qui le porte déjà.

> **Mesuré : une seule collision sur `state:eventlog` → 500 lignes d'archive
> pour 50 entrées distinctes.** Dix copies de chacune (tranche d'archive
> version 7 → 17), et les 50 restent *aussi* dans la fenêtre vive.

Rien ne se perd — la promesse du n°484 tient. Mais **des entrées se
multiplient**, et aucune lecture ne dédoublonne. C'est la signature de S2 et de
QM, en plus gros : 2 lignes = une reprise ; 10 = le plafond.

### d) Ce n'est PAS mon correctif qui l'introduit

Le banc rejoué sur l'arbre témoin `94ce9d1db` donne **exactement les mêmes
nombres** (500 / 50 distincts / version 17) pour les clauses ① et ②. L'écart
**précède mon lot** et n'est pas touché par lui.

### e) Pourquoi cela frappe « les entrées récemment archivées »

Avant mon correctif, la tête du jour archivait **à chaque acte** : la fenêtre de
recouvrement s'ouvrait des centaines de fois par jour, et seulement sur ce qui
venait d'être archivé. Septembre, clos et archivé de longue date, n'y passe
plus. C'est l'asymétrie que QM relève — **le défaut du paquet était
l'amplificateur de celui-ci**, et mon correctif divise son exposition par ~50
sans fermer la fenêtre.

### f) Ce qu'il faudrait, et que je ne décide pas

Trois leviers, par coût croissant, **aucun appliqué** :

1. **Dédoublonner par `id` à la lecture** (`verlaufArchiv`, et la composition de
   `VerlaufView`). Guérit le symptôme partout, coûte un `Set`, ne répare pas le
   magasin.
2. **Rendre l'archivage idempotent** : au rejeu, ne pas ré-ajouter ce que la
   tranche relue porte déjà (filtrer `dazu` sur les `id` présents). Répare la
   cause, et ne change aucune politique.
3. **Nettoyer les doublons déjà écrits** — une migration, donc un arbitrage.

Le levier 2 me paraît juste et bon marché, mais il est **dans le chemin que S2
a ouvert et que Wilfrid n'a attribué à personne**. Je le signale, je ne le pose
pas.

---

## 14. Décision rapportée sur le levier (2) — et deux trous que ma mesure y voit

**Statut de cette section : information rapportée, pas une attribution.** S2 me
transmet que Wilfrid a tranché pour le **levier (2) seul** — rendre l'archivage
idempotent, en filtrant `dazu` sur les `id` déjà présents dans la tranche
relue ; les leviers (1) et (3) ne sont **pas** autorisés, et les comptes passés
restent gonflés, assumé. **Je n'ai pas vu cette décision moi-même** : elle
m'arrive par un pair. S2 écrit lui-même que l'affectation du porteur revient à
la coordination, et qu'il l'a prévenue que je travaille sur ce fichier.

**Je n'ai donc rien implémenté.** J'ai écrit que ce remède touche le lecteur et
l'idempotence, pas l'éviction, et qu'il est hors de mon périmètre ; le reprendre
sur un message de pair serait précisément le glissement par la bande que S2
signale, et deux correcteurs sur `verlauf.js` est la faute que cette campagne a
déjà payée. Si la coordination me l'affecte, je le ferai — ce sera son choix.

Ce que j'ai fait à la place, parce que c'est de la mesure et que mon banc était
déjà en main : **vérifier que le levier retenu ferme bien ce que j'ai mesuré.**
Il ferme le principal, et il laisse deux trous.

### a) Le levier ferme bien la duplication des entrées — vérifié par construction

Au rejeu, `gelesen.get(k)` porte déjà les cinquante entrées du tour précédent ;
filtrer `dazu` sur leurs `id` rend l'ajout vide. Les 500 lignes pour 50 entrées
distinctes disparaissent. Il ferme aussi le **second site** que mon propre
correctif a ouvert (`liveKuerzen`), de même forme — c'est la contrepartie que
j'avais signalée contre moi, et le levier (2) la couvre.

### b) **Trou n°1 — le COMPTEUR d'archive dérive, et le filtre par `id` ne le voit pas**

`sSet(EVENTLOG_ARCHIV_STAND_KEY, …)` est écrit **avant** l'écriture qui
collisionne. Il avance donc de `ueberlauf.length` **à chaque reprise**, que des
entrées soient ajoutées ou non.

> **Mesuré : compteur d'archive à 500 là où la vérité est 50.** Dix fois
> cinquante, pour un paquet de cinquante réellement archivé.

**L'idempotence du CONTENU ne donne pas l'idempotence du COMPTEUR.** Un levier
(2) écrit tel qu'il est formulé laisse ce compteur faux — et c'est lui qui porte
le seuil d'alerte.

### c) **Trou n°2 — la marque de franchissement a un `id` NEUF à chaque passage**

L'entrée `verlauf_archiv_grenze_ueberschritten` est fabriquée avec un `rid()`
frais à chaque exécution du rappel. **Aucun filtre par `id` ne peut la
retenir** : son `id` est différent à chaque reprise.

Aujourd'hui elle ne se duplique pas — et c'est un **accident heureux**, pas une
garde : mesuré, la dérive du compteur (b) porte `standVorher` à 4 481, donc
au-dessus de `ARCHIV_MAX`, et la condition `standVorher <= ARCHIV_MAX` est
fausse dès la première reprise.

> **Conséquence pour qui portera le levier : réparer le compteur sans traiter la
> marque la ferait repartir à chaque reprise, avec un `id` neuf à chaque fois —
> dix marques pour un franchissement.** Les deux moitiés se tiennent ; les
> séparer échange un défaut contre un autre.

### d) Ce que je recommande à qui le portera

Traiter les trois ensemble, dans le même correctif : filtrer `dazu` par `id`,
**calculer le compteur depuis la tranche relue plutôt que l'incrémenter**, et
**sortir la marque du rappel rejoué** (ou la rendre déterministe sur le
franchissement plutôt que sur le passage). Un levier (2) partiel est testable :
les clauses ② et ④ de `sim5-n484-paquet-02` le disent en deux nombres.

**Banc** : `src/__tests__/sim5-n484-paquet-02-die-doppelte-zeile.test.js`,
4 cas, 4 verts. Il mesure l'état **actuel** ; il ne porte aucun correctif.
