# `ui:material_woche_verbrauch_1119` — Material : une ligne par article et Baustelle, bandeau de la semaine, consommation produite

Reprise 19.11.2026 (audit M6, oublis a/u-app3-c-1111 : df83823715 D7, 35cddcd124 material-4 et material-6). App.jsx seulement.

| | AUS (absente, autre valeur) = prod du 19.11 | AN (`"an"`) |
|---|---|---|
| D7 — MaterialLage | une ligne par jour planifié | une ligne par Material et Baustelle (la plus récente) |
| material-4 — onglet Woche | le bandeau « MATERIAL-AUSGANG ANNULLIERT » compte toutes les annulations | seulement celles de la semaine affichée (la cascade du Verlauf garde tout) |
| material-6 — verbrauch30 | la valeur portée par l'article (`a.verbrauch30`) | produite des mouvements « verbrauch » des 30 derniers jours |

Affichage seulement : aucune écriture. E1 (rappels onPlanMengeAendern) n'est PAS repris : MaterialAktionSheet envoie déjà le TOTAL (planMengeNachAusgabe) ; l'ajouter doublerait.
C7 (seedeDemoMaterial attendu / attrapé) est repris sans clé : démo seulement.
Banc : `src/__tests__/u-app3-c-1111/reprise-1119-schalter.test.js`.
Allumage : `update public.app_config set value = value || '{"ui:material_woche_verbrauch_1119":"an"}'::jsonb where key='read_from';` — retour : `value - 'ui:material_woche_verbrauch_1119'`.
