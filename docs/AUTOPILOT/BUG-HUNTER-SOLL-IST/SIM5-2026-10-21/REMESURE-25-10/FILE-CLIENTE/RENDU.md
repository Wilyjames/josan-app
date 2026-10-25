# FILE-CLIENTE — RENDU

**Branche** : `lot-file-cliente-latenz` (depuis `fonte-train24` @ `5037cec25`)
**Date** : 25.10.2026
**Méthode imposée** : banc rouge d'abord, correction minimale, banc vert, témoin
avant/après.

> **⚠ MON NOM EST PÉRIMÉ, ET JE L'AI GARDÉ.** La branche s'appelle
> « file-cliente » et mon mandat d'origine visait `src/lib/storage.js` et la
> file par clef. **La mesure du lot KW45 a disqualifié cette cible** avant que
> je n'écrive une ligne. Je n'ai pas touché à `storage.js`. Le nom reste parce
> que la coordination surveille cette branche-là.

---

## 1. Ce que j'ai corrigé, en une phrase

**L'archive du jour du journal était relue et RÉÉCRITE ENTIÈRE à chaque
débordement.** Elle porte désormais aussi l'**heure UTC** de l'entrée, si bien
que ce qui part sur le fil suit ce qui BOUGE au lieu de suivre ce que la
journée a déjà accumulé.

Un seul changement de comportement, dans `src/lib/verlauf.js` :
`archivScheibeKey(ts)` nomme la tranche où l'on ÉCRIT (`…_tag_<jour>__<heure>`),
et le chemin d'archivage l'emploie à la place d'`archivTagKey` — qui garde son
sens, ses appelants et son nom.

## 2. Pourquoi là, et pas dans `storage.js`

Je n'ai pas choisi cette cible, je l'ai héritée d'une mesure que j'ai relue
avant d'y croire (`REMESURE-25-10/KW45/09-TEMPS5B-BLOQUE-OU-ATTEND.md`,
`sim5-kw45-deblocage@d0e6fd054`). Elle écarte les deux autres causes possibles
par des nombres, pas par un raisonnement :

| ce qu'on soupçonnait | la mesure | verdict |
|---|---|---|
| le fil SÉRIALISE (file par clef) | battement 100 ms, 1 190 battements, dérive médiane **0 ms**, p95 65 ms, **zéro** au-delà de 500 ms | **hors de cause** |
| le SERVEUR est lent | clef servie en ~108 ms ; PATCH métier de 219 610 octets servie en **0,6 s**, code 200 | **hors de cause** |
| le VOLUME | **133,0 Mo** de corps de requête pour UN geste, 278 écritures, dont **129,2 Mo (97 %)** sur `state:eventlog_archiv_tag_2026-10-25` | **la cause** |

Un fil qui sérialise ne sert pas un intervalle de 100 ms à l'heure ; celui-ci le
sert. **Il n'était pas bloqué : il attendait ses propres octets.**

## 3. Le banc ROUGE, et ce qu'il mesure vraiment

`src/__tests__/sim5-file-cliente-01-das-tagesarchiv-das-sich-ganz-neu-schreibt.test.js`

Il **ne rejoue pas le chronomètre de KW45**, et c'est délibéré : une durée
dépend d'une machine, les **octets** non. Il installe une doublure de
`window.storage` et compte ce que `set(key, json)` reçoit, clef par clef —
exactement la grandeur que KW45 a relevée sur le fil.

**Mesuré sur ce dépôt, AVANT la correction :**

| clause | avant | après |
|---|---:|---:|
| ① octets d'archive émis / octets réellement déplacés | **×254** (4 084 651 pour 16 151) | **×1,0** |
| ① total des octets du geste | 4 230 260 | **161 760** (26× moins) |
| ② part de l'écriture métier dans le geste | 4,62 % | **32,57 %** |
| ③ même ligne, archive de 2 000 vs 12 000 entrées | 661 941 → 3 890 911 (**×5,9**) | 16 151 → 16 151 (**×1,0**) |

**La clause ③ est la plus importante** : avant, le coût d'une ligne était
*linéaire en ce que la journée avait déjà accumulé*. C'est, en octets, la
dispersion des latences observée (~20 s tôt le matin · 111 s · 118 s · 127 s ·
135 s tard, n=5). Après, le coût ne dépend plus de l'heure qu'il est.

Clauses ajoutées avec la correction : ④ la tranche porte l'heure et les
tranches déjà écrites ne repartent plus · ⑤ les bornes de lecture ramassent la
tranche horaire · ⑥ un horodatage illisible retombe sur la tranche du jour.

### Un recadrage que je déclare

Le banc rouge poussé en premier (`259901189`) posait son assertion ① sur
« octets émis **pour une ligne** », et mesurait un facteur 12 725×. Ce chiffre
est juste mais **le dénominateur était mal posé** : la fenêtre vive se vide par
paquets de cinquante (n°484), donc **cinquante entrées bougent réellement** et
doivent bien s'écrire quelque part. J'ai donc remplacé l'assertion par
l'invariant honnête — *ce qu'on écrit doit être proportionnel à ce qui bouge,
jamais à ce qui dort* — qui rougit à ×254 et verdit à ×1,0. Le mécanisme
dénoncé n'a pas changé ; seule la façon de le compter est devenue défendable.

## 4. Ce que la clause 480 avait raison de faire, et où son chiffre a vieilli

La clause 480 (08.10) a tranché l'archive **par jour** contre une clef unique
qui se réécrivait en entier. **Son raisonnement tient encore mot pour mot ;
c'est son paramètre qui a été dépassé.** Son propre en-tête (verlauf.js l.60)
écrit « 590 par jour en moyenne (2 576 le 05.10) » et en conclut qu'un jour est
une borne. La tranche du 25.10 mesure ~2,9 Mo, soit de l'ordre de **douze mille
entrées — vingt fois l'hypothèse**. Et la phrase qu'elle écrivait contre la
tranche *mensuelle* — « on aurait déplacé le défaut, pas corrigé » — vaut
désormais contre la tranche de jour.

L'heure garde la propriété qui faisait tout le prix de la clause 480 : la clef
se **déduit** de l'horodatage. Aucun compteur à tenir, aucune clef d'index, et
deux fenêtres qui archivent la même heure visent la même tranche sans s'être
concertées.

**Rien n'est supprimé, rien n'est migré** — la décision de la clause 480,
reprise telle quelle. Les tranches de jour déjà écrites gardent leurs entrées,
se lisent encore (les lecteurs passent tous par le PRÉFIXE) et ne seront plus
jamais réécrites. **Aucune migration n'est requise au déploiement.**

## 5. Le piège que ce pas devait éviter, vérifié et non supposé

`sGetBereich` compare la **queue** de la clef aux bornes. `"2026-10-25__09"` est
plus GRAND que `"2026-10-25"` : une borne posée au jour près aurait perdu la
tranche horaire, **en silence**. Ce qui sauve, c'est l'élargissement d'un jour
que `spanneWeit` pose déjà pour le décalage UTC/local (verlauf.js l.1093). La
clause ⑤ du banc le vérifie sur les deux bornes et par la porte que les écrans
utilisent (`verlaufArchiv`), au lieu de le supposer.

## 6. Les témoins — ce que j'ai SUPPRIMÉ autant que ce que j'ai ajouté

Fait (a) de mon mandat : un double `if` a déjà rendu du code inatteignable une
journée entière. J'ai donc posé un témoin **qui lève** dans chaque branche que
je croyais vivante, et vérifié qu'elle lève **vraiment** :

| témoin | branche | verdict |
|---|---|---|
| A | le retour suffixé d'`archivScheibeKey` | **VIVANTE** — le témoin a levé |
| B | le corps de `if (ueberlauf.length)` | **VIVANTE** — le témoin a levé |
| C | la boucle `sSet` sur les tranches touchées | **VIVANTE** — le témoin a levé |

J'ai aussi vérifié que le site d'écriture était **unique** avant de l'éditer
(`archivTagKey` : 3 occurrences, une seule dans le chemin d'écriture).

Et un déplacement que je signale parce qu'il n'est pas anodin : **la garde
hors-ligne protège désormais une autre clef.** La règle n'a pas bougé (on
n'écrit que sur une lecture fraîche de la clef qu'on lit), mais la clef lue a
changé de nom. Le banc `archiv-nur-auf-dem-server` a donc été recadré pour
couper la bonne clef — un banc qui coupe la mauvaise clef est un banc vert qui
ne garde plus rien. Il repasse à **10/10**, garde comprise.

## 7. Verdicts

| | |
|---|---|
| Banc FILE-CLIENTE | **6/6 vert** (rouge pour la bonne raison avant la correction) |
| `clause-480-schreiblast` | **8/8 vert** (recadré : lit la FAMILLE par préfixe, plus sévère qu'une clef nommée) |
| `archiv-nur-auf-dem-server` | **10/10 vert** (recadré : coupe la tranche horaire) |
| `npm run build` | **vert** (exit 0 ; avertissements `INEFFECTIVE_DYNAMIC_IMPORT` préexistants) |
| `npx eslint` sur mes fichiers | **vert** (les 48 problèmes de l'arbre sont préexistants, dans des fichiers que je n'ai pas touchés) |

### Les rouges, déclarés — et le partage entre les miens et ceux d'avant

**Suite complète APRÈS la correction : 5 rouges / 38 524 verts**
(2 985 fichiers verts sur 2 991, 1 ignoré) — et ces cinq sont **exactement**
les cinq que l'arbre témoin porte déjà. Course entière, sans `head` : le compte
n'est pas un échantillon.

Suite complète AVANT mes recadrages : **12 rouges / 38 517 verts**. Je les ai
départagés en rejouant les mêmes fichiers sur un **arbre témoin** à
`5037cec25` (worktree séparé), au lieu de les attribuer de mémoire.

**PRÉEXISTANTS — 5, rien à voir avec ce lot** (rouges aussi sur l'arbre témoin) :
`sim5-schulung-avis-ort-und-datum` ⑫ · `sim5-t6u-cascade-16` ⑨ ·
`sim5-schulung-trois-portes-lieu-et-date` ⑪ ·
`t5-schulung-sprache-und-konflikt` ⑬ — les quatre épinglent le nombre de lignes
de fichiers `verwaltung/` que je n'ai jamais ouverts — et
`lauf4/modelle-im-journal` (« le seuil de 548 … avec son commit »).

**LES MIENS — 7, tous refermés** : `clause-480-schreiblast` ×2 et
`archiv-nur-auf-dem-server` ×3 (bancs de garde recadrés sur la clef fine, §6) ;
`lauf4/liens` ×2 (le registre de liens épingle `verlauf.js` **par numéro de
ligne**, et mes ~85 lignes insérées décalent tout ce qui suit — le banc nomme
lui-même son remède, `node scripts/v10/lauf4/liens.mjs` et `--plan`, et je l'ai
suivi ; le diff ne touche QUE des numéros de ligne de `verlauf.js`).

> ⚠ **À LA COORDINATION, SUR LE REGISTRE DE LIENS.** `LIENS-LAUF-4.json` est un
> fichier FABRIQUÉ à partir de l'arbre. Je l'ai régénéré sur **mon** arbre. Les
> verdicts se mesurant sur l'arbre **fusionné**, il faudra le régénérer encore
> après le train — sinon il sera en retard d'autant de lots qu'il y aura eu de
> fichiers déplacés. Ce n'est pas un conflit à résoudre à la main.

## 8. Ce que je n'ai PAS pris, et pourquoi

- **`Wiederherstellen` sans effet** (candidat KW45) — hors de mon périmètre, et
  non instrumenté au niveau des clefs par celui qui l'a vu. Je le laisse
  candidat.
- **Écart S024, « course d'écritures `app_state` en rafale »** — hors de mon
  périmètre ; la coordination décidera de le fusionner ou non dans ce dossier.
  **Je le signale avec un nombre neuf, parce que mon banc l'a croisé** : une
  fois l'archive corrigée, le plus gros poste restant d'un geste est
  `state:eventlog` — la **fenêtre vive**, réécrite ENTIÈRE à chaque ligne,
  **437 151 octets pour trois lignes** (~146 ko par ligne) dans la clause ②.
  C'est le même défaut de forme que celui que je viens de corriger, sur l'autre
  moitié du journal. Je ne l'ai pas absorbé.

## 9. Limites, dites plutôt que tues

- **L'heure borne par le TEMPS, pas par les octets.** Une rafale de dix mille
  traces dans la même heure referait une grosse tranche. Ce n'est pas ce que la
  mesure montre (~525 entrées/heure au staging, ~120 ko), et j'ai préféré poser
  la borne que la mesure justifie plutôt qu'un compteur d'index que personne n'a
  mesuré nécessaire. Le cran suivant se tourne de la même façon, le jour où une
  mesure le demande.
- **Je n'ai rien mesuré sur staging moi-même.** Tous mes nombres viennent du
  banc, sur ce dépôt. Le gain réel sur staging reste à constater après la POSE —
  et **la production n'a jamais été mesurée**, ni par KW45 ni par moi.
- **Un écart avec KW45 que je ne lisse pas.** KW45 compte **45 réécritures** de
  l'archive pour un geste ; sur ce dépôt, le n°484 (`EVENTLOG_RAND = 50`, 12.10)
  n'en produit qu'**une par cinquante lignes** — 45 réécritures demanderaient
  ~2 250 lignes de journal, ce que les 278 écritures totales de la mesure
  excluent. Deux explications tiennent, et je n'ai pas de quoi trancher depuis
  ce dépôt : soit le staging sert un bundle **antérieur au n°484**, soit un
  **autre chemin** réécrit cette clef (la file d'attente `ausstand`, qui dépose
  et rejoue le corps entier, est le premier endroit où je regarderais). **Le
  coût PAR réécriture, lui, est identique dans les deux lectures**, et c'est lui
  que cette correction supprime. Si le staging est bien en retard d'un bundle,
  le gain réel sera **plus grand** que ce que mon banc annonce, pas plus petit.

## 10. Registre et bandeaux (④ du mandat)

- `fix/ABW-S013-S017-S019-S020-PERSISTANCE-CORRECTIF.md` : bandeau **« prémisse
  rétractée, conclusion maintenue »** en tête du dossier ET en tête de son
  amendement. La conclusion tient par le **§4 de `06-TEMPS4-CORRECTION.md`**,
  cité ; c'est la prémisse — le ROUGE — qui est rétractée.
- `COUVERTURE-25-10.json` :
  `ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10` passe aux
  **`ecarts_fermes`**, motif **non reproductible** (forme reprise du précédent
  « (non reproduit) » déjà présent dans cette liste) ; ouverture à sa place de
  `ABW-S013-VERWALTUNG-LATENZ-EXTREME-25-10` — « latence extrême et variable de
  l'écriture Verwaltung », ~20 s / 111 s / 118 s / 127 s / 135 s **au staging**,
  **production non mesurée** — avec le temps ⑤ bis cité pour la cause, et
  `storage.js` nommé **hors de cause**.

## 11. Rien n'est posé

**Je n'ai rien posé.** Staging uniquement, production interdite ; la correction
entre par un train, et c'est la fenêtre POSE qui pose. Aucune donnée, aucun
rôle, aucune affectation n'a été créé ou modifié pour faire passer une mesure.
