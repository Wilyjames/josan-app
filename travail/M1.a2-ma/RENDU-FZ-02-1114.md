# RENDU FZ-02 (T41, C6a) — M1.a2-ma, 12:24Z
- branche@commit : m5/t41-fz02-1114@2fe11adfe9 (base origin/m4/train39-gel-1114 @f09c18d6d6 ; garde 6dfaaf9adb ancêtre)
- source : fix/k3-reparatur-freigabe @adbc7bd386 (09-K1, K4, K5, K6). DÉJÀ AU GEL, non repris : 09-M4 (REV-FUHRPARK 12/15), gros montant
  confirmé (kostenPlausibelFrage, AUD-D10-302), date d'événement au calendrier (REP.4), cloche TÜV 60/30/7 (TUEV_STUFEN). K3 (TÜV à la porte) hors FZ-02.
- fichiers neufs : fuhrpark/fz02Schalter.js, plausibel.js (kalenderDatumFehler seul), fuehrerscheinWaechter.js, anfrageZuordnen.js,
  components/AnfrageZuordnen.jsx, components/FuehrerscheinWaechter.jsx ; banc __tests__/fz02-fristen-glocken.test.jsx ; fiche docs/schalter/fuhrpark-fz02-fristen-glocken.md.
- fichiers touchés : fuhrpark/logic.js (3 lignes remplacées), components/FuhrparkBereich.jsx (3 lignes), components/FuhrparkWaechter.jsx (2 lignes) ;
  bancs inventaires suivis : audit-schirm-rendu (⑨ + 2 écrans qui ne peignent rien), r34-glocken-ohne-geste (1 émetteur par lot).
- App.jsx, styles.js, roles.js, backup.js, echtzeitKarte.js : 0. Pas de migration.
- clé : fuhrpark:fz02_fristen_glocken, AUS. AUS = comme avant (banc : groupes AUS).
- ETAT-CIBLE : PAS de ligne — ETAT-CIBLE.json ne couvre que les gardes LUES PAR UNE MIGRATION ; le banc t12 refuse une clé client seule (essayé : rouge). La fiche docs/schalter suffit.
- bancs : fz02-fristen-glocken 12/12 ; lecteurs (fuhrpark/logic, FuhrparkBereich, FuhrparkWaechter + notifications) 226 fichiers, 3085 tests :
  avant les 2 inventaires 2 rouges (attendus), après 0 rouge ; t12 vert.
- tentatives sortantes : 0 pour tous les bancs sauf 4 bancs NAVIGATEUR (parcours-099 ×2, rev-fuhrpark p099 ×2) : 26 sur ma branche,
  35 sur le GEL NU @f09c18d6d6 — même cause que p027 (Chromium : google.com, update, accounts). Pas FZ-02.
- écran (local, clé EIN) : Fuhrpark › Fahrzeuge (titre de l'Ampel), Kfz-Kosten (0 € refusé), Protokoll (Anfrage : Zuordnen & beantworten), cloche permis < 7 j.
