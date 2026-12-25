# zwilling:drei_plaene_stadt_1225 — Neue Baustelle in der Stadt: Plan A, B oder C (ZWILLING-SMART-4, 25.12.2026)

**Clé** : `read_from["zwilling:drei_plaene_stadt_1225"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD l'allume.
Module : `src/modules/zielPlan1224/stadt/`. Demande `zwilling:ziel_drei_plaene_1224` allumée (la page des trois plans). Conseil : an, avec la page de la ville qui porte `drei-plaene.js`.

**Retour / Rückweg** : « aus » ou absente → pas de bouton dans la ville, rien n'est chargé. SQL : `update public.app_config set value = value - 'zwilling:drei_plaene_stadt_1225' where key = 'read_from';`

## Ce que la clé AN change

- Dans la ville, à « Wochenziel », un bouton « Neue Baustelle: Plan A, B oder C ». L'app ouvre alors sa page « Ein Ziel, drei Pläne » au-dessus de la ville : le même calcul, un « Ja », un « Rückgängig ».
- Fermer après l'écriture garde le « Rückgängig » : le même bouton rouvre la feuille au même endroit.

## Ce que la clé ne change pas

Les droits (voir : le droit de la ville ; écrire : le droit du plan, relu par le serveur), le calcul, les portes d'écriture.
Essai : `src/modules/zielPlan1224/__tests__/stadt-1225.test.js`.
