# GATE-SWEEP-W0 — le filtre des semis de `ruferVon` / tolérance W0, insensible à la casse

Lot à part, décidé C (bq72). Base `0b072c4552` (coord/hotfix-accueil). Relecteur : C.rel-cets.

- Filtre nommé : `SAAT_SUFFIXE` (4 suffixes, liste fermée) → `SAAT_DATEI` = `/(saat|demoData|demoWeltRest|global)\.js$/i`, `istSaatDatei(f)` (`scripts/v10/gardes/gate-sweep.mjs`). Seul changement : le drapeau `i`.
- Fichiers reconnus en plus dans l'arbre réel : les 13 `src/lib/demo/*.demodata.js` et `src/modules/datencenter/registerSaat.js` (suffixe `Saat.js`, variante de casse de `saat.js` ; c'est un semis d'après son en-tête « LE SEMIS DU REGISTRE »).
- Banc `src/__tests__/gate-sweep.w0-saat.test.js` (5 cas, arbre témoin passé par le vrai `balayen`). Mutants : sensible à la casse → EXIT 1 (3 rouges) ; `+service` → EXIT 1 (2 rouges) ; `/\.js$/i` → EXIT 1 (3 rouges).
- gate-sweep sur 0b072c4552, avant = après : résumé EXIT 0 (728 portes, 4616 verts, 53 rouges, 3339 sans contrôle, 162 sans porte), `--rot` EXIT 1 (53 lignes), empreinte des 8008 lignes porte×contrôle identique octet pour octet. `dokumentAblage.unterschreiben` n'est pas rouge sur cette tête (rien de masqué ; appartient à 1b).
- État 08.11.2026 : RENDU. Bancs gate-sweep (5 fichiers) EXIT 0, 67/67 ; droits-fuites EXIT 0, 185/185 ; ESLint EXIT 0.
- 08.11.2026, suite (B, ajout C h3g9) : base `coord/hotfix-accueil` @ `1c0e01bb45` fusionnée. `ruferVon` voit les alias d'import (`importAliasVon` : `import { dokumentAblage as ablage }` → `ablage.m(` compté pour `dokumentAblage.m`, et seulement pour un magasin ou une porte). Banc : 8 cas, dont 2 alias (`…Repository` et magasin nommé) et 1 alias de fonction ordinaire ignoré. Mutant M4 (alias ignoré) → EXIT 1 (2 rouges) ; M1/M2/M3 rejoués → EXIT 1.
- `registerSaat.js` : DÉCIDÉ B, compte comme semis (en-tête « LE SEMIS DU REGISTRE »). C.rel-cets tranchera.
- gate-sweep sur 1c0e01bb45, avant (la base seule) = après (tête du lot) : résumé EXIT 0 (728 / 4616 verts / 53 rouges / 3339 / 162), `--rot` EXIT 1 (53 lignes), empreinte 8008 lignes identique. Aucun alias de porte hors `__tests__` dans le code réel, donc rien ne bouge aujourd'hui.
- État : RENDU. gate-sweep (5 fichiers) EXIT 0, 70/70 ; droits-fuites EXIT 0, 185/185 ; ESLint EXIT 0.
