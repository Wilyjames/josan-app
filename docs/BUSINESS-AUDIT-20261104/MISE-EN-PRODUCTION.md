# Mise en production — train 5 + Business-Audit (04.11.2026)

Base : audit/integration-20261104 = cad1971b0 (zug5 + collision + 14 lots audit + décisions QCM + rouges corrigés).
Staging et prod sont toutes deux à 20261103160400 (lu en lecture seule 08:25).

## Ordre (staging, contrôle écran, puis prod à l'identique)
1. Suite complète verte (+ rerun des 9 fichiers changés f418→cad1971b0), test:db, audit-rls.
2. Migrations dans l'ordre des versions, 20261103170000 → 20261104100300, SAUF :
   - 20261103171300, 20261103180290 (interrupteurs) : après observation staging ;
   - 20261104100500 (e22_12 EIN, Q5) : après déploiement Edge assistent-ki.
   - 20261104070000 (Nachtrag-Garde + Papierkorb) AVANT le client.
3. Edge Functions : admin-accounts (trace serveur, sammel, kontoUmhaengen), assistent-ki (Q5), backfill, konfig, notify, kartenlink, push-dispatch (g6), + celles de S2.
4. Client : `TZ=Europe/Berlin npm run deploy:staging` puis contrôle écran ; prod : `deploy:beide`.
5. Après : 20261104100500 (staging, observation, prod) ; nur-staging/20261104030800 (Q12, staging seulement) ; Q14c `audit_q14c_lnw_aufraeumen('state:dokumente')` à sec puis réel (staging puis prod) ; rattrapages g6 à sec (audit_g6_funktionen_aus_spur, audit_g6_planzeilen_ma_nachziehen) ; manifest `node scripts/db-manifest.mjs produktion --schreiben`.
6. Nettoyage staging : dok-oc2oel9 archivé à l'écran (motif « AUDIT-G3B : dépôt de test »), objets AUDIT-*.

## Rollback
Client : redéployer c13c34fc9 (bundle index-CkGyJDSK.js). Migrations : en-têtes ROLLBACK de chaque fichier.

## État au 04.11.2026 13:50 (après les trains 5, 6 et 7)
- Train 5 en production ~12:20 (`index-RMSZ7Uir.js`), train 6 ~12:50 (`index-Czu2skMf.js`), interrupteurs 171300/180290 à 13:04, train 7 à 13:42 (`index-BhZfHict.js`, `ee62f61fb`).
- Les 47 migrations 20261103170000 → 20261104100500 sont appliquées staging puis prod ; plus aucune n'est retenue (détail : `MIGRATIONS.md`).
- Étapes 5 et 6 ci-dessus : faites, sauf le nettoyage staging (`NETTOYAGE.md` : `dok-oc2oel9` et objets `AUDIT-` encore présents).
- Prochain train (8) : lots A/B/C (`PLAN-LOTS.md` §3), même ordre — suite verte, migrations staging → contrôle écran → prod, puis `TZ=Europe/Berlin npm run deploy:beide`.
