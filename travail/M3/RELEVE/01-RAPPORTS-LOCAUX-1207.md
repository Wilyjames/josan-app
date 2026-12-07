# Rapports des agents locaux de M3 — 07.12 (copie pour la relève ; pas ailleurs sur le bus)

## W-C — AbrufVorschlaege sans « nicht gelesen » (oui de la propriétaire 07.12)
- Branche **m3/abruf-pose-1207**, commit **a6802e915c** (parent prod 8de12a0ec2), poussée. Pas en prod.
- Mécanisme trouvé : `sGet` ne jette pas sur réseau/session morte ; il rend le miroir ou le repli `[]`. Seul `sGetStand` (src/lib/storage.js l.491, l.508) dit l'échec via `gefallen` ("netz" | "sitzung"). D'où : lecture tombée → `[]` → composant `null` = « rien à proposer » (faux).
- Correctif : `dokumenteLesen()` (sGetStand, jette si `gefallen`) ; `nichtGelesen = q.isError` ; avis `<p className="hint" role="status" data-testid="lv-abruf-nicht-gelesen">` « Die freigegebenen LN wurden hier nicht gelesen — ob es Abruf-Vorschläge gibt, ist unbekannt. ». Rien d'écrit. AUS inchangé (monté seulement sous projekte:ln_abruf_vorschlag_1204).
- Banc neuf src/modules/projekte/__tests__/abruf-vorschlaege-nicht-gelesen-1207.test.jsx (5 cas) : ROUGE 2/5 sur 8de12a0ec2, VERT 5/5 sur a6802e915c. 166 fichiers (projekte/__tests__, audit-schirm-rendu, tout ce qui cite AbrufVorschlaege/ln_abruf) : 1864/1864 en UTC et en Berlin. eslint 0, build factice OK.
- audit-schirm-rendu.test.js : seul le commentaire de l'entrée « projekte/AbrufVorschlaege » change (même ligne).

## RX-C — relecture locale indépendante de a6802e915c : **GO**
- Échec bien détecté (sitzung, netz, exception) ; QueryClient `retry: 2` (1 s, 2 s) → avis après ~3 s ; pendant les reprises `isPending` → null (pas de faux avis). Succès vide → null. Forme des données identique. Ordre des hooks inchangé. Une seule queryFn sur ["ln-abruf-dokumente"] (echtzeitKarte.js ne fait qu'invalider). AUS identique (LvLosePanel l.170, NachtragModellPanel l.335). Rouge sur la base vérifié par RX-C elle-même (worktree détaché, puis supprimé). i18n : `tt` = identité, rien à ajouter.
- Remarques : (1) une lecture tombée avec miroir servait le miroir avant → maintenant plus de propositions au premier chargement ; (2) relecture échouée après succès → avis + anciennes propositions ; (3) pas de bouton « Erneut laden » contrairement à LeseFehlerHinweis / LeerOderFehler (règle G6) ; (4) info : hors ligne navigateur → requête en pause → null (bandeau Offline couvre) ; avis répété par Los ; 3 lectures par chute (idempotent).
- **Décision M3** : corriger (1) et (3) dans un 2e commit sur la même branche (miroir gardé + avis « … nicht neu gelesen — die Vorschläge können veraltet sein. » ; sans miroir : avis « … unbekannt » ; bouton « Erneut laden » → refetch) ; (2) couvert par le texte « veraltet » ; (4) accepté. Puis nouvelle relecture locale courte, bancs UTC/Berlin, pose avec W-B.

## W-B — Team & Rollen bloqué sur « Lädt … » (oui de la propriétaire 07.12)
- Worktree M3 /home/user/wt-kontoview, branche **m3/kontoview-pose-1207** (base 8de12a0ec2). En cours au moment de l'écriture ; rapport à venir (sera ajouté ici et la branche poussée dès le commit).
- Cause visée : KontoView (src/legacy/App.jsx ~l.17806) `kontenAnfordern = useCallback(…, [])` fige isAdmin / kontenLesen / kontenSchl / loadKonten au premier rendu ; kontenAngefragt jamais remis à zéro ; SichtAnker (IntersectionObserver) ne tire qu'une fois → après un changement de profil, konten reste null → « Lädt … » (l.18094). Aucun appel admin-accounts dans les logs prod sur 3 h : cohérent.
- Attendu : banc rouge (changement de drole/kontenSchl) → correctif minimal (refs à jour + remise à zéro sur kontenSchl, lecture toujours à l'arrivée à l'écran, cache 60 s inchangé) → bancs voisins UTC/Berlin → relecture locale → pose.

## Pose prévue (W-B + W-C ensemble)
Train front m3/<nom>-pose-1207 = 8de12a0ec2 + W-C + W-B (+ b1c6b3558d de M10, commit de banc seul, à prendre ou déclarer inutile) ; aucune migration, aucune clé. dg-m8 staging puis prod, cmp paie IDENTIQUE, smoke, err24, journal CMP-PAIE-1122, verrou.

## W-C 2e commit f97ffc1f7e + RX-C2 : GO
- Miroir gardé ({ doks, gefallen }) + avis « veraltet » ; sans miroir → avis « unbekannt » ; LeseFehlerHinweis (role=alert) avec « Erneut laden » (refetch), cible 44 px par CSS locale `.abv-nicht-gelesen`. Banc 10 cas : rouge 6/10 sur 8de12a0ec2, vert 10/10. 166 fichiers (1869 tests) verts UTC et Berlin.
- RX-C2 : GO ; 16 fichiers / 745 tests verts UTC et Berlin (dont les 7 bancs LeseFehlerHinweis). Mineurs acceptés : « veraltet » teste doks.length et non ce qui est affiché ; commentaire l.17-19 périmé.
