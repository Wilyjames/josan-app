# RENDU — anforderung-karte-bleibt (point 5 de xf6z) — 2026-11-21T01:35:36Z
CLÉ NEUVE, AUS : ma:anforderung_karte_bis_dokument_1121 ("an") — n'agit QUE si verwaltung:anforderung_erledigt_1121 (n°29) est "an" aussi.
Branche m8/nuit-anforderung-karte-bleibt-1121 · tête 9768f54608 · tree 55461d9689 · base 3858760959. Indépendant du n°29 au merge (le nom de sa clé est répété, aucun import).
Fichiers : src/modules/ma-profil/ProfilMaquette.jsx 2+/2− (929 lignes, inchangé) ; src/modules/ma-profil/anforderungKarte.js +36 (neuf) ; docs/schalter/ma-anforderung-karte-bis-dokument-1121.md +26 ; banc +114.
Écran MONTÉ : ProfilMaquette (profil du Mitarbeiter, MEINE NACHWEISE), ligne 308 remplacée, carton l.571.
Défaut : depuis P006-F4 (11.11) le carton rouge « Dokument angefordert … · von der Verwaltung » s'éteint dès que l'homme a LU sa cloche (« Alle als gelesen markieren »), pièce au dossier ou non.
ROUGE avant (base) : TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-personal/anforderung-karte-bleibt.test.js --maxWorkers=2 → EXIT=1, 1 échec / 3 : « les DEUX clés an : la cloche LUE garde le carton » — AssertionError: expected +0 to be 1.
VERT après : même commande → EXIT=0, 4/4 (carton gardé ; cloche retirée = carton éteint ; TÉMOIN AUS / "aus" / "ein" = aujourd'hui ; clé seule = rien).
Chaîne LAUF 4 entière sur la tête : kontrollen.mjs ×2 (point fixe), liens.mjs, --plan, --tabellen, --ancres, profil-tage, joubar, ecran/leseplan, leser-anker ×3, leser-anker-poser → tous EXIT=0 ; portes liens.mjs --plan --controle EXIT=0, refus-motif-leer.mjs EXIT=0 ; artefacts générés remis (non commités).
Banc du train (12 lauf4 + gate-sweep) + nuit-1121-personal + parcours-006 + p006 + rev-ma-profil + corr-verwaltung + parcours-096 → 52 fichiers, 357 tests, EXIT=0.
Ce que voit l'utilisateur : AUS — rien ne change. Les deux clés "an" — profil Mitarbeiter › MEINE NACHWEISE : « Dokument angefordert <Typ> — <texte> · von der Verwaltung » reste affiché après lecture de la cloche, et disparaît quand la Verwaltung enregistre la pièce.
Ordre d'allumage : n°29 d'abord, celle-ci ensuite (dit dans la fiche).
Hérités : eslint ProfilMaquette.jsx:26 « 'saveFile' is defined but never used » (présent sur 3858760959, non corrigé).
Pas lancé : navigateur (le rendu ne change pas de forme, un filtre de liste), suite complète.
