# PROFIL TEAMLEITER · axe L (lenteur mesurée) — M2.p-tl-l

État : **« AVANT » FAIT** sur la candidate du train 30 (`origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 ; les commits de
ma branche n'ajoutent que des bancs et des relevés). En attente du prochain train pour les chiffres « après ».

## Comment c'est mesuré
- Build de PROD local (`vite build`), monde de banc du dépôt (`scripts/r33/boot-bank/welt.mjs`, PGlite + toutes les migrations,
  `TZ=UTC`), compte `p-rolle-teamleiter@bank.test` (rôle `teamleiter`), connexion par l'onglet « Disposition ».
- **Jeu GONFLÉ (avenant 2) : 86 MA, 2 ans de semaines (+104), 6 listes `state:*` ×20 — INVENTÉ, taille réelle de la prod
  INCONNUE** (gonfleur repris de M2.p-ma-l pour que les profils se comparent). Petit monde : chiffres en fin de page.
- Double PostgREST en **vrai serveur HTTP local** (cache HTTP du navigateur actif : les `/assets` sont `immutable` comme en prod),
  réseau modèle de `bank.mjs` : RTT 250 ms + octets / 2 Mo/s, 6 connexions par hôte. Chromium ne résout que 2 hôtes locaux :
  **0 requête étrangère** dans tous les passages.
- 3 tailles : 390×844 avec CPU ×4 (téléphone), 820×1180, 1440×900 ; **3 passages** (avenant 3), médiane et pire.
- ❄ = 1re ouverture de l'écran dans la session ; ♨ = 2e ouverture (même session). « ms » = clic → dernière mutation du DOM
  avant 600 ms de calme (aucune requête en vol). Tâche longue = PerformanceObserver `longtask` (> 50 ms).
- Sondes (rejouables telles quelles à chaque train) : `scripts/profils-1111/tl-l-sonde.mjs --gonfle --etiquette <train>`
  (écrans), `tl-l-serveur.mjs --gonfle` (journal par geste, doublons, N+1, EXPLAIN), `tl-l-profil.mjs` (profil CPU sur build
  non minifié), `tl-l-initiateur.mjs` (pile JS d'une requête). Relevés : `mesures/tl-l-ecrans-t30-gonfle.json`,
  `mesures/tl-l-serveur-t30-gonfle.json`.

## Seuils posés (et pourquoi)
Wortlaut l.8328 : « une application prestigieuse ne doit pas sembler lente ou instable … fluide … rapide ». Aucun chiffre :
je pose, par analogie avec les budgets RAIL (réponse < 100 ms, tâche < 50 ms) relâchés pour un téléphone CPU ×4 :
- **tâche longue > 500 ms** sur un écran au téléphone = faute (l'écran ne répond plus au doigt) ;
- **écran rouvert (♨) > 1 s** sans donnée neuve = faute ; **requête identique répétée** dans un geste = faute ;
- **N+1** (même porte, ≥ 3 arguments différents, dans un geste) = faute ; filtre / tri d'une table **sans index** (EXPLAIN,
  `enable_seqscan=off`) = faute si la table grossit avec l'usage.

## Fautes
| n° | gravité | écran | mesure avant (jeu gonflé) | fichier:ligne | banc .rouge | routée à |
|---|---|---|---|---|---|---|
| PR-tl-l-01 | MAJEUR | Kommunikation › Anträge | 390 : ❄ 3 613 ms / ♨ 5 281 ms, **tâche longue 3 202–3 319 ms** ; 1440 : 900 ms de rendu | `src/legacy/App.jsx:13552` (`allEinsaetze(data)` refait pour chaque demande Urlaub/Krank ouverte) | `src/__tests__/profils-1111/tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (code 1) | A.u-app2 |
| PR-tl-l-02 | MAJEUR | Kommunikation › Team (et en-tête › Dispo-Team) | 390 : ❄ 1 701 / ♨ 1 654 ms ; **18 portes `rpc/*` relues à chaque ouverture**, même 2 s après | `src/modules/dispoteam/komm/KommTeam.jsx:568, 571, 646` (+ lectures au montage) | `scripts/profils-1111/tl-l-rouges.rouge.mjs --nur 02` (code 1) | M1.t-dispoteam |
| PR-tl-l-03 | mineur | connexion | tête de `state:dokumente` lue 5 fois (petit monde : 3), en cascade | `src/lib/storage.js:548` (`sKopf` sans partage de la lecture en vol) | `scripts/profils-1111/tl-l-rouges.rouge.mjs --nur 03` (code 1) | A.l-storage |

## Déjà connues (pas de nouvelle fiche ; encore là sur la candidate)
- **S-INDEX-07** (App.jsx:1646, archive lue semaine par semaine) : sur le jeu gonflé, la connexion du Teamleiter passe de
  29–30 requêtes (petit monde) à **126–129**, cascade 11 → 33, **87 × `plan_woche_lesen`** ; 390 : 11,7 s. Posée par A.u-app2
  @c6802bd072, pas encore dans la candidate. Remarque : `planung.js:1303` repasse aussi semaine par semaine dès que la fenêtre
  `sofort` dépasse 60 semaines (240 j avant + 420 j après) — voisin de S-INDEX-08 (A.l-f19).
- **PR-gf-l-02** (FaulerBildschirm, +300 ms) : visible ici sur chaque écran à la demande (❄ ≈ 300 ms plancher).
- **PR-gf-l-04** (Stammdaten, matrices de droits) : Teamleiter 390 ❄ 3 002 / ♨ 3 675 ms, tâche longue 1,4–1,7 s, 10 829–15 240 nœuds.
- **PR-verw-l-03** (geteilt-spaet au démarrage) : chargé à la connexion du Teamleiter aussi.
- **PR-gf-l-03 / PR-verw-l-01** (app_state sans index `updated_at`) : le relevé de 2 min passe aussi chez le Teamleiter.

## Constats sans fiche (et pourquoi)
- **8 Mo de `rpc/dokumente_koepfe_stand_seit`** à chaque connexion et rechargement : **artefact du monde de banc**. Les fiches
  fabriquées par `welt.mjs` (`dokumente()`) portent leur poids dans `positionen` ; la tête serveur ne retire que `tabellen` et
  réduit `felder` (`src/lib/dokument/koepfe.js:23-33`), donc la « tête » y est la fiche entière. Prod 03.11 : 765 Ko
  (migration 20261103171500, BEFUND). Reste vrai : au rechargement, la base du delta (`kopfStand.js`, `basis`, en mémoire) est
  perdue → lecture entière à chaque démarrage. Non routé : pas mesurable honnêtement sur ce monde.
- **Kosten & Erlöse / Rentabilität / Cockpit / LN (♨)** : tâches longues 0,9–1,6 s au téléphone sur 2 ans ; profil CPU : coût
  réparti dans le calcul des salaires (`zuschlaegeFuer`, `isoDay`, `lohnVoll`) sur toutes les semaines, pas une ligne unique.
  À revoir avec la taille réelle (inconnue) ; non routé.
- `rechte_katalog` lu en entier sans index (321 lignes, catalogue fixe) : normal. `datencenter_zurueckstellungen` : 0 ligne.
- Le 1er passage « froid » paie la compression gzip du serveur de banc (2,7 s contre 1,1 s) : corrigé dans le banc
  (précompression) pour les trains suivants ; la médiane l'écarte déjà.

## Tableau écran × mesures (jeu gonflé, candidate train 30)
| écran | 390×844 CPU×4 ❄ méd / pire | 820×1180 ❄ | 1440×900 ❄ | 390 ♨ | 820 ♨ | 1440 ♨ | req ❄/♨ (390) | Ko ❄ | doublons | cascade | commits ❄ | tâche longue max 390 ❄/♨ | chunks gz Ko |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| démarrage à froid (→ formulaire calme) | 1161 / 2689 | 2209 / 2253 | 2300 / 2300 | — | — | — | 0/— | 0 | 0 | 0 | 3 | 304/— | 2095 |
| connexion (→ Lage calme) | 11741 / 12016 | 9009 / 9034 | 8949 / 9068 | — | — | — | 129/— | 10592 | 4 | 33 | 35 | 434/— | 545 |
| repos après connexion (préchargement) | 0 / 761 | 0 / 0 | 0 / 0 | — | — | — | 4/— | 23 | 1 | 4 | 10 | 667/— | 0 |
| démarrage à chaud (rechargement) | 11189 / 11453 | 8816 / 8821 | 8799 / 8807 | — | — | — | 125/— | 10591 | 2 | 30 | 32 | 318/— | 0 |
| Assistenz `lage` | 0 / 0 | 0 / 0 | 0 / 0 | 133 / 166 | 24 / 24 | 22 / 24 | 0/2 | 0 | 0 | 0 | 1 | 0/135 | 0 |
| En-tête › Benachrichtigungen (cloche) `kopf›glocke` | 27 / 55 | 8 / 8 | 7 / 8 | 12 / 30 | 2 / 2 | 3 / 4 | 5/4 | 4 | 0 | 3 | 4 | 77/71 | 0 |
| En-tête › Dispo-Team (chat) `kopf›dispo-team` | 1987 / 2044 | 1711 / 1714 | 1708 / 1750 | 1663 / 1703 | 946 / 946 | 1004 / 1009 | 22/21 | 14 | 0 | 5 | 23 | 224/276 | 0 |
| En-tête › Suche in der ganzen App `kopf›suche` | 937 / 1008 | 801 / 807 | 817 / 853 | 722 / 831 | 577 / 578 | 581 / 582 | 3/3 | 0 | 0 | 3 | 3 | 97/114 | 0 |
| Josan-Assistent `assistent` | 331 / 341 | 631 / 642 | 635 / 638 | 309 / 330 | 79 / 110 | 73 / 104 | 0/0 | 0 | 0 | 0 | 4 | 252/279 | 64 |
| Koordination `koord` | 700 / 724 | 572 / 574 | 578 / 584 | 146 / 171 | 30 / 42 | 30 / 42 | 1/3 | 0 | 0 | 1 | 7 | 86/148 | 13 |
| Alle Aufgaben `todosall` | 149 / 155 | 31 / 46 | 40 / 44 | 105 / 144 | 36 / 39 | 32 / 37 | 0/0 | 0 | 0 | 0 | 5 | 112/69 | 0 |
| Ziele `ziele` | 68 / 79 | 13 / 14 | 13 / 15 | 53 / 100 | 13 / 13 | 12 / 12 | 0/0 | 0 | 0 | 0 | 2 | 70/53 | 0 |
| Überwachung `ueberwachung` | 56 / 77 | 17 / 19 | 14 / 16 | 69 / 112 | 12 / 17 | 12 / 16 | 0/1 | 0 | 0 | 0 | 3 | 57/70 | 0 |
| Cockpit `cockpit` | 301 / 360 | 49 / 50 | 45 / 52 | 897 / 923 | 190 / 217 | 184 / 194 | 5/3 | 43 | 1 | 2 | 6 | 899/898 | 0 |
| Monat & Statistik `monat` | 793 / 895 | 581 / 586 | 590 / 608 | 2952 / 3209 | 44 / 60 | 49 / 60 | 2/18 | 0 | 0 | 2 | 6 | 190/174 | 0 |
| Kosten & Erlöse `finanzen` | 1756 / 2033 | 410 / 553 | 365 / 394 | 2923 / 6206 | 370 / 380 | 325 / 384 | 0/3 | 0 | 0 | 0 | 4 | 1548/1535 | 0 |
| Controlling `rentab` | 91 / 95 | 553 / 614 | 419 / 487 | 1098 / 1112 | 270 / 290 | 304 / 305 | 0/2 | 0 | 0 | 0 | 2 | 1016/1072 | 0 |
| Disposition `plan` | 1414 / 1455 | 1013 / 1057 | 946 / 982 | 1138 / 1201 | 606 / 622 | 608 / 631 | 4/5 | 4 | 0 | 2 | 7 | 572/220 | 9 |
| Wochen-Übersicht `quartal` | 257 / 307 | 43 / 48 | 36 / 39 | 134 / 143 | 40 / 45 | 36 / 45 | 0/0 | 0 | 0 | 0 | 4 | 183/133 | 0 |
| Wochenbilanz `bilanz` | 96 / 103 | 34 / 34 | 31 / 33 | 81 / 133 | 21 / 30 | 24 / 27 | 0/1 | 0 | 0 | 0 | 4 | 98/83 | 0 |
| Baustellen-Postfach `postfach` | 751 / 783 | 370 / 376 | 363 / 364 | 669 / 686 | 650 / 663 | 635 / 650 | 1/1 | 0 | 0 | 1 | 5 | 409/335 | 0 |
| Datencenter `datencenter` | 1317 / 1329 | 900 / 901 | 895 / 921 | 1039 / 1087 | 652 / 655 | 645 / 650 | 3/3 | 54 | 0 | 2 | 9 | 182/300 | 28 |
| Datencenter › Dossiers `datencenter›dossiers` | 203 / 227 | 45 / 59 | 31 / 59 | 215 / 241 | 39 / 51 | 50 / 59 | 0/0 | 0 | 0 | 0 | 4 | 86/78 | 0 |
| Datencenter › Zu klären `datencenter›zuklaeren` | 428 / 448 | 296 / 300 | 301 / 302 | 387 / 463 | 292 / 293 | 291 / 292 | 1/1 | 0 | 0 | 1 | 4 | 90/72 | 0 |
| Leistungsnachweise `ln` | 64 / 66 | 1306 / 1473 | 1257 / 1513 | 2315 / 2453 | 964 / 1086 | 932 / 1002 | 0/3 | 0 | 0 | 0 | 4 | 1031/1609 | 26 |
| Notation & Stellungnahme `notation` | 385 / 415 | 300 / 306 | 306 / 309 | 128 / 138 | 25 / 38 | 35 / 55 | 0/0 | 0 | 0 | 0 | 5 | 61/128 | 7 |
| Material `material` | 842 / 933 | 564 / 564 | 583 / 587 | 683 / 685 | 554 / 559 | 553 / 562 | 2/2 | 0 | 0 | 2 | 12 | 142/108 | 9 |
| Material-QR `matverfolgung` | 748 / 779 | 304 / 313 | 304 / 306 | 161 / 199 | 28 / 31 | 37 / 41 | 0/0 | 0 | 0 | 0 | 7 | 191/136 | 30 |
| Kraftstoff `fuel` | 1002 / 1048 | 835 / 840 | 845 / 846 | 715 / 731 | 560 / 562 | 555 / 560 | 5/5 | 0 | 0 | 3 | 17 | 88/150 | 0 |
| Kraftstoff › Anfragen `fuel›anfragen` | 0 / 195 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0/0 | 0 | 0 | 0 | 1 | 0/0 | 0 |
| Kraftstoff › Belege & Konten `fuel›belege` | 13 / 15 | 4 / 4 | 4 / 4 | 7 / 14 | 2 / 2 | 2 / 2 | 0/0 | 0 | 0 | 0 | 2 | 53/0 | 0 |
| Kraftstoff › Verbrauch `fuel›verbrauch` | 52 / 62 | 7 / 9 | 9 / 9 | 31 / 36 | 6 / 10 | 8 / 9 | 0/0 | 0 | 0 | 0 | 3 | 81/62 | 0 |
| Kommunikation `showroom` | 1701 / 1735 | 1428 / 1461 | 1463 / 1512 | 1654 / 1692 | 1421 / 1464 | 1455 / 1501 | 23/21 | 11 | 0 | 5 | 21 | 301/240 | 0 |
| WhatsApp `wa` | 474 / 518 | 111 / 127 | 201 / 217 | 387 / 502 | 99 / 127 | 180 / 267 | 0/2 | 0 | 0 | 0 | 4 | 0/198 | 0 |
| Bestätigungen `unbest` | 175 / 228 | 29 / 35 | 28 / 30 | 212 / 268 | 32 / 2636 | 36 / 40 | 0/1 | 0 | 0 | 0 | 4 | 136/213 | 0 |
| Durchführung `durchfuehrung` | 888 / 907 | 851 / 853 | 832 / 838 | 173 / 178 | 1308 / 3020 | 2789 / 3705 | 2/2 | 0 | 0 | 2 | 11 | 107/151 | 0 |
| Durchführung › Zeiterfassung (Ist-Zeiten) `durchfuehrung›zeiterfassung` | 1041 / 1145 | 867 / 1137 | 865 / 1058 | 0 / 0 | 0 / 10 | 0 / 8 | 2/0 | 1 | 0 | 2 | 6 | 111/0 | 0 |
| Anträge `antr` | 3613 / 3783 | 1954 / 2081 | 1711 / 2030 | 5281 / 5508 | 1585 / 1654 | 1840 / 5406 | 4/2 | 4 | 0 | 2 | 8 | 3319/3202 | 6 |
| Abwesenheiten `abwesenheiten` | 460 / 461 | 307 / 307 | 306 / 312 | 153 / 275 | 38 / 42 | 38 / 45 | 0/0 | 0 | 0 | 0 | 8 | 96/154 | 6 |
| Abwesenheiten › Zeiterfassung `abwesenheiten›zeiterfassung` | 116 / 158 | 28 / 35 | 23 / 24 | 0 / 0 | 0 / 0 | 0 / 0 | 0/0 | 0 | 0 | 0 | 3 | 118/0 | 0 |
| Meine Aufgaben `todos` | 1040 / 1136 | 828 / 829 | 853 / 854 | 155 / 206 | 41 / 54 | 40 / 41 | 2/2 | 0 | 0 | 2 | 8 | 109/138 | 5 |
| Unterkunft `unterkunft` | 2256 / 2353 | 1690 / 1733 | 1740 / 1783 | 383 / 408 | 80 / 93 | 115 / 129 | 7/6 | 4 | 0 | 5 | 17 | 273/367 | 39 |
| Fahrgemeinschaften `fahrgemeinschaft` | 1129 / 1155 | 837 / 847 | 862 / 865 | 236 / 276 | 56 / 60 | 50 / 61 | 2/2 | 0 | 0 | 2 | 8 | 101/237 | 17 |
| Verwaltung & System `stamm` | 3002 / 3260 | 1268 / 1317 | 991 / 1260 | 3675 / 3981 | 814 / 814 | 648 / 656 | 5/5 | 106 | 0 | 2 | 6 | 1417/1726 | 7 |
| Projekte `projekte` | 1588 / 1610 | 334 / 343 | 327 / 328 | 1154 / 1248 | 858 / 872 | 857 / 873 | 3/3 | 0 | 0 | 3 | 13 | 170/256 | 21 |
| Qualitätsmanagement `abweichungen` | 323 / 329 | 304 / 306 | 305 / 306 | 50 / 52 | 8 / 12 | 8 / 11 | 2/2 | 0 | 0 | 2 | 5 | 57/51 | 6 |
| Protokoll & Archiv `dokumentation` | 870 / 930 | 822 / 823 | 823 / 823 | 654 / 658 | 547 / 555 | 555 / 559 | 2/2 | 0 | 0 | 2 | 5 | 78/79 | 0 |
| Verlauf `verlauf` | 639 / 640 | 575 / 575 | 571 / 576 | 357 / 373 | 284 / 289 | 280 / 283 | 1/1 | 3 | 0 | 1 | 5 | 82/82 | 8 |
| Mein Konto `konto` | 210 / 265 | 30 / 30 | 30 / 32 | 125 / 164 | 21 / 27 | 25 / 25 | 1/1 | 0 | 0 | 1 | 4 | 131/73 | 0 |
| Mein Konto › Benachrichtigungen `konto›benachrichtigungen` | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0/0 | 0 | 0 | 0 | 1 | 0/0 | 0 |
| Mein Konto › Mein Zugang `konto›zugang` | 0 / 0 | 0 / 0 | 0 / 0 | 320 / 406 | 0 / 0 | 0 / 0 | 0/0 | 0 | 0 | 0 | 0 | 0/0 | 0 |

Repères (médiane) — 390x844@4 : formulaire affiché 1063 ms, menu affiché après connexion 3494 ms, au rechargement 3679 ms ; 820x1180@1 : formulaire affiché 705 ms, menu affiché après connexion 2653 ms, au rechargement 2623 ms ; 1440x900@1 : formulaire affiché 699 ms, menu affiché après connexion 2732 ms, au rechargement 2616 ms.

## Petit monde de banc (sans gonflage) — pour comparer
1440×900, 1 passage : démarrage à froid 2 408 ms, connexion 6 901 ms (29 req, 8,4 Mo, cascade 11).
390×844 CPU ×4, 5 passages (relevé interrompu par un redémarrage de la session) : démarrage à froid 2 446–2 494 ms,
connexion 7 446–7 789 ms, rechargement 7 144–7 825 ms ; 820×1180, 2 passages : connexion 6 619–6 682 ms.
Anträge au bureau, 1 passage : 1 094 ms (contre 3,6 s au téléphone sur le jeu gonflé).
