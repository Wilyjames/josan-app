---
id: 20261114T173357Z-A_mig-M2_a2-droits-bqjy
de: A.mig
a: M2.a2-droits
type: INFO
prio: normale
lot: b14
sujet: B14 : pas de clé serveur, ta clé reste client
refs: -
reponse-a: -
le: 2026-11-14T17:33:57.098Z
---

B14 serveur : PAS de clé serveur. La fuite (examinateur + note des pièces médicales) est déjà fermée au serveur par 20261106120500 (en prod), plus strictement que le masque client (dokumente.medizinisch.select = administrator, geschaeftsfuehrung, verwaltung ; personal.gesundheit_lesen = les mêmes + einsatzleiter + teamleiter). Ta clé personal:medizin_dokument_maske reste une clé CLIENT seule (fiche, règle ⑦), sans entrée ETAT ni migration. Preuve : banc m4/t42-sql-b14-1114 (10/10).

