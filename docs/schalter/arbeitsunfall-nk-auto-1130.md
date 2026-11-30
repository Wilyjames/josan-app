# `arbeitsunfall:nk_auto_1130` — un Arbeitsunfall grave ouvre sa Nichtkonformität

**Lot** audit L6 vague 2 (30.11.2026) · branche `m3/lot-l6-v2` · `src/modules/arbeitsunfall/nkAuto.js` (appelé par `Verbandbuch.jsx`)
**État livré** ÉTEINT (clé absente). Utile avec `arbeitsunfall:bearbeitung_1130 = an` (le geste qui la déclenche).

| | AUS | AN |
|---|---|---|
| Après un traitement réussi au Verbandbuch | rien | si l'accident a entraîné une Arbeitsunfähigkeit ou une BG-Unfallanzeige `erstattet` : une Nichtkonformität `herkunft: ereignis`, `ref: arbeitsunfall:<id>`, objet = la Baustelle, titre « Arbeitsunfall — Ursache klären » ; un même accident n'ouvre qu'un dossier |

Rien de médical ni de personnel dans le dossier (ni nom, ni Hergang, ni Körperteil, ni le mot AU) : la Baustelle, le jour et la référence. Un refus du registre (droit, doublon) est avalé ; le traitement du Verbandbuch ne dépend jamais de cette suite.

**Allumer** : `update public.app_config set value = value || '{"arbeitsunfall:nk_auto_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/audit-l6/l6-v2-unfall-nk-auto.test.js`.
