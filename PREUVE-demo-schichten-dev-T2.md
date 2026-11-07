# PREUVE — demo-schichten-dev, T2, contre-relecture (C.rel-cets, 07.11.2026)

Tête : b90284e4f8. Prod a19e46998 fusionnée (ancêtre vérifié). patch-id --stable vs a19e46998 : 9afaaaed7178.

## Portes
- **ESLint : ROUGE.** `src/lib/__tests__/demo-schichten-dev-fuseau.test.js:7-9` utilise `process` sans import (no-undef ×3). `npm run lint` = `eslint .` tombe.
- Build prod : EXIT 0. App.jsx : 22520 lignes. roles.js et styles.js : inchangés.
- 55 fichiers lisant demoData ou demoSchichtenDev : 55/55, 502 tests.

## M-1, bornes : LEVÉ
Sonde `sondes/bornes2.mjs` : de 5 en 5 minutes sur 8 jours, sous 4 fuseaux (Berlin, Los Angeles, Tokyo, UTC), soit 6912 cas par fuseau.
Résultat : 0 faute. Vérifié pour chaque cas : état ↔ [von, bis), marge ≥ 30 min, semaine ∈ {−1, 0, 1}, jour ↔ jour Berlin du début.

## M-2, visibilité : LEVÉ
`?dev=ma&mid=dorian-hellmann&welt=ma`, aux largeurs 320, 375, 414, 768, 1024 et 1440 :
- Plan : « KW 45 · 9 Schichten · 72:30 h », 5 lignes « Demo · » ;
- Heute : 2 lignes jusqu'à 414, 5 lignes à partir de 768 ;
- débordement horizontal 0, aucun élément hors viewport.

## Jeton y76m
App.jsx:1454 : seul ajout, `setWaStateS(S.wa||{});` en fin de ligne, sur place. Conforme.
`setWaStateS` est le setter useState brut (l.1140) : aucune écriture au magasin. `setWaState` persistant est l.1964 : non appelé.

## Point (1), la prod
- main.jsx:99 : sans le harnais (DEV seulement), la racine est toujours AuthGate.
- AuthGate.jsx:1102 : rend App avec `account` et `onSignOut`.
- Avec un account, App montre « Lädt » tant qu'il n'y a pas de session (l.3136). Chaque setSession route vers ma, dispo ou profilwahl. Les retours à « landing » sont tous `else` de `if(onSignOut)`.
- Donc Login, et son bouton « Demo laden » (l.3393 → useDemo → persistAll), n'est PAS rendu en prod.
- useDemo ne verse pas S.wa (aucun setWaState).
- Le chemin demoOn/__devDemo (l.1438) n'utilise que des setters d'état et le monde DEMO.
- Conclusion : rien de ce lot n'atteint un Mandant réel, la paie ou le plan.

## Mutants (5/5 tués)
| mutant | rouges |
|---|---|
| N1 sans setWaStateS | 1 |
| N2 marge vor 10 min | 29 |
| N3 semaine −1 perdue | 2 |
| N4 pas de semaine voisine | 6 |
| N5 wa au mauvais MA | 5 |
