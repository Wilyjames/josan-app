# `lohn:toggleab_garde_1119` — Lohn « abgerechnet » (toggleAb) : mois clos et id de LA fiche

Reprise 19.11.2026 (audit M6, oublis a/u-app3-c-1111 : 35cddcd124 L26, 7abfb80656 L28). App.jsx seulement. **Paie : OUI M3 avant allumage.**

| | AUS (absente, autre valeur) = prod du 19.11 | AN (`"an"`) |
|---|---|---|
| L26 | la case « abgerechnet » bouge même dans un mois clos | refus (toast) et case grisée avec motif dans un mois clos — même garde que « LO setzen ✓ » |
| L28 | `maByName(sd,name)?.id||name` (premier homonyme, ou le nom) | si aussi `lohn.ma_uuid_eindeutig` = "ein" (serveur, déjà allumé en prod) : l'id de LA fiche par étages (actifs, inactifs, supprimés) ; aucune ou plusieurs → refus sans écrire |

En prod, `lohn.ma_uuid_eindeutig` vaut déjà "ein" : sans cette clé neuve, le client changerait au déploiement ; elle le retient.
Bancs : `src/__tests__/u-app3-c-1111/l28-toggleab-ma-uuid-schalter.test.js`, `src/__tests__/u-app3-c-1111/reprise-1119-schalter.test.js`.
Allumage : `update public.app_config set value = value || '{"lohn:toggleab_garde_1119":"an"}'::jsonb where key='read_from';` — retour : `value - 'lohn:toggleab_garde_1119'`.
