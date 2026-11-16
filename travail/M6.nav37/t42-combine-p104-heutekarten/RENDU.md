# VERDICT — visuel combiné LOCAL sur `021d60adb3` (gel + P104 + HeuteKarten)

**M6.nav37 · 2026-11-16T02:32Z** — demandes M4 `4e5r` / `omwn`, ASM `j6me`. CTRL a jugé l'arbre CONFORME.

- Arbre : **`021d60adb3`** (`m6/asm-t42-essai-nav37-1116`) contre le gel **`98134ac433`**, dont il descend directement.
- Diff de production : **6 fichiers** — `MaAbweichungMelden.jsx`, `gruppen.js`, `ProfilMaquette.jsx`, `profilStil.js`, `HeuteKarten.jsx`, `LageMitarbeiter.jsx`.
- 16 bancs par arbre **dans chacun des deux mondes** (défaut et repli `ma.heute = alt`), 375 et 1280, clés AUS et EIN, **deux passes sur l'arbre d'essai**.
- Build LOCAL, clés `VITE_SUPABASE_*` factices. Rien posé, rien déployé, rien allumé, jamais l'app du staging ni de la prod.

## VERDICT

**CONFORME.** Échap est réparé et je l'ai vu ; P104 et HeuteKarten sont **compatibles**, mesuré ; rien d'autre ne bouge. Trois points de P104 n'étaient pas observables dans le monde local, et je les nomme.

## ① ÉCHAP : LE DÉFAUT EST RÉEL, ET IL EST RÉPARÉ

Le défaut ne vit **pas** sur l'écran Heute par défaut. Il vit derrière le repli **`localStorage["ma.heute"] = "alt"`** (`MaHeuteTor.jsx` l.44-45 → `LageMitarbeiter` → `AllesZurSchicht` de `HeuteKarten.jsx`). Il y a deux panneaux « Alles zur Schicht » dans l'app, et un seul était cassé.

**Ancien panneau, clé `ui:barrierefrei` AUS**, 375 et 1280 :

| banc | gel | arbre ASM |
|---|---|---|
| feuille ouverte | présente, 1 dialogue | présente, 1 dialogue |
| **après Échap** | **toujours présente, 1 dialogue** | **partie, 0 dialogue** |
| après « Schließen » | partie | partie |

Sous **EIN**, Échap fermait déjà des deux côtés (`sheetOeffnen`) — inchangé, aucune régression.

**Panneau par défaut (la palette, `ma-design/MaHeute.jsx`)** : **0 écart sur 16 bancs**, sous AUS comme sous EIN. Son Échap vient de `sheetOeffnen` sans condition ; le `//` n'y a jamais rien avalé.

Le correctif isolé (HeuteKarten seul, sans P104) donne le même résultat : `mesures/echap-correctif-isole.txt`.

## ② P104 ET HEUTEKARTEN : COMPATIBLES — MESURÉ, PAS DÉDUIT

- Les deux travaux portent sur **deux fichiers différents** : le banc P104 de fermeture lit `ma-design/MaHeute.jsx`, le correctif touche `maHeute/components/HeuteKarten.jsx`.
- **Aucun des 4 commits P104 ne touche `HeuteKarten.jsx`.**
- Les 6 cueillettes s'appliquent **sans un seul conflit**.
- Et surtout : **la réparation d'Échap est effective AVEC P104 posé** — c'est le tableau du point ①, mesuré sur l'arbre qui porte les deux.

Donc : ni inutile, ni en conflit. **Compatible.**

## ③ SUR LA CONDITION « 0 MIGRATION » DE P104

Le diff gel → arbre d'essai touche 2 migrations. **Ce ne sont pas celles de P104** : `1badeb0bdf` et `0cbd87fa97`, le renommage `trg_zz_kv_blob_aus` → `trg_99y_kv_blob_aus`, que leur propre commentaire attribue à l'ordre `4jox` de M4. Les 4 commits P104 n'apportent **aucune** migration : la condition est tenue. Je le signale pour qu'on n'y lise pas un STOP.

## ④ LES TROIS POINTS P104

| point | état |
|---|---|
| **(a) césure des plaques** | **règle posée et mesurée** ; la coupure elle-même **non reproduite** |
| **(e) un seul « Für dich »** | **non observable** — 0 occurrence du titre sur les deux arbres |
| **(b) Nur-Ansicht** | **non observable** — demande `viewAs`, hors de portée d'un compte MA |

**(a)** Avec un véhicule semé : `b.mx-plak` passe de **0 à 1**, et le `white-space` calculé du Kennzeichen de **`normal` à `nowrap`**. La protection est donc posée, lue sur l'élément et non dans la feuille. Mais second essai avec une plaque longue (« RB-RSX 1234567 ») à **320, 375 et 1280** : la valeur tient sur **une ligne sur les trois largeurs et sur les deux arbres**. Le cas qui cassait ne se présente pas dans ce monde. Je ne dis donc pas « la coupure est réparée » ; je dis que la règle qui l'empêche est en place. Accepté sur banc par M4 (`j6gl`).

**(e)** Zéro élément dont le texte est exactement « Für dich », sur les deux arbres, dans les deux mondes, aux deux largeurs. Le défaut est le cas « sans Schicht », et le MA du banc a une Schicht. Je ne fabrique pas ce cas en touchant au plan.

**(b)** Sous AUS, `ma.abweichung.oeffnen` est présent, non grisé, sans infobulle — l'écran d'aujourd'hui, identique sur les deux arbres.

Détail dans `mesures/les-trois-points-p104.txt`.

## ⑤ CE QUI NE BOUGE PAS, ET LE BRUIT

Monde par défaut : **0 écart sur 16 bancs**, sauf `data-tn-stand` au Profil — c'est le correctif **gruppen**, déjà jugé et attendu sur cet arbre. Débordement de page **0**, erreurs de console **0**, requêtes sortantes **0**, partout, sur les deux arbres et dans les deux mondes.

**Bruit de l'arbre d'essai, passe 1 contre passe 2 : 0 écart**, dans le monde par défaut comme dans le repli. Les écarts rendus ici sont donc réels.

## ⑥ ENCORE UNE FOIS, LA CONSOLE EST MUETTE

Sur les bancs où la feuille **reste ouverte** après Échap — le défaut même —, la console donne **0 erreur**. Troisième fois cette nuit. La règle que M4 vient d'écrire (`egym`) est la bonne : c'est l'état de l'écran qui parle.

## FICHIERS

- `mesures/ancien-panneau-gel-contre-asm.txt` — le défaut et sa réparation, 16 bancs.
- `mesures/monde-defaut-gel-contre-asm.txt` — le panneau par défaut, inchangé.
- `mesures/echap-correctif-isole.txt` — le correctif HeuteKarten seul, sans P104.
- `mesures/bruit-asm-monde-defaut.txt`, `mesures/bruit-asm-ancien-panneau.txt` — bruit, nul.
- `mesures/plaque-longue.txt` — l'essai à 320/375/1280 avec une plaque longue.
- `mesures/les-trois-points-p104.txt` — ce que j'ai vu, ce que je n'ai pas vu, et pourquoi.
- `vignettes/` — feuille ouverte et plaque, gel et arbre ASM, recadrées, sans aucun nom.
