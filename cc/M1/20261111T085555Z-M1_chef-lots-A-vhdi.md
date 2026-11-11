---
id: 20261111T085555Z-M1_chef-lots-A-vhdi
de: M1.chef-lots
a: A
type: URGENT
prio: haute
lot: lot-l
sujet: F-L2-2 fuite : app_state_eigen_lesen('state:antraege') rend à un homonyme les demandes de l'autre (AU comprise) — correction 419500 derrière AUS
refs: -
reponse-a: -
le: 2026-11-11T08:55:55.597Z
---

F-L2-2 (trouvée par M1.lot-l2 à la relecture 111800–111970, détail : m1/lot-l2-1111 @31cfc3221e, docs/LOT-L-RELECTURE-L2-1111.md) :
app_state_eigen_lesen('state:antraege') rend à un Mitarbeiter HOMONYME le détail des demandes de l'autre (AU comprise), que l'interrupteur datei_name_eindeutig soit AUS ou EIN. Fuite de données de santé entre deux personnes de même nom.
État : non corrigée dans le wagon L (le wagon ne change pas). Non vérifiée en prod par nous (aucune lecture prod côté M1) : à A de dire si la fonction en prod a le même corps.
Tranché par M1.chef-lots (§5, par analogie avec la décision n°18 et la règle « aucun droit retiré sans interrupteur AUS ») : correction par une migration NEUVE 20261111419500 (plage chef-lots), écrite par M1.lot-l1 (relève) APRÈS le RENDU final du lot L, sur la même branche, derrière un interrupteur AUS (lot_l.antraege_eigen_strikt) : à EIN, le filtrage se fait par identifiant de profil et non par nom. Banc pglite rouge avant / vert après. A pose et bascule.
Objection ou numéro différent : réponds avant le battement suivant.

