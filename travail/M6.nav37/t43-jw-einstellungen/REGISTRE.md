# Lohneinstellungen · JosanWahl — contrôle visuel de `776d5ac40d` contre son parent

M6.nav37 (corridor AUTH, contrôle visuel), 16.11.2026, 08:05Z.

## 0. Ce que vaut cette mesure

- **Deux arbres**, construits en local (`--neu-bauen`), **sans clé VITE_SUPABASE_*** : je n'ouvre ni staging ni production.
  - base : `7ffeb118dc` (parent) ;
  - correctif : `776d5ac40d` (`m5/t43-einstellungen-idem-1116`).
- **Carte `read_from` déclarée** : `prod-read-from-1112.json` (carte du **12.11**), la clé du lot `lohn:einstellungen` forcée à `ein` par le banc. Les deux arbres ont exactement la même carte : la comparaison est arbre contre arbre, pas carte contre carte.
  *Limite déclarée* : ce visuel a été lancé à 06:55Z, **avant** que la carte de prod du 16.11 07:20Z ne me soit donnée (`5p0v`). Je peux le rejouer sur cette carte si CTRL le veut — ici la clé mesurée n'est pas dans la carte, donc je n'attends pas de différence, mais je ne l'affirme pas.
- 390 et 1440, clair et sombre, **deux passes par arbre** (4 runs, 24 bancs chacun).
- **E78** : la sonde ne lit ni nom ni montant de personne.

## 1. Atteignabilité, prouvée en source avant la capture

| ligne | condition | entrée du catalogue | verdict |
|---|---|---|---|
| `LohnEinstellungen.jsx:133` | `e.typ === "schalter"` | `A9-fz-schicht`, `angebunden: true` | **atteignable** : le bouton « Ändern » paraît, donc la branche se rend |
| `LohnEinstellungen.jsx:129` | `e.typ === "liste"` | `A12-land`, **sans `angebunden`** | **non observable, cause : `aenderbar` est faux** (l.103) — la ligne affiche « Anbindung folgt », aucun bouton « Ändern » |

La mesure le confirme : sur la ligne liste, `nKnopf = 1`, `nKnopfBtnSm = 0`, `anbindungFolgt = true`.

## 2. Résultat — un défaut dur dans l'arbre de base, corrigé par le correctif

**Sur 24 bancs, 12 ne bougent pas du tout** (écrans au repos `j1`, ligne dormante `j3`, et tous les bancs clé éteinte) : **0 écart**, dans les deux passes.

Le seul banc qui bouge est le **geste** : cliquer « Ändern » sur la ligne interrupteur `A9-fz-schicht`.

| grandeur | base `7ffeb118dc` | correctif `776d5ac40d` |
|---|---|---|
| erreur console | **`ReferenceError: JosanWahl is not defined`** (`LohnBereich-*.js`) | **aucune** |
| avertissements | `[Grenze] Bereich nicht geladen: ReferenceError: JosanWahl is not defined` ×2 et `[fehler] Rohtext ersetzt: JosanWahl is not defined` ×2 | **aucun** |
| formulaire ouvert | **non** | oui |
| lignes de la table | **0** | 34 |
| éléments visibles (390) | **63** | 434 |
| éléments visibles (1440) | **83/84** | 454/455 |
| boutons | 6 | 49 |
| `JosanWahl` à l'écran | 2 | 3 |

Autrement dit : dans l'arbre de base, **le geste fait tomber tout le domaine Lohn** — la barrière d'erreur attrape le ReferenceError et remplace la zone. Écarts : 23 (1440) et 28 (390), **identiques dans les deux passes**.

## 3. La cause, en source

`LohnEinstellungen.jsx` ligne 14, dans la base : l'`import JosanWahl from "../../gemeinsam/JosanWahl.jsx";` est posé **après un `//`**, sur la même ligne physique — il est **dans le commentaire**, donc jamais importé. Rien ne le voit : le fichier compile, l'écran se rend, et la branche l.129/l.133 est la seule à nommer `JosanWahl`. Le défaut n'apparaît qu'au moment où l'on clique « Ändern ».

Le correctif déplace l'import en tête de ligne. `git diff 7ffeb118dc 776d5ac40d` = **1 ligne changée** + un banc neuf (`josanwahl-import.test.js`).

## 4. Bruit mesuré (passe 1 → passe 2, sur les DEUX arbres)

`lesungen.appStateAller`, `lesungen.appStateClefs`, `lesungen.appStateOktett`, `lesungen.schwersterAller`, `serverSah.fuhrparkLesungen`, `texte`. **Aucune grandeur de rendu ne bouge d'une passe à l'autre** — les 23/28 écarts du banc de geste sont donc hors bruit, et reproduits.

## 5. Verdict

- Le correctif `776d5ac40d` **répare un défaut dur et visible** ; il n'introduit **aucun autre changement d'écran** (0 écart sur les 12 autres bancs, dans les deux passes).
- La ligne l.129 (liste) reste **non observable** par l'écran, cause nommée.
- Ce que je n'ai pas mesuré : le comportement après la fusion sur la tête du 43 (arbre attendu `aa21eee80f`) — ma mesure porte sur `776d5ac40d` tel quel.
