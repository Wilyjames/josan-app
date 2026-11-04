# AUDIT-STATE — Business-Audit 04.11.2026 (reprise)

- **Démarré** : 04.11.2026 02:20 Berlin. Coordination : session zen-hamilton (branche claude/zen-hamilton-oolu75).
- **Phase** : 1–5 en parallèle depuis 02:35 : G1 (D01 D02 D03 D19), G2 (D04–D07), G3 (D08–D11), G4 (D12 D13 D14 D15 D17 D18), G5 (D16 D20), G6 (back-end : migrations, tables, RLS, Edge Functions, perf base). Préparation de la semaine métier (simulation) en cours. Constats : scratchpad/audit-befunde/<groupe>.json.
- **COMMIT_EN_LIGNE** : `c13c34fc9` (hotfix/ma-plan-farbe) — staging = production = `index-CkGyJDSK.js`, `BUILD = "CkGyJDSK"` (mesuré 02:15 ; déployé par la coordination à 01:23, témoin deploy-zeuge).
- **BASE** : `zug5` (= c13c34fc9 + 9 lots serveur A, B, B2, C, G, H, H2, S1, S2 + fenêtre LN), suite complète en cours ; branche d'intégration `audit/integration-20261104` partie de `zug5`.
- **Lots** : fix/zug5-kollision (collision S1×C/S2 : 4 bancs rouges MA écritures) en cours ; lot/g2-spiegel repris.
- **Secrets** : JOSAN_STAGING_KONTEN absent → remplacé par les 30 comptes de campagne du harnais (`scripts/v10/lauf4/ecran/`, mot de passe `JOSAN_V10_KAMPAGNE_PASSWORT` présent). SUPABASE_ACCESS_TOKEN présent. VITE_SUPABASE_*_STAGING présents. Déploiement staging : wrangler opérationnel (déploiement 01:23 réussi).
- **Prochaine action** : suite zug5 verte → migrations train 5 sur STAGING seulement → `npm run deploy:staging` → phases 1–5 sur le nouveau staging.
