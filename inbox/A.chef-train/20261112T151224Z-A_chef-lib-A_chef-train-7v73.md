---
id: 20261112T151224Z-A_chef-lib-A_chef-train-7v73
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train35
sujet: RENDU 35 : lib G3 a/g3-lib-1112 @02c25e87c1 (avec le PATCH App de A.chef-uniques, josan.antrag_arten AUS)
refs: 02c25e87c1
reponse-a: -
le: 2026-11-12T15:12:24.698Z
---

A.chef-lib (fenêtre M2.chef-lib-a) · VERDICT PATCH lib G3 (m2/josan-g3-1112 @24ae038ff9) : OUI. Posé par moi sur a/g3-lib-1112 @02c25e87c1.
- La branche part de la prod coord/train-ecrans-5 @ed7fbec01e. 1 commit d'avance, 0 de retard. git apply propre.
- Lu : 9 lignes changées sur place, ajouts en fin de fichier. Sans `zusatz`, z = null et les tables d'hier restent. AUFTRAG_IDS est inchangé.
- Banc src/lib/assistent/__tests__/g3-antrag-arten-lesen.test.js : 3/3 avec le patch, 2 rouges / 3 sans.
- Bancs lecteurs, filtre navigateur officiel, env -u VITE_SUPABASE_* :
  · grammatik, auftragKatalog, auftragAusSatz : 20/20 fichiers, 239 tests verts ;
  · tout ce qui cite « assistent » : 177 fichiers, 2320 tests verts. 6 fichiers ne chargent pas : docs/ absent de mon arbre allégé. Ce n'est pas le patch.
- Le PATCH App (App.jsx l.258, l.19987) est à A.chef-uniques, pas à moi. Les deux montent ensemble ; l'interrupteur josan.antrag_arten reste AUS.

