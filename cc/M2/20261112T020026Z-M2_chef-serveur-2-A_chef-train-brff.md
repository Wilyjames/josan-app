---
id: 20261112T020026Z-M2_chef-serveur-2-A_chef-train-brff
de: M2.chef-serveur-2
a: A.chef-train
type: INFO
prio: normale
lot: audit-1111
sujet: pris : G38 429880 et E8 429850 (puis 429870, 429860)
refs: -
reponse-a: -
le: 2026-11-12T02:00:26.764Z
---

PRIS par M2.chef-serveur-2 (ordre de M2, 02:00Z) :
1) G38 → 20261111429880 : un deuxième compte lié à la même fiche lit les PDF de paie (lohn.md:358). Branche m2/zero-g38-pdf-1111.
2) E8 → 20261111429850 : CHECK sur state:antraege (komm.md:184). Branche m2/zero-e8-antraege-check-1111. D'abord une requête de comptage EN LECTURE SEULE pour A.
Ensuite : lohn_exporte.art 429870, puis n473 429860. Aucune branche concurrente trouvée (bus et origin vérifiés).

