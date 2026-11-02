# FICHE DE LIVRAISON T4 — O1, « la coque »

**Branche** `sim5/korrektur-o1` · **tête** `efddc1ea9` · **établie le** 23.10.2026
**Base** : `origin/sim5/train-3-compo` (`a751e1457`) fusionné dans ma branche
(commit de fusion `f10ad2dd8`, base commune `70a5825ee`, 543 fichiers
divergents, deux conflits résolus **par union** — `src/i18n.auto.js` et
`ROUTAGE.jsonl`).
**Invariant du Gate Sweep sur cette base, inchangé à chacun des dix commits** :
`4267 grün · rot 0 · ohne 3257 · ohneTor 68`.
**`src/legacy/App.jsx` : 22593 lignes avant comme après la totalité de mes
gestes.** Tout est REMPLACEMENT ligne pour ligne ; je n'ai jamais inséré ni
retiré une ligne de ce fichier.

Tout ce qui suit est **mesuré sur cette branche** (`git show --numstat`,
`git diff -U0 … | grep '^@@'`, `wc -l`), pas récité.

---

## 1. LES DIX COMMITS, DU PLUS ANCIEN AU PLUS RÉCENT

| # | sha | ce que c'est | `App.jsx` : lignes touchées | fichiers neufs |
|---|---|---|---|---|
| 1 | `50a5f3d89` | **CONSTAT** `ABW-SCHULUNG-KONFLIKT-BESTEHENDE-SCHICHT-01` : le conflit existe déjà et il est nommé ; l'écart restant est routé à O3 | *aucune* | `src/__tests__/sim5-o1-schulung-nach-der-planung-die-tuer-rejuge-die-gesetzte-schicht.test.js` |
| 2 | `a8a7f9959` | `src/styles.js` **refait en 1:1** (réparation de ma propre insertion de `afd66bc1a`) + mesure A16 + clauses ⑫⑬ du banc QM | *aucune* | — |
| 3 | `6c23038be` | **MESURE** du déclencheur du plan (aucune source touchée) | *aucune* | `src/__tests__/sim5-o1-der-ausloeser-des-plans-was-im-updater-wohnt.test.js` |
| 4 | `97c0361a1` | correction de deux de mes dires (registre seul) | *aucune* | — |
| 5 | `52df8f6bb` | **le plan visé par tag, moitié** : les trois aides d'écriture de PlanEdit + la sortie muette qui parle | `2422-2423`, `8074-8075`, `8133` — **5+ / 5−** | `src/__tests__/sim5-o1-der-plan-zielt-auf-die-woche-nicht-auf-ihren-platz.test.js` |
| 6 | `2b34c7817` | **le miroir parle hors collision** | `1928` | `src/__tests__/sim5-o1-der-spiegel-der-nur-bei-kollision-sprach.test.js` |
| 7 | `8494f64af` | la raison remonte à l'appelant (`istVerweigert`), contrat n°119 inchangé | `87`, `1928` | — |
| 8 | `0e2412f2c` | **refus d'adresse 42501** : la phrase de la maison précède le motif du serveur | `377`, `2441` | `src/__tests__/sim5-o1-die-adresse-und-das-verweigerte-recht.test.js` |
| 9 | `0c3febb74` | **le plan visé par tag, complet** (relecture du lot B intégrée) | `525`, `2421`, `5233`, `8723`, `12201`, `12254`, `14339`, `14345`, `14426`, `14528`, `14569`, `14575`, `14583`, `14611`, `14662`, `15446`, `15622` — **17 morceaux d'une ligne, 17+ / 17−** | `src/modules/schale/wochenziel.js` |
| 10 | `efddc1ea9` | **l'adresse attend son verdict** | `525`, `6956`, `11327-11332` (6 lignes pour 6) — **8+ / 8−** | `src/modules/schale/startadressen.js`, `src/__tests__/sim5-o1-die-adresse-die-ihr-verdikt-nicht-abwartete.test.js` |

Les commits **1 à 4** ne touchent aucune source applicative sauf `styles.js`
au n°2 ; ce sont des constats, des mesures et une réparation de ma faute.

### Les lignes d'`App.jsx`, groupées par endroit

* **imports** : `87` (`istVerweigert`), `377` (`istRechtRefus`), `525`
  (`wochenIndex`, puis `startadressenMutation`/`startadressenAnzahl` — la
  **même ligne prolongée deux fois**, jamais une ligne de plus)
* **le miroir d'écriture** : `1928`
* **`updateWeek`** : `2421` (la résolution part dans la fonction pure),
  `2422` (le garde-fou qui ne se tait plus)
* **le refus Stammdaten de la file** : `2441`
* **Dispo** : `5233`
* **signature de `PlanEdit`** : `6956` (reçoit `mutiereStammdaten`)
* **`PlanEdit`** : `8074`, `8075`, `8133` (les trois aides), `8723` (la boucle),
  `11327-11332` (le geste des adresses), `12201`, `12254`
* **`LNView`** : `14339` (signature), `14345` (`weekTag`), `14426`, `14528`,
  `14569`, `14575`, `14583`, `14611`, `14662`
* **`MatVerfolgungStandalone`** : `15446` (signature)
* **`MaterialView`** : `15622` (`weekTag` + les deux écritures)

---

## 2. LES FICHIERS NEUFS (quatre, tous dans mon périmètre)

| fichier | ce qu'il porte | pourquoi il n'est pas dans `App.jsx` |
|---|---|---|
| `src/modules/schale/wochenziel.js` | `wochenIndex(weeks, ziel)` — une place reste une place, un tag devient une place, l'absence rend `-1` | aucun banc n'importe `App.jsx` ; une règle recopiée dans un banc ne mesurerait qu'elle-même (n°97) |
| `src/modules/schale/startadressen.js` | `startadressenMutation(werte)` (pure, **par id**) et `startadressenAnzahl(werte)` | idem ; et une mutation qui se souvient d'un instantané annule le rejeu sur lecture fraîche |
| `src/__tests__/sim5-o1-die-adresse-die-ihr-verdikt-nicht-abwartete.test.js` | 9 clauses | — |
| *(+ les quatre bancs des commits 1, 3, 5, 6, 8 listés au tableau 1)* | | |

---

## 3. `src/i18n.auto.js` — DEUX COMMITS, DIX LIGNES CHAQUE FOIS

| commit | clés posées | compte par langue |
|---|---|---|
| `52df8f6bb` | la phrase de la semaine non chargée (« Diese Woche ist nicht mehr geladen — … ») | 13292 → **13293** |
| `0e2412f2c` | la phrase du droit perdu (« Keine Berechtigung für diese Änderung — … ») | 13293 → **13294** |

**Compte vérifié à l'instant, symétrique** :
`fr 13294 · en 13294 · tr 13294 · pl 13294 · ro 13294`.

Méthode employée, à reproduire : une clé par bloc, **en fin de chacun des cinq
blocs** (`"fr"`, `"en"`, `"tr"`, `"pl"`, `"ro"`), blocs traités **du dernier au
premier** pour que les numéros de ligne des blocs précédents ne bougent pas ;
l'entrée qui était la dernière gagne sa virgule. D'où `+10 −5` par commit.

`0c3febb74` et `efddc1ea9` **ne posent aucune clé** : zéro mot neuf.

---

## 4. LES COUTURES, MESURÉES BRANCHE PAR BRANCHE

Mes 16 fichiers croisés avec chaque branche de fusion, depuis la base commune
avec elle.

### 4.1 `origin/sim5/integration-batch-b` (base commune `a4faacb87`) — **UNE COUTURE RÉELLE**

Quatre fichiers communs : `App.jsx`, `COORDINATION.md`, `ROUTAGE.jsonl`,
`etat/O1.json`.

**`App.jsx` — et le conflit n'est PAS sur une ligne à moi.** batch-b touche
`71`, `8665`, `14341`, `14347`, `16326`, `16891` et ajoute 74 lignes en fin de
fichier. Aucune n'est une des miennes. Mais :

* `14341` est **identique** des deux côtés (vérifié par empreinte) → fusion
  propre ;
* le bloc de 74 lignes (`ABW-X04-LOHNMONAT-LO-SETZEN`) est **déjà sur ma
  branche** (présent une fois) → fusion propre ;
* **`14347` diverge, et il faut choisir** :

| côté | la ligne `14347` | `lnMonatStop` | `nurLesenStop(` |
|---|---|---|---|
| ma branche (venu du train) | `nurLesenStop` inchangé **+ `lnMonatStop` déclaré sur la même ligne** | **8 occurrences** | 7 appels |
| `integration-batch-b` | le contrôle du mois **replié dans `nurLesenStop`** | **0 occurrence** | 7 appels |

> **Conséquence mesurée : prendre la ligne de batch-b sur ma branche efface la
> déclaration de `lnMonatStop` et laisse ses 7 appels sans cible** (eslint
> `no-undef` le dira, et sinon c'est une `ReferenceError` à l'écran). Garder ma
> ligne conserve les deux formes et les deux protections. Je ne décide pas pour
> batch-b — mais ce n'est pas une couture à résoudre par union.

### 4.2 `origin/sim5/feature-istzeiten-zentral` (base `ed7e9912a`)

Un fichier commun : `src/i18n.auto.js`. Elle ajoute **une ligne en fin de
chacun des cinq blocs** (`13782`, `27542`, `41302`, `55068`, `68829`), au même
endroit que moi. → **conflit attendu dans les cinq blocs, résolution par
UNION**, puis vérifier (a) le compte **symétrique** entre les cinq langues et
(b) que le module se charge.

### 4.3 `origin/sim5/integration` (base `89082d1af`)

Trois fichiers communs : `ROUTAGE.jsonl` (union), `src/i18n.auto.js` (mêmes
cinq fins de bloc → union), `src/styles.js` — **sans collision** : elle touche
`5182` (`input[type=date]`), mon seul geste est `16079`.

### 4.4 `origin/sim5/kampagne` (base `76ae67a25`)

Deux fichiers communs, tous deux des registres : `COORDINATION.md` et
`ROUTAGE.jsonl` → **union**.

### 4.5 `origin/sim5/integration-batch-c` (base `75aa1456b`)

**Zéro fichier commun.**

### 4.6 Rappel de méthode de la maison

**Fusion, jamais rebase.** `src/i18n.auto.js` et `ROUTAGE.jsonl` se résolvent
**par union** — c'est ce qui a été fait pour le train 3 et c'est vérifiable
dans `etat/O1.json` (`base.conflits_resolus_par_union`). Après chaque union de
`i18n.auto.js` : compte symétrique sur les cinq langues, et le module se charge.

---

## 5. CE QUE JE DOIS DIRE CONTRE MOI

* **`src/styles.js` n'est plus mon périmètre** : il est passé à **O8** le 22.10
  (CONSIGNES §0 bis n°6), même si `PERIMETRES-SIM5.md:103` me l'attribue
  encore. Mon seul geste dessus (`a8a7f9959`, ligne `16079`) est la
  **réparation 1:1 de ma propre insertion** de `afd66bc1a`, qui avait décalé 13
  lignes citées 35 fois. `css.length` 1435560 → 1435558, 21319 lignes avant
  comme après. Si O8 a travaillé le même fichier, cette ligne est à relire avec
  lui.
* **J'ai poussé un rouge sans le voir** (`2b34c7817`) : une clause de mon banc
  STAMM-REFUS-MUET était un **gel** (elle épinglait le défaut) et mon propre
  correctif l'a fait rougir. Réécrite en cran. Depuis, je rejoue **tous** mes
  bancs après chaque geste dans `App.jsx`.
* **J'ai sous-compté les écritures par position** : mon cliquet ne cherchait
  qu'une forme littérale et j'ai rapporté « deux » là où le lot B en comptait
  **treize**. Leur chiffre était le bon. Le cliquet compte désormais par
  expression.
* **Deux de mes clauses épinglaient une forme, pas une vérité**, et ont rougi
  quand la forme a changé légitimement (`async`, règle déménagée). Repointées.
* **J'ai cru à tort que ce dépôt n'avait pas de registre** et mes deux derniers
  rendus (`0c3febb74`, `efddc1ea9`) ne l'ont pas écrit sur le moment : le
  registre vit dans `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/`, et
  cette fiche le rattrape.

---

## 6. LES PORTES, À CHAQUE RENDU

| porte | résultat |
|---|---|
| mes huit bancs | `10 · 5 · 8 · 12 · 6 · 7 · 14 · 9` |
| `npx eslint` sur `App.jsx` + mes modules + mes bancs | muet |
| `i18n.coverage` | 10/10 |
| `node scripts/v10/gardes/gate-sweep.mjs` | `4267 grün · rot 0 · ohne 3257 · ohneTor 68` |
| `wc -l src/legacy/App.jsx` | **22593**, inchangé |
| gabarit `src/styles.js` (`import().then(m=>m.css.length)`) | 1435558 |

---

## 7. CE QUI RESTE OUVERT, ET CHEZ QUI

* **O3** — `src/modules/einsatzsteuerung/components/AdressenErfassen.jsx` : le
  bouton « Speichern » (l.165-166) n'est désactivé que si rien n'est rempli,
  donc il reste cliquable pendant l'attente du verdict. Borné (`sSeriell`
  sérialise sur la clef, la mutation est idempotente par id : une écriture
  réseau de trop, pas un résultat faux), mais le formulaire ne peut rien
  montrer de l'attente sans une prop pour le dire.
* **O3** — `befundAnsicht` portant `von`/`bis`/`thema`
  (`modules/einsatzsteuerung/logic.js:1180`) ; ma moitié (`App.jsx:11014` →
  `sperrText`) attend celle-là.
* **O3** — l'écart restant de `ABW-SCHULUNG-KONFLIKT-BESTEHENDE-SCHICHT-01`.
* **O6** — `FAKTEN-NACHFASSEN-ANKER`.
* **S1-bureau** — la preuve d'écran A4/SAP : aucun compte staging, aucun
  navigateur, jamais la production, donc ce n'est pas à moi.
* **Istzeiten** — `TORWACHE-LES-DEUX-NOMS-RESTENT-ALLEMANDS`.
