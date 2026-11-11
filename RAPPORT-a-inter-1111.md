# RAPPORT a/inter-1111 — A.inter (interrupteurs : fiches et retour arrière)

Branche `a/inter-1111`, base `origin/coord/train-ecrans-5` @ac82d59cc9 (train 29). Chef : A.chef-train.
Poste de cette session : LES FICHES et LE RETOUR ARRIÈRE. **Aucun interrupteur basculé, aucune base ouverte, aucun fichier de code touché.**
Fichiers : `docs/schalter/*.md` et ce rapport.

## Lu en entier avant d'agir (11.11)
PROTOCOLE.md (bus-1111) · ligne A.inter d'AGENTS-1111.md · REPRISE-PAR-A-1111.md · DECISIONS-1111.md (35) ·
les 20 fiches `docs/schalter/*.md` de la candidate du train 30 (2a8b95bc09), dont les 15 du train 29.

## Lecteur commun (vérifié dans le code, train 29)
- `schalterAn(nom)` — `src/data/backendFlag.js:169-172` : `konfig[nom] === "an"`, égalité stricte ; absent ou toute autre valeur = AUS.
- Stockage : `public.app_config`, ligne `key = 'read_from'`, valeur jsonb. Relecture par le navigateur toutes les 5 min (`backendFlag.js:76`).
- Les interrupteurs « ein » (`eigen_zeile`, `eigen_eintrag`, `eigen_lesen_viele`, `datei_kopf`, `schreib_zeile.*`, `lies_zeile.*`) sont lus par le SERVEUR, à chaque appel.

## Tableau (état au 11.11 08:40Z) — une ligne par interrupteur. TOUS AUS, RIEN BASCULÉ.
« vu » = lu par moi dans le code (fichier:ligne @hash). « à instruire » = pas encore lu ; ne pas croire sur parole.

| Interrupteur (nom exact) | Décision | Porté par | Lu où / stockage / défaut | Réduit un profil / change la paie | Migrations | Fiche | Classement |
|---|---|---|---|---|---|---|---|
| `eigen_zeile`, `eigen_zeile.<clé>` (AN = "ein") | — (SANS COLLISION 1) | train 29 @ac82d59cc9 (en prod) | serveur, à chaque appel ; `app_config.read_from` ; fiche : absent = AUS (lecture du SQL par moi : à faire) | non / non (dit par la fiche ; à instruire) | 20261110120000 : hors `ausstehend` du manifeste du train 29 (vu) → posée en prod | `eigen-zeile.md` (train 29), section « Dossier » PAS écrite | il manque : section dossier, bancs `src/__tests__/sans-collision/` non joués par moi |
| `bestaetigung:woche_ablehnung_kommend` (AN = "an") | n° 12 | candidate train 30 @2a8b95bc09, `src/modules/bestaetigung/repository.js:339-340` (vu) | `schalterAn` → `backendFlag.js:169-172` (vu) ; client seul selon la fiche | non / **OUI (heures de paie)** | aucune selon la fiche (310000 de rev-bestaetigung : à instruire) | `bestaetigung-woche-ablehnung.md` sur la candidate, PAS reprise ici | il manque : code pas en prod, section dossier, banc r6 non joué par moi |
| `entscheidungen:nur_recht` (AN = "an") | P030-3 | a/fix-lib-3-1111 @e787c03a98 (train 31), `src/lib/entscheidungen.js:92-96` (vu) | `read_from` ; absent = AUS (commentaire l.92 ; lecture à instruire) | **OUI (file Entscheidungen)** / non | aucune connue | AUCUNE (à créer : `entscheidungen-nur-recht.md`) | il manque : code pas en prod, fiche, 32 bancs entscheidungen non rejoués (REPRISE §4) |
| `komm:antraege_ansicht` (AN = "an") | P085-1 / P087-F1 | a/rev-dispoteam-1111 vert @a8927acd0e (tête 4a4332ba01), `src/modules/dispoteam/komm/kommRubriken.js:226` (vu) | `read_from` | **OUI (Team › Anträge)** / non | aucune connue | `komm-antraege-ansicht.md` sur la branche, PAS reprise ici | il manque : code pas en prod, section dossier. Bancs du module joués @a8927acd0e : 103 fichiers, 679 passés, 1 sauté, code 0 |
| `pflichten:medizin_unbewertet` (AN = "an") | revue pflichten D1 | a/rev-pflichten-1111 vert @fb82635cf3 (tête 3457393dda), `src/modules/pflichten/components/PflichtenDeckung.jsx:82` (vu) | `schalterAn` | à instruire / non | aucune connue | `pflichten-medizin-unbewertet.md` sur la branche, PAS reprise | il manque : code pas en prod, section dossier, banc `rev-pflichten-kopf.test.jsx` non joué |
| `pflichten:umfang0_ohne_plakette` (AN = "an") | revue pflichten D2 | idem, `PflichtenDeckung.jsx:182` (vu) | `schalterAn` | pastille « gedeckt » retirée à Umfang 0 / non | aucune connue | `pflichten-umfang0-ohne-plakette.md` sur la branche, PAS reprise | idem |
| `verlauf:lohnsatz_maske` (AN = "an") | n° 26 | a/rev-verlauf-1111 : client au vert @2af3435417, migrations SEULEMENT à la tête @b6022734b5 (WIP) | client `src/modules/verlauf/lohnMaske.js:98`, `repository.js:270` ; serveur `verlauf_lohnsatz_maske_an()` (304000) | **OUI (Stundensatz dans le Verlauf)** / non | 20261111304000–304300 : posées nulle part | **`verlauf-lohnsatz-maske.md` ÉCRITE ICI avec dossier (§1–10)** | il manque : code pas en prod, 4 migrations non posées et hors wagon vert, copie KV sous AN non vérifiée (voir §10 de la fiche). Banc pglite à la tête : 8/8, code 0 |
| cloche Befund statistik = `v2:befund_glocke_ohne_betrag` (AN = "1") | n° 28 | a/rev-statistik-1111 vert @b566f39087 (tête 347b404703), `src/modules/statistik/befunde.js:71` et `:160` (vu) | **`localStorage` PAR APPAREIL, pas `app_config`** | texte de la cloche sans montant / non | aucune | AUCUNE (à créer) | **il manque : ne se bascule pas par SQL ni pour tous** ; une bascule globale demande du code du propriétaire du module statistik (FAUTE à router) |
| lot L : P082-1, P085-3, P009-03 (+ n° 3, 4, 18, 20) | n° 3, 4, 18, 20 | a/lot-l-sicherheit-1111 vert @99a730dd77, tête 20df75e5fa (train 32) | noms exacts à instruire (`lot-l-sicherheit.md` sur la branche) | **OUI (retraits de droits)** / à instruire | 17 fichiers 20261111111* : posées nulle part | `lot-l-sicherheit.md` sur la branche, PAS reprise | il manque : code pas en prod, 17 migrations non posées, **bancs ROUGES à la tête** (voir ci-dessous), section dossier |
| fermeture auto Tankbeleg/LN = `ln:anforderung_schliessen` | n° 15 | **a/rev-ln-1111 @26d9fa1e88** (et non rev-anforderungen), `src/modules/ln/anforderungSchliessen.js:17` (vu) | à instruire | à instruire | 306000/306100 (rev-ln) : nulle part ; lien avec l'interrupteur à instruire | AUCUNE vue | il manque : tout le dossier ; vérifier que la partie Tankbeleg a aussi son interrupteur |
Hors liste §7, vus au passage : `eigen_eintrag`, `eigen_lesen_viele`, `datei_kopf`, `material:miete_zeilen` (candidate train 30, fiches présentes, migrations 101000/102000/106100–106300 en staging seulement) ; `geld-sicht.md` (lot J, n° 35) ; `chat-nebendaten.md` (rev-dispoteam) ; lot K n° 8 : non instruit.

## Bancs joués (codes nus) — par les instructions lancées, journaux relus par moi
- rev-dispoteam @a8927acd0e : 103 fichiers / 679 passés, 1 sauté — code 0.
- rev-verlauf tête @b6022734b5, `n26-lohnsatz-maske-entwurf-pglite.test.js` : 8/8 — code 0.
- lot L tête @20df75e5fa, `src/__tests__/lot-l-sicherheit/` : lot 1 : 17 fichiers passés, 1 en échec de chargement (`vorschau-pdf-typ.test.jsx`), 126 tests passés — code 1 ; lot 2 : 22 fichiers / 178 — code 0 ; lot 3 : 1 / 3 passés ; lot 4 (pglite) : **25 tests en échec**, dont `l11-stammdaten-ma-fremde-noten-pglite` ② ③ (EIN, P009-03 / P010-2) et `l14-stunden-nicht-mit-plan-write-pglite` ② (EIN, P082-1). **Cause NON instruite** (worktree détaché avec node_modules lié : peut être l'environnement, peut être le lot) : à rejouer avant toute conclusion.
- Rien d'autre n'a été joué.

## Fautes vues (à router au propriétaire, non corrigées)
- statistik `befunde.js:71` : l'interrupteur de la décision n° 28 est un drapeau localStorage par appareil ; aucun geste de bascule global n'existe.
- verlauf `lohnMaske.js:94` : commentaire périmé (« brouillon SQL NUMÉRO À VENIR ») ; la fiche dit « keine Daten werden geschrieben » alors que sous AN la Richtigstellung écrit un `vorher` masqué qui reste (détail : fiche §9, §10).
- REPRISE §7 place la fermeture auto n° 15 sans branche ; le code est sur a/rev-ln-1111, pas sur a/rev-anforderungen-1111.

## POINT D'ARRÊT (11.11 08:40Z — arrêt sur ordre du chef, relève par une session neuve)
- Fait : lectures complètes ; inventaire de localisation des 10 familles (tableau) ; UNE fiche avec dossier complet §1–10 : `docs/schalter/verlauf-lohnsatz-maske.md`.
- Méthode en place : `BRIEF-COMMUN` (forme de la section « Dossier de bascule », 10 rubriques) — reprise mot pour mot de la fiche de la branche puis section ajoutée ; jamais un second fichier par interrupteur.
- Reste, dans l'ordre : (1) lot L : rejouer `src/__tests__/lot-l-sicherheit/` à 20df75e5fa, trancher les 25 rouges, reprendre `lot-l-sicherheit.md` + dossier par interrupteur ; (2) `ln:anforderung_schliessen` (rev-ln 26d9fa1e88) : fiche neuve ; (3) fiches neuves `entscheidungen-nur-recht.md`, `statistik-befund-glocke-ohne-betrag.md` ; (4) reprendre + dossier : komm, pflichten ×2, bestaetigung (candidate), eigen-zeile (en place) ; (5) relire la fiche verlauf contre le code (écrite par une instruction, non relue ligne à ligne par moi) ; (6) tableau final au chef.
- Aucun dossier n'est « complet, prêt pour demande de GO » à cette heure.
