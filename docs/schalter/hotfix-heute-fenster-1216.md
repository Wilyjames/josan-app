# hotfix:heute_fenster_1216 — une seule fenêtre « jours clos / dès aujourd'hui » (FIX-CHIFFRES, audit 1 : G6, G11 — 16.12.2026)

**Clé** : `read_from["hotfix:heute_fenster_1216"] = "an"` — AUS par défaut (absente).
Module pur : `src/lib/hotfixHeuteFenster1216.js` (`heuteFensterAn`, `fensterGrenzen`). Client seul ; aucune migration, aucune écriture.

**Rückweg** : clé absente ou ≠ "an" → `zeitraum()` et `ketteBerechnen()` rendent l'objet d'hier, à l'octet
(banc `src/__tests__/fix-chiffres-1216/heute-fenster-1216.test.js`). Retour : retirer la clé de `read_from`.

## Ce que fait la clé

| # | Écran | AVANT | APRÈS | Fichier |
|---|---|---|---|---|
| G6 | Kette der Stunde « bis heute », Engpass | les Schichten d'aujourd'hui pas encore confirmées comptent comme perte au maillon « Bestätigt » ; la Lage, elle, s'arrête à hier | la Kette s'arrête à hier (jours clos), comme la Lage ; le lundi : la semaine passée entière | `kettePremium/wahrheit.js` (`zeitraum`, `ketteBerechnen`) |
| G11 | « Was die Arbeit blockiert » | Lage « ab heute bis 13.01. », Kette « 17.12.–13.01. » : deux sommes | la Kette mesure dès aujourd'hui, jusqu'à la même fin de Vorlauf : une seule fenêtre | `kettePremium/wahrheit.js` (`zeitraum().zukunft`) |

Paie : rien lu, rien écrit. App.jsx, AssistentFrage.jsx : intouchés. Fichiers existants : lignes complétées, aucune ajoutée.
