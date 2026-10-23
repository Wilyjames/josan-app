# A8 — **la paire demandée existe déjà**, et la vue à donner n'existe pas

**Lot** B (intégration) · **branche** `sim5/korrektur-dokumentregel` · base
`a751e1457` (train 3) · 23.10.2026
**Ordre** : « le profil `kraftstoff` reçoit l'entrée de menu du
Kraftstoffpostfach (`roles.js:321`) : UNE vue de plus, à ce profil seul […]
ton banc de matrice prouve UNE paire ajoutée, kraftstoff × Postfach ».
Wortlaut 523 ③ et 525 ; « oui » de Wilfrid transcrit en `c4967e255`.

> **`roles.js` n'est pas modifié.** Livré à la place : le gel **profil ×
> écran**, 1020 paires, qui n'existait pas — et sans lequel la paire
> demandée n'était de toute façon pas prouvable.

## 1. Le gel de DOKUMENTREGEL ne pouvait pas montrer cette paire

L'ordre dit « ton banc de matrice prouve UNE paire ajoutée ». Il ne le
pouvait pas : `714015ad9` gèle **`SCHREIB_BEREICHE`** — *qui peut écrire un
domaine*, 765 paires. Une **entrée de menu** n'y figure pas : elle vit dans
`ansichtenVon`, une matrice **différente**, que personne n'avait gelée.

Un gel dont on croit à tort qu'il couvre un champ est pire que pas de gel :
il donne la confiance sans la preuve. Celui-ci est donc écrit, et il porte
**15 profils × 68 écrans = 1020 paires**.

## 2. La paire demandée existe déjà — trois fois

Mesuré par `ansichtenVon("kraftstoff")`, pas lu :

| vue | libellé | kraftstoff l'a ? |
|---|---|---|
| `postfach` | Baustellen-Postfach (via `STATS_BASE`) | **oui** |
| `fzpostfach` | Fahrzeug-Postfach | **oui** |
| `fuel` | Kraftstoff | **oui** |

Et **aucune vue de Kraftstoffpostfach n'existe au catalogue** : les seules
boîtes de toute la matrice sont `postfach` et `fzpostfach`. Il n'y a donc
pas « une vue de plus » à donner — il n'y a pas de vue.

## 3. Ce que la boîte demandée contient vit déjà derrière `fuel`

Le Wortlaut 523 ③ décrit le Kraftstoffpostfach comme la boîte où arrivent
« demandes de Tankgeld, Tankbelege à valider, alertes de dépassement,
semaines archivées, pour la Kraftstoff-Leitung ». Ces quatre choses sont
déjà à l'écran, dans `KraftstoffLeitstand` et ses `LeitstandAnfragen`,
`LeitstandBelege`, `LeitstandRueckzahlungen` — derrière la vue `fuel`, que
le Kraftstoff voit déjà.

Ce que 525 demande (« chaque profil a son Postfach ») est donc **une boîte à
construire**, un écran et son module, pas une ligne de droit à écrire.

## 4. Pourquoi je n'ai pas écrit la ligne

Écrire un identifiant de vue en 321 pour un écran qui n'existe pas ne donne
pas un écran au Kraftstoff : cela donne **un droit sur rien**. Et c'est la
première des **trois réserves que Wilfrid s'est gardées** (`d06cdc7c0`, ses
mots) — « un droit qu'on retire ou qu'on donne à un profil ». Une réserve
pareille ne se dépense pas sur une vue inexistante.

Le « oui » de Wilfrid est **authentique quant à sa forme** : j'ai vérifié que
la transcription par la coordination est l'usage de la maison (CONSIGNES
porte 60 commits de Wilfrid et 31 de la coordination, dont d'autres « mot de
Wilfrid »). Ce n'est pas la provenance qui bloque — c'est que la question
posée (« veux-tu donner cet accès ? ») suppose un accès qui n'existe pas.

## 5. Ce qui est livré

`src/lib/__tests__/sim5-a8-die-ansichtsmatrix-eingefroren.test.js` — **5/5**.

* **1020 paires** (15 × 68), table **littérale**, comparées **paire à paire** ;
* clause ④ : les trois boîtes du Kraftstoff, et l'absence de toute vue de
  Kraftstoffpostfach **dans la matrice vivante** ;
* clause ⑤, témoin : `profileMitAnsicht` et `ansichtenVon` s'accordent sur
  les 68 écrans — sinon le gel ne gèlerait qu'une moitié du fait.

**Le jour où la boîte existera, la clause ④ virera au rouge** — c'est ce
qu'on lui demande : signaler que la paire est enfin possible, pour qu'elle
soit alors prouvée **seule** contre la table.

**Deux mutations le prouvent** (jouées, `roles.js` restauré, `git status` vide) :

| mutation | ce que le banc a dit |
|---|---|
| une vue existante de plus au kraftstoff (`ln`) | `ln × kraftstoff : NON→OUI` |
| la forme A8 : une vue neuve `kspostfach` | clause ① *et* clause ④ rouges, `kspostfach` nommé |

> La clause ④ a d'abord été écrite **fausse** : elle interrogeait la table
> gelée au lieu de la matrice vivante — elle se répondait à elle-même. La
> mutation l'a révélée, elle est corrigée, et c'est pour cela qu'on mute.

## 6. Un écart trouvé en passant, et qui compte

En posant le gel j'ai comparé les deux bases. **Trois droits d'écran
diffèrent** entre `sim5/integration-batch-b` (plus ancienne) et le train 3 :

* `abwesenheiten × qm` — **donné** dans le train 3
* `antr × qm` — **donné** dans le train 3
* `stamm × einsatzleiter` — **donné** dans le train 3

Ce sont trois *droits donnés à un profil*, donc trois fois la réserve de
Wilfrid. Je ne dis pas qu'ils sont illégitimes — je dis que le gel les a vus
du premier coup, et qu'ils méritent d'être rattachés à une décision.

## 7. Point fixe

* **Gate Sweep** lancé, `src/diagnose/gate-sweep.json` **inchangé** ;
* **kontrollen** : `3234 gestes / 0 faute de schéma / 0 fichier réécrit` ;
* les **deux gels** ensemble : **13/13** ;
* `src/lib/roles.js` : **0 ligne touchée**, aucune citation décalée.

## 8. Ce qu'il faudrait pour qu'A8 se fasse vraiment

Dans cet ordre, et rien de tout cela n'est à moi :

1. **l'écran** : un Kraftstoffpostfach (module `kraftstoff`, ou une vue du
   Leitstand promue) — c'est le gros du travail, et c'est 523 ③ ;
2. **le catalogue** : son entrée et son libellé en cinq langues, dans
   `App.jsx` (périmètre d'O1) ;
3. **alors seulement** la ligne 321, en remplacement — et ce gel prouvera
   qu'elle ajoute exactement une paire, à ce profil seul.
