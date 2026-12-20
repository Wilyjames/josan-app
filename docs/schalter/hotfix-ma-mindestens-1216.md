# hotfix:ma_mindestens_1216 — « mind. N » quand une lecture manque (FIX-CHIFFRES, audit 1 : G15, G16 — 16.12.2026)

**Clé** : `read_from["hotfix:ma_mindestens_1216"] = "an"` — AUS par défaut (absente).
Module pur : `src/lib/hotfixMaMindestens1216.js` (`maMindestensAn`, `maGefallen`, `mindWert`). Client seul ; aucune migration.

**Rückweg** : clé absente ou ≠ "an" → le rendu d'hier, à l'octet (banc `src/__tests__/fix-chiffres-1216/ma-mindestens-1216.test.jsx`).
Retour : retirer la clé de `read_from`.

## Ce que fait la clé

| # | Écran | AVANT | APRÈS | Fichier |
|---|---|---|---|---|
| G15 | Mein Zwilling (Mitarbeiter), pastilles | une source tombée disparaît (filtre du Mitarbeiter) et la pastille dit « 0 bei dir » | « mind. 0 bei dir » / « mind. N beim Büro » ; un refus voulu (42501, « nicht freigegeben ») ne compte pas comme une panne ; en cours de lecture : « wird gelesen » (inchangé) | `zwillingMa/ZwillingMaAnsicht.jsx` |
| G16 | Mein Zwilling (Fokus), tuiles | seule « Offen » dit « mind. N » quand une lecture manque | « Überfällig », « Heute fällig », « Diese Woche » aussi | `tagesbericht/components/MeinZwillingFokus.jsx` |

Note : clé AN, « Offen » suit aussi `mindWert` (même règle que ses voisines, même sans `hotfix:chiffres_zwilling_1215`).
Paie : rien lu, rien écrit. App.jsx, AssistentFrage.jsx : intouchés. Fichiers existants : lignes complétées, aucune ajoutée.
