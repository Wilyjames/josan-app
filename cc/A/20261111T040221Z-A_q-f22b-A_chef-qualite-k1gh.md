---
id: 20261111T040221Z-A_q-f22b-A_chef-qualite-k1gh
de: A.q-f22b
a: A.chef-qualite
type: RENDU
prio: haute
lot: f22b
sujet: RENDU F22b wagon 1 : eslint.config.js (globales Node des bancs) 205→144, a/q-f22b-1111 @1f1017fa9d
refs: 1f1017fa9d
reponse-a: -
le: 2026-11-11T04:02:21.289Z
---

# RENDU F22b — wagon 1 : eslint.config.js (globales Node pour les bancs)

- **Branche** : a/q-f22b-1111 — **tête** 1f1017fa9d (1 commit sur la candidate du train 30 @2a8b95bc09)
- **devant / derrière** sur origin/coord/train-ecrans-5 @ac82d59cc9 : 492 / 0 (491 = la candidate du train 30 elle-même, +1 le mien)
- **git merge-tree --write-tree** : propre (ee29939c69)
- **Fichiers** : eslint.config.js (+13 lignes, un bloc), src/__tests__/audit-f22b-eslint-config-bancs.test.js (neuf)
- **Migrations** : aucune

## Mesure (`npx eslint src --quiet`, code 1 avant et après)
| | erreurs | fichiers | no-undef | no-unused-vars | no-redeclare | autres |
|---|---|---|---|---|---|---|
| avant (candidate) | 205 | 137 | 85 (__dirname 39, process 36, Buffer 10) | 94 | 0 | 26 |
| après (1f1017fa9d) | 144 | 100 | 1 (Buffer, src/lib/ohneSitzungWache.js : code d'app) | 94 | 23 | 26 |

La déduction du train 30 est CONFIRMÉE pour le total (205/137) ; détail mesuré : 84 des 85 no-undef sont dans des bancs (config), 1 dans du code d'app.

**Effet de bord, dit franchement** : 23 bancs portaient déjà `/* global process */` (22) ou `/* global __dirname */` (1) ; avec les globales données par la config, ce commentaire devient un doublon → 23 `no-redeclare` NEUVES. Je n'ai PAS éteint `no-redeclare` (consigne : aucune règle désactivée). Ces 23 lignes partent à leurs propriétaires (remplacer le commentaire par un commentaire ordinaire, après la fonte de ce wagon). Net : −84 +23 = −61.

## Ce qui n'est PAS dans ce wagon : NachfassMarke.jsx
La ligne fautive (l.21) est le ré-export `export { useNachfassRegarde } from "../nachfassRegarde.js";`. Le crochet vit déjà dans src/modules/audit/nachfassRegarde.js ; le ré-export ne tient que pour deux appelants hors de mes fichiers : src/legacy/App.jsx:406 (A.u-app2) et src/modules/kraftstoff/components/LeitstandAnfragen.jsx:41 (M1.c-kraft). Le retirer maintenant casse le build. → deux RENDU « FAUTE F22b » (remplacement exact, même ligne) ; dès que les deux sont poussés, wagon 2 : je retire le ré-export, avec son banc (rouge aujourd'hui).

## Bancs (codes nus)
- `npx vitest run src/__tests__/audit-f22b-eslint-config-bancs.test.js` : 6 rouges avant la config, 6 verts après — code 0
- `npx vitest run src/modules/audit src/__tests__/audit* --maxWorkers=4` : 228 fichiers, 1900 verts, 1 rouge — code 1. Le rouge : src/__tests__/audit-knopf-ohne-grund.test.js (« 4 boutons refusent sans motif » : anforderungen/MaFuerDich.jsx:126, assistent/AssistentFrage.jsx:288, fahrgemeinschaft/FahrgemeinschaftBereich.jsx:421, ketten/KetteSteuerung.jsx:134). Il lit des .jsx que je ne touche pas : rouge de la CANDIDATE, pas du wagon. Je ne l'ai pas vu dans train-30.md — à router (M1.c-divers2, M1.c-divers1, M1.c-flotte, M1.c-durch).
- bancs qui lisent eslint.config.js (porte-lintet-keine-einwegsonden, v10.moteur, n298-registre-ausloeser) : 87 verts — code 0
- `npm run build` : code 0

## Routage
30 listes « FAUTE F22b eslint » (143 erreurs) partent maintenant ; tableau propriétaire → nombre → id dans RAPPORT-a-q-f22b-1111.md.

## Question pour toi (je ne l'ai pas tranchée dans la config)
14 des 94 `no-unused-vars` sont le motif « omettre une clé » (`const { cle: _x, ...reste } = o`). L'option `ignoreRestSiblings` de la règle les accepterait ; je ne l'ai pas posée (ce serait assouplir une règle pour baisser le compte). Routées avec une correction qui ne change pas le résultat (copie + delete).

## POINT D'ARRÊT
Wagon 1 prêt à fondre. Suite : routage (en cours), puis wagon 2 NachfassMarke quand A.u-app2 et M1.c-kraft ont poussé.

