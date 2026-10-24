# RENDU · KORREKTUR-LOHN · RE-MESURE 24.10.2026

**Tête** : branche `sim5-korrektur-lohn`, base `53391eae` (`origin/sim5-remesure-s2`,
elle-même sur `pose-deux-lignees` `6cea6e7b5`). J'ai pris la tête de S2 comme base
pour avoir sous la main l'instrument qu'elle a posé (`scripts/s3/porte-s3.mjs`) et
ses fichiers de preuve, que ma contre-épreuve et ma re-mesure citent ligne à ligne ;
la fonte ne verra que mes trois commits en plus des siens, déjà poussés.

**Compte** : `p-rolle-lohn`, **et aucun autre** — transféré de S2 par la
coordination (S2 a terminé et est archivée). Aucun autre compte n'a été ouvert, à
aucun moment.

**Staging mesuré** : `https://josan-app-staging.josan-cockpit.workers.dev`,
**build_servi `index-Cj1OXjO1.js`** lu sur la page à CHACUNE des trois passes
(contre-épreuve, geste, re-mesure) — le même que celui de S2, donc aucune mesure
prise à cheval sur deux codes.

**Les deux écarts reçus sont fermés, tous les deux par correction de la DONNÉE
d'exercice, par l'écran.** Aucun SOLL corrigé, aucun défaut de code déclaré,
aucune ligne de code touchée, aucun SQL.

| | ① catalogue `100 SI` | ② Elena (M05) `150 SA` |
|---|---|---|
| Écart (S2) | `ABW-LOHN-CATALOGUE-100SI-01` | `ABW-LOHN-MO5-ZUSATZ-INDIVIDUEL-FEST-01` |
| Contre-épreuve | reproduit | reproduit |
| SOLL | **en vigueur**, pas périmé | **en vigueur**, pas périmé |
| Diagnostic | donnée mal semée | donnée mal semée |
| Verdict | **corrigé-donnée** | **corrigé-donnée** |

## ① Catalogue `FUNKTIONSZUSATZ`, colonne « 100 SI » : +0 € au lieu de +1 €

**Contre-épreuve (`01-contre-epreuve.json`).** Reproduit à l'identique, autre
session, autre code, même build : la première table `.tbl.loehne` de `/loehne`
rend `100 SI = "0"` ; `150 SA = "2"` est bien là. En conséquence directe, lues sur
la même page : Benoit Muster (M02) `18 €/h · 18 € geerbt` et Daria Muster (M04)
`17 €/h · 17 € geerbt` — le `title` de la cellule ne nomme AUCUN Zusatz, ce qui
dit mieux qu'un chiffre que le barème est à zéro et non simplement mal additionné.
L'écran n'était pas en lecture seule (`loehne-nur-lesen` absent, aucun input
désactivé) : le profil Lohn a bien le droit `lohnsaetzeSetzen` ici.

**Diagnostic — le SOLL n'est pas périmé.** Le document d'origine le dit mot pour
mot, `paket/03-FIXTURE-5-MA.json#payment_parameters.function_bonus_sources` :
« global 150 SA +2 EUR et 100 SI +1 EUR ; M05 surcharge individuelle 150 SA
+3 EUR ; aucun taux explicite de fonction ne doit masquer cette composition ».
Et `employees[M02].function_bonus_cents = 100`, `[M04] = 100`, en `mode: "global"`.
Rien, dans aucune clause postérieure, ne remplace ce +1 €. Le SOLL 19/18 €/h
tient : ce n'est pas lui qu'il faut corriger.

**Diagnostic — le code n'est pas en cause, et c'est MESURÉ, pas supposé.** La
règle de composition est bien celle du SOLL (`src/lib/lohn.js:1023` `zusatzFuer`,
`:994` `rateFor`, `:1056` `satzHerkunft` : Grundlohn + Zusatz du code, le barème
individuel d'abord, le global ensuite). Et surtout : une saisie de `1` dans cette
case, par l'écran, A TENU au rechargement du premier coup
(`02-geste.json#pas[0]`), sans toast, sans erreur de console, sans requête en
échec. Une écriture qui persiste n'est pas un défaut d'écriture. Le `0` était donc
une **valeur semée, fausse** — pas un calcul faux.

**Geste.** Écran `/loehne`, table `FUNKTIONSZUSATZ`, colonne « 100 SI » : `0 → 1`.
Un seul champ, sous `p-rolle-lohn`, comme le ferait un Lohn-Manager.

**Re-mesure (`03-re-mesure.json`).** `100 SI` lu `"1"`. Benoit Muster
`19 €/h · 18 € geerbt + 1 € Ausgangswert` — **PASS**. Daria Muster
`18 €/h · 17 € geerbt + 1 € Ausgangswert` — **PASS**.

**Blanc fermé dans le même geste** (consignes §0) :
`BLANC-LOHN-CATALOGUE-FUNKTION-01`, nommé par le train Lohn les 22-23.10 et
reconfirmé négatif par S2 le 24.10 — la cause qu'il nomme n'existe plus à l'écran.
Je ne touche pas à `RUN/BLANCS.jsonl` : c'est un fichier partagé par les douze
lignes, et deux lots n'écrivent jamais le même fichier. La coordination y portera
la fermeture ; mon `VERDICTS.jsonl` la nomme avec sa preuve.

## ② Elena Beispiel (M05), `150 SA` : « 3 €/h · fest » au lieu de « 23 €/h »

**Contre-épreuve (`01-contre-epreuve.json`).** Reproduit à l'identique, et plus
précisément que le constat d'origine : la cellule `150 SA` d'Elena porte une
**valeur explicite `"3"`**, son `title` dit `3 €/h · fest`, et — la lecture qui
tranche — sa ligne « ± Zusätze dieses Mitarbeiters », dépliée par le bouton de sa
propre ligne, est **VIDE** sur la colonne `150 SA` (placeholder `2`, c'est-à-dire
le seul Ausgangswert global). Le +3 € n'est donc pas « mal additionné » : il est
**dans l'autre champ**, celui du taux fixe, qui par construction écrase toute
composition (`src/lib/lohn.js:987` `explizitFuer`, appelé en tête de `rateFor`).
Elle serait payée 3 €/h.

**Diagnostic — le SOLL n'est pas périmé, et la fixture le dit.** Comme le posait
mon ordre de mission : si la fixture d'origine dit 20+3, la donnée est fautive,
pas le SOLL. Elle le dit — `employees[M05]` : `grundlohn_cents: 2000`,
`function_bonus_cents: 300`, `function_bonus_mode: "individual"` — et
`payment_parameters` ajoute la phrase qui interdit exactement l'état trouvé :
« aucun taux explicite de fonction ne doit masquer cette composition ». 20 + 3
= 23 €/h, avec la provenance `eigen`.

**Diagnostic — le code n'est pas en cause.** L'écran faisait précisément son
travail : il AFFICHAIT `fest`, le mot qui dit qu'un taux explicite est en place
(`src/legacy/App.jsx:14214-14219`, `satzHerkunft`). C'est le dispositif posé le
05.09 pour que « le +1,50 posé sur un homme ne ressemble plus à un 16,50 saisi en
dur » : il a fonctionné, et c'est lui qui a rendu l'écart visible. La donnée
était dans le mauvais champ ; rien à corriger dans le code.

**Geste, deux champs, par l'écran.**
(a) cellule de taux FIXE « 150 SA » d'Elena : `3 → vide` — un champ vide HÉRITE ;
(b) sa ligne « ± Zusätze », colonne « 150 SA » : `vide → 3`.
Chacun saisi seul, quitté (le `onBlur` écrit la ligne de Verlauf), puis relu par
rechargement avant de passer au suivant (`02-geste.json#pas[1]`, `#pas[2]`).

**Re-mesure (`03-re-mesure.json`).** Elena Beispiel :
`title = "23 €/h · 20 € geerbt + 3 € eigen"`, cellule explicite vide, chip `±1`
sur sa ligne, et `1× eigen` apparu sous la colonne `150 SA` du catalogue global —
trois témoins indépendants que le +3 vit maintenant dans la table INDIVIDUELLE.
**PASS**, avec la provenance `eigen` exigée par la fixture.

## Avant / après, les cinq sujets du jeu

| Sujet | Avant (contre-épreuve) | Après (re-mesure) | SOLL |
|---|---|---|---|
| Alice Muster (M01) | `22 €/h · 20 € geerbt + 2 € Ausgangswert` ✅ | identique ✅ | 22 |
| Benoit Muster (M02) | `18 €/h · 18 € geerbt` ❌ | `19 €/h · 18 € geerbt + 1 € Ausgangswert` ✅ | 19 |
| Cem Muster (M03) | `21 €/h · 19 € geerbt + 2 € Ausgangswert` ✅ | identique ✅ | 21 |
| Daria Muster (M04) | `17 €/h · 17 € geerbt` ❌ | `18 €/h · 17 € geerbt + 1 € Ausgangswert` ✅ | 18 |
| Elena Beispiel (M05) | `3 €/h · fest` ❌ | `23 €/h · 20 € geerbt + 3 € eigen` ✅ | 23 |

`03-re-mesure.json#verdict_global` : **PASS** — les 5 sujets et les 2 colonnes du
SOLL sont conformes à l'écran. Les deux colonnes du SOLL : `100 SI` = 1,
`150 SA` = 2.

## Ce que j'ai touché, et rien de plus

**Trois champs, nommés un par un**, tous par l'écran `/loehne` sous
`p-rolle-lohn` : `funktionsZusaetze[100]` 0 → 1 ; `loehne[M05]["150 SA"]`
(taux fixe) 3 → vide ; `loehne[M05].zusaetze[150]` absent → 3.

**Et c'est vérifié, pas affirmé.** La comparaison champ par champ de
`01-contre-epreuve.json` et `03-re-mesure.json` donne : une seule colonne changée
dans le catalogue (`100 SI`), les douze autres intactes — **y compris les valeurs
héritées d'une campagne antérieure** (`175 SA W` 1.2, `225 ARB W` 0.8, `250 BAE`
1.2, `275 MO LF` 2.4, …), auxquelles je n'ai pas touché : mon périmètre est
l'écart, pas le ménage, et une bascule globale est interdite. Grundlohn des cinq
sujets inchangé (20/18/19/17/20). Aucun taux fixe ailleurs, aucun Zusatz
individuel ailleurs. Aucune ligne d'un tiers n'entre dans mes fichiers de preuve
(le lecteur ne lit que les cinq sujets, nommés).

**Zéro** : SQL, écriture directe au magasin, purge, bascule globale, ligne de code
modifiée, artefact LAUF-4 commis, autre compte ouvert. `App.jsx` et `styles.js`
sont intouchés (`git diff` ne porte que mes fichiers sous
`REMESURE-24-10/KORREKTUR-LOHN/` et `etat/KORREKTUR-LOHN.json`).

**Journal de la page pendant les trois écritures** : 0 erreur de console,
0 requête en échec, 0 toast, 0 abandon de la garde réseau du jeu
(`02-geste.json#journal_page`). Le `.env` dont la garde réseau a besoin a été posé
hors dépôt (il est dans `.gitignore`) et ne porte que les deux **noms d'hôte**
Supabase, déjà publics dans `docs/STAGING.md` — aucune clé, aucun mot de passe,
nulle part.

## La piste O3 : demandée, jouée à l'écran, et **elle ne tient pas**

**Ordre de Wilfrid, 24.10 : « prouve la piste O3, les deux saisies
rapprochées ».** Mon RENDU la nommait sans la déclarer, faute de l'avoir
reproduite. Je l'ai jouée. Elle **ne se reproduit pas**, et l'instrument dit
pourquoi — ce qui vaut mieux qu'un échec muet.

**Ce que je soupçonnais**, lu au code : `setZusatz`
(`src/legacy/App.jsx:14047`) construit son écriture sur le `sd` du DERNIER
RENDU ; `setStammdaten` (`src/legacy/App.jsx:2445-2448`) dépose un INSTANTANÉ
ENTIER ; `letzteSchreibfolge#plane` (`src/lib/letzteSchreibfolge.js:55-57`) fait
`wartend = wert` — ce qui attendait est REMPLACÉ, pas fusionné. Donc deux
`onChange` à rendu partagé devaient produire un second instantané amputé de la
première saisie.

**L'essai** (`04-preuve-course-o3.json`) : les deux colonnes mêmes où S2 a vu le
demi-correctif (`100 SI` et `150 SA`), sous `p-rolle-lohn`, en **échelle
d'écarts** — parce que ce qu'O3 a besoin de savoir n'est pas « ça perd » mais
« ça perd en dessous de tant de millisecondes ». Cinq rungs, chacun parti d'un
état relu et posant un couple de valeurs INÉDIT, chacun relu par rechargement.

| Rung | Écart réel | Saisi | Relu après rechargement | Perte |
|---|---|---|---|---|
| même tâche JS | 720 ms (le dispatch lui-même) | A=4 B=11 | A=4 B=11 | **aucune** |
| deux tâches, 0 ms | 292 ms | A=5 B=12 | A=5 B=12 | **aucune** |
| 60 ms | 333 ms | A=6 B=13 | A=6 B=13 | **aucune** |
| 250 ms | 439 ms | A=7 B=14 | A=7 B=14 | **aucune** |
| 1000 ms | 1195 ms | A=8 B=16 | A=8 B=16 | **aucune** |

**Et voici la preuve au FIL, celle qui tranche.** À chaque rung, exactement
**deux** `PATCH /rest/v1/app_state` portant la paie, et j'ai lu dans chaque
corps le seul champ `funktionsZusaetze`. Au rung le plus dur — les deux
événements `input` dispatchés *synchroniquement, dans la même tâche JS* :

- écriture n°1 (à 3043 ms) : `{ "100": 4, "150": 2 }` — porte la saisie A, et
  `150` encore à sa valeur d'AVANT ;
- écriture n°2 (à 3805 ms) : `{ "100": 4, "150": 11 }` — **porte les deux**.

Le second instantané n'était donc PAS amputé : le second `onChange` voyait déjà
la première saisie. **Ma prémisse était fausse.** React 18 traite `input` comme
un événement *discret* et vide sa file de rendu **synchroniquement avant que
`dispatchEvent` ne rende la main** : il n'existe pas de fenêtre où deux
`onChange` partagent un `sd` périmé sur ce chemin. Les 720 ms passées dans un
seul `evaluate` pour deux `dispatchEvent` sont le prix de ces deux rendus
synchrones de la grande table — c'est la mesure même du verrou.

**Je retire donc ma piste, et je dis ce qu'elle coûte.** C'était une suspicion
née d'une lecture de code, exactement ce que l'ordre du jour §0 écarte ; l'écran
l'a cassée en six minutes. Deux réserves, que je ne masque pas :

1. **Ce verdict ne vaut que pour ce chemin.** `ABW-PLAN-CHAMPS-PERDUS-01` (O3)
   porte sur le **Wochenplan**, dont les champs sont des `GeduldigesFeld` qui
   commitent par `onCommit` **différé**, par `updateWeek` et
   `saveWeekDebounced` — un tout autre mécanisme, où l'argument du rendu
   synchrone ne protège RIEN. Je n'ai pas blanchi O3 : j'ai éliminé UNE
   hypothèse sur le chemin Lohn, la mienne.
2. **Je n'ai pas joué la variante Elena** (deux champs du même `loehne`, l'un
   par `setLohnSatz`, l'autre par `setMaZusatz`). Le mécanisme étant maintenant
   compris, l'issue serait la même, et l'essai coûterait deux écritures de plus
   sur de la donnée d'exercice que je viens de remettre d'aplomb. Non joué, et
   dit.

**L'hypothèse qui SURVIT, et elle est meilleure que la mienne.** Il existe bien,
dans ce même fichier, un chemin où une saisie se perd en silence — mais il n'a
rien d'une course entre deux doigts : `letzteSchreibfolge` (`:28-32` et son
`catch`) fait `wartend = LEER` **et abandonne tout instantané en attente** dès
qu'une écriture est refusée ou échoue, et `storage.js#sSet` refuse justement
toute écriture d'une clé après collision tant que rien n'a été relu
(`nachKollision`). Il faut pour cela un **écrivain concurrent réel** sur
`app:stammdaten` — et c'est précisément ce qu'il y avait les 22-23.10, quand le
train Lohn tenait `p-rolle-lohn` pendant que S1-planung écrivait les Stammdaten.
« La moitié d'un correctif » s'explique alors sans aucune course : la seconde
saisie est partie, la première a été jetée avec la file.

**Je ne la déclare pas non plus, et cette fois la raison est nette** : la
prouver demande DEUX sessions écrivant la même clé en même temps, donc un second
compte — et je n'ouvre jamais le compte d'une autre ligne. C'est à la
coordination de l'armer si elle la veut, à deux comptes et un chronomètre. Ce
que je livre, c'est le `path:line` et le scénario, pas un constat.

## Le staging a basculé pendant ma passe — à porter au journal des bascules

Le matin (contre-épreuve, geste, re-mesure) : **`index-Cj1OXjO1.js`**, le build
de S2. La preuve de la course, quelques heures plus tard :
**`index-Biw7pYda.js`**. Lu sur la page aux deux moments, jamais supposé.

Deux conséquences, et une demande :

- **Mes deux corrections tiennent sur les DEUX builds.** La re-mesure finale de
  `04-preuve-course-o3.json`, jouée sur `index-Biw7pYda.js`, rend les cinq
  sujets PASS : `19 €/h`, `18 €/h`, et Elena
  `23 €/h · 20 € geerbt + 3 € eigen`. Une correction de donnée survit à une
  bascule de code — c'était attendu, c'est maintenant vérifié.
- **Le verdict de la course ne vaut que pour `index-Biw7pYda.js`**, et c'est
  écrit en tête du fichier de preuve (`avertissement_bascule`).
- **Le journal des bascules a deux entrées de retard.** Le tableau de
  `CONSIGNES-SIM5.md` s'arrête au 21.10 sur `index-CpZ1VDes.js` (`ac3d9d4ba`) ;
  `index-Cj1OXjO1.js` n'existe que dans les RENDUs de mesure qui l'ont lu sur la
  page (S2, puis moi), sans heure ni commit ; `index-Biw7pYda.js` **n'est nommé
  nulle part dans le RUN** que par mes propres fichiers. Aucune ligne ne peut
  donc aujourd'hui dater le code qu'elle mesure, ni dire si une mesure est à
  cheval sur deux. C'est à la coordination, pas à moi : je signale, avec les
  deux empreintes et l'heure où je les ai lues (matin / après-midi du 24.10).

## Deux fautes de mon propre instrument, corrigées et dites

La première passe de `preuve-course-o3.mjs` a rendu « aucune perte » pour de
mauvaises raisons ; je l'ai vu en relisant ma propre sortie, et je l'écris parce
que ça dit comment lire l'ancien fichier :

1. **L'essai « même tâche » rejouait les valeurs que l'essai précédent venait de
   poser** (7 et 9 dans des cases qui portaient déjà 7 et 9). Saisir une valeur
   inchangée ne déclenche rien, donc ne prouve rien : c'était un essai **vide**
   qui se lisait comme un essai réussi. Le script porte désormais une garde qui
   REFUSE un rung dont la valeur à saisir est déjà en place, et chaque rung a
   son couple inédit.
2. **L'observatoire des écritures n'attrapait rien** (`ecritures: []`) alors que
   les saisies tenaient : `postData()` seul ne suffisait pas. Il journalise
   maintenant tout corps de requête (avec le repli `postDataBuffer()`) et
   COMPTE ce qu'il a vu — 36 à 59 corps par rung, dont 2 écritures de paie. Un
   observatoire muet qui se croit vide, c'est le « blanc qui se lit plus tard
   comme un vert » des consignes §0, appliqué à l'instrument lui-même.

Détail de lecture : au dernier rung, les écritures n°3 (à 27 s) et n°4 (à 49 s)
portent `{100:1}` puis `{100:1,150:2}` — ce sont mes **deux écritures de remise
en état**, l'observatoire n'ayant pas été remis à zéro après la sortie de
boucle. Elles ne font pas partie du rung ; elles sont la trace que la donnée est
bien rentrée au SOLL.

## Remise en état de la donnée d'exercice

Les essais écrivent exprès des valeurs fausses. À la fin, les deux colonnes sont
remises au SOLL **par la méthode qui tient** (un champ par chargement de page,
rechargement entre chaque), vérifiées, puis les cinq sujets re-mesurés :
`remise_ok: true`, `catalogue_final` 100 SI = 1 et 150 SA = 2 en PASS,
`sujets_final` les cinq en PASS,
`etat_de_la_donnee_a_la_fin: "RENDUE AU SOLL"`. Le script était écrit pour
**crier** en tête de son résultat si la remise avait échoué, plutôt que de s'en
aller : elle n'a pas échoué.

## Fichiers

- `01-contre-epreuve.json` — contre-épreuve des deux écarts, `BROWSER_STAGING`,
  lecture seule, `ecritures = 0`.
- `02-geste.json` — les trois gestes, un par un : valeur d'avant, valeur saisie,
  toasts, attente, **valeur relue après rechargement**, verdict par pas.
- `03-re-mesure.json` — re-mesure finale, avant/après lu dans `01-…` et non
  recopié à la main, verdict global.
- `04-preuve-course-o3.json` — la preuve demandée de la piste O3 : l'échelle
  d'écarts, les corps de requête (champ `funktionsZusaetze` seul), la remise en
  état et la re-mesure finale sur le nouveau build. `preuve-course-o3.mjs`.
- `VERDICTS.jsonl` — une ligne par écart, plus la ligne de la piste O3,
  lisible par machine.
- `lire-loehne.mjs` — le lecteur d'écran, un seul pour les trois passes ; porte le
  SOLL et le juge. `contre-epreuve.mjs`, `geste-correctif.mjs`, `re-mesure.mjs`.
- `../../etat/KORREKTUR-LOHN.json` — ma ligne d'état.

**Livré.** Les deux écarts de mon compte sont fermés et re-mesurés à l'écran, sur
deux builds. La piste O3 demandée est jouée : elle ne tient pas, ma prémisse
était fausse, et je la retire en nommant à sa place l'hypothèse qui survit et ce
qu'il faudrait pour la prouver. Rien d'autre dans mon périmètre : je m'arrête
ici, sans chercher de travail.
