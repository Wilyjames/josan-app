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

## EN COURS (06:32Z) — base des nouveaux paquets : h89 2140e85e0c.
FAIT : q11 @96f4924f75 CONTROLE-OK sur h89 (cycles-scenes-1219, le rouge qui bloquait h89 ; pas de risque d'ordre d'init).
FAIT vague 2 : q1…q5 (prod/h89), q6 @c719537d5d, q7 @db76f3c2d7, q8 @4bcf1013fa, q9 @486786db18 (points 2 et 5),
q10 @37c0553b04 (banc vite-config-fermeture) — tous CONTROLE-OK, fusions deux à deux sans conflit (merge-tree).
- (4) pglite-ausschluss + serveur-ausschluss : 2 057 bancs hors suite, lots de 150 sur h86 sans les deux exclusions : 2/14 faits en UTC
  (290/300 fichiers verts jusqu'ici ; puis Berlin) ; ne rentreront que les verts, les rouges resteront nommés.
- Après fusion de q3 (h89) : 7 fichiers (post-pose, bancGarde, k436, rollen-recht, ohne-marke, schalter-reinheit, sicht-1218).
GARDÉ (règles produit) : code d'app qui cache la paie ; hint-orange et aud-d10 (constats sur la paie elle-même).

## RESTE (dans l'ordre)
Voir compte2/REMISE-GARDES-4.md : ~300 bancs à filtre PAIE_NAME ; pglite-ausschluss
(1 693 bancs hors suite) ; points 2 et 5 de GARDES-2.

## Décisions et pièges
- garde-p015 et verw-c-sondes : gardes Supabase/réseau (règle gardée), PAS la paie → non touchés (garde-p015 vert sous lanceur-sur.sh).
- p6 utilise la clé EXISTANTE fix:autonomie_ohne_deckel_1221 (même concept que P6) plutôt qu'une clé neuve.
- lauf4/liens ⑨ : la table LIENS-PLAN dépend de l'arbre entier → relancer liens.mjs puis --plan après toute fusion.
- liens ④ rougit sous charge (STACK_TRACE_ERROR ~20 s) des deux côtés ; seul : vert.
- pupitre-probe-1218 ① épingle le nombre de lignes de PultRegler : les ajouts de p6 sont posés sur les lignes existantes.
