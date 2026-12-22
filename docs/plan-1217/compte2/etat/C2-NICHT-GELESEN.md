# État C2-NICHT-GELESEN — 22.12.2026 (mis à jour toutes les 10 min)

## 1. Identité
Fenêtre C2-NICHT-GELESEN, fille de COORD2 (compte 2, Wilyjames/josan-app). Mission du Chef : plus aucun « nicht gelesen » là où la
donnée existe ; « nicht gelesen » reste quand la lecture échoue vraiment (jamais de faux 0). Base h81 = reprise/c2-hotfix-h81-1221
(36289ec230). Paquets empilés : P1 → P2 → P3. Commits COMPTE2. Rien posé.

## 2. Statut
- Recensement FAIT : docs/plan-1217/compte2/NICHT-GELESEN-1221.md (16 cas, 776 mentions, 112 familles).
- **P1 PRÊT** c2/nicht-gelesen-p1-1221 @ 8e6556140d, clé fix:planspiel_innen_kw_1221 (CONTROLE-OK).
- **P2 PRÊT** c2/nicht-gelesen-p2-1221 @ bc9f9a37ce, clé fix:v2_tafel_bestaetigung_lage_1221 (CONTROLE-OK).
- **P3 EN COURS** c2/nicht-gelesen-p3-1221 @ 82e1cc1b6d (local), clé fix:v2_vertretung_nicht_erlaubt_1221.

## 3. Passé
- Banc de l'app montée : scripts/c2-nicht-gelesen/{bank,weltKomplett,tabelle}.mjs + ursachen.json (dans P2).
- P1 : Planspiel « innen » lisait la semaine du jour au lieu de la semaine regardée → GF 1280 Planspiel 83 → 21 mentions.
- P2 : ligne « Bestätigung des Plans » de la Tafel (lecteur absent) → Lage et GF-Cockpit 31 → 25, 0 nouvelle.
- P3 : le Vertretungsplan refusé par le serveur (42501, réservé à la leitung) s'affichait « nicht gelesen » pour EL/Verwaltung.
  Code : vertretungErlaubt1221.js (garde la dernière réponse, 42501 seul), repository.js planLesen dépose la réponse ;
  quellenZeit / QuellenBand / EchtAnsicht (« Büro: … nicht erlaubt ») / compte du bandeau quellenUnten. Banc 19/19 UTC+Berlin.

## 4. En ce moment
Voisins P3 @ 82e1cc1b6d FINIS, UTC et Berlin : 0 rouge nouveau (rouges h81 : selbst-lesen-ecran, ziele-porte chromium ; charge,
verts seuls : app-kopplung, ma-optionen ④, recettes chromium, wochenplan-v2-unten browser, jumeau-fonctions). Build dist-p3 OK.
App montée, Verwaltung 1280 UTC (todos→lage→assistent→mein_zwilling, refus 403 réel) : AUS « 3 Quellen nicht gelesen · … 1 nicht
gelesen · 2 nicht erlaubt » (6 mentions) ; AN « Quellen: 12 gelesen · 0 nicht gelesen · 3 nicht erlaubt » (3). Matrice complète
(EL + Verwaltung × 390/1280 × UTC/Berlin × AUS/AN) en cours.
Constat : si le Wochenplan de l'app est ouvert avant, la V2 ne lit pas le Vertretungsplan (wocheSelbst : seulement à côté de SA
semaine) → « nicht gelesen » vrai (lecteur absent), hors P3 → à mettre dans un paquet suivant.

## 5. Prochaines étapes
1. 2. 3. App montée EL + Verwaltung, 390/1280, UTC/Berlin, AUS vs AN (attendu : « nicht erlaubt », 0 nouvelle).
4. Générés --pruefen 0, push, lot_fini → CONTROLE-OK, ligne PRÊT, message @parent.

## 6. Reste (par fréquence)
Textes figés (44 : PilotPult L0–L7, « Art des Auftrags », « Frühere Werte », priorité du contrat) ; Tafel sans source datée (48) ;
ZeitBand Fakten/Liste (24) ; Audit-Probe (24) ; migration I166c (n3_prognose_ist) ; « Mitarbeiter-Dokumente » EL (masque).

## 7. Comment reprendre
Worktrees dans /tmp/claude-0/s/029155569881/scratchpad/ : wt-p3 (branche P3), wt-bus (c2-bus-ng → reprise/plan-1217), wt-base (h81).
Build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co, PRODUKTION/URL=http://127.0.0.1:9, clés bidon, `npx vite build --outDir ng/dist-p3`.
Banc : `node scripts/c2-nicht-gelesen/bank.mjs --dist ng/dist-p3 --cles ng/cles.txt --karte ng/CLES-PROD-1330.tsv --rollen einsatzleiter,verwaltung --seiten plan,mein_zwilling --ohne-planspiel [--an fix:v2_vertretung_nicht_erlaubt_1221]`.
Gardes épinglées : lignes complétées seulement (QuellenBand l.39 et l.86, v2Zufuhr corps, EchtAnsicht liste _echtKomplemente.js) ;
générés : messung-schalter-manifest, zwilling-fichen-index, c2-montages-fremd (--pruefen).
