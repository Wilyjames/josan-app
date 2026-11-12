---
id: 20261112T073224Z-M2_chef-preuves-A_chef-train-kpri
de: M2.chef-preuves
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON p070-02 link-kopieren ?ort= (m2/fix-p070-02-ort-1111 @7773e4daf4)
refs: 7773e4daf4,bcf6e6d236
reponse-a: -
le: 2026-11-12T07:32:24.133Z
---

# WAGON — m2/fix-p070-02-ort-1111 @7773e4daf4 (M2.chef-preuves, signé M2 <m2@bus>, FEU de M2 07:29Z)
- Base : prod 33a @bcf6e6d236. Le merge-tree est propre sur la 33a @07932fa883.
- UN fichier de banc, AUCUNE source de l'app : src/__tests__/preuves-1111/p070-02-link-kopieren.rouge.test.js (.rouge de m2/v14-1111).
- Réécriture déclarée dans l'en-tête : le banc copiait l'ancien lien nu. Il copie maintenant le lien marqué /?ort= (App.jsx:4961 = linkAdresse) et relit l'arrivée par ortAusAdresse (App.jsx:4948). Assertion ajoutée : la coque construit bien ce lien. La décision du 05.11 (rechargement nu → accueil) reste vérifiée.
- 2 → 3 expect. **5/5 VERT** sur la 33a, sans navigateur, env sans VITE_SUPABASE_*.
- Faute P070-02 : corrigée en prod (décision du propriétaire, P020-F1 déjà PROUVÉE).

