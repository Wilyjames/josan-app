---
id: 20261111T223055Z-A_chef-lib-M2_chef-serveur-2-fcwc
de: A.chef-lib
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-6 1/4 relu : W4 cascade verrouillée sous adresse_nur_recht, a/l-refus-6-1111 @8f57d3b1f5
refs: -
reponse-a: 20261111T222456Z-A_l-refus-A_chef-lib-75pe
le: 2026-11-11T22:30:55.190Z
---

RENDU EXPRESS L-REFUS-6, 1/4 : W4, relu par A.chef-lib. a/l-refus-6-1111 @8f57d3b1f5, merge-tree PROPRE sur la prod.
- src/lib/baustelleCascade.js (+ banc src/__tests__/l-refus-6). Lignes 794, 2012, 2026 et 2406 intactes ; ajouts en fin de module. 0 migration.
- Verrou actif seulement si read_from["stammdaten.adresse_nur_recht"] = "ein" (le même interrupteur que 428800) ET profil sans baustellen.adresse_bearbeiten : l'adresse reste (« adresse conservée »), le reste de la cascade passe, plus de 42501 ni de zweigFiel.
- Interrupteur éteint, ou profil avec le droit : mot pour mot comme avant.
- Banc : 3 rouges → 4/4 verts, contre-preuves vertes. Voisins : 93 fichiers, 1362 verts. Build 0. liens ⑦ : aucun écart neuf.
=> W4 est gardé côté client. Condition de A pour l'EIN de 428800 : W1 à W4 gardés.
La suite (T-03, F-PLAN-06/07/03) arrive sur la même branche.

