# Temps ⑦ — « Wiederherstellen sans effet » : **c'est un FAUX**

La coordination demandait : « fais-en un écart établi ou un faux — pas un
second candidat. » **C'est un faux.** Le geste n'est pas sans effet : il est
**refusé**, pour une raison nommée, et il le dit. Je ne l'avais pas vu parce
que je ne regardais pas au bon endroit.

**Passe VALIDE** : `index-BpVJWF4F.js` au début et à la fin.

---

## 1. Le fait qui tranche : un toast que ma passe précédente n'a pas guetté

```
t = 142,6 s   [err]   « Monat 2026-10 ist abgeschlossen — erst den Monat
                        wieder öffnen »
```

C'est le message de la porte, **mot pour mot**, tel que `RueckwegKnopf` le
rend. Il nomme sa cause : `dokumentWiederherstellen` appelle
`monatsWache(alt.deletedAt)`, la pièce a été retirée le **25.10.2026**, et le
**mois 2026-10 est clos**. La porte lève, l'écran le dit, et la pièce reste
— correctement — à l'archive.

Au temps ⑤ bis j'ai attendu 480 s et conclu « la pièce ne revient pas ».
C'était vrai, et c'était la mauvaise lecture : elle ne revient pas **parce
qu'on la refuse**, pas parce que le geste est cassé. Un toast vit ~3 s ; je
n'avais pas posé de guetteur. Le défaut était dans mon banc, pas dans l'app.

## 2. Les trois causes ouvertes au temps ⑤ bis, tranchées

| Hypothèse | Verdict |
|---|---|
| **(a)** la porte refuse | **OUI — c'est celle-là.** Toast d'erreur, cause nommée |
| **(b)** l'écriture part et reste sans effet | **non** — `state:verwaltung` : **0 écriture** (`ecritures_verwaltung: []`), cohérent : la porte lève **avant** le `sSet` |
| **(c)** c'est la latence déjà mesurée | **non pour le fond** (voir §4 pour la forme) |

Et le droit n'est pas en cause : **2 boutons « Wiederherstellen » rendus**,
donc `RueckwegKnopf#darf` vaut vrai — le rôle a bien le droit de retour.
Dialogue ouvert, motif saisi, bouton cliqué : toute la chaîne de l'écran
fonctionne.

**Conclusion : aucun écart. Un refus correct, correctement rapporté.** Je
retire le candidat.

## 3. Ce que cela change pour ma trace — et c'est moins bon que je ne l'ai écrit

Au temps ⑤ bis j'ai écrit que les deux pièces au Papierkorb « restent
récupérables **dès que `Wiederherstellen` fonctionnera** ». **C'est inexact**,
et je le corrige : `Wiederherstellen` fonctionne. Elles sont récupérables
**dès que le mois 2026-10 sera rouvert** — ce qui est un acte de
configuration que **je ne poserai pas** : rouvrir un mois pour ranger mon
propre état serait modifier le monde pour faire passer une mesure.

Elles ne sont **pas perdues** : elles sont archivées, motivées, visibles, et
l'écran dit lui-même qu'elles ne sont pas supprimées. Mais elles sont, pour
l'instant, **derrière une porte à sens unique**, et c'est à la coordination
de décider si elle veut la rouvrir.

### Une asymétrie, que je signale sans la qualifier d'écart

Le **retrait** (`dokumentLoeschen`) ne porte **aucun** verrou de mois — j'ai
retiré ces pièces aujourd'hui, 25.10, sans refus. Le **retour**
(`dokumentWiederherstellen`) en porte un. Donc : **une pièce retirée pendant
un mois clos peut l'être, mais ne peut plus revenir.**

Je ne la donne pas comme un défaut, parce que le code dit que c'est voulu :
règle de le propriétaire du 04.09, « toute décision tranchée reste RÉVISABLE par un
rôle habilité, avec un motif obligatoire, […] **et le verrou du mois clos qui
refuse** ». Le verrou garde la *révision*, pas la *décision*. C'est
défendable. Je le signale parce que la **conséquence** est une porte à sens
unique que personne n'annonce **avant** le retrait : au moment où l'on
archive, rien ne prévient que le retour sera refusé. Si la coordination veut
en faire une question de Soll, elle a ici le fait et la règle.

## 4. Le vrai apport de ce temps : **même un REFUS met deux minutes**

| | |
|---|---|
| Clic sur « Wiederherstellen » (OK du dialogue) | **t = 18,0 s** |
| Toast de refus | **t = 142,6 s** |
| **Délai avant que l'app dise non** | **≈ 124,6 s** |
| Écritures `state:verwaltung` pendant ce temps | **0** |

**Ceci est nouveau, et c'est important pour le lot `lot-file-cliente-latenz`.**
Jusqu'ici la latence était mesurée sur des gestes qui *écrivent* (dépôt,
retrait, marquage), et l'explication du temps ⑤ bis était que l'écriture
métier part **après** ~133 Mo de journal. Ici il n'y a **aucune écriture
métier** : la porte refuse avant. Et l'attente est **la même, ~125 s**.

Donc le coût ne frappe **pas seulement les écritures**. Le chemin de refus
commence par un `sGet(VERWALTUNG_KEY)` — une **lecture** — et c'est elle qui
semble attendre son tour. La file ne retarde pas que ce qu'on écrit : elle
retarde aussi ce qu'on lit, donc **tout geste**, y compris ceux qui finissent
par ne rien faire.

**La limite de ce que je peux affirmer, dite nettement** : j'ai mesuré le
délai (124,6 s) et l'absence d'écriture métier. Je n'ai **pas** instrumenté
la lecture elle-même — je ne sais donc pas, à la seconde près, où ces 124,6 s
se passent. Je donne le fait et la lecture la plus simple qui le couvre ; je
ne la présente pas comme établie.

Pour la personne devant l'écran, c'est la même peine qu'au temps ⑤ : deux
minutes sans rien, puis — ici — un refus. Elle a tout lieu de croire, pendant
ces deux minutes, que son geste est passé.

## 5. La ventilation par clef, et ce qu'elle ne dit pas

405 écritures pendant la passe : `(sans clef)` 295, `state:eventlog` 40,
`state:eventlog_stand` 30, `state:notifv2` 29,
`state:eventlog_archiv_tag_2026-10-25` 6, `state:eventlog_archiv_stand` 4,
`state:sentinelle` 1. **`state:verwaltung` : 0.**

Comme au banc ⑥, 295 requêtes n'exposent pas de paramètre `key` lisible et
tombent en `(sans clef)` : **cette ventilation ne pèse pas d'octets** et ne
raffine donc **pas** le relevé du temps ⑤ bis (133,0 Mo, dont 97 % d'archive
du jour). Le seul chiffre que j'en tire est le zéro sur `state:verwaltung`,
qui, lui, est net.

## 6. État de M01 — inchangé, et conforme

| | |
|---|---|
| Pièces **actives** | **1** × « Prüfungsschein 150 SA Sakra », **✓ GEPRÜFT** |
| **Fonctions** | **3** — `100 SI · 150 SA · 250 BAE` |
| Pièces au **Papierkorb** | **2**, avec leurs motifs |

Le banc prévoyait de remettre M01 à l'état prescrit **si** la pièce revenait.
Elle n'est pas revenue, donc rien n'a été remis : l'état n'avait pas bougé.
`avant` et `etat_final` sont identiques — **1 active, 2 archivées**. La passe
n'a modifié aucune donnée.

*(Garde posée en chemin : le retrait de remise visait la pièce **par son
identifiant**, pas « la première » — M01 porte maintenant une pièce GEPRÜFT
qu'un `.first()` aurait pu archiver à sa place.)*

## 7. ⚠ LE BUNDLE A BASCULÉ — juste après, et mes passes sont saines

Relevé direct du staging, après la fin du banc ⑦ :

| Heure (UTC) | Morceau servi |
|---|---|
| 11:32:55 | `index-BpVJWF4F.js` |
| **12:05:30** — fin du banc ⑦ (`build_fin` lu dans la page) | `index-BpVJWF4F.js` |
| **12:08:03** — relevé direct | **`index-D4ndsxHK.js`** |
| 12:08:0x, confirmé deux fois | `index-D4ndsxHK.js` (stable) |

**La bascule est tombée dans la fenêtre ]12:05:30 ; 12:08:03], soit ~2,5 min
après la dernière lecture de mon dernier banc.** Tous les bancs ⑥, ⑥ bis et ⑦
ont donc tourné de bout en bout sur **`index-BpVJWF4F.js`**, début et fin
relevés dans la page elle-même : **aucune passe mixte, aucune à rejouer.**

Deux précisions d'honnêteté sur ce que ce relevé prouve :

- `build_debut`/`build_fin` sont lus dans les **scripts de la page**, donc ils
  attestent que **le code qui a tourné** était un seul et même morceau — ce qui
  est exactement ce qu'il faut pour interpréter la mesure. Ils n'attestent pas
  que le **serveur** n'a pas basculé pendant ce temps : une page déjà chargée
  garde son bundle. Ici les deux se recoupent, la bascule étant postérieure.
- **Toute mesure postérieure à 12:08 porte sur `index-D4ndsxHK.js`** et n'est
  pas directement comparable aux miennes. En particulier, les six points de
  latence (20 · 111 · 118 · 127 · 135 · 127,9 s) appartiennent **tous** au
  morceau `index-BpVJWF4F.js`. Qui les prolongera devra le noter.

## 8. Preuves

`evidence/temps7-wiederherstellen/mesure.json` (toast horodaté, écritures par
clef, comptes avant/après, builds) · `A-dialogue-motif.png` (le dialogue de
motif ouvert) · script `kw45-temps7-wiederherstellen.mjs`.
