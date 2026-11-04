# RAPPORT — Business-Audit JOSAN du 04.11.2026

Synthèse pour le propriétaire. État arrêté au 04.11.2026 ~13:50 (Berlin), production = `ee62f61fb` (bundle `index-BhZfHict.js`, train 7).
Détail : `BEFUNDE.csv` / `BEFUNDE.json` (chaque constat et son statut), `ECARTS.md` (Soll/Ist par domaine), `MIGRATIONS.md`, `PLAN-LOTS.md`, `NETTOYAGE.md`, `DECISIONS.md`.

## 1. En bref
- **242 constats** sur 20 domaines + le back-end : S1 23 · S2 53 · S3 106 · S4 60.
- **180 corrigés et en production** (trains 5, 6 et 7, 04.11 12:20 → 13:42), **5 tranchés par tes décisions** (état actuel gardé), **1 proposition** non appliquée, **56 encore ouverts**.
- Des 23 S1, **20 sont corrigés**, 2 sont tes décisions (Q1, Q4), **1 reste ouvert** : AUD-BACK-G6-002 (RPC `plan_woche_schreiben` sans garde de colonnes ; la garde du trigger est déjà en production, la RPC suit dans le lot B).
- Les 56 ouverts : **37** sont dans `OFFEN.md` et en cours de correction par les lots A, B et C (lancés à 13:50) ; 2 de plus y sont rattachés (lot C) ; **4** ont leur correctif en production mais attendent une re-mesure ; **13** ne sont repris par aucun lot (voir §6) — à affecter.
- Aucune migration retenue : les 47 migrations du train 5/6 sont appliquées sur staging puis en production.

## 2. Périmètre
- 20 domaines du cahier des charges (D01 Comptes … D20 App Mitarbeiter) + back-end transverse (migrations, tables, RLS, Edge Functions, performance base).
- Staging (`AUDIT-` uniquement, hors semaine de formation SIM KW 46), 30 comptes de campagne (15 rôles + M01–M15, domaine `@josan-test.invalid`), base en lecture seule pour les contrôles.
- Point de départ : production = staging = `c13c34fc9` (bundle `index-CkGyJDSK.js`), base de travail `zug5` (= en ligne + 9 lots serveur prêts).

## 3. Méthode
- Six groupes en parallèle à partir de 02:35 : G1 (D01 D02 D03 D19), G2 (D04–D07), G3 (D09–D11) et G3b (D08 + Kraftstoff), G4 (D12 D13 D14 D15 D17 D18), G5 (D16 D20), G6 (back-end).
- Inventaire des écrans dans le DOM réel par profil (`ECRANS.csv`, 836 lignes), gestes d'écriture vérifiés écran → rechargement → base → propagation → annulation, recalcul indépendant des valeurs dérivées (paie, logement, Kraftstoff, LN), mesures de lenteur (`PERF.csv`, 540 mesures, avant correction).
- Back-end : parité des 120+ miroirs KV (`kvs_*_paritaet`), `pg_stat_statements`, RLS par rôle, CORS et droits des Edge Functions, migrations dépôt ↔ staging ↔ production.
- Phase 6 : 14 lots de correction + collision du train 5, fusionnés dans `audit/integration-20261104`, suite complète (107 lots, 4254 fichiers) puis 47 rouges corrigés, `test:db` 825/825, `audit-rls` OK, contrôle écran staging avant chaque mise en production.

## 4. Chiffres

| Gravité | Total | Corrigés | Décision | Proposition | Ouverts |
|---|---|---|---|---|---|
| S1 | 23 | 20 | 2 | 0 | 1 |
| S2 | 53 | 36 | 2 | 0 | 15 |
| S3 | 106 | 76 | 1 | 1 | 28 |
| S4 | 60 | 48 | 0 | 0 | 12 |
| **Total** | **242** | **180** | **5** | **1** | **56** |

| Groupe | Constats | Corrigés | Ouverts | Autres |
|---|---|---|---|---|
| G1 (D01 D02 D03 D19) | 35 | 28 | 7 | — |
| G2 (D04–D07) | 37 | 26 | 11 | — |
| G3 (D09–D11) | 24 | 18 | 6 | — |
| G3b (D08 + Kraftstoff) | 33 | 26 | 5 | 2 décisions |
| G4 (D12–D15, D17, D18) | 52 | 37 | 13 | 2 décisions |
| G5 (D16 D20) | 25 | 22 | 2 | 1 décision |
| G6 (back-end) | 36 | 23 | 12 | 1 proposition |

Mesures avant/après connues :
- Boot (banc PGlite) : app MA 38 → 23 requêtes au repos, master 56 → 26.
- Écritures miroir (lot g2-spiegel) : ×1,3 à ×7,2 plus rapides (conf2 382 → 141 ms), parité ancien/nouveau 0 écart sur 1700 pas.
- Les mesures écran « après » sur staging restent à refaire (m09/m10 à froid) ; `PERF.csv` ne contient que l'« avant ».

## 5. Ce qui est en production, et quand (04.11.2026)

| Heure | Train | Contenu | Bundle |
|---|---|---|---|
| 01:23 | départ | hotfix/ma-plan-farbe `c13c34fc9` | `index-CkGyJDSK.js` |
| ~12:20 | **train 5** | zug5 + collision + 14 lots d'audit + décisions QCM + rouges corrigés (`d5ee9978c`) ; 44 migrations staging puis prod ; 7 Edge Functions (admin-accounts, assistent-ki, backfill, kartenlink, konfig, notify, push-dispatch) | `index-RMSZ7Uir.js` |
| ~12:50 | **train 6** | claude/serene-cray (`e02b08f8d` + `0b8f9ed8b`) ; migration 20261104100500 (assistant IA pour les MA, Q5) ; rattrapage AUD-BACK-G6-003 | `index-Czu2skMf.js` |
| 13:04 | interrupteurs | 20261103171300 (Nachzug blob Dokumente, cron 1/min) et 20261103180290 (S1 : lecture MA en liste blanche, écriture Dispo par matrice) — staging contrôlé d'abord | — |
| 13:42 | **train 7** | barre du haut téléphone, pied de navigation, `versionsWache` (`ee62f61fb`) | `index-BhZfHict.js` |

Rattrapages de données exécutés (sauvegarde d'abord, à sec puis réel, staging puis prod) :
- Q14c LNW doubles : staging 448 archivés, prod 50 ; retour arrière `audit_q14c_lnw_rueckweg`.
- AUD-BACK-G6-001 `audit_g6_funktionen_aus_spur` : staging 117 fiches remises, prod 0 candidat.
- AUD-BACK-G6-003 attribution des lignes de plan : staging 58/20, prod 37/38 ; sauvegarde `audit_g6_nz_sicherung_20261104`.
- Q12 purge `be_schluss_photo_kopie` (6 mois, cron mensuel) : staging seulement, première suppression possible le 03.04.2027.

Retour arrière client : redéployer `c13c34fc9` (bundle `index-CkGyJDSK.js`). Retour arrière S1 et blob : voir `AUDIT-STATE.md` (13:05) et l'en-tête ROLLBACK de chaque migration.

## 6. Ce qui reste
- **Lots A, B, C en cours** (depuis `ee62f61fb`, 13:50) : 39 constats, voir `PLAN-LOTS.md` et `OFFEN.md`. Ensuite : fusion, suite reprenable, train 8 staging puis prod.
- **À re-mesurer** (correctif déjà en production) : AUD-D03-G1-005 (Dokumente & Befähigungen), AUD-D19-G1-001 (Verlauf), AUD-D19-G1-011 (démarrage Dispo), AUD-BACK-G6-019 (RPC lentes).
- **Repris par aucun lot** (13, à affecter à un lot) : AUD-D19-G1-002 (Diagnose 7–21 s, S2), AUD-D02-G1-003, AUD-D12-006, AUD-D15-005 (question : le QM voit la Diagnose), AUD-D19-G1-013, AUD-BACK-G6-007 (21 erreurs miroir `kaskade_journal`), AUD-BACK-G6-009, AUD-BACK-G6-021, AUD-BACK-G6-023, AUD-BACK-G6-029 (`verify_jwt=false` sur admin-accounts), AUD-D04-G2-007, AUD-D17-007, AUD-D19-G1-010.
- **Proposition non appliquée** : AUD-BACK-G6-022 (retirer des tables de la publication Realtime, `supabase/vorschlaege/20261104030500`) ; 20261103180395 (idle timeout) reste aussi dans `supabase/vorschlaege/`.
- **À surveiller** : parité `stammdaten` staging `abweichend = 120` (prod 0) après le rattrapage G6-001 (lot B l'explique).
- **Nettoyage staging** : objets `AUDIT-` et `dok-oc2oel9`, voir `NETTOYAGE.md`.
- Hors train : gate-sweep `hilfsFunktionen` (j > i → j >= i) révèle 3 rouges réels (nachfassen D1, lehreSchreiben I1, akten.setzen D1) → lot C.

## 7. Décisions prises
Détail et règle appliquée : `DECISIONS.md`.
- **Seule (coordination)** : base = `zug5` ; comptes de campagne à la place de `JOSAN_STAGING_KONTEN` ; semaine métier aux vraies dates ; écran « Konto umhängen » plutôt qu'une écriture en base ; archivage des vieux projets SIM par mention + Papierkorb ; interrupteurs seulement après observation staging.
- **Par toi (QCM ~06:10 et précisions)** : production dès que tout est vert (révoque « jamais la nuit ») ; Q1 Wortlaut 45 gardé ; Q2 compter le versé (196 €) ; Q3 jours bornes incluses ; Q4 Zuschläge sur Grundlohn + Funktionszusatz ; Q5 assistant IA pour les MA ; Q6 « Meine Unterschriften » ; Q7 REVOKE sur 11 tables mortes ; Q8 mot de passe de campagne changé ; Q11 Nachtrag entscheiden réservé à Master et Chefin ; Q12 purge staging gardée ; Q13a/b/c Kraftstoff (seconde Freigabe avec motif, avertissement sans véhicule, Tankbeleg obligatoire) ; Q14a signature du brouillon complet ; Q14b classique « geprüft » = à prüfen ; Q14c archivage des LNW doubles ; Q14d tables LN/Kraftstoff déclarées inutilisées ; rattrapage G6-003 « lance et corrige tout » ; interrupteurs « active aussi en prod ».
- Branches de proposition **non fusionnées** (tes décisions les écartent) : `audit/vorschlag-g4a-leerstand` (Q1), `audit/vorschlag-d16-zuschlag-basis` (Q4) ; `audit/vorschlag-g4a-tote-tabellen` est remplacée par la migration Q7.

## 8. Prochaine mise en production (train 8)
Après fusion des lots A/B/C et suite verte : migrations du lot B dans l'ordre (staging, contrôle, prod), puis `TZ=Europe/Berlin npm run deploy:beide`. Ordre détaillé : `MISE-EN-PRODUCTION.md`.
