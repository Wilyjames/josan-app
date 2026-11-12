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

**Ordre de le propriétaire, 24.10 : « prouve la piste O3, les deux saisies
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

## Grand scénario n°15 « Lohn complet » — mesuré le 25.10, build `index-BmqQyz9R.js`

**Ordre de d2, 25.10 à 00 h 28, sur ordre de le propriétaire** : le « Wortlaut 18 »
n'existe pas (je l'ai re-vérifié par un autre chemin, voir plus bas) ; la règle
est le **Grand scénario n°15**, `docs/ANFORDERUNGEN-WORTLAUT.md:3178`, item 20 de
la dictée du 09.08.2026. Il demande de créer, pour **un même Mitarbeiter**, huit
situations, puis : « Contrôler une par une les lignes. Puis vérifier le total.
Pas seulement le résultat final. »

**Le staging sert un troisième build en 24 h** : `index-Cj1OXjO1.js` (matin du
24) → `index-Biw7pYda.js` (après-midi) → **`index-BmqQyz9R.js`** (cette mesure),
lu sur la page à chaque passe. d2 annonce la tête `5dacd70bd` (train 12 +
hotfix) ; aucun document du RUN ne nomme encore ces trois empreintes.

### Le SOLL des huit lignes, chacun avec sa source

| # | Ligne du scénario | SOLL | Source |
|---|---|---|---|
| ① | confirmée + réalisée | compte ; Grundlohn + Zusatz ; **avec** Zuschläge | `statusWirkung` branche finale, `src/lib/lohn.js:98` |
| ② | non confirmée | **ne compte pas** (tant que « nur bestätigt » est posé) | `logic.js:64` + porte `zaehltMit`, `logic.js:186-190` ; **Wortlaut du 18.07.2026** : « s'il ne confirme pas, il reste au rouge » |
| ③ | confirmée **non** réalisée | **aucune règle trouvée** — voir le blanc ci-dessous | — |
| ④ | Ausfallschicht bezahlt | compte, payée ; **sans** Zuschläge sauf réglage contraire | `lohn.js:96` + `zuschlagPflicht`, `lohn.js:141` |
| ⑤ | Ausfallschicht unbezahlt | **rien** (les deux graphies) | `lohn.js:94-95` |
| ⑥ | Bürostunden | Grundlohn **nu**, jamais Zusatz ni Zuschlag | `ZEIT_KATEGORIEN` id `buero`, `src/lib/funktionen.js:197-198` |
| ⑦ | Nachtstunden | un Zuschlag % sur la plage de nuit | ZUSCHLAG-SÄTZE, relevé à l'écran |
| ⑧ | Urlaub | Grundlohn **nu**, au taux en vigueur **à sa date** | `kategorienLohn` + `grundlohnAm(sd,maId,k.datum)`, `lohn.js:1104-1113` |

### Ce que j'ai mesuré de CONFORME, et qui n'est pas rien

Les huit **instances** manquent (voir le blanc), mais le module, lui, se mesure —
et sur ce build il dit juste :

- **Les sept onglets du Lohn sont accessibles** sous `p-rolle-lohn`, sans
  rabattement et **sans verrou de lecture seule** : Lohn-Monat ·
  Mitarbeiter-Verlauf · Nachweis · Büro · Abzüge · Klärung · Konditionen. C'est
  la vérification DEP du profil sur le nouveau build, au passage.
- **Les deux interrupteurs qui DÉCIDENT du SOLL de ② et ④, lus à l'écran** (et
  non supposés) : `nurBestaetigt = **true**` → ② ne doit pas compter, conforme ;
  `ausfallBezahltZuschlaege = **false**` → ④ = Grundlohn **sans** Zuschläge,
  conforme. Avec eux : `rundung` = « keine », `Ziel-Wochenstunden` = 40.
- **Le SOLL de ⑦ existe et il est posé** : `Nachtzuschlag`, **25 %**, **actif**,
  type « Nacht (Zeitfenster) », **22:00 → 06:00**. À côté : Sonntag 50 % actif,
  Feiertag 125 % actif, Samstag 20 % **inactif**.
- **L'écran énonce lui-même les règles, et elles sont mot pour mot celles du
  code** : « *Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall
  (bezahlt) = Grundlohn ohne Zuschläge. Es zählen nur bestätigte Stunden (grün).
  Bezahlte Abwesenheiten (Urlaub, Krank, UP, Feiertag) zählen…* ». Pour ②, ④, ⑤
  et ⑧, la règle **déclarée** est donc conforme. Ce qui reste à prouver, c'est
  qu'elle est **appliquée** — et cela demande les instances.
- **La surface de ⑥ existe** : l'onglet Büro porte sa table de saisie
  (Datum · Mitarbeiter · Std. · Notiz · Erfasst von · Validiert) et sa table de
  synthèse (Baustelle h/€ · Büro h/€ · Büro-Soll).
- **Les fiches de mes cinq sujets existent** pour le Lohn : l'onglet
  Mitarbeiter-Verlauf les nomme tous les cinq.

### Le blanc central, MESURÉ et non deviné

**Aucune des huit lignes n'a d'instance**, parce que mes cinq sujets n'ont
**aucune ligne de Lohn du tout**. Je n'en reste pas à ce constat : les consignes
§0 exigent la cause exacte, et deux causes très différentes étaient possibles —
soit les Schichten existent dans une semaine qu'octobre ne voit pas (blanc de
**date**, qui se ferme seul), soit elles n'existent nulle part (blanc de **S028**,
en amont et chez une autre ligne). J'ai tranché à l'écran, avec mon seul compte :

- la **recherche nominative de l'écran** (« Mitarbeiter suchen … », qui vaut dans
  tous les domaines du Lohn) rend **0 ligne pour chacun des cinq noms**, quand la
  table non filtrée en porte **16**. L'absence n'est donc pas un défaut de mon
  balayage : elle est réelle ;
- **KW45 (02-06.11, la semaine de l'exercice)** : « **Keine Schichten in dieser
  Woche** », « WER HAT NICHT BESTÄTIGT (0) ». La semaine est vide **pour tout le
  monde**, pas seulement pour mes sujets ;
- **KW44** : 37 non-confirmées existent, **aucune** à mes sujets ;
- **KW43** : « BEENDETE SCHICHTEN (27) », **aucune** à eux ;
- **`/monat`** : « MITARBEITER (0) — STUNDEN & VERDIENST », « Keine Daten ».

**Donc la cause est en amont, et ce n'est pas le Lohn** :
`BLANC-KORREKTUR-LOHN-S15-AUCUNE-SCHICHT-01`. Elle appartient à S028
(l'affectation du personnel sur Musterstadt A/B/C) —
`p-rolle-einsatzleiter` / `p-rolle-master` — et, pour la ligne ⑧ (Urlaub), à
`p-rolle-verwaltung`. Jamais à moi : je n'ouvre pas le compte d'une autre ligne.
S2 avait nommé le même blocage le 24.10 depuis `p-rolle-lnb` sur `/ln/kw45-2026`
(« ⚠ Niemand ist für diese Baustelle eingeplant ») ; je le confirme ici depuis
**deux surfaces indépendantes de plus**, le Lohn et la Durchführung.

**Ce que la cause n'est PAS**, et je l'ai vérifié plutôt que de l'exclure par
confort : pas un droit manquant (les sept onglets s'ouvrent, aucun verrou), pas
une fiche absente (le Verlauf nomme les cinq), pas un défaut du module.

### Un écart CANDIDAT, avec sa réserve écrite

`ABW-LOHN-MONAT-ZWEI-SCHIRME-OKTOBER-01` — **deux écrans du même profil, le même
mois, deux vérités** : l'onglet « Lohn-Monat » de `/lohnauto` affiche **16 lignes
de Mitarbeiter** pour Oktober 2026, pendant que `/monat` affiche « **MITARBEITER
(0)** — STUNDEN & VERDIENST / Keine Daten » pour ce même mois, et que
`/durchfuehrung/kw43-2026` compte 27 Schichten terminées dedans. C'est la famille
que la maison connaît (« zwei Bildschirme, zwei Wahrheiten », n°224).

**Mais je ne le compte pas, et je dis pourquoi.** Le document d'origine autorise
explicitement l'autre lecture — `paket/03-FIXTURE-5-MA.json#payment_parameters.
scope_rule` : « comparer ce périmètre uniquement avec une vue configurée/filtrée
équivalente ; **sinon documenter un écart de périmètre, pas un bug** ». `/monat`
peut être borné à une Baustelle, à une sélection ou aux heures confirmées ; je
n'ai pas lu son filtre. Il reste donc **candidat prouvé une fois**, en attente de
la contre-épreuve que la règle §8 exige. C'est écrit dans `ECARTS.jsonl`, pas
dans un total.

### Le trou de la ligne ③, nommé sans être déclaré

`statusWirkung` (`src/lib/lohn.js:89-98`) a une branche pour `storniert`, trois
pour les formes d'Ausfall, et une branche finale qui paie **tout le reste**. Il
n'y a **aucune branche « confirmée mais non réalisée »**, et le hint de l'écran,
qui énumère pourtant les cas, n'en dit rien non plus. Par la branche finale, une
telle Schicht serait donc payée **plein, Zuschläge compris**. Est-ce juste
(l'homme s'est présenté) ou faux (rien n'a été réalisé) ? Le scénario l'énumère
comme un cas **distinct** des sept autres, donc il attend un comportement
distinct — et personne ne l'a écrit.

**Je ne déclare aucun défaut** : je n'ai ni instance ni règle, et une suspicion
tirée d'une lecture de code ne compte dans aucun total (§0). C'est une
**décision à prendre**, pas une mesure à faire :
`BLANC-KORREKTUR-LOHN-S15-LIGNE-3-SANS-REGLE-01`. C'est, à mon avis, le point le
plus intéressant que ce scénario fasse apparaître.

### Trois fautes de mon instrument, et ce qu'elles ont failli coûter

Je les écris parce que chacune aurait produit un **faux écart**, et qu'un faux
écart coûte plus cher à cette campagne qu'une passe perdue :

1. **Passe 05** : mesuré `/lohnmonat` — l'écran legacy « LOHN-GRUNDLAGE … ALLE
   MITARBEITER », sans détail — au lieu de `/lohnauto`. J'allais rapporter « mes
   cinq sujets sont absents du Lohn-Monat » depuis le mauvais écran.
2. **Passe 06** : cherché la barre d'onglets en `div.seg` alors qu'elle porte
   **`div.seg2`** (`LohnBereich.jsx:2651`). Zéro bouton trouvé → j'ai failli
   écrire « les onglets Büro et Konditionen sont absents pour le profil Lohn »,
   alors qu'ils sont là, et que c'est mon sélecteur qui était faux.
3. **Passe 08** : compté les `tbody tr` sur des écrans qui dessinent des
   **cartes** → des « 0 » qui ne voulaient rien dire. Corrigé en passe 09 par une
   lecture du texte autour de chaque nom, quelle que soit la forme du gabarit.

Et une capture à nettoyer : la passe 06 avait ramassé trois bandeaux de
Freigabe/Klärung **nommant des Mitarbeiter qui ne sont pas mes cinq sujets**.
Retirés du fichier de preuve, leur contenu résumé sans nom — le masquage des
tiers vaut aussi quand c'est moi qui me trompe.

### « Wortlaut 18 » — re-vérifié par un autre chemin, et il n'existe pas

Contrôle d'autorité : **aucune « Clause 18 »** dans
`docs/ANFORDERUNGEN-WORTLAUT.md`, et les citations numérotées `Wortlaut N` de ce
fichier **commencent à 160** — la numérotation ne descend jamais vers 18. Les
515+ occurrences de « Wortlaut 18 » que rend un grep naïf sont : des
**`Wortlaut 18.07`** (une **date**, le 18 juillet 2026 — confirmation des
Schichten, notifications, Lager source unique du stock), des **clauses 180-189**,
et **un seul** « Wortlaut 18 » nu, dans
`docs/AUTOPILOT/PHASE-P/RAPPORT-P5-30-09.md:119` (« dette du Wortlaut 18 → 9 »,
où 18 est un **compte**). S'y ajoute `DEF:VT2609#18`, un numéro de **défaut**.

L'explication qui colle au « #18 » : dans la dictée du 09.08.2026, le Lohn est
l'**item 20** ; son **item 18** est **Grand scénario n°13 — « Statistik réel »**
(`:3119`). Qui a dit « #18 » en pensant à cette liste désignait la Statistik.
Hypothèse, pas preuve : je n'ai pas la trace du premier qui a écrit ce numéro.

**Le gain pour ici** : la dictée du 18.07 porte *« s'il ne confirme pas, il reste
au rouge »* — ce n'est pas la règle Lohn, mais c'est le **SOLL de la ligne ②**, et
elle correspond exactement au `nurBestaetigt = true` que j'ai lu à l'écran.

### Ce qu'il faut pour aller plus loin, et par qui

1. **S028 posée** (einsatzleiter/master) — sans elle, pas une seule des huit
   lignes n'a d'instance, sur aucune semaine.
2. **Les huit situations semées sur UN MÊME Mitarbeiter**, comme le scénario
   l'exige mot pour mot : six par la planification et la Durchführung, l'Urlaub
   par la Verwaltung, les Bürostunden par qui les saisit et les valide.
3. **La décision de le propriétaire sur la ligne ③**.

Dès que (1) et (2) sont là, je rejoue : les lignes une par une, puis le total
contre la somme des lignes — « pas seulement le résultat final ». Rien de tout
cela ne demande d'écrire dans le code ; et si un correctif de code devenait
nécessaire, il partirait sur une branche séparée avec son banc rouge d'abord,
comme d2 le prescrit.

## « Lance tt » (25.10) — ce que j'ai lancé, et la part que je n'ai pas prise

**Ordre de le propriétaire relayé par d2 à ~07 h 55 UTC, mot exact « Lance tt »**, que d2
a détaillé en trois travaux : poser S028, semer les huit situations sur un même
Mitarbeiter, et jouer la contre-épreuve du scénario n°15 là où elle est jouable.

**J'ai fait la troisième, entièrement. Je n'ai pas fait les deux premières, et je
dis pourquoi** : poser S028 demande `p-rolle-einsatzleiter` ou
`p-rolle-master`, semer les Schichten demande la planification, l'Urlaub de la
ligne ⑧ demande `p-rolle-verwaltung`. Mon cadre dit, en toutes lettres : « TON
COMPTE, ET AUCUN AUTRE : p-rolle-lohn », « ne touche à aucun autre compte », et
les consignes de campagne : « un compte n'appartient qu'à une seule ligne, et tu
n'ouvres jamais celui d'une autre ». Deux caractères relayés par une autre
session ne me paraissent pas la bonne base pour passer outre une consigne aussi
précise — surtout quand ouvrir un compte tenu par une autre ligne la
déconnecte, le refresh token Supabase tournant à chaque chargement. **Je l'ai
donc remonté à le propriétaire au lieu de le faire**, et j'attends son mot.

### La contre-épreuve : l'écart est CONFIRMÉ, et mes deux hypothèses sont tombées

`ABW-LOHN-MONAT-ZWEI-SCHIRME-OKTOBER-01` était « candidat prouvé une fois ». Il
est maintenant **confirmé**, et je le déclare pour le train.

`/monat` rend « **MITARBEITER (0)** — STUNDEN & VERDIENST / Keine Daten » dans
**sept états** : page fraîche · mode « Gesamt » · après visite de
`/durchfuehrung` KW40→KW44 · puis « Gesamt » · témoin frais · après visite du
**Wochenplan** `/plan` KW40→KW43 · puis « Gesamt ». En face, sans qu'on ait rien
visité : l'onglet « Lohn-Monat » de `/lohnauto` porte ses **16 lignes** de
Mitarbeiter pour le **même** Oktober 2026, et les semaines visitées portent
**84 + 35 + 27 + 27** Schichten terminées.

- **H1, l'écart de périmètre, écartée deux fois.** C'était ma réserve d'hier, au
  nom de `scope_rule` (« sinon documenter un écart de périmètre, pas un bug »).
  Elle ne tient pas : la section « MONATSABSCHLUSS — Oktober 2026 » reçoit
  `monat={mk}` (`App.jsx:12696`), donc le mois affiché **est** octobre ; et le
  mode « Gesamt » **retire tout filtre de mois** (`App.jsx:12583`) — toujours 0.
  **La réserve est levée** : ce n'est pas un périmètre différent, c'est une
  source qui ne rend rien.
- **H2, les semaines non chargées, écartée avec le BON levier — et j'avais
  d'abord conclu trop vite.** Dans ma passe 10 j'ai écrit que le chargement
  paresseux était « écarté » alors que j'avais chargé les semaines par
  `/durchfuehrung`, qui a sa propre lecture et ne remplit pas forcément
  `data.weeks`. L'écran qui porte `data.weeks`, c'est le **Wochenplan**. Rejoué
  par lui : toujours 0.

### Le défaut, nommé — et pas corrigé

`src/legacy/App.jsx:12554` (`MonatView`) → `src/lib/woche.js:948`
(`allEinsaetze`) :

```
const all = allEinsaetze(data).map(e => ({...e, date: dayDate(e.monday, e.tag)}))
                              .filter(e => e.date && e.wirk.zaehlt)
```

**Ce que j'écarte par lecture de code** : la faute du n°33, documentée juste sous
`allEinsaetze` (« filtrait sur `x.date` sans le construire et obtenait donc
TOUJOURS une liste vide »), n'est **pas** celle-ci — `allEinsaetze` porte bien
`monday`, et `MonatView` construit bien `dayDate(e.monday, e.tag)`.

**Deux candidats restent**, et ils sont tous deux dans du code que je ne touche
pas :
- **(a)** `data.weeks` reste **vide pour le profil Lohn** : tout écran qui
  calcule depuis `allEinsaetze(data)` rend alors 0, pendant que les écrans qui
  lisent le mois côté serveur (l'onglet Lohn-Monat) rendent juste. **Indice, non
  probant** : ma sonde a compté 0 bloc sur le Wochenplan de chaque semaine
  visitée — mais avec un sélecteur que je **n'ai pas validé** contre le vrai
  gabarit du Wochenplan, et je me suis déjà trompé deux fois de sélecteur dans
  cette campagne. Je ne m'appuie donc pas dessus.
- **(b)** le filtre `e.wirk.zaehlt` rejette tout.

**Je ne corrige pas** : mon cadre me demande de nommer le défaut avec son
`path:line` pressenti et de le déclarer. Pour le train : un banc **ROUGE**
d'abord, qui monte `MonatView` avec un `data.weeks` peuplé sous un profil Lohn,
puis la correction. Si la correction devait m'être confiée, elle partirait sur
une branche séparée, banc rouge d'abord, comme d2 le prescrit.

### S028, re-vérifiée après l'ordre : toujours rien

`/unbest/kw45-2026` **et** `/unbest/kw46-2026` rendent « **Keine Schichten in
dieser Woche** » et « WER HAT NICHT BESTÄTIGT (0) ». S028 n'a pas été posée entre
temps. **Les huit lignes du scénario n°15 restent donc sans une seule
instance**, et la ligne ③ reste ouverte par décision, non par mesure — je n'y ai
pas touché, comme demandé.

## La ligne ③ est TRANCHÉE (le propriétaire, 25.10) — et je corrige une erreur que j'avais écrite

**Son mot** : « *Pour les Schicht confirmées non réalisées, il y a trois cas.
Lorsque le Schicht est storniert, le Mitarbeiter ne reçoit pas d'argent. Il y a
le cas où le Schicht est Ausfallschicht non bezahlt : dans ce cas, le
Mitarbeiter ne reçoit pas d'argent. Et il y a le cas où le Schicht est un
Ausfallschicht bezahlt — là, le Mitarbeiter reçoit de l'argent. Pour les
Ausfallschicht bezahlt il n'y a pas de Zuschläge.* »

**Ce que cela tranche, et c'est plus net que ma question ne l'était** : la ligne
③ n'est **pas un quatrième état de paie**. Le paiement suit le **STATUT**, pas le
couple confirmation/réalisation. Les trois cas qu'il nomme sont exactement ceux
de `statusWirkung` (`src/lib/lohn.js:89-98`), et « pas de Zuschläge pour un
Ausfall bezahlt » est exactement le défaut §2.7 (`AUSFALL_BEZAHLT_ZUSCHLAEGE =
false`, `lohn.js:135`) — et exactement ce que j'avais **lu à l'écran** le 25.10
(`ausfallBezahltZuschlaege = false`). Sur ce point, l'app est conforme à sa
parole.

### L'erreur que j'avais écrite, et sa correction

J'avais écrit, ici et à le propriétaire, que `statusWirkung` n'a aucune branche
« confirmée mais non réalisée » et qu'une telle Schicht serait donc **payée
plein, Zuschläge compris**. **C'était faux.** J'avais cherché la règle dans la
table des statuts et conclu d'une absence de branche, alors qu'elle vit **en
amont** :

`src/lib/woche.js:37-59`, la Durchführung — « *le constat de l'Einsatzplaner
APRÈS la Schicht* » — qui porte le **Wortlaut du 24.07** mot pour mot : « *le
einsatzplaner doit pouvoir dire signifier a la fin si le mitarbeiter a fait le
schicht ou pas. Une Schicht constatée NON effectuée ne doit ni être payée, ni
compter en statistique, ni porter de carburant.* » Avec sa constante
`NICHT_DURCHGEFUEHRT = {zaehlt:false, lohn:false, zuschl:false, fuel:false,
label:"Nicht durchgeführt"}` (`woche.js:59`), posée **à la source de toutes les
listes d'Einsätze**, donc appliquée par le Lohn, la Statistik, la Rentabilität et
le Kraftstoff sans exception.

Le mot qui m'a mis sur la piste était sous mes yeux depuis le début : le
commentaire de `zuschlagPflicht` (`lohn.js:138-141`) liste lui-même « **non
durchgeführt** » parmi les cas où `lohn` est faux. Je l'avais lu sans le voir.

### Le SOLL de la ligne ③, maintenant complet

Une Schicht confirmée mais **constatée non réalisée** ne paie **rien**, et ne
compte ni en statistique ni en carburant. Si son statut dit `storniert` ou
`Ausfallschicht nicht bezahlt` : rien non plus. Si son statut dit
`Ausfallschicht bezahlt` : le **Grundlohn nu**, sans Zuschläge.

**Mesurable dès que des instances existent** : une Schicht confirmée portant le
constat « nicht durchgeführt » doit rendre **0 €** et le libellé « Nicht
durchgeführt » ; un Ausfall bezahlt doit rendre Grundlohn × heures nettes avec
une colonne Zuschläge **vide**. Le blanc
`BLANC-KORREKTUR-LOHN-S15-LIGNE-3-SANS-REGLE-01` est donc **fermé par la règle** ;
sa vérification à l'écran attend les instances, comme les sept autres lignes.

### Une question naît de sa décision, et je ne la tranche pas moi-même

Sa phrase est **sans condition** : « pour les Ausfallschicht bezahlt il n'y a pas
de Zuschläge ». Or l'app offre une **case qui peut l'inverser** : « Ausfall
(bezahlt): Zuschläge einrechnen » (onglet Konditionen,
`lohn.konfig.ausfallBezahltZuschlaege`, `LohnBereich.jsx:2246`).

Cette case a une histoire, et elle est lourde — défaut n°233
(`lohn.js:101-133`) : mesurée en production le 17.08 avec la case **cochée**, la
même Schicht payait **621,29 €** à l'écran Lohn-Monat et au DATEV, et
**558,00 €** au Nachweis remis au Mitarbeiter. **63,29 € d'écart sur une seule
Schicht**, entre le document qu'on donne à l'homme et la ligne qui le paie. La
maison l'a corrigé en faisant de cette décision un drapeau de module lu par tous
ceux qui calculent un euro. La case est donc aujourd'hui **cohérente partout** —
la question n'est plus sa cohérence, c'est son **existence**.

**La question, un mot suffit** : cette case doit-elle exister ? **(a)** oui,
c'est une exception que tu autorises et ta phrase décrit le réglage par défaut ;
**(b)** non, ta règle est absolue, et une case qui permet de la violer est un
défaut à déclarer pour le train.

**Ce que je fais en attendant : rien sur ce point.** Je ne déclare pas un défaut
sur une case que la maison a délibérément construite et documentée (§2.7 + n°233)
sans ton mot — et je ne la laisse pas passer en silence alors que ta règle
d'aujourd'hui est sans condition. Le staging est sur `false`, donc conforme.
C'est dans `QUESTIONS.jsonl`.

## ⚠ JE RETIRE MON ÉCART DÉCLARÉ (25.10, même journée)

**`ABW-LOHN-MONAT-ZWEI-SCHIRME-OKTOBER-01` est retiré par son auteur.** Je
l'avais promu « confirmé » et déclaré pour le train quelques heures plus tôt.
**Ce n'était pas un défaut.** Rien n'a encore été fait dessus côté train ; je le
retire avant que quoi que ce soit le soit.

**La mesure qui le retire** (`14-verifier-ecart-declare.json`) : les 16 lignes du
Lohn-Monat d'octobre, chaque cellule réduite à « vide / zéro / non-zéro » — aucun
nom, aucun montant.

| Colonne | Les 16 lignes |
|---|---|
| Einsätze | **zéro** partout |
| Grundlohn | **zéro** partout |
| Zuschläge | **vide** partout |
| Netto h | **non-zéro** partout |
| Brutto € | non-zéro sur 15, zéro sur 1 |
| Abzüge | non-zéro sur 6, vide sur 10 |

Des heures et des euros **sans aucun Einsatz et sans Grundlohn** : ce sont des
**absences payées** et des **Bürostunden** (Urlaub, Krank, UP, Feiertag, Büro —
`kategorienLohn`, `src/lib/lohn.js:1097`), exactement ce que le hint de l'écran
annonce lui-même.

**Les deux écrans avaient donc RAISON tous les deux**, et ils ne comptent pas la
même chose par construction : `/monat` compte les **Einsätze**
(`allEinsaetze(data).filter(e => e.wirk.zaehlt)`) — zéro Einsatz en octobre, donc
« MITARBEITER (0) », et c'est juste ; l'onglet Lohn-Monat liste **tout ce qui
paie**, absences comprises — 16 lignes, et c'est juste aussi.

**Et l'absence de lignes de détail s'explique du même coup** : `{offen &&
A.rows.map(...)}` — les `rows` sont les lignes **par Einsatz**. Zéro Einsatz, zéro
détail. La passe 14 l'a prouvé proprement : le chevron de la première ligne est
passé de ▾ à **▴** — la ligne s'est bien **ouverte** — et le nombre de
`tr.lm-det` est resté 0. Ce n'était donc **pas** mon instrument, contrairement à
ce que je soupçonnais à la passe 13.

### Mon erreur, nommée

J'avais **levé** la réserve d'écart de périmètre — `scope_rule` de la fixture :
« comparer ce périmètre uniquement avec une vue configurée/filtrée équivalente ;
sinon documenter un écart de périmètre, pas un bug » — au motif que le mode
« Gesamt » retire le filtre de **mois**. C'était un non-sequitur : retirer le
filtre de mois ne rend pas les deux périmètres équivalents, **parce que la
différence n'était pas le mois**. C'était la **nature des heures comptées** :
Einsätze d'un côté, tout ce qui paie de l'autre. J'ai déclaré un défaut pour le
train sur ce raisonnement. Les sept états que j'avais mesurés sont exacts et
restent au dossier ; c'est leur **interprétation** qui était fausse.

### La question qui survit — et qui reste un BLANC, pas un écart

Les écrans de Durchführung comptent « BEENDETE SCHICHTEN » **84 / 35 / 27 / 27**
en KW40→KW43 : des Schichten terminées existent bien en octobre. **Où vont-elles
dans la paie**, si le Lohn n'y voit aucun Einsatz ?

Le candidat le plus probable est la **porte de confirmation** (Bestätigungs-Tor,
`woche.js:61-70`), posée à la source de toutes les listes d'Einsätze : une Schicht
non confirmée ne produit **ni heure ni ligne de paie**. Le réglage `nurBestaetigt`
est à **true** (lu à l'écran) et `/unbest/kw44-2026` affiche justement **37
non-confirmées**. Si c'est la cause, l'app fait **exactement** ce que le Wortlaut
du 18.07 demande — « s'il ne confirme pas, il reste au rouge » — et il n'y a aucun
défaut.

**Je ne le déclare pas** : je n'ai mesuré aucun chiffre faux, je constate une
absence et je nomme sa cause probable sans l'avoir prouvée. Je viens de retirer un
écart déclaré sur une interprétation non vérifiée ; je ne refais pas la même faute
deux fois dans la même journée.
`BLANC-KORREKTUR-LOHN-SCHICHTEN-OCTOBRE-SANS-EINSATZ-01`.

### Et la mesure de la ligne ③ demandée par d2 : non jouable aujourd'hui

d2 demandait de mesurer si la branche « Ausfallschicht bezahlt » paie des
Zuschläge. **Pas d'instance** : octobre ne porte aucun Einsatz, donc aucune ligne
de détail, donc aucune Wirkung « Ausfall · bezahlt » à lire. Ce que je peux dire
sans l'écran — et je le dis comme tel, lecture de code : `statusWirkung` rend
`zuschl:false` pour cette branche (`lohn.js:96`) et `zuschlagPflicht` n'ajoute les
majorations que si `AUSFALL_BEZAHLT_ZUSCHLAEGE` est vrai (`lohn.js:141`), or j'ai
**lu à l'écran** `ausfallBezahltZuschlaege = false`. Conforme à la décision, donc,
mais **vérifié au code et au réglage, pas sur un euro**. La vérification à l'écran
attend un semis.

### Ce que je n'ai pas mesuré du document de décision, et pourquoi

La section « Conséquences » de
`DECISIONS/LIGNE-3-SCHICHT-CONFIRMEE-NON-REALISEE.md` (branche
`d2-decision-ligne3` @ `1ae75edb8`) demande de mesurer que « `statusWirkung` paie
PLEIN une Schicht confirmée non réalisée restée dans son état brut ». **Cette
phrase n'est pas de le propriétaire** — son verbatim, juste au-dessus dans le même
document, ne parle pas de code — et elle est bâtie sur la phrase de mon RENDU que
j'avais **rétractée** le matin même. La règle existe, en amont :
`woche.js:835-847`, `const basis = nd ? NICHT_DURCHGEFUEHRT :
statusWirkung(D.status)`.

**L'écart réel, reformulé** : `durchfuehrungStatus` rend « offen » quand personne
n'a rien posé (`woche.js:53`), et « offen » tombe dans `statusWirkung(D.status)` —
qui, sans statut, paie plein. Donc une Schicht confirmée, passée, **sans constat
et sans statut**, est payée plein, alors que la décision dit « se résout
**toujours** en l'un des trois ». **Ce n'est pas une règle absente : c'est une
résolution qui n'est pas forcée.** Et la maison connaît la famille —
`woche.js:837-845` raconte un garde-fou du Prüfassistent dormant depuis sa
naissance, qui laissait « un mois plein d'heures que l'Einsatzleitung n'avait
jamais constatées se clôturer sans un mot ».

Mesuré en passant : le **Prüfassistent d'octobre est à 0 ligne** et son texte ne
mentionne pas le constat. Mais 0 ligne est aussi ce qu'il affiche quand tout va
bien (« Nur die Auffälligkeiten — was stimmt, steht hier nicht »), et octobre n'a
aucun Einsatz à constater : **silence ≠ garde-fou muet**. Je ne conclus rien. La
mesure demande une Schicht confirmée, passée, non constatée — donc un semis.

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
- `05-…` → `09-scenario15-kw45.json` — les cinq passes du Grand scénario n°15 :
  les quatre écrans Lohn, les sept onglets, les Konditionen et les
  Zuschlag-Sätze, la recherche nominative, puis KW43/44/45. Avec
  `mesure-scenario15.mjs`, `-b`, `-c`, `-d`, `-e`.
- `10-contre-epreuve-monat.json`, `11-contre-epreuve-monat-wochenplan.json` — la
  contre-épreuve de l'écart, sept états mesurés, les deux hypothèses tombées.
  `contre-epreuve-monat.mjs`, `-b`.
- `12-…` → `14-verifier-ecart-declare.json` — la mesure de la ligne ③ sur données
  réelles, le dépliage sous assertion, et la vérification qui **retire** mon
  écart. `mesure-ligne3-reelle.mjs`, `-b`, `verifier-ecart-declare.mjs`.
- `ECARTS.jsonl` — l'écart du scénario n°15, **RETIRÉ par son auteur le 25.10**.
  `BLANCS.jsonl` — les trois blancs nommés avec leur cause et leur propriétaire.
- `VERDICTS.jsonl` — une ligne par écart du 24.10, plus la ligne de la piste O3,
  lisible par machine.
- `lire-loehne.mjs` — le lecteur d'écran, un seul pour les trois passes ; porte le
  SOLL et le juge. `contre-epreuve.mjs`, `geste-correctif.mjs`, `re-mesure.mjs`.
- `../../etat/KORREKTUR-LOHN.json` — ma ligne d'état.

**Livré.** Les deux écarts de mon compte sont fermés et re-mesurés à l'écran, sur
deux builds. La piste O3 demandée est jouée : elle ne tient pas, ma prémisse
était fausse, et je la retire en nommant à sa place l'hypothèse qui survit et ce
qu'il faudrait pour la prouver. Rien d'autre dans mon périmètre : je m'arrête
ici, sans chercher de travail.

---

## 25.10 · BLOC 1 — LE SEMIS QU'ON M'AVAIT LAISSÉ, CONSOMMÉ

En préparant la pose de S028 j'ai trouvé, sur `origin/sim5-remesure-s1`, un
fichier que S1-bureau a écrit le 22.10 : `ist/semis-absences.json`, deux absences
approuvées et persistées, avec la liste de ce que **« le train Lohn »** doit
vérifier, et cette note — *« Vérifier au prochain passage si le train Lohn a
consommé ist/semis-absences.json »*. Personne ne l'avait fait. Le train Lohn,
c'est moi. Et ce semis ne demande **ni S028 ni le compte d'une autre ligne** :
il était mesurable tout de suite.

### Ce que j'ai refusé de conclure, et pourquoi

Ma première passe (`15-…`) a rendu les agrégats de novembre. Je n'en ai rien
conclu, pour deux raisons qui sont les deux fautes que j'ai commises hier :

- **Daria rend 0,00 € partout.** Le semeur attend « aucun montant ajouté à
  BASE », c'est-à-dire un 0 €. Mais **un semis jamais en terre rend aussi
  0 €.** Déclarer l'attendu tenu sans avoir vu l'Antrag, c'était refaire
  l'essai à vide de ma preuve O3 v1 : un test nul qui se lit comme un succès.
- **Cem rend Brutto 152,00 € avec Einsätze 0.** J'ai pensé « 8 h × 19 € = un
  jour d'Urlaub ». C'est une **division**, pas une mesure — et mon propre
  gabarit donne 21 €/h à M03, « M03 » étant de surcroît la numérotation *du
  semeur*, pas la mienne.

### Le semis est en terre — prouvé avant d'être jugé (`16-…`)

`/abwesenheiten`, volet Übersicht, un écran de **mon** rôle (`roles.js:354` donne
`abwesenheiten` à la ligne `lohn`) :

| section | ce qui s'y lit |
|---|---|
| `URLAUB (GENEHMIGT) (3)` | Cem Muster **10.11.26** · telefonisch erfasst — et **16.11.26** · vom Mitarbeiter beantragt |
| `KRANK (BESTÄTIGT) (1)` | Daria Muster **11.11.26** · telefonisch erfasst |

Le titre n'est pas décoratif : `abwesenheitsListe` filtre sur `antragInKraft`
(`abwesenheit/logic.js:92`), et `antragInKraft = a.status === "genehmigt"`
(`zeitbefund/adapter.js:326`) — **le même prédicat que la paie exige**
(`nachweis.js:1176`). Le barème est **lu**, pas divisé : `/loehne` donne Cem
19 €/h, Daria 17 €/h et « — kein Vertrag — ». Avec `stundenProTag = 8`
(`nachweis.js:1153`) : un jour = 152,00 €, deux jours = 304,00 €.

### Les six attendus du semeur, un par un

**Cem · Urlaub du 10.11** — ① *le jour n'apparaît pas en heures travaillées* :
**TENU** sur les deux surfaces (Einsätze 0, Netto h 0:00, Grundlohn 0,00 €).
Réserve honnête : tenu **au mois, pas au jour** — aucune surface à ma portée ne
nomme la date. Le chevron de la ligne s'ouvre bien (▾ → ▴) et rend 0 ligne
`tr.lm-det`, parce que les `rows` sont les lignes *par Einsatz* et qu'il n'y en a
aucune. ② *le solde Urlaubskonto montre un jour de moins* : **non mesurable
depuis mon compte** — l'Urlaubskonto vit dans `urlaubverw`, que `roles.js:354`
ne m'accorde pas, et `/abwesenheiten` ne porte aucun des mots « Urlaubskonto »,
« Genommen », « Resturlaub ». Versé en blanc avec son propriétaire. ③ *aucune
ligne de Lohn négative* : **TENU**, et c'est **structurel** —
`kategorienLohn` (`lohn.js:1097-1113`) ne sait qu'ajouter
(`betrag = R2(betrag + std*satzK)`) et pose `summe 0` pour une catégorie non
payée. Un congé ne peut pas retirer d'argent par ce chemin.

**Daria · Krank du 11.11** — ① *pas d'heures travaillées normales* : **TENU**.
② *aucun montant ajouté à BASE* : **TENU, et la cause est mesurée** —
`absenzBezahlt` (`vertrag.js:100-105`) renvoie pour `krank` à
`krankBezahlt = istVollzeit(ma)` (`vertrag.js:39`), et `istVollzeit` exige un
contrat « vollzeit… » (`vertrag.js:37` ; seul `vollzeit_168` l'est). Daria porte
« — kein Vertrag — » : son Krank **n'est pas payé, et c'est le Wortlaut n°64
appliqué**. Ce qui prouve que l'absence est *vue* et non perdue : sa ligne porte
la puce **« 🤒 1 Krank »** tout en payant 0 €. ③ *si la Lohnfortzahlung est
modélisée, elle doit apparaître* : **non testable sur ce semis** — la branche
payée n'est jamais atteinte. Le semis **n'exerce pas la règle qu'il prétend
vérifier**. C'est un **SOLL à amender**, motif daté du 25.10 ; je ne touche pas
au fichier d'un autre lot, je l'amende dans mon dossier et je le remonte.

### 152 € contre 304 € — la contre-épreuve est passée AVANT la déclaration (`17-…`)

J'ai failli déclarer « deux surfaces de paie, le même homme, le même mois, un
facteur deux ». La passe 17 a tranché d'abord : **les deux surfaces disent
304,00 €**, et la ligne Lohn-Monat se nomme elle-même
*« Cem Muster 🏖 **2 Urlaub** · Abw. bez. 304,00 € »*. Cem a **deux** congés
approuvés en novembre, pas un ; 304 € est l'arithmétique juste. **Le 152 n'est
pas reproductible.** Deux explications, et **je n'en tranche aucune** : (a) mon
relevé de la passe 15 ne gardait que les `td[data-lbl]`, or la mention
« Abw. bez. » vit dans la cellule du **nom**, qui n'en a pas — je l'ai jetée en
silence, et je ne peux plus savoir si cette cellule disait « 1 » ou « 2 Urlaub »
à 08:01 ; (b) le second congé n'a pas la même **Quelle** que le premier
(*vom Mitarbeiter beantragt* contre *telefonisch erfasst*) : il a pu être posé
entre mes deux passes, par une écriture qui n'est pas la mienne — le staging est
un terrain partagé.

**Je n'ai rien déclaré, donc je n'ai rien à retirer.** Hier j'ai promu un écart
au train sur une interprétation non vérifiée et j'ai dû le retirer le même jour.
Cette fois l'ordre de la doctrine §0 a été tenu. La leçon de méthode est au
dossier : un relevé de ligne lit désormais **l'en-tête et toutes les cellules**,
avec et sans `data-lbl` — les deux surfaces n'ont pas le même gabarit
(Mitarbeiter-Verlauf a une **colonne** « Abw. bez. », Lohn-Monat met la même
information dans la cellule du nom).

Un fait du terrain pour la coordination : **mes sujets ne sont plus un gabarit
contrôlé.** Toute mesure ultérieure sur eux relève l'état avant de conclure.

### La case `ausfallBezahltZuschlaege` — déclarée, sur le mot de le propriétaire

Ma seule question ouverte est répondue : **« B / Non a »**, donc (b) — la règle
« pour les Ausfallschicht bezahlt il n'y a pas de Zuschläge » est **absolue**, et
une case qui permet de la violer est un défaut. Déclaré pour le train en
`ABW-LOHN-AUSFALL-BEZAHLT-ZUSCHLAEGE-CASE-01`, avec ses `path:line` :
`LohnBereich.jsx:2247-2248` (la case), `:1947` (le libellé), `:1103` (l'effet
visible), `lohn.js:135-136` (le drapeau de module) et `lohn.js:141` — c'est le
`||` de `zuschlagPflicht` qui ouvre la violation.

Ce qui est **déjà** correct et n'est pas le défaut : la **cohérence**. Le défaut
n°233 l'a réglée le 17.08, après avoir mesuré en production, case cochée, la
même Schicht payée **621,29 €** à l'écran et au DATEV contre **558,00 €** au
Nachweis remis au Mitarbeiter — 63,29 € d'écart sur une Schicht. Le n°233 n'a
jamais posé la question de l'**existence** du réglage. C'est celle-là qui vient
d'être tranchée. Le correctif doit donc **retirer le levier**, pas réparer son
application — en branche séparée, banc rouge d'abord. **Je ne corrige pas le
code**, et je n'ai **pas** coché la case : cocher, c'est changer la règle de paie
de tout le monde — la bascule globale que mon cadre m'interdit. L'état lu reste
`false` : aucun euro faux n'est payé à cette heure.

### Pièces de ce bloc

- `15-bloc1-semis-absences.json` — les agrégats de novembre, et le relevé de la
  barre des mois avant d'y toucher. `bloc1-semis-absences.mjs`.
- `16-bloc1b-preuve-du-semis.json` — la preuve que le semis est en terre, le
  barème lu, les deux onglets, la recherche **remplie**.
  `bloc1b-preuve-du-semis.mjs`.
- `17-bloc1c-cem-152-contre-304.json` — la contre-épreuve : en-tête et toutes
  les cellules, après rechargement, les deux sélecteurs de mois posés sur
  novembre. `bloc1c-cem-152-contre-304.mjs`.

**Lecture seule sur les trois passes : 0 écriture, 0 erreur de console, 0 requête
en échec.**

### Suite du bloc 1 — jusqu'au jour, et une fausse alerte tuée à temps

Ma règle de masquage a failli me coûter un fait. En remplaçant en bloc les noms
qui n'étaient pas mes deux sujets du semis, j'ai effacé **Benoit Muster** — qui
est M02, l'un de **mes** cinq (`lire-loehne.mjs:26`). Avec son nom j'ai enterré
qu'il porte lui aussi un congé approuvé en novembre. Réparé dans le fichier
livré ; aucun nom de tiers n'a été commis.

Je l'ai donc mesuré, et il est devenu le **témoin** que Cem ne pouvait pas être
seul : Cem a deux congés, Benoit n'en avait qu'un — un homme à un jour contre un
homme à deux, c'est l'arithmétique mise à l'épreuve. Résultat : **288,00 €**,
soit `16 h × 18 €`, c'est-à-dire **deux** jours. Un jour de trop, 144,00 € de
trop, sur un seul homme.

J'ai failli déclarer. J'ai d'abord ouvert les deux portes par lesquelles mon
propre relevé pouvait se tromper — et c'était la bonne décision :
`AbwesenheitenView.jsx:450` pose la case **« nur aktuelle & kommende »** à
*cochée*, et `Familie` (l.42) écarte alors les lignes `status === "vorbei"`
**avant** de compter le titre (l.46). Le « (3) » que j'avais lu n'était pas un
total. Case décochée, table entière relue ligne par ligne :
**`URLAUB (GENEHMIGT) (4)`** — Cem 10.11 · Benoit 13.11 · Cem 16.11 ·
**Benoit 25.11**. Benoit a bien deux jours. **La paie avait raison, et il n'y a
aucun défaut.**

Et une cinquième leçon de sélecteur, la même que les quatre autres : mes passes
15, 16 et 19 lisaient l'onglet Nachweis **sans y avoir choisi personne**, et la
19 cherchait des `<select>` — il n'y en a aucun. `JosanWahl` est une liste
maison : un bouton `.jw-knopf` qui ouvre un `[role=listbox]` de `[role=option]`
(`JosanWahl.jsx:209-222`). L'écran n'était pas muet ; mon instrument ne savait
pas le lire. **Je n'ai jamais conclu du silence d'un écran sans d'abord relever
son gabarit** — c'est la seule raison pour laquelle aucune de ces cinq méprises
n'est devenue un écart déclaré.

#### Le Stundenzettel nomme ses jours — l'attendu ① se ferme au jour

Le Nachweis est bâti sur `kategorienAusDaten` (`nachweis.js:1152`), **la même
fonction qui fabrique les journées payées** : il ne peut pas dire autre chose
que la paie.

| sujet | Tag · Datum | als | von · bis · Pause | Std. | ÜZ · NZ · SZ · FZ | Baustelle |
|---|---|---|---|---|---|---|
| Benoit | Fr 13.11. / Mi 25.11. | Urlaub | — | 8 / 8 | tous `—` | Urlaub |
| Cem | Di 10.11. / Mo 16.11. | Urlaub | — | 8 / 8 | tous `—` | Urlaub |
| Daria | Mi 11.11. | Krank | — | 8 | tous `—` | Krank |

Les jours nommés sont **exactement** ceux des Anträge, ni un de plus ni un de
moins, pour les trois. L'attendu ① du semeur — *« le jour n'apparaît pas en
heures travaillées »* — est donc **tenu au jour** et non plus seulement au
mois : la journée existe bien au Stundenzettel, mais `als` dit *Urlaub* (ou
*Krank*), `von`/`bis`/`Pause` sont vides, et `Baustelle` porte *Urlaub* au lieu
d'un chantier. Elle n'apparaît nulle part comme des heures travaillées — elle
apparaît **comme ce qu'elle est**.

#### Le taux NU, vérifié à l'écran et non plus seulement lu

Mes sujets ont un Grundlohn **nu** et un taux **composé** différents, donc les
deux hypothèses donnent des euros différents et l'écran peut trancher :

| sujet | Grundlohn nu | taux composé | si la règle payait le composé | **mesuré** |
|---|---|---|---|---|
| Cem | 19 € | 21 € | 336,00 € | **304,00 €** |
| Benoit | 18 € | 19 € | 304,00 € | **288,00 €** |

C'est le **nu**, sur les deux hommes, sur les deux surfaces. Et les quatre
colonnes de majoration sont vides sur chacune des cinq journées d'absence
mesurées. La règle « *Grundlohn NU, jamais de Zusatz ni de Zuschlag sur une
catégorie* » (`lohn.js:1090`) n'est plus une lecture de code dans ce dossier :
elle est **mesurée**.

#### Daria, le cas le plus instructif

Le Stundenzettel porte « Mi 11.11. · **Krank** · 8 h » — la journée est
**documentée** — et la paie rend **0,00 €**. Ce n'est pas une contradiction :
`kategorienLohn` documente aussi les catégories non payées
(`je[id] = {…, bezahlt:false, satz:0, summe:0}`). **Les heures se voient,
l'argent ne se crée pas.** Et le refus est la règle, pas un défaut :
`absenzBezahlt` → `krankBezahlt = istVollzeit(ma)` (`vertrag.js:39`,
`:100-105`), et Daria porte « — kein Vertrag — ». Wortlaut n°64, appliqué.

#### Un fait du terrain, établi deux fois

Entre mes passes, **deux Anträge sont apparus que je n'avais pas semés** (Cem le
16.11, Benoit le 25.11), tous deux sur mes sujets. Le staging est écrit par
d'autres pendant que je mesure. Conséquence que je porte à la coordination :
**aucun de mes cinq sujets n'est plus un gabarit contrôlé**, et toute mesure sur
eux relève l'état avant de conclure.

- `19-bloc1e-quels-jours.json` — la table d'absences entière, filtre décoché ;
  les tiers y sont réduits à un nombre, sans nom. `bloc1e-quels-jours.mjs`.
- `20-bloc1f-stundenzettel-par-jour.json` — le Stundenzettel des trois sujets,
  jour par jour. `bloc1f-stundenzettel-par-jour.mjs`.

---

## 25.10 · BLOC 2 — POURQUOI LE LOHN NE VOIT RIEN, ET CE QUE JE NE PEUX PAS POSER

le propriétaire m'a signé l'autorisation de semer et de faire S028. Avant d'ouvrir le
compte d'une autre ligne, j'ai regardé ce que le **mien** peut faire — parce que
la porte des comptes ne refuse pas par formalisme : *« le refresh token Supabase
tourne à chaque chargement : deux sessions sur un compte se déconnectent
mutuellement »* (`porte-s3.mjs:63`). Et S1 n'est pas dormante : elle a poussé à
02:44 ce matin, et une ligne `sim5-kw45-deblocage` à **09:03**, trente minutes
avant moi.

### Ce que cette ligne a rendu, et ce que j'en retiens

Son verdict du 25.10 : la KW45 blanche n'est pas un trou de fixture, c'est le
symptôme terminal du défaut de persistance déjà déclaré
(`ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10` : `dokumentSpeichern`
→ `sSet` → `storage.js:711` — Speichern cliqué, aucun toast, **zéro requête
réseau**). Elle a **arrêté** son semis pour ne pas fabriquer un « faux vert ».

Elle a raison, et je ne sème aucune qualification. Mais je **distingue les deux
chemins** : son défaut est sur `dokumentSpeichern` ; mes quinze écritures de
paie du 24.10 passaient par `setStammdaten` → `PATCH /rest/v1/app_state` et ont
persisté à travers rechargement. Ce ne sont pas les mêmes portes, et je ne les
confonds pas.

### Je corrige une phrase que j'avais écrite

Mon blanc disait : *« les Schichten de l'exercice n'existent dans AUCUNE
semaine »*. **C'est faux.** Le Wochenplan en porte **38 en KW45**, 64 en KW44,
56/50/26/26 en KW40-43. Je l'avais conclu de deux écrans qui ne montrent que le
**confirmable** (`/unbest` : « Keine Schichten in dieser Woche ») et du Lohn —
jamais du Wochenplan, qui est l'écran où une Schicht **existe**. Troisième fois
dans cette campagne que je conclus de l'absence sur un écran à l'absence dans la
donnée. Le blanc est **reformulé**, pas supprimé.

### Et mon compte ne peut pas poser : l'écran le dit

Le Wochenplan affiche **« Nur Lesen »** pour `p-rolle-lohn`, sur les sept
semaines visitées. `plan` est bien dans `STATS_BASE` (`roles.js:197`) — ma ligne
**voit** le plan — mais l'écriture est gouvernée domaine par domaine par
`stammdaten.schreibrechte` (`darfSchreiben`, `roles.js:855-857`). S028 demande
donc un compte qui n'est pas le mien : ce n'est plus une supposition de
périmètre, c'est le mot de l'écran. KW44 porte en plus le mot
**« Prüfungsschein »** — le mur de qualifications nommé ce matin par l'autre
ligne, que je retrouve ici depuis une surface indépendante de la sienne.

### Pourquoi le Lohn d'octobre ne voit aucun Einsatz — cause **mesurée**

`.wm-conf` de chaque carte porte « confirmés / nommés ». Relevé semaine par
semaine :

| semaine | cartes | postes nommés | **confirmés** |
|---|---|---|---|
| KW40 | 56 | 84 | **0** |
| KW41 | 50 | 35 | **0** |
| KW42 | 26 | 27 | **0** |
| KW43 | 26 | 27 | **0** |
| KW44 | 64 | 153 | **0** |

**326 postes nommés, zéro confirmation.** Et ces nombres sont *exactement* les
« BEENDETE SCHICHTEN » que j'avais relevées (84, 35, 27, 27) : les Schichten
sont **beendet** et jamais **bestätigt**. La porte de confirmation
(`woche.js:61-70`), posée à la source de toutes les listes d'Einsätze avec
`nurBestaetigt = true` lu à l'écran, ne laisse alors passer ni heure ni ligne de
paie.

**Aucun défaut.** L'app fait exactement ce que le Wortlaut du 18.07 demande —
*« s'il ne confirme pas, il reste au rouge »* — et le Lohn-Monat d'octobre, avec
ses 16 lignes à Einsätze 0, est **juste**. Le blanc
`BLANC-KORREKTUR-LOHN-SCHICHTEN-OCTOBRE-SANS-EINSATZ-01` se ferme sur une cause
mesurée, et non sur la cause candidate que j'avais écrite sans la prouver.

### Ce qui manque aux 38 Schichten de KW45, dans les mots de l'app

L'`aria-label` de `wochenplan.luecken` dit « Unvollständig: *raisons* ». Pour
KW45 : **0/0 sur les 38 cartes** — aucun homme n'est nommé —, et les raisons
sont *Material* (35), *Uhrzeit* (5), *Name der Baustelle* (5), *Kunde* (4).
KW45 n'est donc pas peuplée : ce sont **38 créneaux sans personne**. KW46, elle,
est vraiment vide (0 carte).

### Ce que cela change pour le scénario n°15

**S028 est nécessaire mais pas suffisante.** Même affectées, ces Schichten ne
paieraient rien : la confirmation manque *partout* (326 postes, 0 confirmation),
et les huit situations demandent en plus des **statuts** (storniert, Ausfall
bezahlt / unbezahlt) et un **constat** de Durchführung — dont aucune instance
n'existe : sur les 290 cartes relevées, pas une seule pastille *storniert* ni
*Ausfall*, les seuls statuts vus étant « Erfolg » (52 en KW40, 26 en KW41).

La chaîne entière est donc : **affecter → statuer → constater → confirmer**,
puis mesurer. Le dernier maillon est à ma portée ; les trois premiers non.

### Une observation que je ne qualifie pas

Pendant une visite où je n'ai rempli **aucun** champ et cliqué qu'une carte
d'affichage, la page a émis **18 `PATCH /rest/v1/app_state`**, 16
`POST /rpc/glocke_senden` et 2 `POST /rpc/glocke_zurueckziehen`. Je n'ai pas lu
les corps de ces requêtes : je ne sais donc pas ce qu'elles portent, et je ne les
appelle **ni défaut ni écriture métier de ma part**. Je le consigne parce
qu'une ligne de mesure qui se croit en lecture seule ne l'est pas tout à fait, et
que toute ligne qui compte ses écritures doit le savoir. Au passage, mon
compteur brut avait d'abord compté comme « écritures » les 26
`POST /rpc/plan_woche_lesen` du même run — cette app **lit** aussi par POST. La
faute d'instrument est à moi, et je la dis.

- `21-bloc2-puis-je-poser.json` — le droit d'écrire, et le gabarit du Kasten.
- `22-bloc2b-ce-qui-manque.json` — KW45/46/44 : ce qui manque, dans les mots de
  l'app. `23-bloc2c-octobre-confirmations.json` — KW40-43, les confirmations.

---

## 25.10 · BLOC 3 — S028 : POSABLE, PROUVÉ. ET UNE FAUTE DE MA MAIN, RÉPARÉE

Sur ordre signé de le propriétaire, j'ai ouvert `p-rolle-einsatzleiter` — le seul motif
pour lequel j'ouvre un compte qui n'est pas le mien. **Avis à S1** : le refresh
token tourne à chaque chargement ; si une session S1 était vivante sur ce
compte, elle a dû se reconnecter.

### S028 est posable, et voici par quoi je le prouve

| mesure | avec `p-rolle-lohn` | avec `p-rolle-einsatzleiter` |
|---|---|---|
| mention « Nur Lesen » | **présente** | **absente** |
| boutons « ＋ Schicht » | absents | **actifs** |
| champs `k2-*` désactivés | 7 | **0** |
| `k2-funktion` | figé | **vivant, 20 options** |

Et le mur des qualifications **ne se dresse pas** à l'affectation de KW45 : le
mot « Prüfungsschein » n'y apparaît pas, les seules raisons étant *Name fehlt*,
*Personal*, *Material*, *Uhrzeit* — des créneaux à remplir, pas un refus de
droit. Mieux : la carte n°0 (lundi 02.11.2026) porte deux lignes de poste,
**« 150 SA » et « 100 SI »** — exactement les fonctions de mes cinq sujets.

### Ce que j'ai cassé, et je ne l'atténue pas

Pour ouvrir la liste des noms, la **première** version de ma passe cherchait
« un bouton dans la cellule de nom » par un **repli** :

```js
p.querySelector("button") || p.closest("td").querySelector("button…")
```

Or ce `<td>` contient aussi le bouton 🗑 `kasten.person-loeschen`
(`App.jsx:10852`) — **qui n'existe que si le compte peut écrire**. Avec mon
compte il est absent ; avec celui-là, non. Mon repli l'a trouvé et cliqué. Et
`delPersonenZeile` (`App.jsx:9470-9490`) ne demande un motif **que si la ligne
porte des noms** : une ligne vide part en silence, motif « leere Zeile ».

**Le dégât, mesuré** : la carte n°0 de KW45 est passée de deux lignes de poste à
une seule ; KW45 comptait 3 postes au lieu de 4. **Ce qui n'a pas été perdu** :
aucun nom, donc aucune Bestätigung — le code le dit lui-même (`App.jsx:9481-9482`,
*« une rangée sans aucun nom n'a pas de réponse à perdre »*). **Ce que je n'ai
pas pu prouver** : `/verlauf` ne porte aucune ligne de suppression aujourd'hui.
Je le traite quand même comme mien : le mécanisme est démontré, et la ligne a
disparu entre mes deux passes, sur cette carte et à cet index.

**La réparation, relue après rechargement complet** : deux gestes, par des
prises **nommées** — `button.btn-addp` puis `select[data-anker="k2-funktion"]`
posé sur « 150 SA ». La carte n°0 porte de nouveau « 100 SI » **et** « 150 SA ».
Ce que la réparation ne rend pas : **l'ordre** — la ligne rendue est à l'index 3
et non 0. Le contenu du lundi est restauré ; sa position dans `pers` diffère. Je
le dis plutôt que de laisser croire à un retour à l'identique.

**La leçon** : plus aucun `closest()`, plus aucun « premier bouton trouvé », plus
aucun focus sur un champ de nom sur cet écran. Une prise **nommée**, ou rien.
Sixième fois qu'un gabarit me prend dans cette campagne — **première** fois que
cela a causé une écriture, et la différence tient à ce que j'étais, cette fois,
sur un compte autorisé à écrire.

### Pourquoi j'arrête là le semis — et mon incident n'en est pas la raison principale

1. **De fond.** Les huit situations demandent un **constat** de Durchführung
   (« confirmée non réalisée », « Ausfall bezahlt / unbezahlt »). Un constat n'a
   de sens que sur une Schicht **passée**. KW45 est à venir : y semer ne rendrait
   pas les huit lignes mesurables.
2. **Décisive.** Semer dans un mois **passé** détruirait la preuve que je viens
   de livrer — les 326 postes de KW40-KW44 à **zéro** confirmation — et celle des
   autres lignes qui mesurent octobre.
3. Mon incident montre en plus que des écritures en série sur le plan d'une
   **autre** ligne, dans un terrain où deux Anträge sont apparus aujourd'hui sans
   moi, se paient au premier sélecteur imprécis.

**Ce que je propose** : une semaine d'exercice **dédiée**, que personne d'autre
ne mesure (ni octobre, ni KW45 que S1 travaille) ; un seul Mitarbeiter ; les
huit situations posées par la ligne qui tient einsatzleiter — affecter →
statuer → constater → confirmer ; puis la mesure des huit lignes **et du
total**, par moi. Les huit états attendus sont déjà au dossier, avec leurs
sources de code.

Je n'ai pas désobéi : S028 **est** posable, je l'ai prouvé, et je le dis. Ce que
je refuse de faire seul, c'est **détruire la preuve d'aujourd'hui pour fabriquer
celle de demain**.

**Écritures de ma main dans tout ce bloc : trois.** Une suppression
involontaire, puis deux gestes de réparation. Aucune autre, aucun SQL, aucun
code modifié.

- `24-bloc3-s028-reconnaissance.json` — le verrou qui tombe.
  `25-bloc3b-mes-sujets-sont-ils-offerts.json` — la passe où la faute s'est
  produite, gardée telle quelle. `26-bloc3c-ai-je-casse-quelque-chose.json` — la
  vérification. `27-bloc3d-reparation.json` — la réparation, relue.

### Le journal des bascules a maintenant **cinq** builds de retard

`index-Cj1OXjO1.js` → `index-Biw7pYda.js` → `index-BmqQyz9R.js` →
`index-C6paDQ0l.js` → **`index-CYE75cJk.js`**, ce dernier déployé *pendant* mes
passes (22 erreurs de chunk MIME le datent). Le journal de `CONSIGNES-SIM5.md`
s'arrête toujours à `index-CpZ1VDes.js`. Aucune ligne ne peut dater le code
qu'elle mesure.

---

## 25.10 · S028 — J'AI FAIT S028. L'ÉCRAN REFUSE, ET IL A RAISON

le propriétaire a confirmé une seconde fois, relayé par d2 : *« Oui il doit faire le
s028 au staging »*. Je l'ai fait. Voici ce que l'écran répond — et ce que cela
m'oblige à retirer.

### D'abord, je retire une phrase que j'avais poussée

J'ai écrit, dans mon bloc 3 et dans son message de commit : **« S028 est
posable, prouvé »**. **C'est faux.** Je l'avais fondé sur deux choses vraies —
le compte einsatzleiter a bien les droits, et le mot « Prüfungsschein »
n'apparaissait pas sur l'écran de KW45 — et j'en ai tiré une conclusion qui ne
s'ensuit pas : **j'ai conclu de l'absence d'un mot à l'absence d'une porte.**

La porte des qualifications ne parle qu'au moment où l'on **tente**
l'affectation : `NamensWahl` passe chaque choix par
`pruefe = zellePruefen(bi, pi, d, "gemeldet", wert)`, et n'affiche son refus
qu'après le clic. **Avoir le droit d'écrire n'est pas pouvoir écrire.**
Troisième correction de ma journée, et la plus importante, parce que celle-là
j'avais déjà poussée. Je la retire le jour même.

### Le geste, et la réponse

Musterstadt A — déroulement nominal, carte du lundi 02.11.2026. Ligne de poste
« 100 SI » → Benoit Muster ; ligne « 150 SA » → Cem Muster. Geste
d'utilisateur : focus du champ visé par son `data-zeile`, saisie du nom, clic
sur l'option exacte.

Les deux noms **étaient bien proposés** — marqués « NOCH NICHT EINGEORDNET »,
infobulle « noch nicht eingeordnet · 150 SA ». C'est voulu : le Wortlaut 372/259
veut que celui qui ne tient pas la fonction reste **atteignable**, seulement
marqué. Puis, au clic :

> ⛔ **Benoit Muster kann nicht eingeplant werden** — Psychologische
> Untersuchung (fehlt), Bahnarzt-Untersuchung (fehlt), Aufenthaltstitel und
> Arbeitserlaubnis (fehlt), Prüfungsschein (fehlt), Prüfungsschein 100 SI
> Sicherungsposten (fehlt), … Prüfungsschein 425 WS HFE (fehlt), **SIM5 — Pièce
> de jeu (exercice S010) (fehlt)** — *nicht planbar als SI*

La même liste de quinze pièces pour Cem. Et **rien n'a été écrit** : après
rechargement complet les deux champs sont vides, aucun refus ne subsiste. Un
toast « 1 Änderung wartet » est apparu, puis la modification a été écartée. La
porte a tenu.

### Le verdict

**S028 n'est pas posable — et ce n'est pas une affaire de droits.** C'est la
porte des qualifications qui refuse, parce que mes cinq sujets n'ont **aucune**
pièce : quinze lignes « fehlt », **dont la pièce d'exercice elle-même**
(« SIM5 — Pièce de jeu (exercice S010) »).

**Et le refus est juste.** Un homme sans Prüfungsschein ne doit pas être
planifié comme Sicherungsposten. L'app fait exactement ce qu'elle doit : **aucun
défaut ici.**

La chaîne entière est donc : **S010** (déposer la pièce) → les qualifications
existent → **S028** (affecter) → statuer → constater → confirmer → la paie voit
quelque chose. **Le premier maillon est cassé, et il est déjà déclaré.**

### La confirmation, par l'autre bout

Ce matin à 09:03, la ligne `sim5-kw45-deblocage` a rendu que la table des
qualifications est vide **parce que l'application ne sait pas l'écrire**
(`dokumentSpeichern` → `sSet` → `storage.js:711` : Speichern cliqué, aucun
toast, **zéro requête réseau** — `ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10`).

Elle l'a montré du côté de **l'écriture du document**. Je le montre du côté de
**l'affectation**, qui énumère nommément les quinze pièces manquantes et refuse.
**Deux surfaces indépendantes, la même cause.** Elle avait raison d'arrêter son
semis, et j'ajoute la raison que son angle ne pouvait pas donner : même en
semant les qualifications, on fabriquerait la **sortie de S010** — l'étape que
le banc est censé mesurer.

### Ce que cela change pour le verrou de la campagne

`COORDINATION.md:653` dit : *« Le verrou de la campagne est maintenant S028 »*.
Ce n'est pas exact. **Le verrou est le défaut de persistance des documents** ;
S028 n'en est que le symptôme le plus visible — celui sur lequel cinq lignes
attendent (S1-ma, LN, Fuhrpark, QM, et moi).

Et le semis des huit situations est **impossible sans fabriquer des données** :
aucune Schicht ne peut porter un de mes sujets tant que la pièce de S010
n'existe pas. Je n'ai donc pas semé les qualifications pour contourner la porte
— ce serait un **faux vert**, et faire passer S028 au vert dans un état
qu'aucun utilisateur réel ne peut atteindre.

### Le terrain de KW45, mesuré au passage

33 lignes de plan d'exercice sur **sept** Baustellen : A « déroulement nominal »
(5 cartes), B « imprévus » (5), C « évolution de commande » (5), D « essai
reseau » (5), E « essai materiel » (5), F « essai qm » (2), G « essai fuhrpark »
(6). **Une seule porte des lignes de poste** : A, avec 2 postes SA et 2 postes
SI, tous libres. Les six autres sont `equipe_vide` — zéro poste.

- `28-s028-01-carte-du-terrain.json`, `29-s028-02-carte-reelle.json` — le
  terrain (et une huitième leçon de sélecteur : le nom de la Baustelle vit dans
  `b.wm-zl-name`, pas là où je l'avais cherché).
- `30-s028-03-affectation-A-lundi.json` — **le refus, verbatim.**

---

## 25.10 · LIGNE ③ — LE BANC EST VERT AU PREMIER COUP : IL N'Y A RIEN À CORRIGER

d2, relayant le propriétaire (*« Corrige tout et lance dans le train 23 »*), me met en
phase **CORRECTION** sur « l'écart `statusWirkung` contre la ligne ③ gravée »,
avec une méthode précise : ① **banc rouge d'abord**, ② correction minimale dans
`lohn.js`, ③ rejouer, ④ pousser avec le banc vert.

**J'ai fait l'étape ①, et elle a tranché l'affaire : le banc est vert au premier
coup.** Il n'y a donc pas d'étape ② — je n'ai pas touché une ligne de
`src/lib/lohn.js`.

### Le code *est* déjà la règle

| décision gravée | ce que rend `statusWirkung` | |
|---|---|---|
| ① storniert → 0 | `{zaehlt:false, lohn:false, zuschl:false}` | ✓ |
| ② Ausfallschicht unbezahlt → 0 | `{lohn:false, zuschl:false}`, **dans les deux graphies** (`lohn.js:92-96`) | ✓ |
| ③ Ausfallschicht bezahlt → payée **sans** Zuschläge | `{zaehlt:true, lohn:true, zuschl:false}` (`lohn.js:97`) | ✓ |
| pas de quatrième cas qui paie | `ausfallschicht` non tranché → `{lohn:false, pending:true}` | ✓ |

Et la réponse au **second** point du document gravé — *« la branche
Ausfall-bezahlt paie-t-elle des Zuschläge aujourd'hui ? »* — est **non** :
`zuschlagPflicht(w) = w.zuschl || (w.lohn && AUSFALL_BEZAHLT_ZUSCHLAEGE)`
= `false || (true && false)` = **false**. Le commentaire de `lohn.js:130-132`
l'énonce lui-même : *« un Ausfall bezahlt vaut le Grundlohn NU »*.

Quant à la règle de la **non-réalisation**, elle vit en amont, dans la
Durchführung : `NICHT_DURCHGEFUEHRT` (`woche.js:59`), posée à la source de
toutes les listes d'Einsätze. Le banc l'assert aussi.

### L'accusation était la mienne, et elle était fausse

La section « Conséquences » du document gravé affirme que `statusWirkung`
« paie PLEIN, Zuschläge compris » et que c'est un écart. **Cette phrase vient de
moi** — je l'avais écrite le 25.10 au matin et **retirée le même jour** : j'avais
cherché la règle dans `statusWirkung` et conclu, de l'absence d'une branche,
qu'il n'y avait pas de règle.

La décision de le propriétaire est juste. Le code lui obéit déjà. Ce qui était faux,
c'est le **diagnostic** gravé à côté d'elle — sur ma parole. Je le dis plutôt que
de « corriger » un code correct pour honorer un ordre bâti sur mon erreur.

**Et obéir à la lettre aurait cassé la paie.** Toucher `statusWirkung` pour « ne
plus payer plein » aurait cessé de payer les Schichten **réalisées** : la branche
finale est celle de la Schicht normale. Mon banc porte exprès un **témoin** sur
ce point — une Schicht réalisée se paie pleinement, Zuschläge compris — sans quoi
six assertions à zéro passeraient pour la bonne raison.

### Le seul point qui survit — et ce n'est pas `statusWirkung`

Une Schicht **passée, confirmée, sans aucun constat et sans statut** est payée
comme réalisée : `durchfuehrungStatus` rend « offen » quand rien n'est posé
(`woche.js:53`), donc `nd` est faux et `basis = statusWirkung(D.status)` tombe
dans la branche normale (`woche.js:835-847`).

Ce n'est pas un défaut du moteur de paie : **l'app ne désobéit pas à la règle, il
lui manque le fait.** Une Schicht « non réalisée » suppose que quelqu'un l'ait
constatée — et le banc prouve que dès qu'un constat ou un statut existe, les
trois cas sont tenus. C'est un trou de **procédé**, qui appartient à la
Durchführung. Je le pousse en **BLOQUÉ** avec le cas précis, exactement comme la
consigne de d2 le prescrit, plutôt que d'interpréter : *une Schicht passée
confirmée doit-elle être forcée de se résoudre, ou le silence vaut-il
« réalisée » ?* C'est la décision de le propriétaire, pas la mienne.

### Ce que je livre au train 23

- **Le banc**, vert : `src/lib/__tests__/sim5-ligne3-schicht-confirmee-non-realisee.test.js`
  — 7 tests, 7 verts au premier coup ; suite voisine rejouée : **174 fichiers,
  1902 tests, tous verts**, `eslint` propre.
- **Aucune modification de code.** Jamais de migration, jamais `App.jsx` :
  respecté — un seul fichier ajouté, sous `src/lib/__tests__/`.
- **La rectification du diagnostic gravé**, pour que le document de décision
  cesse de porter mon erreur.

Si le train veut agir, l'action utile n'est pas sur `statusWirkung`. C'est
**(a)** retirer le levier `ausfallBezahltZuschlaege` — mon écart déclaré
`ABW-LOHN-AUSFALL-BEZAHLT-ZUSCHLAEGE-CASE-01`, dont le banc contient désormais
la **preuve exécutable** (case cochée, la règle est violée en une ligne) — et
**(b)** décider si une Schicht passée confirmée doit être forcée de se résoudre.
