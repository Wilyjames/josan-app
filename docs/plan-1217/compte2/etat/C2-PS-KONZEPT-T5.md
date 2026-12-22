# État — C2-PS-KONZEPT-T5

## 1. Identité et mission
Fenêtre C2-PS-KONZEPT-T5 (session_013TyqLFqSMU5tqpZSYxjHB2), fille de COORD2. Mission 3 (22.12, 06:47Z) : vérifier que chaque chapitre du concept a au moins un Ablauf jouable de bout en bout (auto jusqu'au niveau 4) ; liste des trous ici ; corriger sur c2/planspiel-t5-trous-1222 (base h89 96f4924f755) ; clé planspiel:t5_ablaeufe_spiel_1222 (AUS par défaut).

## 2. Statut et heure UTC
Mission 3 PRÊTE (badc27c064, CONTROLE-OK, part dans h91). MISSION 4 DÉMARRÉE 22.12.2026 07:28Z : les 13 Modelle v1 sans remplaçant → Ablauf remplaçant au catalogue 1217 (sources lues ou « nicht gelesen »), branche empilée sur badc27c064. Fin financière ch. 09 = KONZEPT (partage en cours).

## 3. Passé
- Mission 1 (T5, versuche Wenn) PRÊTE @ 8e71608d5a — dans h89. Mission 2 (Ausfall + brouillons) PRÊTE @ 456bfa0c1d — dans h90.
- Mission 3 : relevé Chromium de TOUTES les histoires du lecteur (niveau 4, Autopilot AN, clés de prod), clé AUS puis AN ; contrôle par chapitre (kapitel.json + kapitel-pruefen.mjs).

### LISTE DES TROUS (relevé, clé AUS = prod actuelle)
1. **Aucun Ablauf dans le lecteur d'histoires** : planspiel:pupitre_1217 (AN en prod) retire les 53 Modelle v1, seuls Abläufe du lecteur → 0 histoire « abl: ». → CORRIGÉ (clé AN : 680 Abläufe du catalogue 1217 jouables).
2. **Les 182 faits (dr:) s'arrêtent à « erkennt »** : ils visent des ids v1 retirés. → CORRIGÉ par alias v1 → remplaçant (KATALOG.json alt[].durch, 52) : 171/182 vont au bout, 102 démarrent seuls, 11 attendent une protection (voulu).
3. **Le mode automatique n'est jamais visible** : le moteur lit autopilot.meister dans un relevé figé, Netz reste « aus » à tout niveau. → CORRIGÉ (clé AN : valeur vivante = zwilling:autopilot_1214).
4. Chapitres sans histoire auto de bout en bout (clé AUS) : 05, 07, 10, 13, 14, 15. Clé AN : AUCUN TROU.
5. **Reste, contenu (non corrigé)** : 13 Modelle v1 retirés sans remplaçant (auslagen, eingangsrechnung, jahresabschluss, rechnung_verfolgung, storno_ausgangsrechnung, steuer_finanzamt, ust_bwa, strafzettel, qm_jahresbewertung, projekt_wochenstatus, prozess_verbesserung, ausschreibung_angebot, altfall_klaerung) → 19 faits s'arrêtent encore à « erkennt » (S11, S43–S49, S63, S95, S98, S99, B08, F22, F24, U14, F07, F08, F14, F18). À ajouter au catalogue 1217.
6. **Par conception (non touché)** : Störungen ev: et Handlungsketten demandent un Ja à chaque pas ; kreis et ausfall:<profil> demandent un Ja.
7. 26 Abläufe ont des pas « jedes » (pas de bâtiment) — affichés sans bâtiment, pas d'invention.

## 4. En ce moment
22.12 ~07:45Z : branche c2/planspiel-t5-ersatz-1222 (sur badc27c064), clé planspiel:t5_ersatz_nachtrag_1222 (AUS) : host/spielNachtrag1222.js + .gen.json (11 Abläufe T5N.<id> = pas v1 lus de daten.json, nom de fiche.gen.json, geste « nicht gelesen » ; rechnung_verfolgung + storno_ausgangsrechnung exclus → C2-KONZEPT ; inventur : pas de Modell v1, listé « fehlt »). Banc spiel-nachtrag-1222 vert UTC+Berlin. Relevé Chromium en cours.

## 5. Prochaines étapes
Branche c2/planspiel-t5-ersatz-1222 sur badc27c064 ; Abläufe remplaçants ; relevé kapitel-pruefen (les 19 faits au bout) ; bancs ; PRÊT.

## 6. Reste
Trou 5 (contenu catalogue) et règle Ja (6) : décisions hors de ce lot.

## 7. Comment reprendre
```
cd /home/user/josan-app && git checkout c2/planspiel-t5-trous-1222 && git status --short
TZ=UTC npx vitest run src/modules/planspiel1215
node scripts/planspiel-t5-trous-1222/releve.mjs --stufe=4 --an=planspiel:t5_ablaeufe_spiel_1222,zwilling:autopilot_1214 > /tmp/r.json
node scripts/planspiel-t5-trous-1222/kapitel-pruefen.mjs /tmp/r.json
```
