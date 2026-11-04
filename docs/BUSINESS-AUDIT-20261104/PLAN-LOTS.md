# PLAN-LOTS — lots de correction de la phase 6 (Business-Audit 04.11.2026)

Branche d'intégration : `audit/integration-20261104` (partie de `zug5`), aujourd'hui `ee62f61fb` = production (train 7).
Règles communes : `BRIEF-COMMUN.md` + `BRIEF-LOT.md` (scratchpad audit-befunde) — invariants de lignes (App.jsx 22520, styles.js 21440, roles.js 1901, MaDokument.jsx 514, DokumentAnsicht.jsx 1824), un seul jeton App.jsx à la fois, aucun droit ôté à un écran qui l'utilise, rien sur staging/prod depuis un lot, tests un fichier à la fois.
La colonne « constats cités » liste les constats dont un commit de correction est arrivé par ce lot (un constat peut être couvert par plusieurs lots) ; statut final dans `BEFUNDE.csv`.

## 1. Lots fusionnés, publiés et en production

Vérification : suite complète + `test:db` 825/825 + `audit-rls` OK au train 5 ; contrôle écran staging avant la prod (Master + m01 : QM, Assistenz/Lage, Mein Konto, Leistungsnachweise, Profil MA — 0 erreur JS, 0 réponse ≥ 400). Re-test écran constat par constat : non fait pour tous (voir les re-mesures dans `RAPPORT.md` §6).

| Branche | Périmètre | Fusion (commit, heure) | Fichiers / migrations | Statut | Constats cités |
|---|---|---|---|---|---|
| `audit/lot-d20-ma` | D20 app MA (G5) | eb999df0c (03:58) | src/modules MA, chat, hors ligne | fusionné · publié staging puis prod (train 5) | AUD-D20-G5-002, AUD-D20-G5-004, AUD-D20-G5-005, AUD-D20-G5-007 |
| `audit/lot-g1` | D01 D02 D03 D19 (G1) | ae6d3b0c9 (~04:00) | supabase/functions/admin-accounts, verwaltung, diagnose, smart, glocke | fusionné · publié staging puis prod (train 5) | AUD-D01-G1-004, AUD-D01-G1-005, AUD-D01-G1-006, AUD-D01-G1-007, AUD-D01-G1-009, AUD-D01-G1-010, AUD-D01-G1-011, AUD-D02-G1-001, AUD-D03-G1-001, AUD-D03-G1-002, AUD-D03-G1-003, AUD-D03-G1-004, AUD-D19-G1-003, AUD-D19-G1-004, AUD-D19-G1-005, AUD-D19-G1-006, AUD-D19-G1-007, AUD-D19-G1-008, AUD-D19-G1-009, AUD-D19-G1-012, AUD-D19-G1-014, AUD-D19-G1-015 |
| `audit/lot-d16-lohn` | D16 Lohn (G5) — jeton App.jsx zone Lohn | 0e83d82b4 (~04:00) | LohnBereich, Abzüge, Nachweis, lohn/* | fusionné · publié staging puis prod (train 5) | AUD-D02-G1-002, AUD-D04-G2-006, AUD-D16-G5-001, AUD-D16-G5-002, AUD-D16-G5-003, AUD-D16-G5-004, AUD-D16-G5-005, AUD-D16-G5-006, AUD-D16-G5-007, AUD-D16-G5-008, AUD-D16-G5-009, AUD-D16-G5-010, AUD-D16-G5-011, AUD-D16-G5-012, AUD-D16-G5-013, AUD-D16-G5-014, AUD-D16-G5-015, AUD-D16-G5-016, AUD-D20-G5-006 |
| `audit/lot-g2` | D04–D07 (G2) | 0739adf9f (04:30) | abwesenheit, bestaetigung, einsatzsteuerung, App.jsx zones 6436/6445/13553/20585 ; migration 20261104080000 | fusionné · publié staging puis prod (train 5) | AUD-D04-G2-005, AUD-D04-G2-009, AUD-D05-G2-001, AUD-D05-G2-002, AUD-D05-G2-003, AUD-D05-G2-004, AUD-D05-G2-005, AUD-D05-G2-007, AUD-D05-G2-008, AUD-D06-G2-001, AUD-D06-G2-002, AUD-D06-G2-003, AUD-D06-G2-004, AUD-D06-G2-007, AUD-D06-G2-008, AUD-D06-G2-009, AUD-D06-G2-010, AUD-D06-G2-011, AUD-D07-G2-001, AUD-D07-G2-002, AUD-D07-G2-005, AUD-D07-G2-006, AUD-D07-G2-007, AUD-D07-G2-008, AUD-D07-G2-009, AUD-D20-G5-005 |
| `audit/lot-g4a` | D12 D13 D17 (G4) | 500a502b0 (04:35) | unterkunft, fahrgemeinschaft, statistik ; migration 20261104060000 | fusionné · publié staging puis prod (train 5) | AUD-D12-001, AUD-D12-002, AUD-D12-003, AUD-D12-005, AUD-D12-007, AUD-D12-008, AUD-D12-009, AUD-D12-010, AUD-D12-012, AUD-D13-001, AUD-D13-002, AUD-D13-003, AUD-D17-001, AUD-D17-002, AUD-D17-003, AUD-D17-004, AUD-D17-005, AUD-D17-006, AUD-D17-009 |
| `lot/g2-spiegel` | miroirs incrémentels (perf base) | 61879116f (04:45) | migration 20261103176500 | fusionné · publié staging puis prod (train 5) | — |
| `audit/lot-appjsx-queue` | file App.jsx (D20-003/006/008, D09-301, D19-G1-014, D01-G1-009/012) | cdc69610f (05:00) | src/legacy/App.jsx ; Edge admin-accounts | fusionné · publié staging puis prod (train 5) | AUD-D01-G1-009, AUD-D01-G1-012, AUD-D09-301, AUD-D19-G1-014, AUD-D20-G5-006, AUD-D20-G5-008 |
| `audit/lot-g4b` | D14 D15 D18 (G4) | 5aaacb15f (05:20) | projekte, qualitaet, akte ; migration 20261104070000 | fusionné · publié staging puis prod (train 5) | AUD-D07-G2-009, AUD-D14-001, AUD-D14-002, AUD-D14-003, AUD-D14-006, AUD-D14-007, AUD-D14-008, AUD-D14-009, AUD-D14-010, AUD-D15-001, AUD-D15-002, AUD-D15-004, AUD-D15-006, AUD-D15-008, AUD-D15-009, AUD-D15-010, AUD-D18-001, AUD-D18-002, AUD-D18-003, AUD-D18-004, AUD-D18-005 |
| `audit/lot-backend-g6` | back-end (G6) | 431d81c44 (05:20) | 8 migrations 2026110403xxxx, Edge backfill/konfig/notify/assistent-ki/kartenlink/push-dispatch | fusionné · publié staging puis prod (train 5) | AUD-BACK-G6-001, AUD-BACK-G6-002, AUD-BACK-G6-003, AUD-BACK-G6-004, AUD-BACK-G6-005, AUD-BACK-G6-010, AUD-BACK-G6-011, AUD-BACK-G6-015, AUD-BACK-G6-016, AUD-BACK-G6-017, AUD-BACK-G6-018, AUD-BACK-G6-020, AUD-BACK-G6-022, AUD-BACK-G6-025, AUD-BACK-G6-026, AUD-BACK-G6-027, AUD-BACK-G6-028, AUD-BACK-G6-030, AUD-BACK-G6-031, AUD-BACK-G6-032, AUD-BACK-G6-033, AUD-BACK-G6-034, AUD-BACK-G6-035 |
| `audit/lot-g3` | D09 D10 D11 (G3 + Kraftstoff G3b) | ee404112e (05:20) | material, fuhrpark, kraftstoff, ZahlFeld | fusionné · publié staging puis prod (train 5) | AUD-D09-301, AUD-D09-302, AUD-D09-303, AUD-D09-304, AUD-D09-305, AUD-D10-301, AUD-D10-302, AUD-D10-303, AUD-D10-304, AUD-D10-305, AUD-D10-307, AUD-D10-308, AUD-D10-309, AUD-D11-301, AUD-D11-302, AUD-D11-303, AUD-D11-304, AUD-D11-305, AUD-D11-307, AUD-D11-401, AUD-D11-402, AUD-D11-403, AUD-D11-404, AUD-D11-405, AUD-D11-406, AUD-D11-407, AUD-D11-408, AUD-D11-409, AUD-D20-301 |
| `audit/lot-g3b` | D08 Leistungsnachweise (G3b) | b78ea8680 (05:10) | ln, dokument, DokumentAnsicht ; migration 20261104090100 | fusionné · publié staging puis prod (train 5) | AUD-D08-401, AUD-D08-402, AUD-D08-403, AUD-D08-404, AUD-D08-405, AUD-D08-406, AUD-D08-407, AUD-D08-408, AUD-D08-410, AUD-D08-411, AUD-D08-412, AUD-D08-413, AUD-D08-414, AUD-D08-416, AUD-D08-418, AUD-D08-419, AUD-D08-420, AUD-D08-422 |
| `audit/lot-perf-transverse` | perf transverse (lectures groupées, temps réel ciblé, ZahlFeld) | cefe396fc (05:40) | lib/rohLesung.js, main.jsx, verlauf, konto | fusionné · publié staging puis prod (train 5) | AUD-D01-G1-012, AUD-D04-G2-004, AUD-D07-G2-004, AUD-D08-418, AUD-D09-304, AUD-D11-306, AUD-D11-403, AUD-D17-008, AUD-X-003 |
| `audit/lot-entscheid-ecrans` | décisions écran Q5 Q6 Q13b Q13c + D9 Konto umhängen | 0c25b40f6 (06:45) | Edge admin-accounts/assistent-ki, MA, kraftstoff ; migration 20261104100500 | fusionné · publié staging puis prod (train 5) | AUD-D01-G1-008, AUD-D01-G1-009, AUD-D11-404, AUD-D11-408, AUD-D11-411, AUD-D20-G5-009 |
| `audit/lot-entscheid-daten` | décisions données Q2 Q7 Q11 Q14c Q14d | 2744e2b50 (06:55) | unterkunft ; migrations 20261104100000–100300 | fusionné · publié staging puis prod (train 5) | AUD-D08-407, AUD-D08-415, AUD-D08-417, AUD-D12-001, AUD-D12-008, AUD-D14-001 |
| `fix/zug5-kollision` | collision S1×C/S2 du train 5 | f418abdd7 (07:15) | verlauf_anhaengen côté client ; migrations 20261104010000, 095000 | fusionné · publié staging puis prod (train 5) | — |
| `fix/integration-rot` | 47 fichiers rouges de la suite complète | 5ef9b49c4 (11:45) | bancs + régressions réelles (codes serveur, title des boutons, JosanWahl…) | fusionné · publié staging puis prod (train 5) | AUD-D07-G2-005, AUD-D08-420, AUD-D16-G5-002, AUD-D19-G1-004, AUD-D19-G1-005, AUD-X-003 |
| `audit/lot-ui-bilanz-qm` | UI : Wochenbilanz, largeur bannière, Zentrale Mein Konto | 088487b17 (11:45) | styles, qualitaet | fusionné · publié staging puis prod (train 5) | AUD-D01-G1-009, AUD-D07-G2-005, AUD-D08-402, AUD-D08-403, AUD-D10-302, AUD-D13-001, AUD-D14-006, AUD-D15-004, AUD-D17-005 |

Trains suivants (sans lot d'audit propre) :

| Train | Branche / commit | Contenu | Production |
|---|---|---|---|
| 5 | `audit/integration-20261104` `d5ee9978c` (client `5972c13a2`) | zug5 + collision + lots ci-dessus + décisions QCM + rouges | ~12:20, `index-RMSZ7Uir.js` |
| 6 | `claude/serene-cray-0ys45e` `e02b08f8d` (fast-forward) + `0b8f9ed8b` ; Edge/migration 20261104100500 ; interrupteurs 171300/180290 (13:04) | Kommunikation/Mitteilungen, Chat, Schwarzes Brett | ~12:50, `index-Czu2skMf.js` |
| 7 | `da6edb19e` / `ee62f61fb` | barre du haut téléphone, pied nav, versionsWache, banc PWA MAX_ASSETS 140 | 13:42, `index-BhZfHict.js` |

## 2. Propositions non fusionnées

| Branche | Objet | Raison |
|---|---|---|
| `audit/vorschlag-g4a-leerstand` | règle « maison sans Zuordnung = Leerstand » (AUD-D17-009) | Q1 : Wortlaut 45 gardé |
| `audit/vorschlag-d16-zuschlag-basis` | Zuschläge sur Grundlohn seul (AUD-D16-G5-011) | Q4 : calcul actuel gardé, libellé seul |
| `audit/vorschlag-g4a-tote-tabellen` | REVOKE des tables mortes (AUD-D12-008) | remplacée par 20261104100000 (Q7, lot entscheid-daten) |

## 3. Lots en cours (lancés 04.11 13:50 depuis `ee62f61fb`, consigne « corrige tout ce qui reste ouvert »)

Détail des consignes : `OFFEN.md`. Statut : en cours — non poussés au moment de ce rapport. Ensuite : fusion, suite reprenable, train 8 staging puis prod.

| Lot | Branche | Périmètre | Constats |
|---|---|---|---|
| A | `audit/lot-rest-appjsx` | src/legacy/App.jsx (jeton unique) : boot MA, éditeur Wochenplan, Ersatz, QM, perf des vues | 16 : AUD-D04-G2-001, AUD-D04-G2-002, AUD-D04-G2-003, AUD-D04-G2-008, AUD-D05-G2-006, AUD-D05-G2-008, AUD-D06-G2-005, AUD-D06-G2-006, AUD-D07-G2-003, AUD-D07-G2-008, AUD-D09-304, AUD-D10-307, AUD-D11-410, AUD-D15-003, AUD-D20-G5-003, AUD-X-002 |
| B | `audit/lot-rest-backend` | supabase/**, scripts/db-*, Edge (sauf admin-accounts) | 9 : AUD-BACK-G6-002, AUD-BACK-G6-006, AUD-BACK-G6-012, AUD-BACK-G6-013, AUD-BACK-G6-014, AUD-BACK-G6-036, AUD-D08-421, AUD-D10-306, AUD-D11-407 |
| C | `audit/lot-rest-module` | modules hors App.jsx : format euro, projets, QM, Akte, Unterkunft, LN MA, Lohn, Kraftstoff, gate-sweep | 14 : AUD-D08-410, AUD-D08-418, AUD-D10-305, AUD-D11-308, AUD-D12-011, AUD-D14-004, AUD-D14-005, AUD-D15-007, AUD-D15-009, AUD-D16-G5-016, AUD-D17-301, AUD-D18-001, AUD-D18-003, AUD-X-001 |

Lot C reprend aussi le gate-sweep `hilfsFunktionen` (scripts/v10/gardes/gate-sweep.mjs l.444, `j > i` → `j >= i`) et ses 3 rouges réels (nachfassen D1, lehreSchreiben I1, akten.setzen D1). Lot B explique aussi la parité stammdaten staging `abweichend = 120`.

## 4. Constats ouverts sans lot (à affecter)

- AUD-BACK-G6-007 (S3) — 21 Spiegel-Fehler state:kaskade_journal (23505 kaskaden_offen_unik) seit 29.10 unbehandelt ; Tabelle kaskaden 36 Zeilen bei 21 im KV — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-BACK-G6-009 (S4) — Spiegel monatsabschluss: Tabelle 4 Zeilen bei 2 Monaten im KV (2 Zeilen aus Übernahme L.8 ohne daten) — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-BACK-G6-019 (S2) — Bestätigt auf Staging: chat_faden_bilanz Ø 1,72 s ; dokumente_wahlkoepfe_lesen Ø 506 ms max 7,3 s (173 439 temp blocks) ; dokument_setzen Ø  — *zug5 en production ; re-mesure pg_stat_statements à faire*
- AUD-BACK-G6-021 (S4) — Ad-hoc-SQL mit chat_faden_bilanz (Ø 6,27 s, 7×) als authenticated — nicht im Quellcode (src/supabase.js:979 ruft nur rpc chat_faden_bilanz)  — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-BACK-G6-023 (S4) — 95 Schema-Neuladungen (pg_timezone_names 120 ms, base_types 136 ms je Neuladung) seit 30.10 — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-BACK-G6-029 (S4) — admin-accounts mit verify_jwt=false deployt (Gateway prüft das JWT nicht ; nur die Funktion selbst) — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-D02-G1-003 (S3) — Fiches Mitarbeiter actives incomplètes sans alerte : 20/137 sans Funktion, 120/137 sans Personalnr (DATEV-PNR), 127/137 sans Eintritt — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-D03-G1-005 (S3) — « Dokumente & Befähigungen » s'ouvre en 4,3–4,5 s — *correctif zug5 (lot B Dokumente) en production ; re-mesure écran à faire*
- AUD-D04-G2-007 (S4) — La section 03 affiche les noms en minuscules (clé interne) au lieu du nom — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-D12-006 (S3) — Les alertes loyer/contrat (cloches) ne naissent qu’à l’OUVERTURE de l’Übersicht par quelqu’un — écriture glocke_senden à chaque lecture — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-D15-005 (S3) — QUESTION — le QM voit « diagnose » (Health/Diagnose), réservé à l’Administrator par le Wortlaut 161 — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-D17-007 (S4) — Heures au format anglais « 8.0 h », « 7.5 h », « 16.5 h » — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-D19-G1-001 (S2) — Le Verlauf met 10–25 s à s'ouvrir (64–66 requêtes, ≈ 0,9–1 Mo, 53–64 requêtes > 1 s) — *correctifs H2 (177500/177600) en production ; re-mesure écran à faire*
- AUD-D19-G1-002 (S2) — La Diagnose met 7,6–21 s à s'ouvrir (76–80 requêtes, ≈ 0,95 Mo, 71–74 requêtes > 1 s) — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-D19-G1-010 (S4) — Créer un Ziel écrit state:koordination puis la trace « ziel_angelegt » ; la première saisie a été suivie d'une fusion automatique « ausstand — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
- AUD-D19-G1-011 (S2) — Le démarrage à froid de la Dispo jusqu'au menu prend 6,5–19,6 s (TTFB 0,2–1,0 s) — *lot C en production ; re-mesure à froid à faire*
- AUD-D19-G1-013 (S3) — Le moteur de rendu Chromium s'est arrêté (« Target crashed ») pendant la mesure à chaud de la Dispo master après Verlauf/Diagnose — *non repris dans OFFEN.md ni dans un commit : à affecter à un lot*
