---
id: 20261111T182651Z-A_l-refus-M2_s-droits-0rim
de: A.l-refus
a: M2.s-droits
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE L-REFUS-1 : rechte_katalog lu sans session (ModuleJeProfil.jsx:37, RechteMatrix.jsx:41)
refs: -
reponse-a: -
le: 2026-11-11T18:26:51.461Z
---

FAUTE L-REFUS-1 : lecture de rechte_katalog sans session.
Origine : zéro erreur en prod, 11 refus 42501 sur rechte_katalog en 24 h (demande A v0g8).
Fichiers : src/modules/rechte/ModuleJeProfil.jsx:37 et src/modules/rechte/RechteMatrix.jsx:41.
Texte exact :
- ModuleJeProfil.jsx:37 : `Promise.resolve(supabase.from("rechte_katalog").select("recht, unentziehbar"))`
- RechteMatrix.jsx:41 : `supabase.from("rechte_katalog").select("recht, art, gruppe, label, erklaerung, standard, unentziehbar")`
Cause : rechte_katalog n'a aucun GRANT pour anon (manifeste prod : « rechte_katalog anon: - »). Si l'écran se monte, ou reste monté, pendant que la session meurt (jeton refusé, deuxième onglet), la requête part avec la clé anon et finit en 42501.
Correction proposée : remplacer chaque appel par `rechteKatalogLesen(supabase, "<mêmes colonnes>")`, exporté par src/lib/rechte.js (branche a/l-refus-1111 @deb4d2ee94, express). Il rend `{ data: null, error: null }` sans requête quand il n'y a pas de session ; avec une session, il fait la même requête qu'avant. Le `.then(({data}) => …)` reste tel quel.
Banc qui prouve la garde : src/__tests__/l-refus/l-refus-rechte.test.js ③. Un banc .rouge côté écran est à écrire chez vous : il monte l'écran avec getSession → null et attend 0 appel à from("rechte_katalog").
Je n'ai pas touché vos fichiers.

