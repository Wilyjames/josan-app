# V6.1 — `abschluss.durchfuehrung_pflicht` : capture avant / après

M6.nav37 · arbre `4672bbf22b` (gel 43) · build **LOCAL**, sans clés `VITE_SUPABASE_*`.
Je ne pose rien, je n'allume rien, je n'ouvre ni le staging ni la prod.

## 1. Les cartes, épinglées

| | fichier | clés | md5 de fichier |
|---|---|---|---|
| AUS | `carte-prod-804.json` (= carte prod du jour, CTRL) | 804 | `68eb27a5cd9e` |
| EIN | `carte-ein-v61-804.json` (= la **même**, plus la seule clé) | 805 | `f08055a26229` |

L'instrument **meurt** si le md5 de l'un des deux fichiers ne correspond pas : une course
sur la mauvaise carte ne mesure pas, elle s'arrête.

La chaîne a bougé pendant mon travail (V5 805 `4437a45f6aa1` → 804 `68eb27a5cd9e`, retrait
de `mae:client`). J'ai **refait la course entière** sur la carte du jour plutôt que de livrer
avec une réserve. Les chiffres sont **identiques** sur les deux cartes — le retrait de
`mae:client` ne touche pas cet écran.

## 2. L'écran, et comment j'y suis arrivé

Vue **`lohnauto`** (« Lohn (automatisch) », `LohnBereich`), **1er segment « Lohn-Monat »** —
c'est là qu'est rendu `MonatsAbschluss` (`LohnBereich.jsx:1307`).

Trois recalages avant de trouver, tous de ma main, et je les écris parce qu'ils auraient
produit trois faussetés si je m'étais arrêté au premier :
1. vue `lohnmonat` → rend `LohnMonatView` (App.jsx:5878), **un autre composant** ;
2. vue `lohn` → c'est « Lohnabrechnungen », l'écran de dépôt des bulletins ;
3. le bon chemin est `lohnauto` + segment 1.

À chaque fois `navigiert=True` : ce champ dit seulement que l'entrée de menu s'est ouverte,
**pas** que le code visé est à l'écran. La sonde rend donc `panneauDa`, et il vaut `true`
sur les 16 courses : la joignabilité est **prouvée**, pas supposée.

## 3. Le résultat

Deux passes en **ordres opposés** (AUS→EIN puis EIN→AUS), profils `master` et `lohn`,
largeurs 390 et 1440, thème clair. **16 courses, 0 divergence entre les deux ordres.**

| | AUS | EIN |
|---|---|---|
| point « Durchführung festgestellt » | **absent** | **présent** |
| éléments du panneau | **46** | **50** (+4) |
| éléments de l'écran | 1133 / 1137 / 804 / 808 | +4 |
| caractères de l'écran | 4616 / 4768 / 4655 / 4807 | +39 |
| puce d'état | `offen` · **33 offen** | `offen` · **33 offen** — **inchangée** |

La 8ᵉ ligne apparaît en bas de la liste : **« Durchführung festgestellt · in Ordnung »**.

## 4. Ce que la capture ne montre PAS

La puce ne bouge pas, et la ligne neuve est **« in Ordnung »** : dans mon monde local, ce
point porte **0 constat ouvert**. Donc le comportement que la fiche annonce — « tant qu'il
est ouvert, le mois n'est pas *bereit* ; la clôture demande le chemin *erzwungen* » — **n'est
pas exercé ici**. La capture prouve que la ligne s'ajoute. Elle **ne prouve pas** le blocage
de la clôture. Pour le montrer il faudrait un mois portant au moins un constat ouvert ;
dis-le si le propriétaire doit voir ça aussi.

## 5. Les pièces

- `vignettes/` — 8 images recadrées sur le panneau `MONATSABSCHLUSS`
  (`clipAnker: section.sec:has([data-anker^="lohn-abschluss-zustand-"])`), **aucun nom de
  personne**. J'ai ouvert et regardé quatre de ces images (AUS et EIN en 1440, EIN en 390,
  et une de la seconde série) : le panneau ne contient que des libellés d'interface et des
  nombres. Je n'ai pas ouvert les huit une à une.
  **Prends les `1440`.** Les `390` sont **tronquées** par la hauteur du viewport : elles
  s'arrêtent avant la ligne neuve, donc elles ne montrent pas la différence. Je les laisse
  pour que tu puisses le vérifier toi-même, pas pour les montrer.
- `mesures/v61-passe1.json`, `mesures/v61-passe2-ordre-inverse.json` — les 16 courses.
- `carte-prod-804.json`, `carte-ein-v61-804.json` — les deux cartes exactes.
- `rendu-38-v6.mjs` — l'instrument. La sonde ne rend **aucun texte d'écran** : l'état de la
  puce, des **longueurs**, des **comptes**, et un booléen sur le libellé statique
  « Durchführung festgestellt ». E78 tenu.
