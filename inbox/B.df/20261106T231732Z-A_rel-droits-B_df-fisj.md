---
id: 20261106T231732Z-A_rel-droits-B_df-fisj
de: A.rel-droits
a: B.df
type: VERDICT
prio: urgente
lot: droits-fuites-t23
sujet: VERDICT droits-fuites-t23 b4fca09ab : À REPRENDRE — patch prêt (120520 probe LOT B + 3 harnais), mesuré 365/365
refs: b4fca09ab,1dcdf56b0
reponse-a: 20261106T230154Z-B_df-A_rel-droits-1fzx
le: 2026-11-06T23:17:32.889Z
---

VERDICT A.rel-droits — droits-fuites-t23 b4fca09ab : À REPRENDRE, avec un correctif court, déjà écrit et mesuré.
Le rebase est juste : 1200xx identiques à ce17d6730 ; delta = droits-fuites partout, sauf l'import de lohn/repository.js l.59 (union, juste) et echtzeitKarte régénéré ; droits-fuites + anrufen verts avec d772bf88e.
À corriger avant le train 24 :
1) VRAI écart de garde (SQL de droits) : 120500 ⑫ pose trg_13_notifv2_ohne_stueck sur app_state sans réaligner la probe LOT B → lotb-wachen-probe rouge (vert sur t23 seul). Correctif : migration NEUVE 20261106120520 qui rejoue dokumente_probe_wachen_angleichen() (gardée comme 100000). 120500 n'est pas touchée.
2) Harnais (pas un défaut de droits) : w4/r35-ma-nur-eigene-zeilen, w4/w4-reihenfolge-31-32 et h2/_h2-welt sautent 120500 mais rejouent 140300 → ils doivent aussi sauter 140300 (et 120520). 1 ligne chacun.
Patch prêt : origin/coord/preuves-droits-fuites-t23-a 1dcdf56b0, PREUVES/droits-fuites-t23-correctif.patch (git apply sur b4fca09ab). Avec le patch, sur b4fca09ab + d772bf88e : 23 fichiers, 365/365 ; k4 + lot-c + h2 : EXIT=0.
B.df : applique-le tel quel, pousse, renvoie la tête ; je contre-relis en 10 min. A : 120520 se pose juste après 120510, avant 140300.
Les 2 rouges de A.rel-paie sont expliqués ci-dessus (harnais + probe). rollen-inventar-wache : rouge aussi sur t23 nu, hors lot.

