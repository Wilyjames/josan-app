# I154m — audit-cles.mjs ouvre encore 3 fichiers de paie (patch pour le compte 1)

`docs/plan-1217/outils/audit-cles.mjs` appartient au compte 1 (créé par REPRISE, 2ea6ae3f52) : ce dossier ne contient qu'un **patch**.

## Le défaut
L'outil filtre bien la paie **avant** la lecture (`dateien()` et `lies()`), mais sa regex `PAIE` (l.19) est trouée :
- elle n'a pas `/i` : `(^|\/)lohn[^/]*$` laisse passer **`src/components/LohnAusgleichHinweis.jsx`** et **`src/modules/statistik/components/LohnkostenAblage.jsx`** ;
- elle ne nomme pas **`src/modules/zeitbefund/maLohnSicht.js`**.

Ces trois fichiers sont donc lus (`srcCode`, l.42-46). Ils ont été repérés sur les **chemins** seulement (`git ls-files`), sans être ouverts.

## Le patch `01-paie-regex-i-malohnsicht.patch` (2 lignes ajoutées, 1 retirée)
Il reprend la même regex, sans rien retirer, avec `|(^|\/)maLohnSicht\.js$` en plus et le drapeau `/i`, plus une ligne de commentaire.
Il n'utilise pas `scripts/lib/paie-pfad.mjs`, qui n'est pas sur la tête (il arrive avec le patch b d'I154j et la branche I154l).
Une fois ce module posé, `paie()` pourra devenir `istPaie()`.

## Preuve (sans lancer l'outil sur le dépôt)
Banc `src/__tests__/c2-audit-cles-paie-1219.test.js` : une copie de l'outil tourne avec `--check` (il n'écrit rien) dans un **faux arbre** temporaire.
Ce faux arbre contient des fichiers de paie factices, et un espion compte chaque chemin de paie qui atteint `node:fs`.
- **Sans le patch : rouge.** L'espion compte 3 lectures : `LohnAusgleichHinweis.jsx`, `LohnkostenAblage.jsx` et `maLohnSicht.js`.
- **Avec le patch : vert.** L'espion compte 0 lecture, et l'outil tourne jusqu'au bout.
- Le banc vérifie aussi le patch lui-même : une seule ligne `PAIE` est retirée, et elle revient avec `/i` et maLohnSicht.
- Résultat : 3/3 en UTC et à Berlin, sur la tête dbef794cf1. Le banc reste vert (3/3) **après** `git apply` du patch, car il lit l'outil patché ou non.

## Après l'application (compte 1)
`AUDIT-CLES-C.md` peut changer : une clé qui n'était lue que dans l'un des 3 fichiers passera « morte », comme le rapport le dit déjà pour la paie.
Il faut relancer `node docs/plan-1217/outils/audit-cles.mjs`. Je ne l'ai pas mesuré, car cela aurait demandé de lancer l'outil sur le dépôt.
