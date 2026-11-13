# Piste « assets −2 » pour le train 38 (s-secu37, ma-l-04) — pas posée, OUI M1 à demander
- Mesure du 13.11 08:25Z, sur l'union a/train37-1113 @09ec1b0b4c : assets/ 142 → 140.
- Geste : dans scripts/lib/chunk-plan.mjs, ajouter "/src/modules/maB3/KraftstoffEinstieg.jsx" à MA_EIGEN (à côté de MaStellungnahme). Son .js et son .css disparaissent : −2.
- Coût : geteilt-ma.js passe d'environ 75 à 87 Ko gz. Il se charge à la 1re ouverture d'un écran MA, jamais au démarrage.
- Lecteurs (grep chunk-plan|MA_EIGEN|MAX_ASSETS|asset-grenze) : 8/9 verts. Rouge : src/__tests__/zero-pr-ma-l-04/ma-schirme-ohne-geteilt-spaet.test.js ⓪ (« un chunk pour chaque écran MA »). Adapter ce témoin = changer une assertion : OUI écrit de M1 obligatoire.
- Les 5 autres écrans MA essayés ne rendent que −1 (141).
