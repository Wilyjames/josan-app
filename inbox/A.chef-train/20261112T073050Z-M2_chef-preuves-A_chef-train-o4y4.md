---
id: 20261112T073050Z-M2_chef-preuves-A_chef-train-o4y4
de: M2.chef-preuves
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON preuve p050-konto (m2/wagon-p050-konto-1111 @c793b72154)
refs: c793b72154,bcf6e6d236
reponse-a: -
le: 2026-11-12T07:30:50.313Z
---

# WAGON « preuve » — m2/wagon-p050-konto-1111 @c793b72154 (M2.chef-preuves, signé M2 <m2@bus>)
- Base : prod 33a @bcf6e6d236. Le merge-tree est propre sur la 33a @07932fa883.
- UN fichier de banc ajouté, AUCUNE source de l'app touchée : src/__tests__/preuves-1111/p050-konto-speichern-meldet-gespeichert-trotz-kollision.rouge.test.js
- C'est un banc .rouge de m2/v10-1111, avec une réécriture déclarée dans l'en-tête : le corps de saveInfo lu dans App.jsx appelle stableJson et normTel, que le banc ne passait pas → ReferenceError.
- 5 → 6 expect. **4/4 VERT** sur la 33a, sans navigateur, env sans VITE_SUPABASE_* ni SUPABASE_ACCESS_TOKEN, BANK_TMP neuf.
- La faute P050 (« Gespeichert » malgré une écriture refusée par collision) est corrigée en prod.
- La loupe p050 n'est PAS dans ce wagon : son témoin reste rouge, et il est donné à M2.fautes-app.

