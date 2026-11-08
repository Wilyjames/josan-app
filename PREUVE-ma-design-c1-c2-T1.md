# PREUVE · Profil C1 ebb0dde889 / C2 d5adc00784 (1xug), première revue

## Commun
- Les deux têtes contiennent la base 8af76ac805 et la coque bb8e336ce4. Invariants 22520/1901/21440.
- **MAJEUR, vert obtenu par un jeton de façade (M22)** :
  - « 0 px brut » est obtenu en renommant chaque px en jeton homonyme (`--mx-px-12:12px`, `--mx-px-8:8px`…), sans aucun jeton de l'échelle maison ;
  - profilStil.js : 13 jetons --mx-px-*, 0 var(--sp-*|--r-*|--mx-fs-*) ;
  - ma-c2-host.css : 5 jetons --mx-px-*, 0 de l'échelle ;
  - les bancs design.px-brut-* soustraient précisément ces déclarations : le vert ne dit rien de la charte.
  - Comparaison : M22 coque (5ac88a4d5e) a converti vers --sp-*/--r-*/calc.
  - Remède : convertir vers --sp-*/--r-*/calc, et faire refuser `--mx-px-` par le banc.
- Merge-tree C1 × C2 : CONFLIT dans design.klassen-existieren.test.js (PROFIL_STIL contre ma-c2-host dans STYLE), union à faire. C1 contre 1b b5874232f3 : propre.

## C1 ebb0dde889
- klassen 0 / schrift 0. Bancs ma-profil + px-brut + klassen : 18/18. ESLint 0. Build 0. seed-prod-banc exit 0. Seed Profil absent de dist (6 chaînes ; « Erste-Hilfe-Kurs » vient de verwaltung/repository.js, pas du seed).
- Mutants viewAs :
  - tués : P2 (garde verf L157) et P4 (contrôles non désactivés) ;
  - P1 (garde de speichern L138) et P3 (garde qualis L166) SURVIVENT. Les contrôles sont désactivés (P4 tué), donc c'est une défense en profondeur non éprouvée. Mineur.
- Mineur : aucune marque Profil dans seed-prod-banc (p. ex. « Lohn_2026-10.pdf »).

## C2 d5adc00784
- klassen 0 / schrift 0. Bancs ma-einreichen + ma-suche + chat + px-brut + klassen : 420/420. ESLint 0. Build 0. seed-prod-banc exit 0.
- Mineur : styles en ligne `style={{"--c":…, "--c-s":…}}` sur les tuiles C2Menu, des variables seulement.

## Verdict
REJETÉ C1 et C2, pour le Majeur M22 (jetons --mx-px-N de façade). Le reste est conforme.
