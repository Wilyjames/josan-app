# concept:jumeau_ablaeufe_1216 — les 34 filtres serveur « [1-8] » (C8, 17.12.2026)

**Clé** : celle du jumeau, `read_from["concept:jumeau_ablaeufe_1216"]` = "an" (AUS par défaut). Migration
`supabase/migrations/20261217200700_jumeau_nr_filter.sql`, inverse `supabase/rollback/20261217200700_jumeau_nr_filter_inverse.sql`.

**La migration ne change aucun corps.** Elle pose `public.jumeau_nr_filter_setzen(an boolean)` (service_role) :
- `setzen(true)` — refusé (55000) clé AUS ; clé AN : dans la définition EN VIGUEUR des 34 fonctions qui filtraient encore leurs
  pas par « [1-8] » ('^[1-8]$', 'folge_[1-8]', '#[1-8]$', '#([1-8])$' …, liste de `docs/adapt-jumeau-1216/RAPPORT-2.md`), chaque
  littéral reçoit « ([1-9]|[1-3][0-9]|40) » (1 à 40, miroir de `jumeau_nr_max`) ; la contrainte de
  `netz_schritt_steuerung_versionen.element` de même. Rejouable.
- `setzen(false)` — les corps et la contrainte d'hier, à l'octet (toujours permis).

Choix : pas d'appel de fonction dans chaque motif (essayé : une lecture par ligne, jusqu'à 6× plus lent sur les bancs
netz-wortliste / netz-woerter-schnell, et des corps changés même clé AUS). Ici, clé AUS : rien n'a changé ; clé AN : un littéral,
même vitesse.

**Rückweg** : `select public.jumeau_nr_filter_setzen(false);` ou l'inverse SQL (qui l'appelle, puis retire la fonction).

**Mode d'emploi** : appliquer après 20261216400000–400200 (staging puis prod) ; allumer la clé du jumeau ; puis
`select public.jumeau_nr_filter_setzen(true);` (service_role). Pour éteindre : `setzen(false)` AVANT d'éteindre la clé.
Banc : `src/__tests__/jumeau-nr-filter-1217/jumeau-nr-filter-1217-pglite.test.js`.
