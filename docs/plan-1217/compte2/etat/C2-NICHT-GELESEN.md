# État C2-NICHT-GELESEN — 22.12.2026 (mis à jour toutes les 10 min)

## 1. Identité
Fenêtre **C2-NICHT-GELESEN**, session session_013TyqLHghoDCWxv8BZbuY5p, fille de COORD2 (session_013TyqLHrk3FbtwnUwvU93ET),
compte 2, dépôt Wilyjames/josan-app. Base de travail : reprise/c2-hotfix-h81-1221 = 36289ec230 ; paquets empilés P1 → P2 → P3.
Mission reçue (texte complet) :
> DEMANDE DU CHEF : il ne doit plus rester de « nicht gelesen » là où la donnée existe.
> 1. RECENSEMENT : monte l'app en local (build factice, monde PGlite inventé et complet, toutes les clés de prod AN : la liste est
> dans app_config.read_from via les fichiers docs/schalter et le manifeste). Pour chaque profil (GF, Einsatzleitung, Verwaltung,
> Mitarbeiter), à 390 et 1280, parcours chaque page et chaque tiroir du Planspiel, et relève chaque « nicht gelesen » / « wird
> gelesen … » qui reste affiché. Pour chacun, note la cause : lecteur absent, RPC refusée (droit), clé éteinte, masque, course.
> Écris le tableau dans docs/plan-1217/compte2/NICHT-GELESEN-1221.md (bus) et envoie le résumé à @parent dès qu'il est fait.
> 2. CORRECTION : corrige ensuite par petits paquets, la cause la plus fréquente d'abord, chacun sous une clé fix:…_1221 AUS +
> fiche (Empfehlung: an). « nicht gelesen » doit rester affiché quand la lecture échoue vraiment : jamais de faux 0.
> RÈGLES : aucun test n'écrit dans la vraie base Supabase. Jamais de vrai nom ni de montant réel. Pas de <select>, pas de px sauf
> 1px, dates TT.MM.JJJJ. Pas de git add -A, stash, --no-verify, force-push, PR, rebase. Commits : git -c user.name=COMPTE2 -c
> user.email=compte2@bus commit. Tu ne poses rien (si une migration est nécessaire : fichier + inverse + preuve PGlite dans
> compte2/besoins/).
> RENDU par paquet : branche c2/nicht-gelesen-pN-1221 ; voisins sans nouvel échec en UTC et en Berlin ; générés --pruefen 0 ;
> `python3 docs/plan-1217/controle/lot_fini.py <branche> <sha11> COORD2 C2` → CONTROLE-OK ; ligne PRÊT dans
> docs/plan-1217/compte2/PRETS.md ; send_message à @parent.
Ordre complémentaire COORD2 (03:32Z, « concept complet ») : après P3, TOUTE la liste sans s'arrêter, un paquet par cause :
textes figés ; lecteurs à construire (Tafel Nachweis/Verlust/Reserve/Mehrkosten, ZeitBand, Audit-Probe, horizon) ; migrations
n3_prognose_ist / I166c livrées en paquet (COORD2 pose). État poussé toutes les 10 min.

## 2. Statut
**22.12.2026 12:35Z — P12 PRÊT.** Ordre en cours : AUDIT-CHEF-1222, lignes AU-5.3, AU-9.1, AU-10.C10 (AUDIT-ZUTEILUNG-1222).
- **P6 à P11 dans h94** (c2/nicht-gelesen-stadt-1222 @ c117910aad0, pris par COORD2 en e501a72ff2c). Clés : fix:v2_zeit_liste_versand_1221,
  fix:v2_lage_horizont_1221, fix:audit_kennzahlen_quellen_1221, fix:v2_tafel_verlust_quelle_1221, fix:v2_tafel_nachweis_1221,
  fix:planspiel_nicht_eingetragen_1222, fix:planspiel_plan_stand_1222.
- **P12 PRÊT** c2/nicht-gelesen-p12-1222 @ fe999817da7 (h94 50f7da4be46), clé fix:planspiel_herkunft_1222, CONTROLE-OK.
- Recensement FAIT : docs/plan-1217/compte2/NICHT-GELESEN-1221.md (16 cas, 776 mentions, 112 familles).
- **P1 PRÊT** c2/nicht-gelesen-p1-1221 @ 8e6556140d, clé fix:planspiel_innen_kw_1221 (CONTROLE-OK).
- **P2 PRÊT** c2/nicht-gelesen-p2-1221 @ bc9f9a37ce, clé fix:v2_tafel_bestaetigung_lage_1221 (CONTROLE-OK) — entre dans h87 (COORD2).
- **P3 PRÊT** c2/nicht-gelesen-p3-1221 @ 82e1cc1b6d, clé fix:v2_vertretung_nicht_erlaubt_1221 (CONTROLE-OK, poussée).
- **P6a PRÊT** c2/nicht-gelesen-p6a-1221 @ fb55e87388 (CONTROLE-OK, poussée), clé fix:keine_quelle_1221 : « keine Quelle » pour Stand L0–L7, Art des Auftrags, Vertragspriorität ; banc 9/9.
- **P6b PRÊT** c2/nicht-gelesen-p6b-1221 @ 75958fdd9b (wt-p6b, sur P6a) : migration 20261222130100_vier_daten_basis_1220 + inverse + PGlite 8/8 ; fiche vier_daten → an.
- **P5 PRÊT** c2/nicht-gelesen-p5-1221 @ 6006e36c92 (CONTROLE-OK, poussée ; dans h91), clé fix:v2_zeit_fakten_echt_1221 : « Fakten: nicht gelesen » (écran Zeit, copie vide) → renvoi au bloc réel Vier Daten ; dépend de concept:v2_vier_daten_basis_1220 AN.
- **P4 EN PROD** (h90, n°191) c2/nicht-gelesen-p4-1221 @ 376dc8cf91 (CONTROLE-OK, poussée) : migration I166c 20261219506321 + inverse + banc PGlite (sans clé : additive) — MIGRATION À POSER.

## 3. Passé
- Banc de l'app montée : scripts/c2-nicht-gelesen/{bank,weltKomplett,tabelle}.mjs + ursachen.json (dans P2).
- P1 : Planspiel « innen » lisait la semaine du jour au lieu de la semaine regardée → GF 1280 Planspiel 83 → 21 mentions.
- P2 : ligne « Bestätigung des Plans » de la Tafel (lecteur absent) → Lage et GF-Cockpit 31 → 25, 0 nouvelle.
- P3 : le Vertretungsplan refusé par le serveur (42501, réservé à la leitung) s'affichait « nicht gelesen » pour EL/Verwaltung.
  Code : vertretungErlaubt1221.js (garde la dernière réponse, 42501 seul), repository.js planLesen dépose la réponse ;
  quellenZeit / QuellenBand / EchtAnsicht (« Büro: … nicht erlaubt ») / compte du bandeau quellenUnten. Banc 19/19 UTC+Berlin.

## 4. En ce moment
- Rien en fond. Worktrees : wt-f (P12), wt-s (c2/h94-noms-1222, abandonnée : h94 a ses propres corrections), wt-m, wt-h94, wt-bus.
- Rouges de h94 50f7da4be46 (13, pas de P12) : francais-sichtbar ③ (spielNachtrag1222.gen.json, C2-PLAN-SOFORT), alte-iphones-1222 (lookbehind),
  flux-lesen ⑤, flux-sinn ⑧, planspiel-flux ⑦, rechte-matrix ③ (Lohn), schnell-1222, schnell-lesen-1222, zeit-1218 ⑪, einstellen-erhalten ②,
  einstellen-lesbar ⑥, ansicht-1222-chromium, regler-messung-1215 ③.
- Reste dans la ville : « Nicht gelesen: Tagesberichte », « Nachweis aus echten Daten », « Mobilisierbare Reserve », « Mehrkosten », org.gedaechtnis,
  org.sim, Konten ; à reprendre source par source sur h94.
- AU-9.1 « prévision d'origine » : déjà gardée par la main de C2-UEBERNEHMEN (hand/tagebuch.js : Stunden attendues et mesure du moment) ; lu dans le code, pas rejoué.

## 5bis. File validée par COORD2 (dans l'ordre)
1. P6a : PilotPult L0–L7 « Stand », « Art des Auftrags », « Vertragspriorität » → « keine Quelle » (clé fix:…_1221 AUS) + note au
   recensement : données demandées par le concept, qui n'existent pas encore.
2. P6b : migration vier_daten-basis (compte3/besoins/concept-v2-vier-daten-basis-1220.sql) en forme : supabase/migrations/<n° après
   20261222124100>, inverse, preuve PGlite, tabellen_klassen si table, fiche concept-v2-vier-daten-basis-1220 → « Empfehlung: an ».
3. P6 : lecteur « Plan senden » → veröffentlichter Plan / Planentwurf (règle validée), Annahme reste « nicht gelesen ». Lecture seule.
4. P7 : horizon 30/90 multi-semaines (lecture seule). 5. P8 : Audit-Probe et Tafel, source par source.
Chaque paquet livré dès qu'il est vert.

## 5. Prochaines étapes (analyse des sources restantes, 22.12 ~08:15Z)
- **P6 « Liste: nicht gelesen » + « Plan in 30 Tagen · Stand je Woche nicht gelesen »** (écran Zeit) : la donnée EXISTE — l'état
  d'envoi du plan (« Plan senden », `waState` par personne et par semaine, einsatzsteuerung/planSenden.js nichtGesendeteSchichten),
  non déposé pour la V2 (module qui tire la paie). Lecteur à construire par la porte v2Zufuhr (hors V2). QUESTION DE CONCEPT posée
  à COORD2 : « Schicht envoyée à la personne et inchangée = veröffentlichter Plan ; pas envoyée ou changée après l'envoi =
  Planentwurf ; Annahme = aucune source » — d'accord ?
- **P7 horizon 30/90 Tage** (16 mentions, Lage/GF-Cockpit) : les semaines futures existent en base ; le relais ne dépose que les
  semaines ouvertes par l'app. Lecteur : charger les semaines du créneau par v2Zufuhr (lecture seule) et les déposer.
- **P8 Audit-Probe** (24, /auditmappe, kennzahlenSchirm) : indicateurs sans source branchée ; sources à vérifier une par une.
- Tafel Nachweis/Verlust/Reserve/Mehrkosten (48) : P2 a établi qu'aucune source DATÉE ne les porte → à revérifier une par une.
- Hors périmètre (aucune donnée, décision Chef) : PilotPult L0–L7 (32), « Art des Auftrags », « Vertragspriorität ».

## 6. Reste (par fréquence)
Textes figés (44 : PilotPult L0–L7, « Art des Auftrags », « Frühere Werte », priorité du contrat) ; Tafel sans source datée (48) ;
ZeitBand Fakten/Liste (24) ; Audit-Probe (24) ; migration I166c (n3_prognose_ist) ; « Mitarbeiter-Dokumente » EL (masque).

## 7. Comment reprendre
Worktrees dans /tmp/claude-0/s/029155569881/scratchpad/ : wt-p3 (branche P3), wt-bus (c2-bus-ng → reprise/plan-1217), wt-base (h81).
Build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co, PRODUKTION/URL=http://127.0.0.1:9, clés bidon, `npx vite build --outDir ng/dist-p3`.
Banc : `node scripts/c2-nicht-gelesen/bank.mjs --dist ng/dist-p3 --cles ng/cles.txt --karte ng/CLES-PROD-1330.tsv --rollen einsatzleiter,verwaltung --seiten plan,mein_zwilling --ohne-planspiel [--an fix:v2_vertretung_nicht_erlaubt_1221]`.
Gardes épinglées : lignes complétées seulement (QuellenBand l.39 et l.86, v2Zufuhr corps, EchtAnsicht liste _echtKomplemente.js) ;
générés : messung-schalter-manifest, zwilling-fichen-index, c2-montages-fremd (--pruefen).

## EN PAUSE (ordre du chef relayé par COORD2) — rien ne repart avant « REPRISE »

- Branche : `c2/nicht-gelesen-p12-1222` @ `fe999817da7`, poussée, rien de non enregistré.
- Les sept tests host rouges : déjà couverts par C4-PLAN-SOFORT p3 `23ffe0308b9` (essayé en UTC et Berlin : 140 verts, 1 rouge, alte-iphones-1222, laissé à K9).
- Reste 1 : accorder P12 avec p3 (conflits dans `bild/Fiche.jsx` et `domaenen/_raeume.js` ; garder le mot de p3 « noch nicht gesendet »).
- Reste 2 : diagnostic des trois « nicht gelesen » de la vraie base, NON terminé, rien corrigé :
  - Unterkünfte et Durchführung chez l'Einsatzleitung : lues au banc (droits par défaut). Le droit par défaut n'est donc pas en cause ; restent les droits réels du compte ou la source. Non vérifié sur la vraie base.
  - Durchführung, défaut probable vu dans le code : `host/innenModellEinsatz1222.js#einsaetzeAus` déduit « lu » d'une Schicht qui porte un constat ; une semaine lue sans constat peut donc dire « nicht gelesen ». À prouver par un test.
  - Konten dans Master : le bâtiment appelle bien la fonction `admin-accounts`. Le banc n'a pas cette fonction (404), il ne peut pas trancher. Sur la vraie base : appel refusé ou en échec, à lire dans la réponse.
