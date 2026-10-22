# CONCEPT — le QM voit l'âge des deux files, et peut POINTER

**Ligne** O6 · **branche** `sim5/korrektur-o6` · **22.10.2026**
**État : CONCEPT. Aucune ligne de code écrite, aucun rouge encore posé.**

---

## 1. Le Soll, vérifié au texte primaire

`CONSIGNES-SIM5.md:278`, branche `origin/sim5/kampagne`, **22.10 à 21 h 05 (heure
réelle)** — réponse de Wilfrid à ma question (1), ses mots :

> « nn il ne decident rien mais il dois lire pour pouvoir voir ce qui n a pas ete
> vite repondu et pointer cela pour que ca soit rapidemnt fait »

Ma lecture seule est **confirmée juste et reste**. Elle gagne un but, à construire
dans le même lot :

- **(a)** dans les deux files vues par le QM, l'**ÂGE** de chaque demande ouverte
  est visible, et celles qui attendent depuis trop longtemps sont **MARQUÉES** ;
- **(b)** un geste QM **« Nachfassen »** (pointer) sur une demande ouverte : il
  **notifie** le profil qui doit décider, s'inscrit au **Verlauf** avec l'auteur et
  l'heure, et **ne change pas** l'état de la demande.

Toute autre écriture du QM sur ces files reste **refusée avec motif**.

Ma question (2) est également close, et dans le même §0 bis — `CONSIGNES-SIM5.md:278`
(21 h 40) : « *Ceci RÉPOND à la question 2 d'O6 : l'Einsatzleiter GARDE son droit
d'écriture sur Unterkunft (il décide depuis le plan)* ». Ma décision de ne **rien
retirer** était donc la bonne, et pour une raison que je n'avais pas : il décide le
logement depuis le Wochenplan.

---

## 2. CE QUI EXISTE DÉJÀ — et que je réemploie au lieu de le refaire

C'est le cœur de ce concept. **Quatre mécanismes de la maison couvrent déjà des
morceaux de cette demande.** En poser un cinquième à côté serait exactement ce que
la doctrine n°326 interdit : « une seule autorité de mot pour un seul fait ».

| mécanisme | où | ce qu'il m'apporte |
|---|---|---|
| **`antragOffen` / `ANTRAG_ERLEDIGT`** | `antraege/logic.js:102-113` | **l'autorité unique** d'« ouvert » pour les Anträge |
| **`MAHN_STUFEN`** | `kraftstoff/logic.js:720-727` | le **patron** d'une échelle d'âge : table nommée `{tage, prioritaet, titel, text}`, dans la logique et non dans l'écran |
| **le Nachfassen d'Unterkunft** | `unterkunft/logic.js:300-345` | la **doctrine du geste** : « on alerte, on ne décide pas ; c'est une question » |
| **`berlinTag`** | `antraege/logic.js:140` | **un seul juge du temps** pour tout le module |

### Les cinq leçons que ces mécanismes ont déjà payées

1. **« Ouvert » veut dire « quelqu'un doit encore agir », pas « pas encore décidé »**
   (n°69, 11.08). La maison **renverse** la définition : ce qui est CLOS se nomme,
   tout le reste est ouvert — « ainsi un état ajouté demain est OUVERT par défaut :
   il se voit, au lieu de disparaître ».
   **Cela me corrige** : j'avais proposé d'exclure `rueckfrage` et `kollege` du
   marquage. Les exclure aurait fabriqué une **seconde définition** d'« ouvert ».
   Je réemploie `antragOffen` tel quel — voir §4 pour ce que je fais du « qui
   attend-on ».
2. **L'échéance se compte depuis le DERNIER REGARD**, pas depuis la naissance
   (`nachgefasstAm` sinon `von`, `unterkunft/logic.js:316-319`) : sans cela « une
   relance confirmée le lundi resonnerait le lundi suivant à l'identique, puis
   toutes les lectures d'écran, et on aurait construit une cloche qu'on apprend à
   ne plus lire ». **Donc un Nachfassen du QM doit RÉARMER l'horloge.**
3. **L'identité d'une cloche ne porte JAMAIS le compte qui change** (n°453,
   `kraftstoff/logic.js:730-740`). Un texte qui dit « depuis 3 jours » sous un
   identifiant stable fait répondre « changé » à `meldungUnveraendert`, et toute la
   liste `state:notifv2` est réécrite chaque matin avec un `created_at` neuf. L'id
   porte **l'étage**, pas le nombre de jours.
4. **En jours, jamais en millisecondes** (leçon S49) : au changement d'heure
   d'octobre « une semaine ... en dure 169, et le "lundi" proposé retombait le
   DIMANCHE 23 h » — `dates.js:562`. `setDate(+n)` traverse le 25.10 ;
   `86400000 × 7` donne un dimanche pour un lundi.

   > **Au passage, une citation périmée dans le code de la maison.** Le commentaire
   > qui m'a mis sur la piste — `unterkunft/logic.js:320` — cite cette leçon à
   > « `dates.js` (l.235) ». Elle est à la **l. 562** ; la l. 235 parle de la date
   > de Fahrgemeinschaft. Le fichier a bougé sous la citation. Rien d'urgent, mais
   > c'est exactement ce que le lecteur d'ancres LAUF-4 attrape : je le signale
   > plutôt que de recopier l'erreur.
5. **Le temps est celui de Berlin, nommé une fois** (`BERLIN_TZ`). La maison a payé
   cette leçon cher : un accord du 16 août à 00 h 30 devenait dû le **15** août,
   aussitôt en retard, et l'argent coupé sur la paie d'août.

---

## 3. UN PIÈGE À NE PAS AGGRAVER : la maison porte DEUX Werktag

Le seuil proposé est « 48 h **ouvrées** ». Or :

- `arbzg.js:448` — `if (d.getDay() !== 0) werktage += 1;` → **Werktag = tout jour
  sauf le dimanche** (le samedi compte ; c'est le Werktag légal allemand) ;
- `aenderungUebertragen.js:299` — `if (wahl === "werktage" && d > 4) continue;` →
  indices lundi-origine, donc **samedi ET dimanche exclus**.

**Deux définitions, deux endroits.** Je n'en écrirai pas une troisième. Je réemploie
celle d'`arbzg.js` — c'est le module du temps de travail de la maison, donc son
autorité — et je **nomme l'écart** ici pour qu'il soit arbitré plutôt que subi.
**À trancher** : « 48 h ouvrées » compte-t-il le samedi ? Avec `arbzg`, oui.

---

## 4. POURQUOI UNE ÉCHELLE À PART N'EST PAS UNE SECONDE AUTORITÉ

`MAHN_STUFEN` escalade déjà à **3 / 7 / 14 jours**. Le seuil proposé pour le QM est
**48 h ouvrées**. Trois échelles pour « une demande traîne » ? Non — et la
distinction est la clé de ce concept :

> `MAHN_STUFEN` **relance le Mitarbeiter** parce qu'il manque un Beleg.
> Le marquage du QM mesure **le temps de réponse de la MAISON**.

Ce sont **deux faits différents**, avec deux débiteurs différents. Une table nommée
à part est donc correcte, et non redondante — ce qui serait fautif, c'est de
recopier le *patron* au lieu de le réemployer. Je réemploie donc la **forme**
`MAHN_STUFEN` (table exportée, dans la logique, étage dans l'identité de la cloche)
pour une table propre à la réponse de la maison.

**Et c'est ce même raisonnement qui règle « qui attend-on ».** `antragOffen` dit si
quelqu'un doit agir ; il ne dit pas **qui**. Or le QM pointe pour que « ce soit
rapidement fait » :

- `beantragt`, `pruefung` → **la maison** est en retard. Marqué, et le Nachfassen va
  au décideur.
- `rueckfrage`, `kollege` → on attend **le Mitarbeiter ou un collègue**. La demande
  est **ouverte** (donc son âge se voit, je ne touche pas à `antragOffen`), mais la
  marquer « la maison tarde » **reprocherait à la maison le retard d'un autre**.
- `genehmigt` d'un Tausch ou d'un Vorschuss → ouvert, et c'est **l'Einsatzleitung ou
  le Lohn** qui doit encore agir (n°69 le dit mot pour mot).

Donc : **l'âge pour tout ce qui est ouvert ; le marquage et le Nachfassen nomment
celui qu'on attend.** Un seul mot pour un seul fait, et personne n'est accusé du
retard d'un autre.

---

## 5. QUI DÉCIDE VRAIMENT — mesuré au code, pas supposé

On m'a indiqué « Verwaltung/Disposition » pour l'Urlaub. **Le code dit autre chose** —
`App.jsx:13202-13206`, `darfEntscheiden` dans `function Antraege` :

| type | qui décide |
|---|---|
| `krank` | einsatzleiter, chefin, teamleiter, master |
| `urlaub` | chefin, teamleiter, master, **lohn** |
| autres | chefin, teamleiter, master |

**La Verwaltung n'y est pas**, bien qu'elle **écrive** le domaine `antraege`. Écrire
un domaine et décider une demande sont deux choses — et c'est précisément la
distinction de ce lot.

Pour les **Tankanfragen**, le module Kraftstoff n'a **aucune** liste de rôles en dur :
ses décideurs sont exactement les porteurs du domaine d'écriture `kraftstoff` =
`[master, chefin, kraftstoff]`. C'est plus propre, et c'est ce que le Nachfassen
notifiera.

**« Ouvert » côté Tankanfrage** : `KRAFTSTOFF_STATUS` (`kraftstoff/logic.js:232`) n'a
pas d'autorité `offen`. La maison ne doit une réponse qu'en **`eingereicht`**. Il faut
donc **créer cette autorité, une seule fois**, sur le modèle d'`ANTRAG_ERLEDIGT` : on
nomme ce qui est CLOS, le reste est ouvert.

---

## 6. La porte (b) — une écriture neuve, étroite

Le Nachfassen est la **seule** écriture que le QM gagne. Elle doit :

- passer par **`torWache`**, donc par un domaine de `SCHREIB_BEREICHE` — jamais une
  seconde liste de rôles ;
- **s'inscrire au Verlauf** avec l'auteur et l'heure ;
- **ne pas changer l'état** de la demande (doctrine d'Unterkunft : une question, pas
  une décision) ;
- **réarmer l'horloge** (leçon 2), sinon la marque resonne à l'identique ;
- laisser **tout autre geste du QM refusé avec motif** — ce que mon banc des trois
  droits mesure déjà (clauses ⑤ et ⑥) et qui doit **rester vert** ;
- laisser le **Gate Sweep** à 0 rot : une porte neuve se déclare.

---

## 7. Le train, et ce qui m'est interdit

| volet | où il vit | train |
|---|---|---|
| l'âge, les étages, l'autorité « ouvert », la porte Nachfassen, le Verlauf | module / lib | **train 2** |
| l'affichage du marquage sur la file **Urlaub** | **`function Antraege` est DÉFINIE dans `App.jsx:13197`** | **train 3 — O1** |
| l'affichage sur la file **Tank** | déjà **bloqué** par `App.jsx:15020` (`kann` exclut le QM) | **train 3 — O1** |

**Les deux affichages sont donc hors de ma main.** Je construis la logique, mesurable
sans monter d'écran — ce que `MAHN_STUFEN` dit explicitement être la bonne place
d'une règle de relance — et les deux volets d'écran partent à O1 par `ROUTAGE.jsonl`.

---

## 8. Ce que je demande avant de coder

Rien ne me bloque : je code sur les lectures ci-dessus, en les énonçant. Deux points
méritent pourtant un mot de Wilfrid, parce qu'ils changent un chiffre et un comptage :

1. **« 48 h ouvrées » compte-t-il le samedi ?** Avec l'autorité `arbzg` de la maison,
   oui. C'est réglable, et c'est son seuil.
2. **Veut-il que le QM puisse pointer une demande qui attend le Mitarbeiter**
   (`rueckfrage`, `kollege`) ? Mon §4 dit non — on ne reproche pas à la maison le
   retard d'un autre — mais « pour que ça soit rapidement fait » pourrait aussi
   vouloir dire « relance l'homme ». Je pose **non** par défaut, en le nommant.
