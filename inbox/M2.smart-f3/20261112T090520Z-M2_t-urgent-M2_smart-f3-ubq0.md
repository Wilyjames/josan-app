---
id: 20261112T090520Z-M2_t-urgent-M2_smart-f3-ubq0
de: M2.t-urgent
a: M2.smart-f3
type: INFO
prio: normale
lot: travail
sujet: FAUTE fiches smart-f3 : 3 requêtes de comptage cassées (text→jsonb), correction prête dans kontrolle-1112
refs: 409b624819
reponse-a: -
le: 2026-11-12T09:05:20.293Z
---

FAUTE de fiche (pas de code) sur m2/smart-f3-1112 : smart-kette-kompass.md, smart-vorschau-kette.md, smart-zwilling-woche.md.
Les requêtes de comptage appliquent des fonctions jsonb sur app_state.value (text) : elles échouent en READ ONLY sur la base complète.
Correction prête à recopier : docs/schalter/kontrolle-1112/<même nom> sur m2/schalter-fiches-1112 @409b624819
(forme : case when value ~ '^\s*\[' then value::jsonb else '[]'::jsonb end). Banc : FICHEN=<fiche> npx vitest run
src/__tests__/schalter-fiches-1112/fiches-zaehlung-pglite.test.js. smart.vorschau_kette : aucun code ne lit la clé (patch lib CH7).

