# PROFIL LOHN / BÜRO — axe L (lenteur mesurée) — M2.p-lohn-l

Branche `m2/p-lohn-l-1111`, depuis la candidate du train 30 (`origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09).
Tout est LOCAL : build de prod (`vite build`, Supabase factice), monde de banc `scripts/r33/boot-bank/welt.mjs`
(PGlite, toutes les migrations, 66 Mitarbeiter inventés), doublure PgRest, Chromium, `TZ=UTC`. Requêtes hors 127.0.0.1 : 0.
Comptes : `p-rolle-lohn@bank.test` (Lohnbuchhaltung) et `p-rolle-verwaltung@bank.test` (Büro / Verwaltung).

## 1. Comment c'est mesuré

| chose | valeur |
|---|---|
| tailles | 1440×900 · 820×1180 · 390×844 avec CPU ×4 |
| passages | 5 par chiffre (contexte neuf = à froid) ; on donne la médiane et le pire |
| ligne modélisée | RTT 150 ms par réponse, 1,5 Mo/s partagés, 6 connexions (comme `scripts/k3-perf-lohn/lohn-messung.mjs`) |
| « utilisable » | l'entrée du menu est active, le contenu est peint, plus de « Lädt … », plus de `aria-busy` |
| « calme » | 500 ms sans requête neuve ni requête en vol |
| froid / chaud | 1re ouverture de l'écran dans la session (son chunk n'est pas là) / 2e ouverture |
| commits React | crochet `__REACT_DEVTOOLS_GLOBAL_HOOK__.onCommitFiberRoot` (existe dans le build de prod) |
| tâche longue | PerformanceObserver `longtask` (> 50 ms) |
| doublon | même méthode, même URL, même corps dans le même geste |
| cascade | nombre de requêtes parties APRÈS la fin d'une autre du même geste |

Sondes (rejouables telles quelles à chaque train, `--dist <build>` ou `--neu-bauen`) :

| sonde | ce qu'elle mesure | relevé |
|---|---|---|
| `scripts/profils-1111/lohn-l-ecrans.mjs` | masque, connexion, chaque entrée du menu (froid, chaud) × 3 tailles × 2 rôles | `mesures/lohn-l-ecrans-<rôle>.json` |
| `scripts/profils-1111/lohn-l-lohn.mjs` | l'écran Lohn geste par geste sur un mois plein inventé (60 personnes, ≈ 1 300 Schichten) | `mesures/lohn-l-lohn.json` |
| `scripts/profils-1111/lohn-l-serveur.mjs` | chaque lecture derrière chaque écran : EXPLAIN ANALYZE ×5 sur PGlite, index utilisable ou non | `mesures/lohn-l-serveur.json` |
| `scripts/profils-1111/lohn-l-profil.mjs` | profil CPU d'un geste (où part le calcul d'un mois), nombre d'appels par fonction | `mesures/lohn-l-profil-<geste>.json` |
| `scripts/profils-1111/lohn-l-tableau.mjs` | le tableau Markdown ci-dessous, tiré des relevés (`--avant <dossier>` : avant → après) | — |

Seuils posés (le Wortlaut ne donne pas de chiffre ; clause (44) : « PERFORMANCE (pas de double calcul, pas de double
saisie, listes et projections dérivées de la source unique) ») :

| seuil | valeur | pourquoi |
|---|---|---|
| écran utilisable, à chaud | ≤ 1 000 ms | au-delà d'une seconde on perd le fil du geste |
| écran utilisable, à froid | ≤ 2 500 ms au bureau, ≤ 4 000 ms au téléphone CPU ×4 | borne du banc K3 (`--schwelle 5000`) resserrée |
| réponse à une frappe | ≤ 100 ms de script, ≤ 2 commits | sous 100 ms une frappe paraît immédiate |
| tâche longue | ≤ 200 ms au bureau, ≤ 500 ms au téléphone | une tâche de 50 ms ×4 |
| doublon dans un geste | 0 | clause (44) |
| même calcul répété dans un geste | 1 fois | clause (44) « pas de double calcul » |
| réponse à un geste d'écriture (Freigabe…) | ≤ 1 000 ms | même raison que l'écran chaud |

Artefacts du banc, à ne pas prendre pour des fautes de l'app :
- `route` de Playwright coupe le cache HTTP : un fichier déjà servi (favicon, `index.js` redemandé par le préchargement au repos `faulVorladen`) repart au serveur. Les sondes le marquent et ne le comptent plus comme chunk (1er relevé : la colonne chunks porte encore 8,4 Ko de favicon).
- Les clés KV absentes du monde de banc reviennent vides, puis l'app demande la « part » par RPC (`app_state_eigen_*`) : dans ce monde presque toutes les clés partagées sont absentes, donc presque chaque lecture fait deux allers-retours. En vrai, seules les clés cachées par la RLS au profil font ce second aller-retour (pour lohn et verwaltung : `app:stammdaten`, `state:antraege`, `state:dispoprofiles` — vérifié sur PGlite).
- La doublure répond 400 à `select=alias:col->>champ` : l'écran Personal · Dokumente attendait alors 3 essais de la corbeille (≈ 3,1 s). Mon banc complète la doublure (classe `PgRestL`) ; le 1er relevé (4 s) est remplacé au relevé suivant.
- `admin-accounts` (fonction edge) n'existe pas dans le banc : 404 sur Stammdaten.

## 2. Tableau écran × mesures — AVANT (candidate du train 30 @2a8b95bc09)


### Écrans — rôle `lohn` (tête 2c61b86f29, 5 passages, ligne 150 ms / 1.5 Mo/s)

| taille | masque de connexion ms (pire) | chunks du masque (Ko brut / gz) | connexion → menu ms (pire) | → calme ms | requêtes | doublons | Ko gz (brut) | chunks après connexion (Ko brut / gz) | commits | tâches longues n / max ms |
|---|---|---|---|---|---|---|---|---|---|---|
| 390 | 1129 (1204) | 14 (1222 / 434) | 2628 (3023) | 3644 | 28 | 2 | 78.8 (383.7) | 10 (4898 / 1523.3) | 18 | 7 / 249 |
| 820 | 1097 (1128) | 14 (1222 / 434) | 2118 (2435) | 2660 | 31 | 3 | 78.8 (383.7) | 10 (4898 / 1523.3) | 23 | 4 / 137 |
| 1440 | 1158 (1204) | 14 (1222 / 434) | 2260 (2379) | 2976 | 30 | 2 | 78.8 (383.7) | 10 (4898 / 2208.7) | 21 | 3 / 189 |

**lohn · 390 (CPU ×4)**

| écran | froid ms (pire) | → calme | req | doublons | cascade | Ko gz | chunks n (Ko brut / gz) | commits | script ms | TL n / max | chaud ms (pire) | req | commits |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Assistenz (Lage) | 26 (34) | 35 | 0 | 0 | 0 | 0 | 0 (0 / 0) | 2 | 6 | 0 / 0 | 150 (158) | 2 | 3 |
| Josan-Assistent | 538 (592) | 542 | 0 | 0 | 0 | 0 | 2 (312.2 / 78.4) | 6 | 200 | 2 / 119 | 235 (250) | 0 | 3 |
| Controlling (Statistik) | 538 (598) | 2318 | 2 | 0 | 2 | 0 | 20 (7957.4 / 2183.4) | 5 | 100 | 3 / 96 | 159 (179) | 2 | 3 |
| Disposition | 595 (919) | 1076 | 6 | 0 | 3 | 0.2 | 2 (51 / 20.8) | 11 | 350 | 2 / 383 | 306 (316) | 4 | 6 |
| Wochen-Übersicht | 153 (171) | 337 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 2 | 64 | 1 / 142 | 119 (139) | 0 | 2 |
| Wochenbilanz | 197 (214) | 558 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 4 | 92 | 1 / 94 | 144 (171) | 0 | 3 |
| Baustellen-Postfach | 515 (622) | 1963 | 4 | 0 | 2 | 1599.1 | 1 (59.9 / 23.5) | 12 | 388 | 5 / 129 | 213 (257) | 1 | 5 |
| Datencenter | 849 (935) | 853 | 3 | 0 | 2 | 3.3 | 1 (108.5 / 36.7) | 6 | 189 | 2 / 84 | 169 (205) | 2 | 3 |
| Kraftstoff | 399 (434) | 1152 | 6 | 1 | 4 | 0.1 | 0 (8.4 / 8.4) | 13 | 128 | 1 / 76 | 130 (160) | 3 | 7 |
| Kommunikation | 735 (843) | 1776 | 25 | 0 | 4 | 2.6 | 1 (229.5 / 81.7) | 27 | 385 | 3 / 207 | 401 (553) | 21 | 23 |
| Bestätigungen | 130 (166) | 308 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 66 | 1 / 135 | 154 (189) | 0 | 4 |
| Durchführung | 409 (435) | 690 | 2 | 0 | 2 | 0.1 | 1 (28.7 / 14.5) | 8 | 108 | 2 / 103 | 204 (216) | 2 | 5 |
| Anträge | 856 (934) | 1010 | 4 | 0 | 4 | 0.3 | 1 (28.4 / 14) | 11 | 168 | 1 / 138 | 206 (240) | 2 | 9 |
| Abwesenheiten | 392 (403) | 395 | 0 | 0 | 0 | 0 | 1 (25.4 / 14.2) | 6 | 106 | 2 / 73 | 96 (147) | 0 | 4 |
| Meine Aufgaben | 403 (713) | 583 | 1 | 0 | 1 | 0 | 1 (25.4 / 13.4) | 7 | 113 | 2 / 73 | 177 (213) | 1 | 2 |
| Personal · Urlaub | 534 (545) | 1250 | 6 | 2 | 5 | 0.4 | 1 (137.1 / 39.8) | 10 | 165 | 1 / 166 | 219 (243) | 4 | 7 |
| Lohn (automatisch) | 1669 (1753) | 1973 | 9 | 0 | 4 | 0.5 | 2 (274.1 / 87.3) | 13 | 1219 | 6 / 421 | 827 (1001) | 6 | 5 |
| Lohnabrechnungen | 110 (150) | 277 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 2 | 45 | 1 / 80 | 87 (130) | 0 | 4 |
| Lohn-Monat | 357 (407) | 1021 | 4 | 0 | 4 | 2.8 | 0 (8.4 / 8.4) | 6 | 332 | 1 / 319 | 348 (379) | 2 | 4 |
| Stundenlöhne | 740 (784) | 745 | 1 | 0 | 1 | 0 | 2 (29.7 / 15.6) | 6 | 218 | 3 / 170 | 209 (262) | 0 | 3 |
| Qualitätsmanagement | 373 (380) | 704 | 2 | 0 | 2 | 0 | 1 (33.1 / 14.7) | 6 | 60 | 0 / 0 | 76 (117) | 0 | 2 |
| Protokoll & Archiv | 386 (398) | 718 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 5 | 62 | 1 / 63 | 108 (131) | 2 | 4 |
| Mein Konto | 127 (164) | 336 | 1 | 0 | 1 | 0 | 0 (8.4 / 8.4) | 3 | 54 | 1 / 79 | 122 (146) | 1 | 4 |

**lohn · 820**

| écran | froid ms (pire) | → calme | req | doublons | cascade | Ko gz | chunks n (Ko brut / gz) | commits | script ms | TL n / max | chaud ms (pire) | req | commits |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Assistenz (Lage) | 11 (16) | 16 | 0 | 0 | 0 | 0 | 0 (0 / 0) | 1 | 1 | 0 / 0 | 48 (63) | 2 | 3 |
| Josan-Assistent | 345 (359) | 348 | 0 | 0 | 0 | 0 | 2 (312.2 / 78.4) | 6 | 58 | 0 / 0 | 82 (228) | 0 | 3 |
| Controlling (Statistik) | 391 (404) | 395 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 4 | 25 | 0 / 0 | 38 (53) | 0 | 3 |
| Disposition | 356 (370) | 2408 | 6 | 0 | 3 | 0.2 | 22 (8000 / 2195.8) | 10 | 90 | 1 / 100 | 173 (188) | 4 | 6 |
| Wochen-Übersicht | 39 (51) | 219 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 14 | 0 / 0 | 38 (42) | 0 | 4 |
| Wochenbilanz | 119 (130) | 382 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 4 | 18 | 0 / 0 | 104 (128) | 0 | 3 |
| Baustellen-Postfach | 498 (501) | 1798 | 4 | 0 | 2 | 1599.1 | 1 (59.9 / 23.5) | 11 | 81 | 0 / 0 | 168 (176) | 2 | 4 |
| Datencenter | 676 (694) | 680 | 3 | 0 | 2 | 1 | 1 (108.5 / 36.7) | 7 | 43 | 0 / 0 | 42 (72) | 2 | 4 |
| Kraftstoff | 336 (337) | 1002 | 6 | 1 | 4 | 0.1 | 0 (8.4 / 8.4) | 12 | 33 | 0 / 0 | 49 (106) | 5 | 5 |
| Kommunikation | 401 (461) | 1594 | 26 | 0 | 5 | 5.1 | 1 (229.5 / 81.7) | 30 | 100 | 0 / 66 | 136 (162) | 21 | 24 |
| Bestätigungen | 34 (40) | 215 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 14 | 0 / 0 | 34 (168) | 0 | 3 |
| Durchführung | 333 (349) | 666 | 2 | 0 | 2 | 0.1 | 1 (28.7 / 14.5) | 9 | 25 | 0 / 0 | 94 (128) | 2 | 6 |
| Anträge | 659 (670) | 832 | 4 | 0 | 4 | 0.3 | 1 (28.4 / 14) | 10 | 43 | 0 / 58 | 156 (175) | 2 | 4 |
| Abwesenheiten | 324 (344) | 338 | 0 | 0 | 0 | 0 | 1 (25.4 / 14.2) | 5 | 20 | 0 / 0 | 35 (60) | 0 | 4 |
| Meine Aufgaben | 343 (390) | 486 | 1 | 0 | 1 | 0 | 1 (25.4 / 13.4) | 6 | 29 | 0 / 0 | 40 (45) | 0 | 2 |
| Personal · Urlaub | 355 (380) | 1022 | 6 | 2 | 4 | 0.4 | 1 (137.1 / 39.8) | 8 | 43 | 0 / 0 | 53 (77) | 4 | 6 |
| Lohn (automatisch) | 478 (582) | 852 | 9 | 0 | 4 | 0.5 | 2 (274.1 / 87.3) | 13 | 366 | 3 / 182 | 226 (362) | 6 | 5 |
| Lohnabrechnungen | 30 (34) | 210 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 2 | 9 | 0 / 0 | 31 (62) | 0 | 2 |
| Lohn-Monat | 164 (210) | 436 | 2 | 0 | 2 | 0.4 | 0 (8.4 / 8.4) | 4 | 74 | 1 / 106 | 159 (174) | 2 | 4 |
| Stundenlöhne | 355 (395) | 359 | 1 | 0 | 1 | 0 | 2 (29.7 / 15.6) | 6 | 57 | 0 / 92 | 50 (63) | 0 | 2 |
| Qualitätsmanagement | 334 (340) | 337 | 0 | 0 | 0 | 0 | 1 (33.1 / 14.7) | 3 | 21 | 0 / 0 | 30 (51) | 0 | 3 |
| Protokoll & Archiv | 329 (341) | 649 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 7 | 20 | 0 / 0 | 38 (49) | 2 | 4 |
| Mein Konto | 38 (59) | 218 | 1 | 0 | 1 | 0 | 0 (8.4 / 8.4) | 3 | 12 | 0 / 0 | 28 (39) | 1 | 4 |

**lohn · 1440**

| écran | froid ms (pire) | → calme | req | doublons | cascade | Ko gz | chunks n (Ko brut / gz) | commits | script ms | TL n / max | chaud ms (pire) | req | commits |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Assistenz (Lage) | 12 (18) | 16 | 0 | 0 | 0 | 0 | 0 (0 / 0) | 1 | 1 | 0 / 0 | 41 (77) | 2 | 3 |
| Josan-Assistent | 344 (353) | 348 | 0 | 0 | 0 | 0 | 2 (312.2 / 78.4) | 6 | 48 | 0 / 0 | 68 (262) | 0 | 3 |
| Controlling (Statistik) | 391 (396) | 395 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 4 | 27 | 0 / 0 | 47 (90) | 0 | 3 |
| Disposition | 368 (376) | 2183 | 6 | 0 | 3 | 0.2 | 22 (8000 / 2195.8) | 11 | 91 | 1 / 95 | 80 (144) | 4 | 6 |
| Wochen-Übersicht | 38 (41) | 220 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 14 | 0 / 0 | 39 (47) | 0 | 4 |
| Wochenbilanz | 40 (72) | 370 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 4 | 16 | 0 / 0 | 39 (61) | 0 | 3 |
| Baustellen-Postfach | 447 (473) | 1735 | 4 | 0 | 2 | 1599.1 | 1 (59.9 / 23.5) | 11 | 83 | 0 / 0 | 97 (102) | 2 | 4 |
| Datencenter | 678 (722) | 681 | 3 | 0 | 2 | 1 | 1 (108.5 / 36.7) | 7 | 40 | 0 / 0 | 109 (119) | 2 | 4 |
| Kraftstoff | 327 (340) | 1015 | 6 | 1 | 4 | 0.1 | 0 (8.4 / 8.4) | 12 | 32 | 0 / 87 | 112 (154) | 5 | 5 |
| Kommunikation | 424 (428) | 1613 | 26 | 0 | 5 | 5.1 | 1 (229.5 / 81.7) | 28 | 96 | 0 / 53 | 150 (177) | 21 | 22 |
| Bestätigungen | 32 (34) | 211 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 14 | 0 / 0 | 32 (48) | 0 | 3 |
| Durchführung | 335 (346) | 664 | 2 | 0 | 2 | 0.1 | 1 (28.7 / 14.5) | 9 | 23 | 0 / 0 | 178 (199) | 2 | 6 |
| Anträge | 669 (694) | 826 | 4 | 0 | 4 | 0.3 | 1 (28.4 / 14) | 10 | 35 | 0 / 181 | 52 (276) | 2 | 4 |
| Abwesenheiten | 332 (339) | 337 | 0 | 0 | 0 | 0 | 1 (25.4 / 14.2) | 5 | 19 | 0 / 0 | 43 (70) | 0 | 4 |
| Meine Aufgaben | 326 (343) | 510 | 1 | 0 | 1 | 0 | 1 (25.4 / 13.4) | 6 | 24 | 0 / 0 | 39 (227) | 0 | 2 |
| Personal · Urlaub | 351 (354) | 1041 | 6 | 2 | 4 | 0.4 | 1 (137.1 / 39.8) | 8 | 40 | 0 / 0 | 62 (193) | 4 | 6 |
| Lohn (automatisch) | 485 (523) | 893 | 9 | 0 | 4 | 0.5 | 2 (274.1 / 87.3) | 13 | 425 | 4 / 204 | 272 (304) | 6 | 5 |
| Lohnabrechnungen | 24 (47) | 204 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 2 | 10 | 0 / 0 | 37 (47) | 0 | 2 |
| Lohn-Monat | 173 (209) | 457 | 2 | 0 | 2 | 0.4 | 0 (8.4 / 8.4) | 4 | 84 | 1 / 69 | 197 (234) | 2 | 4 |
| Stundenlöhne | 364 (372) | 369 | 1 | 0 | 1 | 0 | 2 (29.7 / 15.6) | 6 | 54 | 0 / 0 | 238 (274) | 0 | 2 |
| Qualitätsmanagement | 325 (330) | 329 | 0 | 0 | 0 | 0 | 1 (33.1 / 14.7) | 3 | 13 | 0 / 0 | 22 (33) | 0 | 4 |
| Protokoll & Archiv | 332 (348) | 658 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 7 | 18 | 0 / 0 | 37 (55) | 2 | 4 |
| Mein Konto | 48 (87) | 223 | 1 | 0 | 1 | 0 | 0 (8.4 / 8.4) | 3 | 15 | 0 / 0 | 45 (50) | 1 | 3 |

### Écrans — rôle `verwaltung` (tête 2c61b86f29, 5 passages, ligne 150 ms / 1.5 Mo/s)

| taille | masque de connexion ms (pire) | chunks du masque (Ko brut / gz) | connexion → menu ms (pire) | → calme ms | requêtes | doublons | Ko gz (brut) | chunks après connexion (Ko brut / gz) | commits | tâches longues n / max ms |
|---|---|---|---|---|---|---|---|---|---|---|
| 390 | 1145 (1200) | 14 (1222 / 434) | 2603 (2746) | 3779 | 27 | 0 | 1679.5 (8380.1) | 9 (4802.4 / 1497.5) | 19 | 8 / 277 |
| 820 | 1133 (1275) | 14 (1222 / 434) | 2233 (2457) | 3185 | 28 | 0 | 1680.1 (8380.2) | 9 (4802.4 / 1497.5) | 27 | 3 / 154 |
| 1440 | 1132 (1250) | 14 (1222 / 434) | 1950 (2392) | 3081 | 28 | 0 | 1680.1 (8380.2) | 9 (4802.4 / 1497.5) | 21 | 3 / 126 |

**verwaltung · 390 (CPU ×4)**

| écran | froid ms (pire) | → calme | req | doublons | cascade | Ko gz | chunks n (Ko brut / gz) | commits | script ms | TL n / max | chaud ms (pire) | req | commits |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Assistenz (Lage) | 22 (25) | 26 | 0 | 0 | 0 | 0 | 0 (0 / 0) | 2 | 5 | 0 / 0 | 156 (201) | 2 | 4 |
| Josan-Assistent | 565 (574) | 569 | 0 | 0 | 0 | 0 | 2 (312.2 / 78.4) | 6 | 204 | 3 / 143 | 290 (319) | 0 | 3 |
| Controlling (Statistik) | 552 (599) | 2272 | 2 | 0 | 2 | 0 | 20 (7957.4 / 2183.4) | 5 | 120 | 3 / 101 | 174 (213) | 2 | 3 |
| Disposition | 555 (893) | 839 | 5 | 0 | 2 | 0.1 | 2 (51 / 20.8) | 10 | 322 | 2 / 340 | 271 (312) | 5 | 6 |
| Wochen-Übersicht | 155 (214) | 336 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 69 | 1 / 179 | 125 (154) | 0 | 2 |
| Wochenbilanz | 154 (189) | 321 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 86 | 1 / 99 | 185 (192) | 1 | 3 |
| Baustellen-Postfach | 481 (523) | 860 | 3 | 0 | 2 | 0.7 | 1 (59.9 / 23.5) | 9 | 288 | 2 / 108 | 256 (320) | 4 | 5 |
| Datencenter | 780 (818) | 782 | 3 | 0 | 2 | 1.2 | 1 (108.5 / 36.7) | 6 | 174 | 2 / 90 | 158 (191) | 3 | 4 |
| Kommunikation | 747 (797) | 1982 | 27 | 0 | 6 | 5.2 | 2 (249.5 / 87.3) | 26 | 408 | 3 / 195 | 433 (464) | 26 | 26 |
| Anträge | 583 (660) | 767 | 3 | 0 | 3 | 0.4 | 0 (8.4 / 8.4) | 10 | 156 | 1 / 108 | 214 (287) | 2 | 7 |
| Abwesenheiten | 379 (388) | 383 | 0 | 0 | 0 | 0 | 1 (25.4 / 14.2) | 5 | 82 | 1 / 79 | 111 (121) | 0 | 4 |
| Meine Aufgaben | 414 (429) | 577 | 1 | 0 | 1 | 0 | 1 (25.4 / 13.4) | 7 | 110 | 2 / 70 | 147 (237) | 1 | 3 |
| Unterkunft | 693 (704) | 884 | 2 | 0 | 2 | 0 | 1 (162.9 / 47.4) | 11 | 217 | 3 / 133 | 318 (337) | 3 | 6 |
| Fuhrpark | 383 (406) | 391 | 0 | 0 | 0 | 0 | 1 (110.2 / 33.3) | 8 | 81 | 1 / 84 | 125 (178) | 0 | 7 |
| Kfz-Kosten | 77 (95) | 255 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 40 | 1 / 80 | 76 (79) | 0 | 4 |
| Personal · Dokumente | 4268 (4327) | 4270 | 5 | 2 | 4 | 0.4 | 1 (137.1 / 39.8) | 13 | 608 | 2 / 225 | 3962 (4012) | 4 | 12 |
| Schulungen | 120 (130) | 300 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 71 | 1 / 109 | 97 (123) | 0 | 4 |
| Personal · Urlaub | 255 (323) | 586 | 3 | 0 | 2 | 0.5 | 0 (8.4 / 8.4) | 8 | 126 | 1 / 191 | 242 (262) | 4 | 6 |
| Bestätigungen (Büro) | 110 (166) | 289 | 1 | 0 | 1 | 0.2 | 0 (8.4 / 8.4) | 4 | 64 | 1 / 105 | 88 (114) | 1 | 4 |
| Kosten | 142 (176) | 475 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 4 | 59 | 1 / 88 | 116 (159) | 2 | 4 |
| PSA & Kleidung | 96 (119) | 279 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 47 | 1 / 91 | 104 (108) | 0 | 4 |
| Medizin. Unterlagen | 83 (130) | 259 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 41 | 1 / 97 | 80 (111) | 0 | 4 |
| Stammdaten (Verwaltung & System) | 3803 (3875) | 3822 | 5 | 0 | 4 | 0.6 | 3 (53.1 / 22.8) | 13 | 765 | 8 / 642 | 1511 (1971) | 2 | 5 |
| Qualitätsmanagement | 427 (463) | 783 | 2 | 0 | 2 | 0 | 1 (33.1 / 14.7) | 4 | 124 | 1 / 199 | 136 (156) | 0 | 3 |
| Protokoll & Archiv | 395 (413) | 694 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 6 | 77 | 1 / 60 | 125 (131) | 2 | 4 |
| Mein Konto | 152 (164) | 308 | 1 | 0 | 1 | 0 | 0 (8.4 / 8.4) | 4 | 59 | 1 / 90 | 123 (166) | 1 | 4 |

**verwaltung · 820**

| écran | froid ms (pire) | → calme | req | doublons | cascade | Ko gz | chunks n (Ko brut / gz) | commits | script ms | TL n / max | chaud ms (pire) | req | commits |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Assistenz (Lage) | 16 (19) | 19 | 0 | 0 | 0 | 0 | 0 (0 / 0) | 2 | 1 | 0 / 0 | 51 (65) | 2 | 2 |
| Josan-Assistent | 348 (352) | 354 | 0 | 0 | 0 | 0 | 2 (312.2 / 78.4) | 6 | 56 | 0 / 182 | 60 (253) | 0 | 4 |
| Controlling (Statistik) | 406 (424) | 411 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 3 | 27 | 0 / 0 | 51 (132) | 2 | 2 |
| Disposition | 371 (536) | 1899 | 5 | 0 | 2 | 0.1 | 22 (8000 / 2195.8) | 10 | 106 | 1 / 94 | 192 (210) | 4 | 6 |
| Wochen-Übersicht | 46 (89) | 231 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 17 | 0 / 50 | 48 (62) | 0 | 3 |
| Wochenbilanz | 133 (147) | 225 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 23 | 0 / 0 | 118 (141) | 0 | 4 |
| Baustellen-Postfach | 349 (353) | 667 | 3 | 0 | 2 | 0.7 | 1 (59.9 / 23.5) | 10 | 81 | 0 / 0 | 170 (182) | 3 | 5 |
| Datencenter | 677 (710) | 682 | 3 | 0 | 2 | 1.2 | 1 (108.5 / 36.7) | 6 | 43 | 0 / 0 | 44 (57) | 2 | 3 |
| Kommunikation | 396 (409) | 1406 | 26 | 0 | 5 | 2.7 | 2 (249.5 / 87.3) | 30 | 106 | 0 / 0 | 137 (239) | 22 | 23 |
| Anträge | 387 (435) | 567 | 3 | 0 | 3 | 0.4 | 0 (8.4 / 8.4) | 7 | 34 | 0 / 0 | 132 (174) | 2 | 5 |
| Abwesenheiten | 322 (323) | 327 | 0 | 0 | 0 | 0 | 1 (25.4 / 14.2) | 6 | 22 | 0 / 0 | 30 (55) | 0 | 3 |
| Meine Aufgaben | 329 (363) | 486 | 1 | 0 | 1 | 0 | 1 (25.4 / 13.4) | 6 | 27 | 0 / 0 | 43 (55) | 1 | 4 |
| Unterkunft | 512 (530) | 692 | 2 | 0 | 2 | 0 | 1 (162.9 / 47.4) | 8 | 47 | 0 / 0 | 71 (89) | 3 | 4 |
| Fuhrpark | 325 (331) | 329 | 0 | 0 | 0 | 0 | 1 (110.2 / 33.3) | 8 | 19 | 0 / 0 | 37 (42) | 0 | 3 |
| Kfz-Kosten | 25 (40) | 206 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 10 | 0 / 0 | 23 (30) | 0 | 3 |
| Personal · Dokumente | 3897 (3908) | 3900 | 5 | 2 | 4 | 0.4 | 1 (137.1 / 39.8) | 10 | 160 | 1 / 66 | 3596 (3634) | 4 | 8 |
| Schulungen | 32 (47) | 212 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 14 | 0 / 0 | 41 (74) | 0 | 4 |
| Personal · Urlaub | 60 (86) | 409 | 3 | 0 | 2 | 2.9 | 0 (8.4 / 8.4) | 5 | 24 | 0 / 0 | 69 (93) | 3 | 5 |
| Bestätigungen (Büro) | 45 (63) | 214 | 1 | 0 | 1 | 0.2 | 0 (8.4 / 8.4) | 4 | 13 | 0 / 0 | 33 (51) | 1 | 5 |
| Kosten | 29 (32) | 209 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 13 | 0 / 0 | 26 (41) | 0 | 5 |
| PSA & Kleidung | 31 (85) | 213 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 14 | 0 / 0 | 27 (30) | 0 | 4 |
| Medizin. Unterlagen | 29 (33) | 208 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 13 | 0 / 0 | 25 (31) | 0 | 3 |
| Stammdaten (Verwaltung & System) | 1538 (1870) | 1542 | 5 | 0 | 3 | 0.6 | 3 (53.1 / 22.8) | 11 | 179 | 6 / 205 | 496 (654) | 1 | 5 |
| Qualitätsmanagement | 334 (347) | 667 | 2 | 0 | 2 | 0 | 1 (33.1 / 14.7) | 4 | 26 | 0 / 0 | 49 (72) | 0 | 2 |
| Protokoll & Archiv | 330 (340) | 654 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 4 | 19 | 0 / 0 | 41 (54) | 2 | 4 |
| Mein Konto | 46 (49) | 225 | 1 | 0 | 1 | 0 | 0 (8.4 / 8.4) | 6 | 14 | 0 / 0 | 40 (54) | 1 | 3 |

**verwaltung · 1440**

| écran | froid ms (pire) | → calme | req | doublons | cascade | Ko gz | chunks n (Ko brut / gz) | commits | script ms | TL n / max | chaud ms (pire) | req | commits |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Assistenz (Lage) | 14 (16) | 17 | 0 | 0 | 0 | 0 | 0 (0 / 0) | 2 | 1 | 0 / 0 | 41 (48) | 2 | 4 |
| Josan-Assistent | 346 (394) | 353 | 0 | 0 | 0 | 0 | 2 (312.2 / 78.4) | 6 | 49 | 0 / 0 | 52 (55) | 0 | 4 |
| Controlling (Statistik) | 389 (432) | 406 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 3 | 26 | 0 / 0 | 112 (122) | 0 | 2 |
| Disposition | 363 (1518) | 1935 | 5 | 0 | 2 | 0.1 | 22 (8000 / 2195.8) | 9 | 91 | 1 / 97 | 111 (113) | 4 | 7 |
| Wochen-Übersicht | 48 (57) | 227 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 15 | 0 / 0 | 41 (55) | 0 | 2 |
| Wochenbilanz | 41 (85) | 218 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 21 | 0 / 0 | 29 (32) | 0 | 3 |
| Baustellen-Postfach | 344 (346) | 657 | 3 | 0 | 2 | 0.7 | 1 (59.9 / 23.5) | 10 | 80 | 0 / 0 | 66 (116) | 3 | 6 |
| Datencenter | 682 (697) | 686 | 3 | 0 | 2 | 1.2 | 1 (108.5 / 36.7) | 7 | 48 | 0 / 0 | 52 (63) | 2 | 4 |
| Kommunikation | 407 (425) | 1460 | 26 | 0 | 5 | 2.7 | 2 (249.5 / 87.3) | 28 | 99 | 0 / 0 | 145 (167) | 22 | 24 |
| Anträge | 418 (428) | 596 | 3 | 0 | 3 | 0.4 | 0 (8.4 / 8.4) | 7 | 35 | 0 / 0 | 51 (190) | 2 | 4 |
| Abwesenheiten | 322 (338) | 328 | 0 | 0 | 0 | 0 | 1 (25.4 / 14.2) | 6 | 22 | 0 / 0 | 37 (70) | 0 | 4 |
| Meine Aufgaben | 328 (339) | 512 | 1 | 0 | 1 | 0 | 1 (25.4 / 13.4) | 6 | 26 | 0 / 0 | 75 (243) | 1 | 2 |
| Unterkunft | 520 (598) | 712 | 2 | 0 | 2 | 0 | 1 (162.9 / 47.4) | 8 | 50 | 0 / 0 | 59 (77) | 3 | 4 |
| Fuhrpark | 328 (331) | 332 | 0 | 0 | 0 | 0 | 1 (110.2 / 33.3) | 8 | 22 | 0 / 0 | 25 (47) | 0 | 4 |
| Kfz-Kosten | 25 (55) | 205 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 12 | 0 / 0 | 26 (38) | 0 | 3 |
| Personal · Dokumente | 3970 (3995) | 3974 | 5 | 2 | 4 | 0.4 | 1 (137.1 / 39.8) | 11 | 166 | 1 / 108 | 3639 (3669) | 4 | 8 |
| Schulungen | 35 (60) | 213 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 17 | 0 / 0 | 34 (54) | 0 | 3 |
| Personal · Urlaub | 61 (188) | 418 | 3 | 0 | 2 | 2.9 | 0 (8.4 / 8.4) | 5 | 23 | 0 / 0 | 127 (152) | 3 | 5 |
| Bestätigungen (Büro) | 31 (52) | 210 | 1 | 0 | 1 | 0.2 | 0 (8.4 / 8.4) | 4 | 14 | 0 / 0 | 37 (48) | 1 | 5 |
| Kosten | 55 (127) | 237 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 4 | 14 | 0 / 0 | 37 (87) | 0 | 4 |
| PSA & Kleidung | 31 (36) | 212 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 10 | 0 / 0 | 26 (43) | 0 | 5 |
| Medizin. Unterlagen | 27 (51) | 207 | 0 | 0 | 0 | 0 | 0 (8.4 / 8.4) | 3 | 10 | 0 / 0 | 34 (129) | 0 | 4 |
| Stammdaten (Verwaltung & System) | 1063 (1176) | 1078 | 5 | 0 | 4 | 0.6 | 3 (53.1 / 22.8) | 10 | 159 | 4 / 156 | 370 (423) | 1 | 5 |
| Qualitätsmanagement | 338 (359) | 672 | 2 | 0 | 2 | 0 | 1 (33.1 / 14.7) | 3 | 29 | 0 / 52 | 38 (63) | 0 | 2 |
| Protokoll & Archiv | 326 (341) | 654 | 2 | 0 | 2 | 0 | 0 (8.4 / 8.4) | 5 | 20 | 0 / 0 | 41 (48) | 2 | 4 |
| Mein Konto | 32 (49) | 211 | 1 | 0 | 1 | 0 | 0 (8.4 / 8.4) | 4 | 14 | 0 / 0 | 40 (46) | 1 | 3 |
