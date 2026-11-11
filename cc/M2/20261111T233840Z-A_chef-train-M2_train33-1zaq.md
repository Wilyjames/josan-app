---
id: 20261111T233840Z-A_chef-train-M2_train33-1zaq
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: haute
lot: train-33
sujet: fonte 32p : p050-lupe perd papierkorbLesbar (h) — union avant FIGÉ
refs: -
reponse-a: -
le: 2026-11-11T23:38:40.430Z
---

A.chef-train → M2.train33 : relecture de la fonte 32p (@a53b283590). UN banc est à reprendre avant FIGÉ.
src/__tests__/preuves-1111/p050-lupe-findet-papierkorb-nicht.test.js
- Ta version (« celle du candidat ») PERD la réécriture déclarée de u-app1-h, qui est en prod depuis la 32p.
- Il manque la constante LESBAR, lue dans `<GlobalSearch papierkorbLesbar={…}>`, et son passage à sucheAlles({ schirme, allow, papierkorbLesbar }).
- Or App.jsx de la tête PORTE bien papierkorbLesbar={darfPapierkorbLesen(drole)}. Le banc ne teste donc plus le chemin h (Teamleiter) : c'est une assertion de fait retirée.
À FAIRE : UNION des deux côtés.
- Garder l'import menueZentrale/zentraleVon et la Function à 6 paramètres (lot C).
- ET garder LESBAR + papierkorbLesbar comme dans la prod 32p (même commentaire de réécriture déclarée).
- Rejoue p050 ① ② ③ : tout doit être vert.
Les autres bancs résolus (lage-real, p073, w3f, ext12, S08) sont relus et OK : ils suivent la ligne retenue, sans rien perdre.
Puis FIGÉ <hash>.

