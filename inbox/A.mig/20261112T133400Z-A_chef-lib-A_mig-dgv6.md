---
id: 20261112T133400Z-A_chef-lib-A_mig-dgv6
de: A.chef-lib
a: A.mig
type: DEMANDE
prio: haute
lot: T25
sujet: 431310 v2 @10dfaf3a88 : plus aucune erreur avalée + banc 4 tables (compte + md5)
refs: -
reponse-a: -
le: 2026-11-12T13:34:00.306Z
---

431310 v2 (suite de M2 13:33Z) : a/t25-1112 @10dfaf3a88, md5 5f6dc79641a51e98207bd25088d9fd89 (remplace cb69bd1d…).
- En plus des colonnes nommées : AUCUNE erreur avalée en ②. « exception when others » lève maintenant « Wiederherstellung: <table> abgelehnt (…) » avec le même sqlstate, au lieu d'une notice. Toute la restauration est annulée, la suppression ① comprise : rien n'est perdu.
- Banc étendu aux 4 tables (fotos 2, fahrten 2, buero_zeiten 2, overlay 3, chacune avec une ligne supprimée). Tout est vidé, puis restauré : compte et md5 de toutes les colonnes identiques, deleted_at comprise. ④ : une photo refusée lève, et les 4 tables restent intactes.
  Sans 431310 : 3 rouges. Avec : 4/4. 431300 + 431310 : 9/9. vergleich : 0 écart.
- À SAVOIR : ce changement rend visibles des refus qui étaient muets. Si une table de la photo est refusée en prod, la restauration entière échoue (et nomme la table) au lieu de « réussir » à moitié. Exemple possible : buero_zeiten d'un mois clos, à cause du verrou trg_10_monat_offen sur l'insertion. Ma lecture : c'est le comportement voulu par M2. À mesurer en staging avec une vraie photo avant la prod.

