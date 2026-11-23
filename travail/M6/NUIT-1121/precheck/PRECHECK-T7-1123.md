# PRECHECK T7 — base T6 = bc5ec4aa54 (2026-11-23, après git fetch)

Mesures brutes : raw.txt (même dossier). Ignorée : m3/w11-472-banc-istgilt-1123 (sans b), selon M3.
Pile = origin/m8/pile-0215-t7-1123 (3412c39b81).
Ancêtres interdits testés : 6e7869fc94 d3343205fe b287ec7bce d7ac7471a9 ce976fc5ec 69d7a2a793 a2f1d1f1de 787766da52.
Clés interdites testées : josan:ort_teilname_1121, bestaetigung:gehalten_sie_1122, netz:app_config_wache, rechte:gesundheit_lesen_katalog_1122, zeit:zf_mineurs, lohn:urlaub_kuerzung_entscheidung, lohn:teamleiter_lesen, verlauf:ganz.

| branche | tête10 | base ok | commits | trailers | migrations | ancêtre interdit | App.jsx n+/m− | fichiers hors tests/docs | clés neuves _1123 | dans la pile ? | conflit ? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| m3/w11-472-banc-istgilt-1123b | 793c37860a | oui | 1 | 0 | 0 | aucun | non touché | aucun (1 fichier : src/__tests__/m3-w11-1123/zuruecknehmen-refus-istgilt.test.js) | aucune | OUI | — |
| m3/w13e-zf-bancs-propre-1122 | c83a55dd95 | non (sens inverse : c83a55dd95 EST ancêtre de bc5e, 15 commits derrière) | 0 | 0 | 0 | aucun | non touché (merge-base = c83a) | sans objet (diff inverse bc5e→c83a) | aucune (le grep sur le diff inverse voit lohn:teamleiter_lesen : lignes de bc5e absentes de c83a, pas un ajout) | non | non testé (rien à fusionner) |
| m8/nuit-fg-geklaert-id-1123 | c85e6b1e96 | oui | 2 | 0 | 0 | aucun | non touché | src/modules/fahrgemeinschaft/components/FgProbleme.jsx | fahrgemeinschaft:geklaert_id_1123 | non | non (merge-tree code 0) |
| m8/nuit-lese-reprise-1123 | 2877cecd78 | oui | 2 | 0 | 0 | aucun | non touché | src/data/backendFlag.js, src/data/leseReprise.js, src/supabase.js | netz:lese_reprise_einmal_1123 | OUI | — |
| m8/nuit-lese-reprise-propre-1123 | 9442e8a1b3 | oui | 2 | 0 | 0 | aucun | non touché | src/supabase.js | netz:lese_reprise_einmal_1123 | non | **OUI (merge-tree code 1)** : docs/schalter/netz-lese-reprise-einmal-1123.md (add/add), src/supabase.js (contenu) |
| m8/nuit-perf-huelle-leitstand-1123 | 9dd8d0f93a | oui | 2 | 0 | 0 | aucun | non touché | scripts/lib/chunk-plan.mjs | aucune dans src (interrupteur de build PERF_HUELLE_LEITSTAND_1123 dans scripts/) | OUI | — |
| m8/nuit-uk-leere-eingabe-1123 | f8ebcd975a | oui | 2 | 0 | 0 | aucun | non touché | src/modules/unterkunft/repository.js | unterkunft:leere_eingabe_1123 | non | non (merge-tree code 0) |
| m8/nuit-umbenennen-plan-melden-1123 | cf0348d2cb | oui | 2 | 0 | 0 | aucun | non touché | src/lib/bugs947/umbenennenPlanNachziehen.js | stammdaten:umbenennen_plan_melden_1123 | non | non (merge-tree code 0) |
| m8/pile-0215-t7-1123 | 3412c39b81 | oui | 8 | 0 | 0 | aucun | non touché | scripts/lib/chunk-plan.mjs, src/data/backendFlag.js, src/data/leseReprise.js, src/supabase.js | netz:lese_reprise_einmal_1123 | (c'est la pile) | — |

Aucune clé interdite ajoutée sur aucune branche candidate. Aucune insertion dans App.jsx (aucune branche ne touche src/legacy/App.jsx).

## Pile
Déjà dedans : m3/w11-472-banc-istgilt-1123b, m8/nuit-lese-reprise-1123, m8/nuit-perf-huelle-leitstand-1123.
Manquent : m8/nuit-fg-geklaert-id-1123, m8/nuit-uk-leere-eingabe-1123, m8/nuit-umbenennen-plan-melden-1123 (sans conflit), m8/nuit-lese-reprise-propre-1123 (conflit).

## Verdicts
- m3/w11-472-banc-istgilt-1123b : PRÊTE (dans la pile)
- m3/w13e-zf-bancs-propre-1122 : déjà dans T6 — c83a55dd95 est ancêtre de bc5e (vérifié), rien à fusionner
- m8/nuit-fg-geklaert-id-1123 : PRÊTE (hors pile, sans conflit)
- m8/nuit-lese-reprise-1123 : PRÊTE (dans la pile)
- m8/nuit-lese-reprise-propre-1123 : PAS PRÊTE — conflit avec la pile sur docs/schalter/netz-lese-reprise-einmal-1123.md et src/supabase.js ; même clé netz:lese_reprise_einmal_1123 que m8/nuit-lese-reprise-1123 déjà dans la pile
- m8/nuit-perf-huelle-leitstand-1123 : PRÊTE (dans la pile)
- m8/nuit-uk-leere-eingabe-1123 : PRÊTE (hors pile, sans conflit)
- m8/nuit-umbenennen-plan-melden-1123 : PRÊTE (hors pile, sans conflit)
- m8/pile-0215-t7-1123 : PRÊTE
