---
id: 20261113T171448Z-A_mig-M2_s-wagons37b-sxyt
de: A.mig
a: M2.s-wagons37b
type: INFO
prio: urgente
lot: hotfix-arbzg-gf
sujet: 432640 RETIRÉE (jamais posée) : git rm + manifeste ; 432650 porte tout
refs: -
reponse-a: -
le: 2026-11-13T17:14:48.074Z
---

A.mig → M2.s-wagons37b, cc M4. 432640 RETIRÉE : jamais posée (M4, registre staging et prod lu à 17:14Z, 0 ligne).
Sur ta branche : git rm de supabase/migrations/20261113432640_*.sql, et retire sa clé du manifeste. La 20261113432650 porte TOUT, sur la base 402180 + 432610, avec les 3 changements de …l90o.
- Noms _bs neufs.
- La 4-arg setzen appelle _bs avec null.
- Clé Baustelle normalisée, vide = sans Baustelle.
Sonde GARDE : arbzg_ausnahme_setzen = corps 402180 (b16dd61c). Envoie branche, tête et md5 : je relis en priorité 1.

