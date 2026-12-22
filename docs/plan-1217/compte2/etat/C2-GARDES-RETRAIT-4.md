# État C2-GARDES-RETRAIT-4 — 22.12.2026 04:03Z

## Mission reçue
Remise compte2/REMISE-GARDES-2.md, suite : points 1, 3, 4, 7 ; point 8 suite (niveau4, selbst, pupitre Planspiel) ;
point 9 suite (filtres PAIE_NAME, scripts morts, pglite-ausschluss) ; bancs de garde (garde-p015, pilot-1218, verw-c-sondes,
oublis, voreinstellung-1219) ; gate-sweep démonté d'un bloc + LIENS refaits. Puis ordre COORD2 : m3-lohn-audit-fix-1208 et
_kasten-ohne-paie/garde-statique. Base : h80 reprise/c2-hotfix-h80-1221 042658976e.

## FAIT (tout CONTROLE-OK, lignes PRÊT dans compte2/PRETS.md)
| branche | sha | contenu |
|---|---|---|
| c2/gardes-retrait4-p1-1221 | 017f4ec314 | pilot-1218 sans contre-épreuve paie, oublis sans surveillant, 39 bancs v2 sans __ohnePaie |
| c2/gardes-retrait4-p2-1221 | 6103c51636 | gate-sweep sans gardeFs, gesperrt.json/script/banc supprimés, liens.test sans istPaie, LIENS refaits |
| c2/gardes-retrait4-p3-1221 | d4cfd13a58 | montages-fremd démonté (point 3) |
| c2/gardes-retrait4-p4-1221 | 853836f1ad | 20 bancs : numéros de ligne → motif (point 4) |
| c2/gardes-retrait4-p5-1221 | f24b5977f2 | reinheit ne refuse plus rien (point 1) |
| c2/gardes-retrait4-p6-1221 | a063a61eee | point 8 suite sous fix:autonomie_ohne_deckel_1221 (AUS, clé existante, fiche complétée) |
| c2/gardes-retrait4-p7-1221 | b2371aecff | scripts morts : bank-wache, paie-garde.wache/vite/hooks, natif-ausschluss ; session-start.sh |
| c2/gardes-retrait4-p8-1221 | 80ca1a8595 | m3-lohn-audit-fix-1208 (arête Zufuhr V2 nommée), garde-statique supprimé |
| bus | — | compte3/outils-c3/verif-pret.sh : PROD lue dans PROD-SHA (point 7) |
Les 8 se fusionnent sans conflit deux à deux et sur la prod h84 (9be3292e52). Aucune migration, aucune clé neuve.
Voisins : arbre union h80+p1…p6 contre h80, 13 387 tests UTC et Berlin : 0 échec nouveau.

## EN COURS (vague 2, base h86 a638160e5b — p1…p8 en prod, n°187)
Ordre COORD2 03:18Z : (1) ~300 bancs à filtre PAIE_NAME, (2) instantanés de paie fichenIndex/schalterManifest, (3) points 2 et 5, (4) pglite-ausschluss.
FAIT : q1 c2/gardes-retrait4-q1-1222 @bb3c634488 CONTROLE-OK (186 bancs gardeFsStreng → node:fs).
FAIT : q2 c2/gardes-retrait4-q2-1222 @6b431d1bc2 CONTROLE-OK (famille _ohnePaie.js, 19 bancs).
FAIT : q3 @b5aa3068fe CONTROLE-OK (55 bancs à filtre local). q4 @2daa51b619 CONTROLE-OK (point 2 : instantanés
fichenIndex/schalterManifest retirés, sorties identiques à l'octet). q5 @7a2b18b81d CONTROLE-OK (8 bancs mixtes).
EN COURS (04:47Z) — courses base/branche UTC+Berlin, l'une après l'autre :
- q6 (point 1) : aides de bancs Chromium à bouchons de paie neutres (_paieHorsScene, _buendelnBouchon, cssverdict, c2-paquet,
  _chromium-serie) ; _szeneWoche réexporte le vrai woche.js ; setup-paie-wache.mjs et paquet-ohne-paie supprimés. UTC : 0 nouveau rouge.
- q7 (point 1 + LAUF 4) : scripts/lib/paie-pfad.mjs#istPaie neutre ; code-anker/kontrollen/basis-tabelle/leser-anker lisent la
  paie ; instantané lauf4-paie-gesperrt (+2 json, +son banc) supprimé. Drehbuch identiques (kontrollen --pruefen 0) ;
  leser-anker passe de 1 faute (rouge sur la base, venue de la garde) à 0.
- q8 (point 1) : 23 bancs — pathspecs :(exclude…lohn…) retirés, filtres locaux neutres, fermeture.mjs neutre. Les 5 fichiers
  que q3 touche déjà sont laissés pour un paquet après la fusion de q3 (merge-tree propre avec q1…q5).
- q9 (points 2 et 5) : 3 bancs « AUS à l'octet figé sur un vieux commit » (modi-echt, meine-schritte-v2, besoin-i120) →
  comparaison au rendu actuel ; 35 it de règles d'écran du Planspiel (select, px, var(--fs-*), #000, heures) retirés,
  le reste gardé (lookbehind, supabase, ✓, imports).
NON CLASSÉ PAIE, GARDÉ : le code d'app qui cache la paie (vie privée : un MA ne voit pas les salaires ; champs sensibles hors
ligne ; Planspiel) — règles produit, hors liste de REMISE-GARDES-4.
À SIGNALER : scripts/serveur-ausschluss-1219.json écarte 427 bancs « à serveur » de la suite (même famille que pglite-ausschluss).

## RESTE (dans l'ordre)
Voir compte2/REMISE-GARDES-4.md : ~300 bancs à filtre PAIE_NAME ; pglite-ausschluss
(1 693 bancs hors suite) ; points 2 et 5 de GARDES-2.

## Décisions et pièges
- garde-p015 et verw-c-sondes : gardes Supabase/réseau (règle gardée), PAS la paie → non touchés (garde-p015 vert sous lanceur-sur.sh).
- p6 utilise la clé EXISTANTE fix:autonomie_ohne_deckel_1221 (même concept que P6) plutôt qu'une clé neuve.
- lauf4/liens ⑨ : la table LIENS-PLAN dépend de l'arbre entier → relancer liens.mjs puis --plan après toute fusion.
- liens ④ rougit sous charge (STACK_TRACE_ERROR ~20 s) des deux côtés ; seul : vert.
- pupitre-probe-1218 ① épingle le nombre de lignes de PultRegler : les ajouts de p6 sont posés sur les lignes existantes.
