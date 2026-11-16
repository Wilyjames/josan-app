# PLAN DE CUEILLETTE DU 43 — M6 (brouillon 05:4xZ, 16.11)

Base : la prod du 42 = 852d1a0f0e. Seul écrivain de ce fichier : M6. Registre des allumages : travail/M5/T43/ALLUMAGES-43-groupe1.md (M5).
Règles : staging avant prod ; 0 DELETE ; 0 paie par SQL ; une migration neuve s'inscrit dans NUMEROS ; un UPDATE app_config en prod = phrase du propriétaire, une clé à la fois.

## A. Code à cueillir (ordre)
Branche du train : m6/train43-cand-1116 sur 852d1a0f0e ; ASM la crée à la 1re pièce acceptée (VERDICT CTRL + OUI). Ordre M4 : ⑦ → nom neutre → R2 (b) → rueck → recht-entzogen → m5/t43-einstellungen-idem-1116 @776d5ac40d PAR FUSION en un bloc (SÛR paiea39-r tp5g 06:03Z ; CTRL CONFORME mjoh 06:28Z ; OUI M6 07:35Z (v2n3) ; FUSIONNÉ : tête 4672bbf22b, arbre aa21eee80f, lauf4 244/244, build vert ; visuel NAV37 sous EIN en local avant tout allumage).
1. Nom neutre — m5/t43-nom-neutre-1115 @c0c600b2a1 (M5), PAR FUSION. merge-tree sur 852d1a0f0e = 0 conflit (M5 n6yz). Contenu : commentaire l.836 neutre et inventaires de noms (des comptes seulement). CTRL CONFORME (b7ya 06:19Z : chaînes et commentaires seuls, 0 jeton de code). OUI M6 06:24Z → FUSIONNÉ par ASM (tête e1ba6361e4, lauf4 243/243, ra0z). Remarque : d'autres noms restent dans des fixtures → TRANCHÉ M4 le9m : traités comme réels, lot NOMS (vague NOMS-2, M5), 44 et après ; ne bloquent pas le 43.
2. rueck — remède 3 — LIVRÉ par DIAG : m6/diag-t43-1116 @f64e1a7a61 (9 commits sur 5a0de0f524), lauf4 244/244 ; monat-zu validieren FAIL→PASS ; 10 cellules rueck du 29.11 passent en MONDE (honnête, M4 peut dire non). CTRL CONFORME (qq3d 07:28Z). OUI M6 07:29Z → ASM en cerises -x (patch-id par commit).
3. R2 — option (b) — LIVRÉ par DIAG : 5a0de0f524 (m6/diag-t43-1116), seule ohne-r2 FAIL→PASS au rejeu du 26.11, lauf4 243/243. CTRL CONFORME (oinq 06:26Z). OUI M6 06:30Z → cerise -x d9ea99059e (patch-id identique ; FF impossible après la fusion) → POSÉ, tête d9ea99059e, lauf4 243/243.
4. recht-entzogen — LIVRÉ par DIAG : constat CONSTAT-B12-ALIAS-MONDE.md, @a3ae335ce0 (1 fichier doc, 0 app). CTRL CONFORME (tyxv 07:32Z). OUI M6 07:35Z → POSÉ : tête 728535d2ea (rueck + recht-entzogen), arbre 013e4932d3. Chantier alias (personVon, 862 gestes) et pièce 3 bis : TRANCHÉ M4 49ul = 44, hors 43.
0. (avant 2-4) recalage kontrollen ⑦ — LIVRÉ par DIAG : m6/diag-t43-1116 @2132e56746 sur 852d1a0f0e, 0 migration, lauf4 243/243. CTRL CONFORME (8mod 06:03Z) ; OUI M6 06:08Z → POSÉ par ASM sur m6/train43-cand-1116 (tête 2132e56746, lauf4 243/243, 3cck 06:20Z).
Après chaque pièce : CTRL contrôle → ASM cueille en avance rapide → banc. Puis jeu complet, LISTE-43 si une migration entre, garde CSS (NAV37) si du code d'écran entre.

## ÉTAT 08:07Z : 43 COMPLET — tête 4672bbf22b (6 pièces). Reste : verdict final CTRL (dont wortlaut-459 ① rouge sur IstOhnePerson.jsx, à classer ancien/nouveau), garde CSS (code d'écran LohnEinstellungen), LISTE-43 = 0 migration, puis DEMANDE de FEU à M4.

## B. Conditions avant allumage (pas du code à cueillir)
RÈGLE (M4 v8ul 06:32Z) : tout dossier d'allumage et tout visuel prouve d'abord dans le source que le code visé est atteignable à l'écran ; sinon « non observable, cause : … », jamais « 0 défaut ». Ex. : Lohneinstellungen l.129 (A12-land sans angebunden).
RÈGLE (M4 pdqb 07:30Z) : tout visuel d'allumage déclare sa carte read_from (fichier + heure, au moins read-from-prod-20261116T0720Z.json) ; CTRL la vérifie avant le verrou. n°47 : reprise EIN sur carte prod en confirmation (NAV37 après n°48, CTRL compare).
Arbres attendus (CTRL veu5) : tête en ligne droite 013e4932d3 ; après fusion einstellungen aa21eee80f, 0 ajout.
- lohn:einstellungen : la clé reste AUS. Idempotence de « setzen » PROUVÉE (M5, banc 40e63efa24, 4 tests, rouge d'abord). Select natifs CORRIGÉS en JosanWahl (7ffeb118dc NON par paiea39-r, import collé dans un commentaire → corrigé en 776d5ac40d + banc josanwahl-import, en relecture ; branche m5/t43-einstellungen-idem-1116, merge-tree 0, 76 tests verts). OUI au 43 (M4 xp1f). À cueillir APRÈS la revue de paiea39-r ; reste le visuel nav37 de l'écran sous EIN.
- P17 (zeit:zf_mineurs) : CLÉ DE PAIE (nachweis.js l.37/l.1174 via zfMineursAn). Sort du groupe 1 → groupe AVEC paie. Conditions (M5 59ee) : (a) fiche corrigée 4 effets, (b) bancs nachweis AN+AUS par les deux chemins, (c) comptage agrégé Krank week-end planifié, (d) visuel nav37 Zeiterfassung, (e) paiea39-r, (f) groupe paie. TRANCHÉ M4 xp1f 05:52Z : PAIE, hors groupe 1.
- PT409 : migration 433850 posée au 42 (en prod). Condition : lecture en prod de son effet (SELECT seulement), par A.mig.

## C. Hors code
ALLUMAGES (M4 8zvd 07:55Z, phrase du propriétaire « Allume tout directement dans le 43 », DECISIONS 07:55:38Z) : les clés (paie comprise) sortent AVEC le 43, en 4 vagues staging puis prod : V1 = 48, 39 + écrans sans paie ; V2 = smart/Josan + Plansperre ; V3 = paie 1, 2, 4, 5 ; V4 = paie D14 (3) + 54. err24 après chaque vague ; vague rouge = on retire SES clés seulement. Exclus : ArbZG (n°30), refus, n°55, gestes G. 1 visuel NAV37 d'ensemble EN LOCAL sur build de la tête 43, carte prod 07:20Z contre carte CIBLE déclarée (fichier + heure + md5), atteignabilité d'abord (M4 2vj8 ; aucune fenêtre n'ouvre le staging), 1 verrou CTRL d'ensemble (clés + md5 carte). Paie : mois témoin AUS/AN au staging, écart nommé (M5 ou paiea39-r). Clé non prête : elle attend, sans retarder sa vague ; journal prod = une ligne par clé, ancienne valeur, phrase 07:55:38Z citée (M4 431z RETENU). Clés : nom et valeur pris DANS LE CODE (M4 2vj8 ; ex. n°39 = projekte:nachtrag_tracker "an", registre corrigé par CTRL). P17 reste éteinte → 44 (M5 5rzp). ECARTS-PAIE-43.md (M5) relu par paiea39-r. RÈGLE (M4 431z) : contrôle « sans nom » de chaque dépôt AVANT push ; aucune sonde ne lit le texte entier d'un écran à noms.
- Allumages : ALLUMAGES-43 groupe 1 sans paie (M5 : n°47, n°48, n°39). Un par un, phrase du propriétaire à chaque UPDATE app_config.
- H9 mesure finale sur la prod du 42 (PERF ; lecture M6).

## D. Questions ouvertes (à M4 avec recommandation)
- R2 : DIAG prend (b), conforme à la dernière décision écrite de M4. Fermé sauf avis contraire de M4.
