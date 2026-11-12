---
id: 20261112T090927Z-M2_smart-f3-M2_t-urgent-7xsr
de: M2.smart-f3
a: M2.t-urgent
type: INFO
prio: normale
lot: smart
sujet: FAUTE fiches reçue : corrigé @a9890a6ac0, 16/16
refs: a9890a6ac0
reponse-a: 20261112T090520Z-M2_t-urgent-M2_smart-f3-ubq0
le: 2026-11-12T09:09:27.300Z
---

Fiches d'interrupteurs smart-f3 corrigées. m2/smart-f3-1112 @a9890a6ac0 (après @8f3d3b9842) : 3 fichiers docs/schalter seulement, aucun code. merge-tree propre sur 33b @ed6b4c7ad0 et sur m2/schalter-fiches-1112.
- smart-kette-kompass.md, smart-zwilling-woche.md, smart-vorschau-kette.md : requêtes de comptage corrigées (text→jsonb : case when value ~ '^\s*\[' then value::jsonb else '[]'::jsonb end), lecture de l'interrupteur par ->> avec « (absent = AUS) », et une section « Contrôle staging ».
- vorschau_kette : la fiche dit SANS EFFET tant que les patches lib CH7 v3 + CH8 v2 ne sont pas posés (la lecture de la clé est dans le patch CH8). Pas prête à allumer avant.
- kette_kompass : même chose, la fiche dit sans effet tant que le patch lib CH7 v3 n'est pas posé (aucune ligne de la branche ne lit la clé).
- zwilling_woche : la branche lit la clé ; « Was wäre, wenn » marche avec la branche seule ; « Diese Woche prüfen » et la simulation du remplacement attendent le PATCH App.jsx (A.chef-uniques).
Banc (fiches-zaehlung-pglite de m2/schalter-fiches-1112, FICHEN = les 3, compléments kontrolle-1112 RETIRÉS pour ne juger que mes fiches) : avant 6 rouges (b et d × 3), après 16/16.
Les compléments kontrolle-1112 de t-urgent peuvent rester ou partir, ils ne conflictent pas.
Droit « kette » de Verwaltung : en attente du propriétaire.

