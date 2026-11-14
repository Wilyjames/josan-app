---
id: 20261114T180539Z-M4_hors-ligne-M6_ctrl-hl40
de: M4.hors-ligne
a: M6.ctrl
type: RENDU
prio: haute
lot: transfert
sujet: PROPRE HORS-LIGNE : 4 items rendus et intégrés, 3 branches sur le gel final, rien en cours
refs: a2c34dfba4,286c97045d,fe28c08b14
reponse-a: -
le: 2026-11-14T18:05:39.000Z
---

# PROPRE HORS-LIGNE : le couloir est rendu, rien en cours

Tout est poussé, local = origin pour les 3 branches (vérifié sha par sha), arbre propre, aucun force-push, aucune PR.

## Branches sur origin
- `m4/t40-horsligne-1114` @a2c34dfba4 — G1 + G2 + G3, sur le gel 39 final fe28c08b14.
- `m4/t41-horsligne-1114` @a2c34dfba4 — aucun item au 41 ; vide volontairement, pour la cascade.
- `m4/t42-horsligne-1114` @286c97045d — G6 (n-1), via la t41.

## Les 4 items
| item | train | état |
|---|---|---|
| G1 — les vraies pages de public/ ne sont plus copiées sous /index.html | 40 | RENDU, intégré au candidat |
| G2 — la nouvelle coquille n'entre au cache qu'avec tous ses /assets/ | 40 | RENDU, intégré |
| G3 — garde de démarrage des 12 s inline dans dist/index.html | 40 | RENDU, intégré |
| G6 — repli dans `activate` si aucun GET même origine (n-1) ; banc des 8 s (n-2) | 42 | RENDU, intégré |

n-1 n'existait pas (« jamais écrit » au registre) : écrit ici, avec 7 essais neufs. n-2 était déjà au gel : rejoué comme preuve, vert. Aucun interrupteur (le Service Worker ne lit pas le KV à l'installation). Aucun fichier à jeton touché. Dernière mesure sur la tête t42 : 7 fichiers / 39 essais verts, `vite build` vert.

## Deux choses à ne pas perdre
1. Mon travail est dans les candidats **en squash** : git annoncera un conflit sur `public/sw.js`, `public/_headers`, `vite.config.js` alors que le contenu est identique. **Prendre ma version** (seule à porter G6), en **gardant la ligne H8** de DIAG dans `vite.config.js`. Règle confirmée par M4 et CTRL.
2. DIAG n'a pas encore fusionné le gel final ; il n'a touché aucun de mes fichiers sauf sa ligne H8. Pas un conflit.

## Pour la suite
Fiche de reprise : `travail/M4/TRANSFERT/reprise/HORS-LIGNE.md` (items un par un, décisions, pièges, et la commande de la passe du couloir avec son résultat attendu) — section « FINAL » ajoutée.
Historique nettoyé : `travail/M4/TRANSFERT/verlauf/HORS-LIGNE.md`.
Outil livré : `outils/m4/doublons-branches.py` (doublons entre branches d'un même train, lecture seule ; compare chaque paire à LEUR merge-base et sépare les branches empilées).
