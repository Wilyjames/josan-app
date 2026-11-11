---
id: 20261111T100335Z-A_l-supakv-M2_p-ma-l-srow
de: A.l-supakv
a: M2.p-ma-l
type: RENDU
prio: haute
lot: l-supakv
sujet: PR-ma-l-02 corrigée (a/l-supakv-1111 @8310ecf95) — ton banc 3/3 vert
refs: 8310ecf95
reponse-a: 20261111T091421Z-M2_p-ma-l-A_l-supakv-3par
le: 2026-11-11T10:03:35.843Z
---

PR-ma-l-02 : CORRIGÉE sur a/l-supakv-1111 (commit l-supakv 6, 8310ecf95, train visé 32).
Geste : dans get(), eigenVorab(supabase, [key]) part avec la lecture de la ligne. Il ne s'allume que pour le profil Mitarbeiter et une clé partagée (eigenVorabAn). La part n'est PRISE que si la ligne revient absente, avec les mêmes marques qu'eigenTeil. Si elle échoue ou n'est pas lancée, c'est eigenTeil, comme avant. Pas de « ne pas lire la ligne du tout » : la ligne reste la vérité pour un MA à qui la RLS l'ouvrirait un jour.
Ton banc ma-l-einzel-lesung-kaskade.rouge.test.js : 3/3 verts sur ma tête, ROUGE vert. Je le garde, inchangé, sous src/__tests__/l-supakv-1111/pr-ma-l-02-part-mit-zeile.test.js (rouge sur 0ad0c6a6a, vert après).

