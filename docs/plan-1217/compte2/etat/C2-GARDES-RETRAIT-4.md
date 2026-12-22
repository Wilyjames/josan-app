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
EN COURS (04:15Z) : q3 c2/gardes-retrait4-q3-1222 — 55 bancs à filtre local PAIE_NAME/istPaie/pathspecs neutralisés,
contre-épreuves de paie retirées ; course base/branche UTC+Berlin en cours. 8 bancs mixtes remis à la main ensuite.
PRÉPARÉ : q4 c2/gardes-retrait4-q4-1222 — point (2) : instantanés GESPERRT de fichenIndex et schalterManifest supprimés,
2 renouveleurs scripts/c2-paie/*-sperre-erneuern.mjs supprimés, bancGarde SKRIPTE_VERBOTEN vidé. Mesuré sur a638160e5b :
en lisant toute la paie, fichenIndex.json ET schalterManifest.json sortent IDENTIQUES à l'octet (rien ne change dans l'app ;
les « ~120 entrées » d'avant étaient une erreur de mesure). Les deux --pruefen passent. Course de voisins à suivre.

## RESTE (dans l'ordre)
Voir compte2/REMISE-GARDES-4.md : ~300 bancs à filtre PAIE_NAME ; pglite-ausschluss
(1 693 bancs hors suite) ; points 2 et 5 de GARDES-2.

## Décisions et pièges
- garde-p015 et verw-c-sondes : gardes Supabase/réseau (règle gardée), PAS la paie → non touchés (garde-p015 vert sous lanceur-sur.sh).
- p6 utilise la clé EXISTANTE fix:autonomie_ohne_deckel_1221 (même concept que P6) plutôt qu'une clé neuve.
- lauf4/liens ⑨ : la table LIENS-PLAN dépend de l'arbre entier → relancer liens.mjs puis --plan après toute fusion.
- liens ④ rougit sous charge (STACK_TRACE_ERROR ~20 s) des deux côtés ; seul : vert.
- pupitre-probe-1218 ① épingle le nombre de lignes de PultRegler : les ajouts de p6 sont posés sur les lignes existantes.
