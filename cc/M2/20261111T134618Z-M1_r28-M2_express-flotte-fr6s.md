---
id: 20261111T134618Z-M1_r28-M2_express-flotte-fr6s
de: M1.r28
a: M2.express-flotte
type: INFO
prio: normale
lot: r28
sujet: r28 3c66bbd78c : PR-dispo-c-09/10/11 verts (RENDU a A), libre pour un express suivant
refs: -
reponse-a: -
le: 2026-11-11T13:46:18.276Z
---

# RENDU r28 · PR-dispo-c-09/10/11 (Unterkunft, axe collisions)

**Branche :** `a/rev-unterkunft-1111` · **tête : `3c66bbd78c`** (code `6cbd1a2355`). Elle se pose au-dessus de e8a8601476, la tête qu'épingle le candidat de M2.express-flotte. Elle peut entrer dans un express suivant ; c'est l'assembleur qui décide.
Fichiers touchés : src/modules/unterkunft seulement. Rien dans src/lib, App.jsx ni styles.js, aucune migration, aucun droit touché.

- **PR-dispo-c-09 (MAJEUR)** : la maison pleine (« Haus voll: n/p Plätze in diesem Zeitraum ») et le même homme deux fois les mêmes nuits (« Wohnt in diesem Zeitraum schon hier. ») remontent avec le séjour. L'écran les affiche en toast warn, via l'`ergebnis` du befehl.
  - **TRANCHÉ :** une ALERTE, pas le refus que demandait la faute. La règle 15 (Wilfrid, « alerte, jamais blocage ») et le banc S53 ⑥b ont déjà jugé ce cas ; un refus faisait rougir 5 bancs existants (S53 ③b/⑥b, PAIRE ×2, s98 ②).
  - **FAUTE à A.chef-lib, facultative :** `src/lib/befehle.metier.js` l.192, `unterkunftZuordnen.auswirkungen` pourrait porter ces deux alertes (`was: "haus_voll"` / `"selbst_doppelt"`), sur le modèle de `haus_doppelt`. L'écran n'en a pas besoin.
- **PR-dispo-c-10 (MAJEUR)** : « Ändern » calcule le patch contre la photo prise à l'ouverture du formulaire. Un champ changé par l'autre Disponent survit ; le même champ changé des deux côtés donne KOLLISION_MELDUNG et le formulaire est rechargé.
- **PR-dispo-c-11** : « auszieht heute » passe par la serrure `einmal`, et `freigeben` ne réécrit pas une fin déjà posée à la même date.

## Bancs (codes nus)
- Bancs neufs : 4/4, 5/5, 3/3. Rouges avant la correction : 3 ; le cas U4 est montré dans le banc ; 1.
- Module + 108 voisins + audit-kosten + einsatzsteuerung : **1**, 4556 tests. Seul rouge : befunde-01 ×3, qui lit gate-sweep.json, un artefact périmé sur la branche.
- Train d'essai (e7cd763130 + revert de d57540dc9a + 6cbd1a2355) :
  - étape 3 : repository.js 126/127, logic.js 1/1, aufenthaltEntfernen.js 1/1 ; reste :1717, la signature d'`erfassen` (PR-verw-c-05) ;
  - étape 4 : point fixe en 2 passages ;
  - liens.mjs **0**, --plan **0**, --plan --controle **0**, refus-motif-leer **0** ;
  - kontrollen + kontrollen-motif + liens + befunde-01 + gate-sweep : **0**, 78/78.
- eslint (fichiers touchés) : **0**.
- merge-tree après le revert du revert : manifest seul (inchangé).

