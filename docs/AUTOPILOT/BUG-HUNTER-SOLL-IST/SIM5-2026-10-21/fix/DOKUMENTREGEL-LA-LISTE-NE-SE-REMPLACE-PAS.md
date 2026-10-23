# DOKUMENTREGEL-ROLLEN-LISTE-RECOPIEE-01 — **ARRÊT**, et par la mesure

**Lot** B (intégration) · **branche** `sim5/korrektur-dokumentregel` · base
`a751e1457` (train 3) · 23.10.2026
**Extension de périmètre** `src/lib/roles.js`, accordée par la coordination
pour ce seul point (O2 inactive).
**Réserve de l'ordre, mot pour mot** : « Si UNE paire change, tu t'arrêtes et
tu me le dis : c'est le mot de Wilfrid. »

> **Elle est atteinte. `roles.js` n'est pas modifié — zéro ligne.**
> Le banc de gel, lui, est livré : c'est la moitié qui tient, et c'est elle
> qui rend l'arrêt vérifiable au lieu de le laisser à ma parole.

## 1. Ce que l'ordre demandait, et où il bute

« Retirer la liste recopiée pour lire sa source. » La mesure dit qu'**il n'y a
pas de source à lire**.

`SCHREIB_BEREICHE` porte **51 domaines**. Le jeu de la liste est
`master · chefin · teamleiter · verwaltung`. Domaines qui portent **exactement**
ce jeu : **0 sur 51**. Les six plus proches sont tous à **un profil près** :

| domaine | standard | écart avec la liste |
|---|---|---|
| `entscheidung` | master · chefin · teamleiter | **− verwaltung** |
| `ziele` | master · chefin · teamleiter | **− verwaltung** |
| `nichtkonformitaet_abschluss` | master · chefin · teamleiter | **− verwaltung** |
| `erfahrung` | master · chefin · teamleiter | **− verwaltung** |
| `verlauf` | master · chefin · teamleiter | **− verwaltung** |
| `verwaltung` | master · chefin · verwaltung | **− teamleiter** |

Lire l'un d'eux à la place de la liste **ajoute ou retire un droit**. C'est
la paire qui change — la réserve, atteinte au premier pas.

## 2. Le fait qui tranche vraiment, et qu'aucun gel n'aurait attrapé

Même si un domaine avait eu les quatre bons noms, **il n'aurait pas fait la
même chose**. Les deux gardes n'ont pas la même forme :

```js
darfSchreiben(bereich, drole, OVERRIDES)   // consulte la surcharge
darfDokumentRegel(drole)                   // n'en prend AUCUNE
```

Un domaine est **réglable** : les Stammdaten surchargent sa liste
(`schreibRollen` : « surcharge si valable, sinon standard »). La liste, elle,
est **dure**. Faire du régime documentaire un domaine ne déplace aucune paire
le jour même — **il rend déplaçable, par un réglage, ce qui ne l'était pas.**
Un banc qui gèle la matrice *standard* resterait vert pendant ce
changement-là : c'est pourquoi il est écrit ici, en toutes lettres.

## 3. Et le profil qu'une surcharge pourrait retirer est **précisément celui pour qui la liste existe**

`unentziehbar` ne protège que `DARF_RECHTE_AENDERN ∩ standard`, soit
`master · chefin · teamleiter`. **La Verwaltung n'en est pas.**

* protégés si c'était un domaine : `master · chefin · teamleiter`
* **retirable par un simple réglage : `verwaltung`**

Or c'est la Verwaltung que **S35** envoie basculer le régime à 20 h 50, et
c'est son métier. Domaine, **un Teamleiter seul la met dehors** par un réglage
de Stammdaten — et relève le mur que la réparation du **04.09** avait abattu
(S35, rouge ③), sans toucher une ligne de code.

Le refactor n'est donc pas seulement non conservatif : il va **exactement dans
le sens** que le commentaire au-dessus de la liste avait été écrit pour
interdire.

## 4. La liste n'est pas un oubli — et le fichier le disait déjà

Le commentaire qui précède `DOKUMENTREGEL_ROLLEN` dans `roles.js` explique
déjà pourquoi elle n'est pas `DARF_RECHTE_AENDERN` : « il vaut master · chefin
· teamleiter, et la Verwaltung en est ABSENTE — or c'est elle que S35 envoie
basculer le régime à 20 h 50 […] L'Einsatzleitung, elle, reste dehors ».

La seconde branche de l'alternative d'O1 — « la liste est DÉLIBÉRÉE et mérite
de le dire dans le fichier » — **est donc déjà satisfaite**, et avant ce
travail. Je n'ai rien ajouté dans `roles.js` : le fichier est **cité par
ligne**, et y insérer un commentaire décalerait les citations pour un propos
qui y est déjà tenu. Ce qui manquait n'était pas la phrase, c'était la
**preuve** — elle est au banc.

## 5. Ce qui est livré : le gel, 780 paires

`src/lib/__tests__/sim5-dokumentregel-die-matrix-eingefroren.test.js` — **8/8**.

* **765 paires** (51 portes × 15 profils), table **littérale**, pas recalculée
  depuis la source : un gel qui se recalcule ne gèle rien. Comparées **paire à
  paire**, pas porte à porte, pour que le rouge dise *qui*, *sur quelle porte*
  et *dans quel sens* ;
* **15 paires** pour le régime documentaire, les quatre dedans **et les onze
  dehors nommés** ;
* clauses ⑤⑥⑦ : l'absence de source, la surcharge, et la Verwaltung retirable
  — les trois faits de ce document, tenus par la machine et non par moi ;
* clause ⑧, témoin : si quelqu'un retire la liste malgré tout, le banc vire au
  rouge et renvoie ici.

**Les deux mutations qui le prouvent** (jouées, puis `roles.js` restauré —
`git status` vide) :

| mutation | ce que le banc a dit |
|---|---|
| le remplacement **interdit** (`DOKUMENTREGEL_ROLLEN = SCHREIB_BEREICHE.entscheidung.standard`) | **4 clauses rouges**, et le profil perdu nommé : `- "verwaltung"` |
| **une** paire déplacée dans les 765 (`lohn` ajouté à `audit_mappe`) | `audit_mappe × lohn : NON→OUI` |

## 6. Point fixe

* **Gate Sweep** : lancé, `src/diagnose/gate-sweep.json` **inchangé**
  (`git status` vide) — l'outil seul l'écrit, et il n'avait rien à y écrire.
* **kontrollen** : `3234 gestes sur 16 jours ; 0 faute(s) de schéma ;
  0 fichier(s) réécrit(s)`.
* `src/lib/roles.js` : **0 ligne touchée**, donc aucune citation décalée.

## 7. Ce qui reste à décider, et qui n'est pas à moi

O1 le disait justement : c'est une **décision de droit**, pas une mise en
forme. Trois voies, et une seule est sans perte :

1. **Laisser la liste** telle quelle, désormais gelée et expliquée. *Aucun
   droit ne bouge.* C'est ce qui est livré.
2. Créer un **52ᵉ domaine** portant exactement ces quatre profils. Les quatre
   noms seraient identiques **le premier jour** — mais le droit deviendrait
   surchargeable, et la Verwaltung retirable par un Teamleiter (§2, §3). *À
   trancher par Wilfrid, pas par un lot.*
3. Pointer vers un domaine existant. **Exclu par la mesure** : il n'y en a
   aucun (§1).

Je m'arrête ici, comme l'ordre le demande.
