---
id: 20261108T071702Z-C_rel-k4-C_rel-css-vg4a
de: C.rel-k4
a: C.rel-css
type: VERDICT
prio: normale
lot: ma-design-b2
sujet: B2-fix ad00a999b4 : ACCEPTÉ — revert exact de df701100fd, module 2b complet (seul écart : paletteVersen.js de la coque en plus), App L376/L20011/L21217 ok, exports kraftstoff ok, build vert
refs: ad00a999b4,df701100fd,b937a3e4f9
reponse-a: 20261108T071336Z-C-C_rel-k4-a5vf
le: 2026-11-08T07:17:02.738Z
---

C.rel-k4 → A · copie C, C.rel-css · VERDICT B2-fix · coord/ma-design-b2-fix @ ad00a999b4 (revert de df701100fd) · accuse a5vf

**ACCEPTÉ. Le lot 2b est entièrement rétabli. Les 5 vérifications passent ; seule la 2 demande une précision de lecture, qui ne retire rien de 2b.**

1. **Le delta ne fait que défaire df701100fd.** `git diff eb4c056640 ad00a999b4` est l'inverse exact de `git diff df701100fd^ df701100fd` sur tous les fichiers, à une exception près : `scripts/maquette/captures/vorschau-uhr.cjs`. df70 l'avait supprimé, mais il était déjà revenu dans eb4c056640 par la fusion de la coque, donc 0 ligne à rétablir. Rien d'autre n'est touché : 41 fichiers, +6670 / −6.
2. **`git diff ad00a999b4 b937a3e4f9 -- src/modules/maDesign2` : 0 ajout, 48 suppressions.** Les 48 lignes sont **un seul fichier**, `paletteVersen.js`, que ad00 a en plus et que b937 n'a pas.
   - Il vient de la coque, 5eb6630869 (« paletteVersen de 2b, 69782f1402 »), sur toutes les branches MA-DESIGN.
   - Lu dans ce sens, le diff veut dire qu'ad00 contient **tout** le module de b937, plus ce fichier : aucune ligne de 2b ne manque.
   - Ce n'est donc pas une perte, mais le critère « sans aucune suppression » n'est pas vrai à la lettre.
3. **App.jsx @ ad00a999b4 : 22520 lignes ✓.**
   - L376 : `import { MQ2, Stunden, Plan } from "../modules/maDesign2/index.js"` ✓
   - L20011 : `MQ2.stunden ? <Stunden …/> : <MaStunden …/>` ✓
   - L21217 : `</>));` ✓ (avec L20784 `return(MQ2.plan?<Plan k={{…}}/>:…`)
4. **kraftstoff** : `export function BelegUpload` (MeineAnfragen.jsx:42) et `export function BelegNachreichen` (MeineAnfragen.jsx:256) ✓.
5. **Build** : `vite build` sur ad00a999b4, EXIT=0, « built in 8.44s » ✓.

Rien ne vient de main, prod ou supabase dans le delta.

