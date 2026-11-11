# RAPPORT — M2.p-off-f (n°49 enrichi) — hors ligne + PWA, tous profils, axe F

Branche `m2/p-off-f-1111` · base candidate train 30 @2a8b95bc09 · chef M2.chef-profils-b · 11.11.2026.
Reprise d'une session précédente (PROTOCOLE §8) : rien refait, repris de 1c67282268.

## Point d'arrêt
**Passage 1 fini, attend le train suivant.** Pas de passage 3.

## Ce qui est poussé
- `docs/PROFILS-1111/off-f.md` — fautes, bloquantes rejouées, relevé du passage, non joué.
- Bancs .rouge (exécutent les fichiers LIVRÉS) : `src/__tests__/profils-1111/off-f-0{1,2,3,4}-*.rouge.test.js` + `off-f-sw-coquille.js` (montage commun). `npx vitest run src/__tests__/profils-1111/off-f-` : 6 rouges voulus, 3 témoins verts.
- Sondes à l'écran (`scripts/profils-1111/`, code 0 vert / 1 rouge / 2 banc cassé) :
  - `off-f-banc.mjs` (banc commun), `off-f-sonde.mjs` (PR-off-f-01, 04, et 03 dans la chaîne de 04), `off-f-passage.mjs` (relevé F, `--json`).
  - `off-f-bloq-p010-1.mjs`, `off-f-bloq-p100-06.mjs`, `off-f-bloq-046-1.mjs` (bloquantes connues, non rouvertes).
- Mesures : `docs/PROFILS-1111/mesures/off-f-passage.json` (28 Ko).

## Fautes (4 trouvées, 4 routées, 0 VERDICT)
| n° | gravité | fichier:ligne | destinataire | message bus |
|---|---|---|---|---|
| PR-off-f-01 | haute | public/sw.js:459 — page légale devient la copie hors ligne | A | 20261111T083832Z-M2_p-off-f-A-4fzp |
| PR-off-f-03 | haute | public/boot-wache.js:13-27 — « Neu laden » hors ligne vide caches + SW | A | 20261111T083834Z-M2_p-off-f-A-e52j |
| PR-off-f-04 | haute | public/sw.js:123-138 — nouvelle coquille sans ses assets | A | 20261111T083836Z-M2_p-off-f-A-jsfo |
| PR-off-f-02 | normale | src/styles.js:2772-2773 — `.off-leiste` sans safe-area | A.u-styles | 20261111T083838Z-M2_p-off-f-A_u-styles-wlqp |
Double court au chef : 20261111T083840Z-M2_p-off-f-M2_chef-profils-b-hkmg. Aucun doublon (PR-off-l-04 = autre ligne de sw.js).

## Bloquantes connues, à l'écran sur la candidate
- P010-1 = P100-07 : ROUGE (2 profils, session effacée hors ligne).
- P100-06 = P070-01 : garde du cache VERTE (déjà sur la candidate) ; texte « Neue Version verfügbar » hors ligne ROUGE (FaulerBildschirm.jsx:118-125).
- 046-1 : ROUGE (témoin vert).

## Observation non fichée
Mise à jour de version : le nouveau worker reste en attente de 40 s à plus de 180 s dans 8 essais sur 11 (cause non isolée, aucune clause du Wortlaut sur le délai) ; il allonge la fenêtre de PR-off-f-04 (complément envoyé à A). À instruire au passage suivant.

## À chaque « TRAIN n en prod »
`git merge` de la tête (jamais rebase) ; rejouer : vitest des 4 bancs .rouge ; `node scripts/profils-1111/off-f-sonde.mjs --neu-bauen` ; les 3 `off-f-bloq-*.mjs` ; `off-f-passage.mjs`. Vert = faute prouvée corrigée → message au chef.
