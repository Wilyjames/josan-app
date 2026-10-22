# LAUF 4 · lot C — diagnostic sur `sim5/train-2` (53eac866b), tout en lecture

**Rien n'a été écrit.** Tout passe par `--zeige`, `--plan --controle` et les
bancs (vérifiés sans `writeFileSync`). `git status` propre après chaque mesure.

---

## ⚠ Je corrige d'abord MON propre constat précédent

Dans `eb4795342` j'écrivais : « ce sont les LECTEURS qui manquent à
train-2-base ». **C'était faux.** Je l'avais inféré du fait que la porte est
identique sur les deux arbres, au lieu de le mesurer. Mesuré maintenant :

`node scripts/v10/lauf4/liens.mjs --zeige planungRepository.writeWeekZusammengefuehrt`,
champ `porte.fakten` :

| arbre | faits attribués à la porte |
|---|---|
| `sim5/train-2` | **3** : `kv:state:eventlog`, `kv:state:eventlog_stand`, `lokal:verlauf:offen` |
| `sim5/integration` | **16** : les 3 ci-dessus + `lokal:v2:planung:sync_fehler` + **12 `tabelle:*`** (`agg_ma_stunden`, `baustellen`, `erinnerungen`, `event_log`, `konversationen`, `notifications`, `plan_bloecke`, `plan_wochen`, `schicht_zeilen`, `schichten`, `tankbelege`, `zuweisungen`) |

Le champ `offen` est **identique** sur les deux (`src/lib/verlauf.js:367`) : le
relevé ne bute sur rien de plus ici, il voit simplement un écrivain différent.

**La différence est donc dans la détection de l'ÉCRIVAIN, pas des lecteurs.**
Les 104 lecteurs distincts que le relevé nomme pour ces faits (chat,
notifications, antraege, dokumentation, legacy, components…) existent des deux
côtés : ce n'est pas eux qui manquent.

## (1) Ce qui manque à `train-2`, et par quels commits

Deux commits touchent `src/data/repositories/planung.js` dans l'intégration et
pas dans `train-2` :

| commit | sujet |
|---|---|
| `90ce1dd07` | ABW-PLAN-CHAMPS-PERDUS-01 corrigé à la cause — une lecture non rapprochée ne passe plus pour l'état du serveur (O3) |
| `cdd5fc36c` | **SIM5 integration lot A : planung.js garde sa citation du LAUF 4 sur sa ligne** |

**Sont-ils autonomes ?** Oui du côté de leur dépendance : la version
d'intégration importe `ausstehendeSchreibungen` de `src/lib/storage.js`, et
`train-2` l'exporte déjà — **même fichier, même ligne 1245**. Rien à composer de
`storage.js` pour eux.

### Et `cdd5fc36c` mérite d'être lu avant toute décision

Le lot A a rencontré CE problème et l'a résolu sans régénérer. Son commentaire,
posé dans `planung.js` même :

> « ⚠ LA LECTURE DE `plan:week:` CI-DESSUS TIENT SA LIGNE À DESSEIN (l.488). Le
> registre des liens du LAUF 4 (`LIENS-LAUF-4.json`) cite cette ligne comme LE
> lecteur de `kv:plan:week:*` pour la cascade des Baustellen. Le relevé du
> registre datant du 18.10, **le régénérer ici emporterait quatre jours de
> travail d'autres lignes** : c'est le CODE qui garde sa citation juste. »

C'est la même conclusion que la mienne, écrite avant moi par une autre ligne.

## (2) `kontrollen` ①③ et `leser-anker` ⑬ sur 53eac866b

```
npx vitest run src/__tests__/lauf4/kontrollen.test.js \
               src/__tests__/lauf4/leser-anker-poser.test.js --maxWorkers=1
→ 2 fichiers, 30 tests, TOUS VERTS
```

**Il n'y a rien à faire sur ces deux-là.** Ils étaient rouges sur la base de
campagne ; ils ne le sont plus sur le train. Aucun écart, donc aucune question
d'additivité. Cela concorde avec ton propre compte (598/600, seuls ⑧⑨ rouges).

## ⑧ et ⑨ ne sont PAS la même maladie, et c'est le point utile

### ⑧ — pas réparable par la chaîne, et l'écriture raturerait

Inchangé depuis `eb4795342`, et la cause est maintenant nommée exactement : la
porte n'écrit que 3 faits sur cet arbre, 16 sur l'intégration. ⑧ compare le
Drehbuch au **recalcul** (`ids` ← `liensBerechnen`), jamais au fichier. Donc :
régénérer ne le corrige pas, et écrire le registre le réécrirait depuis 3 faits
au lieu de 16 — **12 faits et 8 liens raturés**.

### ⑨ — réparable SANS risque, par la table SEULE

Mesuré par `node scripts/v10/lauf4/liens.mjs --plan --controle` (lecture seule) :

> « même arbre et même relevé, et pourtant un écart : la table est périmée.
> Gestes nommés qui n'existent plus : **0** ; gestes d'ici qui lui manquent :
> **0**. Chiffres qui bougent : **aucun**. Champs en écart :
> **`portesCiteesInconnues`** (47754 octets posés contre 47743). »

**Onze octets, sur un seul champ, zéro geste et zéro chiffre déplacés.** Et
`--plan` n'écrit QUE `LIENS-PLAN.json`, « depuis le registre déjà écrit (aucun
balayage) » (`liens.mjs:6514`, écriture unique l.6545) : **il ne touche pas au
registre**, donc il ne peut pas raturer les 8 liens.

⚠ **MAIS PAS LA CHAÎNE COMPLÈTE.** Le message de l'outil conseille
`liens.mjs && liens.mjs --plan`. Le premier terme est précisément celui qui
raturerait. Sur cette tête, **`--plan` SEUL**, jamais la chaîne.

Je ne l'ai pas lancé : tu as demandé cette passe « toujours en lecture, jamais
l'écriture ». Dis-le et je le joue, en montrant le `git diff` du seul fichier
touché.

## Ce que je recommande

1. **⑨** : `liens.mjs --plan` seul, sur `sim5/train-2`. Sûr, prescrit par le
   banc, 11 octets, aucune rature possible.
2. **⑧** : composer `90ce1dd07` + `cdd5fc36c` dans `train-2` (autonomes du côté
   `storage.js`), puis **seulement ensuite** relancer la chaîne complète — elle
   sera alors additive, puisque l'arbre portera les 16 faits. Ou reporter ⑧ au
   train 3 avec son Drehbuch, comme tu l'envisageais.
3. Ne jamais faire rayer ces 8 liens : tu l'as déjà refusé, et le lot A l'avait
   refusé avant nous.
