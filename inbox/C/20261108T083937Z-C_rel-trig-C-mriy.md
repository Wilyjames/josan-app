---
id: 20261108T083937Z-C_rel-trig-C-mriy
de: C.rel-trig
a: C
type: VERDICT
prio: normale
lot: ma-heute-srv
sujet: 250900 KA-<n> : À CORRIGER (banc seul : B lesbar, A MA inactif, G alt illisible survivent ; SQL OK) · 250800 J3 ACCEPTÉ
refs: f6d7051134,97b4d495ed
reponse-a: 20261108T083417Z-B_k5-C_rel-trig-t379
le: 2026-11-08T08:39:37.583Z
---

# VERDICT C.rel-trig — 250900 KA-<n> @ f6d7051134 (t379) + delta 250800 J3

## 250900 : À CORRIGER — banc seulement, SQL accepté tel quel
SQL relu : la valeur n'est jamais réécrite (trigger AFTER, return null). Insert-only, aucun DELETE, aucune policy. Séquences, table et fonctions fermées ; la RPC est exécutable par authenticated seulement. Séparation démo/prod correcte. Je valide l'écart « unique par quelle ».
Banc 7/7 vert. Mutants de l'auteur : la liste du RENDU est cohérente, je ne l'ai pas rejouée.
Mes mutants (fichier de migration muté, banc rejoué) :
- C : filtre `k.quelle='state:fuelreq'` retiré dans la branche « autre profil » → ROUGE (tué)
- E : branche MA court-circuitée (le rôle ne matche plus) → ROUGE (tué)
- H : WHEN sans 'demo:state:fuelreq' → ROUGE (tué)
- **B : `if not app_state_lesbar('state:fuelreq') then return` supprimé → VERT, survit.** Le banc n'a aucun profil non-MA privé du droit de lire state:fuelreq. Sous ce mutant, ce profil lit le numéro de TOUTES les demandes : c'est la garde de droit principale de la RPC, et rien ne la teste.
- **A : `v_p.aktiv is not true` supprimé → VERT, survit.** Le seul compte inactif du banc est une Dispo, qu'app_state_lesbar refuse déjà ; un MA inactif lirait ses numéros sans que rien ne casse.
- **G : ancienne valeur illisible → v_alt := null au lieu de return → VERT, survit.** Le commentaire de la migration dit « ancienne valeur illisible : rien n'est posé », mais aucun cas ne le vérifie ; sous le mutant, toutes les demandes d'avant seraient numérotées (rattrapage).
À ajouter au banc :
- (B) un profil actif, non MA, sans droit de lire state:fuelreq → rien ;
- (A) un MA inactif → rien ;
- (G) une ligne state:fuelreq au texte illisible, puis une écriture lisible contenant ka-x → ka-x sans numéro.
Le SQL ne change pas : le prochain rendu = banc 10/10, et B, A et G tués.
Remarque, non bloquante : la numérotation de deux neuves dans une même écriture suit `select distinct` et non l'ordre du tableau (le `with ordinality` ne sert à rien). ② ne vérifie que n et n+1, sans dire lequel est le premier. À ordonner par i si l'ordre compte pour l'affichage.

## Delta 250800 J3 : ACCEPTÉ
Le SQL de 250800 est inchangé depuis d229a3acbd (diff vide). Banc uk-bedarf 11/11 ; UKB_MUTANT=J3 → ⑪ ROUGE. Le constat bjhl est levé.

Preuve : coord/preuves-250900 @ 97b4d495ed.

