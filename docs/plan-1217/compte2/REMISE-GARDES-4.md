# Remise C2-GARDES-RETRAIT-4 — 22.12.2026

Base de tous les paquets : h80 reprise/c2-hotfix-h80-1221 042658976e (= PROD-SHA du bus au moment du travail).
Paquets indépendants (fusion deux à deux sans conflit vérifiée par git merge-tree), chacun sur sa branche c2/gardes-retrait4-pN-1221.
Voisins : un arbre « union » local (h80 + p1…p6) contre h80, UTC et Berlin, vitest --reporter=json (clé « fichier > test ») ;
p7 mesuré à part (ses bancs). Détail par paquet : lignes PRÊT dans PRETS.md.

## Fait
| paquet | point | contenu |
|---|---|---|
| p1 | 9 (bancs de garde) | pilot-1218 sans contre-épreuve paie ; oublis.test sans surveillant ; 39 bancs v2 sans filtre local __ohnePaie (bloc « PAIE (V2-RECETTE 19.12) ») |
| p2 | gate-sweep | gardeFs retiré de gate-sweep.mjs ; gate-sweep-gesperrt.mjs + .json + banc supprimés ; liens.test sans istPaie ; LIENS-LAUF-4 et LIENS-PLAN refaits par liens.mjs (+ --plan) |
| p3 | 3 | c2-montages-fremd démonté (générateur, _montagesFremd.js, banc, ④ de montages-c2-1219, entrée de chaine.mjs) |
| p4 | 4 | 20 bancs : numéro de ligne → motif dans le fichier (split("\n")[N≥1], zeile(p, N), zeilen[N]) |
| p5 | 1 | reinheit : verboten et lohn toujours vides (traversée gardée) ; contre-épreuves retirées ; _reinheitJsx.js supprimé |
| p6 | 8 | sous fix:autonomie_ohne_deckel_1221 (AUS) : niveau4 (Lohn/Projekte suivent leur Stufe), selbst (« immer Stufe 1 » retiré, Bereich Lohn), pupitre Planspiel (Ablauf de paie réglable) ; fiche complétée |
| p7 | 9 (scripts morts) | bank-wache, paie-garde.wache/vite/hooks, famille natif-ausschluss supprimés ; session-start.sh build direct |
| bus | 7 | compte3/outils-c3/verif-pret.sh : PROD lue dans PROD-SHA (plus d38e6bccfa), PRETS.md lu sur le bus, exclusions de paie retirées |

## Vérifié, NON touché (pas de la garde de paie)
- parcours-015-1111/garde-p015 « LE CAS RÉEL » : garde réseau/Supabase (règle gardée) ; vert sous scripts/profils-1111/lanceur-sur.sh (23/23, 0 tentative sortante).
- profils-1111/verw-c-sondes.rouge : exige lanceur-sur.sh + SONDES_DIST (build à part) — banc navigateur, pas la paie.
- planspiel lesen/fiche.test.js:137 (RELEVE.verboten = 75) : motifs de texte « maquette ≠ prod », pas la pureté reinheit.

## Reste à faire (fenêtre suivante)
1. Point 9, filtres locaux restants : ~300 bancs portent encore PAIE_NAME / istPaie / pathspecs :(exclude…lohn…) (git grep -l PAIE_NAME -- src).
   Les 39 du motif « V2-RECETTE » sont faits (p1) ; vergleich-r11-1219 et versprechen-1219 ont une variante à la main (non faits).
2. Générateurs à instantané de paie figé : scripts/zwilling-fichen-index.mjs (+ .gesperrt.json, 119 fiches lohn*) et
   scripts/messung-schalter-manifest.mjs (+ .gesperrt.json). Lire la paie directement change fichenIndex.json (livré dans l'app)
   sur ~120 clés : à faire avec un relevé avant/après et, si l'écran change, une clé AUS. Ensuite scripts/c2-paie/ (renouveleurs) est mort.
3. pglite-ausschluss : 1 693 bancs PGlite hors suite (scripts/pglite-ausschluss-1219.json, lu par vite.config.js) ; les rentrer demande
   de les faire tourner (beaucoup de migrations lohn) — par lots, base contre branche. Son --pruefen dérive déjà sur h80 (DÉRIVE, à --graphe).
4. lauf4/liens ⑨ : la table LIENS-PLAN est liée à l'arbre ; après fusion avec d'autres lots, relancer liens.mjs puis --plan chez le poseur.
5. Points 2 et 5 de la remise GARDES-2 (bancs mixtes AUS figés ; règles d'écran des bancs de lots du Planspiel) : non commencés ici.
