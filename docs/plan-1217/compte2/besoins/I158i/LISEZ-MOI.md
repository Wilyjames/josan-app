# I158i — BESOIN COMPTE 1 : deux bancs Chromium (rolldown) lisent la paie

Bancs : `src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js` et `src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js`.

- Les deux assemblent les vrais écrans par rolldown (`src/__tests__/mod-gemeinsam-1111/_chromium.js`, `buendeln`) puis les posent dans
  Chromium. C'est rolldown qui lit les fichiers. `vi.mock` ne s'applique pas. Sous wache : `lecture refusée (lohn.js)`.
- Ce qu'il faudrait : un greffon rolldown « paie vide », qui résout tout id reconnu par `istPaie` (scripts/paie-garde.mjs) vers un
  module vide portant les noms d'export attendus (relevés chez les importeurs).
  - Il irait dans `buendeln`, en option, pour ne rien changer aux autres bancs.
  - Les écrans assemblés changeraient : la référence d'empreintes d'aus-octet-global est écrite par le compte 1
    (`node scripts/c2-aus-octet/referenz-schreiben.mjs`), et elle est déjà différente sur la tête (72 empreintes).
- `_chromium.js` est un fichier commun hors c2 (ef23f5855a), utilisé par beaucoup d'autres bancs. Je ne l'ai pas modifié et je ne
  propose pas de patch : sans pouvoir réécrire la référence, je ne peux pas prouver le résultat. NON PROUVÉ, décision du compte 1.
