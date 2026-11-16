# Allumage n°47 · P4 MT-10 — `material:stueck_familien`, captures locales AUS/EIN

M6.nav37 — 16.11.2026 06:53Z (`date -u`)

| | |
|---|---|
| Clé | `material:stueck_familien`, EIN = `"an"` |
| Arbre | la **prod `852d1a0f0e`** (le code est en prod ; dist déjà construit ici) |
| Largeurs | **390** (téléphone) et **1440** (PC) |
| Schémas | clair et sombre |
| États | **clé éteinte** puis **clé allumée**, dans le même monde |
| Bancs | 2 écrans × 2 largeurs × 2 schémas × 2 états = **16 par passe**, **2 passes** |
| Harnais | `rendu-38-a47.mjs`, jeu `a47` |
| Build | local, clés `VITE_SUPABASE_*_STAGING` factices. Rien posé, rien allumé, jamais l'app du staging ni de la prod. |

## VERDICT

| écran | résultat |
|---|---|
| **Ausgabe, 1,5 Paar** | **l'allumage se voit, et il ne fait que ça** |
| **Bestandskorrektur, 1,5 Stck** | **NON OBSERVABLE** — cause nommée ci-dessous. Pas « 0 défaut ». |

## Écran 1 — Ausgabe, 1,5 Paar : l'effet, et rien d'autre

Chemin (chaque pas vérifié) : menu `material` → `material.bereich-verfolgung` →
`material.verfolgung-tab-artikel` → l'article en `Paar` → « Materialausgabe » →
**choisir la Baustelle** → taper `1,5`.

| grandeur | clé éteinte | clé allumée |
|---|---|---|
| refus vu à l'écran | **non** (0 fois) | **oui** (1 fois) |
| boîte du refus | — | h 16 px, w 239 px, 13 px |
| la ligne d'avertissement est le refus | **non** | **oui** |
| la ligne d'avertissement est un manque (`Fehlt:`) | **oui** | **non** |
| longueur de cette ligne | 52 | **38** |
| sa hauteur en 390 | 63 px | **43,5 px** (elle ne se replie plus sur deux lignes) |

Le mot du refus est celui de la maison : **`Stückzahl muss eine ganze Zahl sein`**.

Autrement dit : **clé éteinte, 1,5 Paar passe le juge** (il ne reste que le destinataire à
choisir) ; **clé allumée, la ligne d'avertissement DEVIENT le refus**. C'est exactement
l'effet annoncé par la fiche, et c'est **tout** ce qui change.

Même résultat sur les **4 bancs** (390 et 1440, clair et sombre) et aux **2 passes**.

### 0 défaut : ce qui ne bouge pas

Identique clé éteinte et clé allumée, sur les 4 bancs :

| | 390 | 1440 |
|---|---|---|
| débordement de page | 0 = 0 | 0 = 0 |
| textes coupés | 6 = 6 | 7 = 7 |
| éléments hors de la fenêtre | 15 = 15 | 0 = 0 |
| éléments visibles | 598 = 598 | 642/643 = 642/643 |
| boutons éteints sans motif | 0 = 0 | 0 = 0 |
| erreurs de console | 0 = 0 | 0 = 0 |
| requêtes sortantes | aucune | aucune |

## Écran 2 — Bestandskorrektur, 1,5 Stck : NON OBSERVABLE, cause nommée

Les **4 bancs sont identiques champ par champ**, clé éteinte et clé allumée.

**Ce n'est pas « 0 défaut ».** La correction de stock juge par `mengeGanzFehler`
(`logic.js` l.148), qui n'a, dans tout `src/` hors bancs, **qu'un seul appelant** :

```
src/modules/material/bestandStreng.js:39   const ganz = mengeGanzFehler(…)
src/modules/material/bestandStreng.js:34   export function bestandStrengFehler(…, an = bestandStrengAn()) {
                                             if (!an) return null;
```

et `bestandStrengAn()` lit **`material:bestand_streng`**, une **autre** clé, **éteinte** et
**hors du groupe 1**. Tant qu'elle est éteinte, le juge n'est jamais atteint par un geste
d'écran : **le n°47 seul ne change rien à la correction de stock.**

M4 a tranché là-dessus (`dimc`, 05:52Z) : l'effet EIN porte sur l'Ausgabe et les autres
portes `stueckGanzFehler` ; M5 a corrigé le dossier (`f7i3`). La Bestandskorrektur sera
vue avec `material:bestand_streng`, quand elle sera allumée.

## Bruit

| comparaison | écarts hors bruit |
|---|---|
| passe 1 contre passe 2, même arbre, même état | **0 sur toute grandeur de rendu** |
| clé éteinte contre clé allumée, passe 1 | 27 |
| clé éteinte contre clé allumée, passe 2 | **27, les mêmes** |

Les 15 écarts du terme de bruit sont **tous** dans trois compteurs de lectures du double
serveur : `lesungen.appStateAller`, `lesungen.appStateOktett`,
`serverSah.fuhrparkLesungen`. **Aucune grandeur de rendu ne bouge d'une passe à l'autre.**

Les 27 écarts clé-éteinte/clé-allumée sont **6 à 8 par banc sur l'écran 1 seulement**, et
ils décrivent **un seul fait** : le refus apparaît. L'écran 2 est identique.

### Un écart que je nomme sans lui inventer de cause

Sur **un seul banc** (écran 1, 390, clair — le **premier banc de la session**), le compteur
`lesungen.appStateClefs` passe de **40 à 35** clés lues, clé allumée. **Reproduit aux deux
passes**, donc ce n'est pas du bruit. C'est un compteur de lectures, pas du rendu, et il
n'apparaît que sur le premier banc, là où la session démarre à froid. **Je ne lui attribue
pas de cause.**

## UN ARTEFACT DE MA PROPRE MESURE, TROUVÉ ET SUPPRIMÉ

Première série : l'écran 1 montrait **+88 éléments visibles** clé allumée. Le bruit étant
nul, c'était « réel », et ça pouvait se lire comme un effet de l'allumage.

**C'était moi.** Mon banc de l'écran 2 cliquait « Speichern ». Comme
`material:bestand_streng` est éteinte, **l'écriture PASSE** : chacun de mes quatre passages
créait un article, **+22 éléments visibles chacun**, et les bancs suivants les voyaient.
4 × 22 = 88.

J'ai **retiré le clic d'écriture** et relancé la série entière. Dans la série déposée ici,
`nVisibles` est **identique** clé éteinte et clé allumée (598 = 598, 642/643 = 642/643).
Une mesure qui s'écrit dessus n'est pas une mesure.

## Trois fois où j'ai mesuré un écran qui ne pouvait rien montrer

Avant d'arriver au bon écran, trois relevés successifs ont dit « 0 défaut » sur un écran
**non atteint**. Rendus tels quels, ils se seraient lus « allumage vérifié » :

1. Le menu `material` ouvre une page de **domaines** : il faut descendre
   `material.bereich-verfolgung` → `material.verfolgung-tab-artikel`.
2. Le blocage de la feuille est une **cascade** (`MaterialAktionSheet.jsx` l.169) : la
   Baustelle manquante **masque le juge**. Il faut la choisir **avant** la quantité.
3. `JosanWahl` **n'est pas un `<select>` natif** (`JosanWahl.jsx` l.214-225, l.240) :
   `selectOption` échouait **en silence**. Il faut ouvrir le contrôle puis cliquer son
   `[role="option"]`.

C'est ce qui a donné la règle adoptée par M4 (`irpl`) : prouver l'atteignabilité dans le
source d'abord ; sinon écrire « non observable, cause : … », jamais « 0 défaut ».

## La semence

Deux articles inventés dans `state:material` : l'un en **`Paar`**, l'autre en **`Stck`**.
Chiffres inventés, **aucun nom de personne** (E78), aucune donnée de paie. En local
seulement.

## Ce que je n'ai pas mesuré

- Les **quatre autres portes** (`Rückgabe`, `Transfer`, `Verlust`, `Verbrauch`) : elles
  passent par le même `stueckGanzFehler` (`repository.js` l.939, l.2563, l.2679, l.3177),
  mais je n'ai capturé que l'**Ausgabe**. Je ne les déclare pas vues.
- `Satz` et `Set` : la table des familles les range avec `Paar`, mais mon article de
  semence est en `Paar`. Non capturés.
- Le **retour** (EIN → AUS) à l'écran : non mesuré, je n'ai joué aucun geste de clé.

## Fichiers

- `rendu-38-a47.mjs` — le harnais exact (avec les pas `jwahl:`, `fuelle:`, `feld:`)
- `mesures/a47-p1.json`, `mesures/a47-p2.json` — les 2 passes, 16 bancs chacune
- `mesures/aus-contre-ein-passe1.txt`, `…-passe2.txt` — clé éteinte contre clé allumée
- `mesures/bruit-passe1-contre-passe2.txt` — le terme de bruit
- `mesures/comparateur-aus-ein.py` — le comparateur
