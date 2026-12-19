# concept:v2_audit_10_4_suite_1219 — V2 · « Heute zuerst », suite de l'audit §10.4 (compte 2, lot I112)

**Clé** : `read_from["concept:v2_audit_10_4_suite_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/audit104/suite.js` (`v2Audit104SuiteAn`).
**Empfehlung: an** — rien n'est écrit, envoyé ni affecté : la clé ne change que le contenu du bloc en lecture « Heute zuerst » (clé `concept:v2_audit_10_4_1219`), au-dessus du bloc V2-MZ.
Elle n'agit qu'avec `concept:v2_audit_10_4_1219` et `concept:v2_ecran_mz_1217` allumées (sinon le bloc n'existe pas).

**Rückweg** : clé absente ou ≠ "an" → `HeuteZuerst.jsx` rend le bloc du compte 1 (#104 + RACCORD) **à l'octet**, verdicts demandés avec les mêmes options (banc `src/modules/v2/audit104/__tests__/audit-10-4-suite.test.jsx`) : app identique. En base : rien n'est écrit, aucune migration (`audit104/` n'appelle ni supabase ni rpc) — rien ne reste.

**Profil** : jedes Büro-Profil mit der Ansicht „mein_zwilling“ (wie `concept:v2_ecran_mz_1217`); jedes sieht nur sein Tagesziel und seine eigenen Schritte, Aufträge und Aktionen — nur lesend; Rolle und Vertretung zeigt V2-MZ.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La paie n'est pas lue (cliquet `keine-paie` .jsx vert pour `audit104/`) ; aucun projet, Auftrag, Nachtrag ni Angebot n'est créé ou automatisé.

## Ce que la clé ouvre (remarques COORD 1 du 18.12 23:00, relecture B-A1)
- **R1** pas de doublon : le bloc ne garde que l'objectif du jour (E-1) et les trois en tête (E-2) ; rôle, Vertretung et ligne §10.2 (phrase, liste commune, bouton « Meine Aufgaben öffnen » / « Erneut prüfen ») sont ceux de V2-MZ, juste en dessous.
- **R2** source non lue (Dossiers, Schritte, Aufträge) → « Eigene Aufgaben: nicht gelesen (…) » et « Weitere: nicht gelesen », jamais un compte (concept 10.2 l. 768, 10.4 « Lecture incomplète »).
- **R3** verdicts demandés avec `heuteWoche: warumAn()`, comme `V2MeinZwilling` (Lot C·E) : les trois en tête résument la liste affichée dessous.
- **B-A1** `mitFristTag` : l'échéance `frist` (minute) d'une action V2 devient `datum` (jour de Berlin) que `erster.js` lit ; sinon toute action V2 non urgente est triée « sans échéance ».

## Valeurs par défaut posées (§2bis) et leur source
Aucune valeur à poser : mêmes règles que `concept:v2_audit_10_4_1219` (fiche `concept-v2-audit-10-4-1219.md`) ; jour de Berlin = `tagVon` (`src/modules/v2/kern/index.js`).

## Signal
Aucun signal créé.
