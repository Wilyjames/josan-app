# B14 (42) — preuve « couvert par VW-04 » (M6.a2-droits, 18:39Z)

Item B14 : « Documents médicaux : nom de l'examinateur et note masqués sans droit santé » (PLAN-2 l.57, source feat/qcm-pa1 @9642d99804).
Décisions : 17:32Z (masque client = VW-04 au 41, un écrivain a2-droits) ; 17:42Z/17:52Z (b) et (b') : pas de clé serveur, pas de migration, rien au catalogue client ; repli GESUNDHEIT_REPLI strict.

## Part client = VW-04 v1
- Branche m4/t41-vw04-maske-1114 @21791cbf0d (1 commit sur cand41 @b581e09414 ; relu OUI par SOCLE-RESEAU ; auteur et message sans ligne d'attribution).
- Fichiers : medizinSicht.js (+111), VerwaltungBereich.jsx (2 lignes remplacées), docs/schalter/personal-medizin-dokument-maske.md, banc vw04-medizin-dokument-maske.test.js (12 cas).
- Clé client AUS personal:medizin_dokument_maske (fiche seule, pas d'ETAT-CIBLE). rechteKatalog.js NON touché.
- Correspondance B14 → VW-04 : nom de l'examinateur = ② ; note de la prüfung = ① ; note + nom de fichier du document = ③ ; échéance gardée = ④ ; pièce ordinaire intacte = ⑤ ; catégorie inconnue masquée = ⑥ ; porteur du droit santé voit tout = ⑦ ; AUS = vue d'hier (3 cas).

## Part serveur = (b') A.mig
- 20261106120500 (en prod) ; banc src/__tests__/t42-sql/b14-medizin-server-geschlossen-pglite.test.js (A.mig @68a748a8e6, déjà au cand42) : 10/10, ④ contre-épreuve mord.

## Essai d'entrée au 42 (à blanc, rien poussé)
- Worktree détaché sur cand42 @30d8f7acd0 + cherry-pick 21791cbf0d → @a3a29ed916, SANS conflit.
- 18 fichiers sous le piège v2 (env -u VITE_SUPABASE_*, TZ=Europe/Berlin), tentatives sortantes : 0 :
  b14 serveur 10/10, vw04 12/12, r33-* verwaltung, r33-chronik, av-08, e2-stammdaten (inchangé : aucune ligne de l'éditeur de droits), w4-rechte-*, c15-e21.
  Résultat : 17 fichiers verts + 1 « skipped » DÉJÀ LÀ (av-08 …rouge.test.js, it « typMitStufe garde le vrai nom », fichier non touché par VW-04). 215 passés, 1 sauté, 0 rouge.
- Conclusion : B14 se ferme au 42 par la cascade 41 → 42 de VW-04 + la preuve serveur. Aucun second patch client.

## Écart à déclarer
- 18:3xZ : une commande `vitest list` (collecte seule, sans exécution de banc) a été lancée HORS du piège dans le worktree d'essai, arrêtée aussitôt. Aucun banc compté n'en vient ; tous les résultats ci-dessus sont sous le piège.
