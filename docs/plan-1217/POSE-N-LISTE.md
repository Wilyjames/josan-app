# POSE N — liste vivante des candidats (COORD, mise à jour à chaque PRÊT)

Base : la tête FINALE de reprise/pose-1218-m (PRÊT RECETTE), qui contiendra le hotfix prod 89ca6594d4.
Pour B (pose n à blanc) : fusionner dans cet ordre ; un sha plus récent sur la même branche remplace l'ancien.

## Compte 1
| # | Branche | sha | Fenêtre | Note |
|---|---|---|---|---|
| 1 | reprise/b-k1-zweiter | dcd5d96544 | B | migration 550000 |
| 2 | reprise/audit-17-1218 | 2731ac02db | B | |
| 3 | reprise/b-pilot-coherence-1218 | a67f20eaa8 | B | |
| 4 | reprise/quellen-h-1218 | 1b718d10dc | QUELLEN | |
| 5 | reprise/quellen-pf-1218 | 121b99f53c | QUELLEN | |
| 6 | reprise/dossier-g-n-1218 | b59a8b2ac3 | DOSSIER | |
| 7 | reprise/dossier-g7-1218 | 35762a32ed | DOSSIER | migration 540200 |
| 8 | reprise/dossier-540300-1218 | db527c919e | DOSSIER | migration 540300 (après 540200 ; son banc c2 remplace la version it.fails) |
| 9 | reprise/besoins-c2-1218 | af7f886ac3 | QUELLEN+DOSSIER | |
| 10 | reprise/v2-raccord-audit16-1218 | 0e38f41661 | RACCORD | |
| 11 | reprise/v2-g3-parallel-1218 | 5b38f54e1f | V2 | contient G5 |
| 12 | reprise/planspiel3-e8b-1218 | 67b698fb5f | PLANSPIEL-3 | |
| 13 | reprise/planspiel2-d1-1218 | e454bb7716 | PLANSPIEL-2 | APRÈS e8b ; contient E3 |
| 14 | reprise/planspiel2-ablauf-innen-1218 | 69fbf7081e | PLANSPIEL-2 | 700 intérieurs |
| 15 | reprise/planspiel2-kw-leser-1218 | ddaa7e6a87 | PLANSPIEL-2 | 6 lecteurs KW |
| 16 | reprise/planspiel2-f43-1218 | 596332e33f | PLANSPIEL-2 | contenu dans 17 (ne pas fusionner seul) |
| 17 | reprise/planspiel3-f43-1218 | e862459bef | PLANSPIEL-3 | garde commune _innen.js |
| 18 | reprise/planspiel3-abdeckung-1218 | 385b40850d | PLANSPIEL-3 | contient 15 (KW) + 16/17 (f43) ; ort.kanal ouvre Signale |
| 19 | reprise/p-liste-1218 | 3637b76e14 | P | liste suit KW + couche |
| 20 | reprise/v2-mz-lotc-1218 | 48b34b50f5 | MZ | |
| 21 | reprise/v2-mz-audit104-1218 | 6d32d6b8d7 | MZ | |
| 22 | reprise/terrain-ma-echt-1218 | a131179421 | TERRAIN | crash Heute MA + Lage 0 |
| 23 | reprise/quellen-null-1218 | 1de5665410 | QUELLEN | |
| 24 | reprise/quellen-null-fix-1218 | 6a086229e8 | QUELLEN | fix:null_statt_0_1218 |
| 25 | reprise/wochenplan-gleichzeitig-1218 | b688ca6796 | ROUGES | |
| 26 | reprise/rouges-chunk-1218 | 0746dbb384 | ROUGES | |
| 27 | reprise/rouges-403-1218 | 17df74ae46 | ROUGES | migration 560000 |
| 28 | reprise/c-couverture-1218 | cf7c38990f | C | bancs seulement |
| 29 | reprise/fuhrpark-gleichzeitig-1218 | d195cd1653 | TERRAIN | |
| 30 | reprise/b-projekte-deckel-1218 | 48e8da908d (migration 600000) | B | avant tout pont_1218 |
| 31 | reprise/v2-mz-e7-1218 | 26ad4b7318 | MZ | |
| 32 | reprise/dossier-signale-sicht-1218 | 92745bcddb | DOSSIER | |
| 33 | reprise/b-k4 — sans objet (K4 déjà dans pose m) | — | — | |
| 34 | reprise/quellen-verboten-1218 | 76659753e6 | QUELLEN | lookbehindErsatz.js + ficheSaeubern.js |
| 35 | reprise/dossier-signale-alle-1218 | 22ea1e50d6 | DOSSIER | contient 9593aed09e ; KOORD_ENTSCHEIDUNG_1219 (11 types) |
| 36 | reprise/vitesse3-1218 | 967427600f | SELBST | perf:start_schlank_1218 ; Leitstand via LEITSTAND_ERGAENZUNGEN |
| 37 | reprise/dossier-wochen-montag-1218 | 3482bb771c | DOSSIER | bug prod zwilling/echt.js:97 lundi UTC |
| 38 | reprise/planspiel3-sicht-ma-1218 | (à venir) | PLANSPIEL-3 | après 17 ; fuites MA F52 |
| 39 | reprise/dossier-k1-zweiter-fix-1218 | 212ce1471f | DOSSIER | migration 570000, après 1 (F49-2) |
| 40 | reprise/dossier-lage-umfang-fix-1218 | c2ef09a5d2 | DOSSIER | après 4 (F49-3) |
| 41 | reprise/dossier-g5-number-1218 | 74f573379e | DOSSIER | après 11 (F49-4) |
| 42 | reprise/c-probe-fix-1218 | (à venir) | C | après P-A 0e7fefbfbd (F49-1) |
| 43 | reprise/quellen-compat-ios-1218 | 8c114b5dda | QUELLEN | garde compat-ios-build |
| 44 | reprise/mz-ios-pdf-1218 | (à venir) | MZ | pdf.js worker + BroadcastChannel (peut-être pose m) |
| 45 | reprise/planspiel2-nurselbst-1218 | 9f6a7ec25c | PLANSPIEL-2 | M1–M9 |
| 46 | reprise/p-f37-1218 | 1a2fe5e05a | P | concept:v2_bestaetigung_verantwortlich_1219 ; KriseChronik 6 lignes complétées |
| 47 | reprise/p-signal-innen-1218 | ae2f463136 PRÊT 01:08 | P | intérieurs des 5 signaux sans intérieur |
| 48 | reprise/raccord-zwei-tabs-c1-1218 | (à venir) | RACCORD | F48 a/b/c, migrations 580000+ |
| 49 | reprise/dossier-r6-zwei-tabs-1218 | 50213c418f (contient g7 35762a32ed) | DOSSIER | F48-3, migration 590000 |
| 50 | reprise/planspiel2-signale-szene-1218 | 32efa4d44d | PLANSPIEL-2 | 47 sig.* reliés à l'intérieur Signale (+5 de P à venir) |
| 51 | reprise/start-rpc-1218 | b70495d079 | SELBST | banc start-rpc 273 appels |
| 52 | reprise/planspiel3-sicht-ma-1218 | 65dd1c8023 PRÊT 01:02 | PLANSPIEL-3 | F52 P1/L1/B1 |
| 53 | reprise/c-probe-fix-1218 | 4aa7b552bd | C | remplace la ligne 42 |
| 54 | reprise/raccord-zwei-tabs-c1-1218 | 3f245fef9b | RACCORD | remplace la ligne 48 |
| 55 | reprise/dossier-migrations-pose-n-1218 | 6c9373a01f | DOSSIER | outil d'audit (pas d'app) |
| 56 | reprise/dossier-c2-patchs-1218 | da0351a8bd | DOSSIER | patchs c2 SQL 01-05 (595000-595400) + R2/R3 + JS 01 ; après 540300 ; conflits speicher.js à unir avec 590000/G7 |
| 57 | reprise/dossier-c2-patchs-n-1218 | 00702d4079 | DOSSIER | SQL 07 (595600, fix:ereignis_frist_vorwaerts_1219) + F50 garde bureau ; après 503600 |
| 58 | (voir 30) | — | — | |
| 59 | reprise/dossier-rouges-n-1218 | c4631e4c39 | DOSSIER | NACH_661000 +200000 ; SPAETER [503600] |
| 60 | reprise/raccord-c2-patchs-js-1218 | eb79ee2b76 | RACCORD | patchs JS c2 ; union relecture-pose-m.test.js avec DOSSIER |
| 61 | reprise/raccord-c2-patchs-js-03b-1218 | e3cd0ff9a9 | RACCORD | patch 03b sur f43 |
| 62 | reprise/planspiel-v2-1218 | 563590a25b | PLANSPIEL | MONTAGES : Zentrale E6, Quartiere E5, tampons QUELLEN, catalogue 1217 ; contient planspiel2-d1 + quellen-montage |
| 63 | reprise/c-vt2609-1218 | b213902078 | C | oracle vt2609 (aussi pose m) |
| 64 | reprise/planspiel2-abdeckung-haeuser-1218 | d64fed23ef | PLANSPIEL-2 | outil innen-abdeckung (maisons du canevas) |
| 65 | reprise/mz-ios-pdf-1218 | f93bf79dc8 | MZ | AUSSI POSE M (pdf.js iOS + BroadcastChannel) |
| 66 | reprise/v2-mz-ba1-garde-1218 | 88ff55f7b8 | MZ | garde B-A1 (avec 21 audit104) |
| 67 | reprise/quellen-innen-quellen-1218 | 0638a43359 PRÊT | QUELLEN | 11 sources + tampons Zentrale/Quartiere + fix:planspiel_null_1218 |

## Compte 2
Selon docs/plan-1217/compte2/LIVRAISON-C2.md ; aucune branche c2 sans keine-paie vert (c2-relecture 9e4af07e67 obligatoire dans la chaîne). Rouges ouverts c2 : chiffres-einsatz (useC2Quellen.js 143 lignes), t12 (ETAT-CIBLE chat_ereignis_1219), zeit (useC2Quellen hôte non nommé), pilot-173-174, maxalter-band-1219, sicht-1218 (pris par C2-ROUGES-POSE-N) ; warum-dossier-aus-1218 (F53) + warum-fahrten-1218 (F54) + ereignisse-r10-pglite (F55).
| 68 | c2-einstellen-a (voreinstellung modell/personal/szenario/ziel) | ca8427420b | compte 2, repris par COORD 00:53 (était perdu) ; touche concept-v2-modell-1218.md comme F56 |
| 69 | c2-einstellen-b (voreinstellung ausfuehrung/dossier/propagation/zeit) | 1fe7773c69 | compte 2, repris par COORD 00:53 (était perdu) |
| 70 | F56 profil-double | 54f7db240a (ou e6cbdb62ce via c2-integration) | compte 2 |
| 71 | c2-audit-12 (audit §12 compte 2, oublié) | 2dec4196a6 | compte 2, repéré par DOSSIER T1 00:54 |
| 72 | LANGUE R05 « (Berliner Zeit) » | dans 0a0caa03ae (n°74) | C | fait |
| 73 | dossier-rueckweg-16-6 (A3, banc seul) | 81487c2748 | DOSSIER |
| 74 | c-sprache-n (LANGUE-1+2, A24, A29, n°72) | 0a0caa03ae | C | modifie 2 attentes de krise-voll-1218 (Bett-C → ein Bett) : prévenir P |
| 75 | rollen-a35 (31 Stellen classées, wache 13/13) | bd80407ab4 | QUELLEN | seul rollen-inventar-bestand.json |
| 76 | planspiel3-a26 (pilote : profil inconnu → invalide, clé concept:v2_population_1219) | 84f6d80e52 (A26+A27+A31, droit pilote via role_permissions) | PLANSPIEL-3 | |
| 77 | dossier-a2-entscheidung (écran créer/prüfen/décider un dossier, clé concept:v2_entscheidung_anlegen_1219) | 0bc4298ac0 | DOSSIER | base 50213c418f (n°49) |
| 78 | c2 patchs pose-m-bloquant 02-gefahr, 03-gen-lookbehind, 04-garde-json (git am, ordre) | 4932e2de99 (docs) | compte 2 → B | 01 va dans la pose m (RECETTE) |
| 79 | c-fichen (7 Rückweg des fiches compte 2, docs) | 723d616907 | C | |
| 27b | rouges-403 suite (diag-1119 : import JSON fix403 retiré) | b19a244ce1 | ROUGES | par-dessus 17df74ae46 déjà fusionné ; 35 bancs chromium en cours |
| 80 | b-audit-a14-a21 (projets plafonnés à 2, clé concept:v2_projekte_deckel_1219 ; A21 documenté) | b6ba18d476 | B | |
| 81 | b-a36-rueckgaengig (fiche vernetzung_rueckgaengig : Empfehlung an) | a7f4755872 | B | |
| 82 | quellen-a39 (droit aux noms Planspiel = hatRecht ansicht.plan, clé fix:planspiel_namen_recht_1219) | 663250e52f | QUELLEN | |
| 83 | quellen-a16-a20 (conclusions périmées invalidées ; détecteur de contradictions, clés fix:schluss_veraltet_1219 / fix:quellen_widerspruch_1219) | 40ade67b36 (+A42 bandeau Widerspruch dans la Lage) | QUELLEN | touche la garde zeit-audit13 du compte 2 (1 ligne) |
| 84 | c2-f55-reste (ETAT-CIBLE chat_ereignis_1219, g6 SANS_AUCH 503600) + patch besoins/f55/01 (signale.js, zone planspiel1215) | 2fd7bb83ec | compte 2 → B | règle A37(2) / 14.15 |
| 85 | c2-a17-geld (1 seul fait auftrag, clé concept:v2_auftrag_ein_fakt_1219) | 6aa6923afe | compte 2 → B | A17 |
| 86 | POSE-N-DELTA-C2 ⑤ c2-168-appelant (fiche neuberechnen_1219) | 1e0c4e75f3 | compte 2 → B | règle A37(1) ; dans le delta c2 que B prend |
| 87 | mz-schirm-vide (FallEinheiten/FallNacht dans VIDE_PAR_DESSEIN, banc seul) | a011ba5ea6 | MZ | |
| 88 | planspiel3-a32 (écran Zweite Verantwortung, clé v2audit:k1_zweiter_1218) | be1e8b1155 | PLANSPIEL-3 | |
| 89 | planspiel ZEIT (curseur KW = Zeitregler, clé planspiel:zeit_1218) | dc0931a134 | PLANSPIEL | sur MONTAGES 563590a25b (62) |
| 90 | raccord A44 (garde rückgängig = miroir serveur zwilling_regler_garde) | d2211dd0b6 | RACCORD | |
| 91 | raccord A36 (fiche audit16 : Empfehlung aus) | 9ffa4fd3f6 | RACCORD | |
| 92 | dossier A30 (glossaire corrigé + volet Begriffe, clé concept:v2_glossar_1219) | 9855818ce0 | DOSSIER | |
| 93 | mz-schnell-n (groupe geteilt-mz, interrupteur build VITE_PERF_MZ_SCHNELL_1218 AUS = dist identique ; MZ à froid −3,0 s) — REMPLACE 1629017257 et 0d63f6b580 | 37ccd0b036 | MZ | PRÊT 02:41, bancs UTC+Berlin verts ; après pose en prod : allumer build-schalter.json |
| 94 | c-lage-null (V2LageVoll.jsx:30 garde null) | 26298b1683 | C | |
| 95 | c-fichen-2 (6 fiches complétées, docs) | ceb89c8169 | C | |
| 96 | dossier-lauf-leser (3 lecteurs ajoutés à LAUF_LESER, sicht-1218 vert) | 1105ac10f8 | DOSSIER | |
| 97 | terrain-a25-kennung (carte Leitung : Kennung → nom via namenRegel, clé fix:v2_leitung_kennung_1219) + A36 fiche terrain_l1 | 3d28389c20 | TERRAIN | |
| 98 | raccord-rouges-base-n (ecrans-172 base App.jsx 7c9d345f77 ; Profil parallel/vertraege-echt ; Profil modell remonté) | 276014a48f | RACCORD | docs + banc |
| 99 | quellen-a15 ① (version de la Bestätigung lue côté client, module pur, clé fix:bestaetigung_version_1219) | 19cef8c4ae | QUELLEN | ②③ avec TERRAIN ; jamais bestaetigung/logic.js dans v2/** |
| 100 | p-audit-a13 (A13 escalade via catalogue, A18 textes was, A22 domaines + stufe-v1 probe.js) | 82b9389adb | P | 3 clés fix:v2_eskalation_katalog_1219 / fix:v2_signal_was_text_1219 / fix:v2_signal_domaenen_1219 |
| 101 | dossier-a44-garde (buero injecté dans speicher.js, écran A2 « Nur für das Büro. ») | 31f5500351 | DOSSIER | base 0bc4298ac0 (#77) ; corrige aussi speicher-r6 |
| 102 | quellen-c22 (tampon Vertretungsplan collé sur la ligne existante de V2MeinZwilling, 0 ligne ajoutée) | 30995a9e36 | QUELLEN | base essai 712e099b4b |
| 103 | zugang-c1-motif (harnais `?(url|raw|worker|inline)(&|$)`, 1 ligne de banc) | d3cc25dafe | ROUGES | depuis essai c66236039a ; seul rouge restant = 2.5rem F12 (compte 2, clé concept:v2_zugang_1219) |
| 104 | raccord-heute-zuerst E-1/E-2 (HeuteZuerst monté dans tagesbericht/index.js, lignes complétées, rôle de l acteur) | f172f69a52 | RACCORD | base essai c66236039a ; banc heute-zuerst-host-1219-chromium 7/7 |
| 105 | dossier-a44e (buero sur dossierLesen/messung dans V2Ausfuehrung, lignes complétées ; stufe-v1 + EntscheidungAnlegen) | 0e636dbd78 | DOSSIER | base #101 31f5500351 ; NOUVELLE clé fix:v2_dossier_garde_1219 (avec concept:v2_dossier_1218) |
| 106 | dossier-a30-glossar (plus de chemin lib/vernetzung en clair) | de2f44248a | DOSSIER | suite de 9855818ce0 (#92) |
| 107 | quellen-a15 ②③ (Version der Bestätigung sur la ligne « Signal an dich », hooks.js + SignalMarken lignes complétées, garde aucun bestaetigung sous v2) | 87096688a2 | QUELLEN | remplace #99 19cef8c4ae (même branche) ; clé fix:bestaetigung_version_1219 |
| 108 | dossier-app-basis (bases App.jsx R7 dans ecrans-echt/warum/terrain-1218 + preuve des 3 lignes) | c20cacb520 | DOSSIER | base e19e77461b ; bancs seulement |
| 109 | terrain-namen (preuve des noms 15 BUERO + MA « Du », docs + script, noms masqués) | fcff095a6b | TERRAIN | sur 3d28389c20 (A25) ; docs seulement |
| 110 | p-pose-n-rouges (montagen 3 mots ligne complétée, patch c2 vague6/03 6 lecteurs ohneAblauf = 11, stufe-v1 innenMotor) | cdf3928281 | P | base essai e19e77461b ; avec #105/#106 stufe-v1 24/24 |
| 111 | quellen-a61 cliquet keine-paie (.jsx en cliquet ROUGE_JSX_19_12 = 50, traceur _paieSpur qui n ouvre jamais la paie) | 8992caa14f | QUELLEN | base e19e77461b ; porte appTor.js + exemple à suivre ; coupes par propriétaire ensuite (A61-KEINE-PAIE-JSX.md) |
| 112 | dossier-listes-fermees (lot6, niveau4, events-factures import réel, r33 commentaire, resilienz, architektur §1b.5) | 61dce844ca | DOSSIER | base e19e77461b ; 2 rouges restants = compte 2 (zyklus.js, Choix.jsx) |
| 104-bis | (note sur #104, pas un lot : doublon de numéro renommé par V2-RACCORD 19.12) ⚠ BLOQUÉ PROD : HeuteZuerst.jsx → fixProfileSicht1216 → roles → lohnKontoProfile (cliquet A61) | f172f69a52 | RACCORD | correctif demandé 02:09 ; levé par #117 fab3d265e3 |
| 113 | raccord-json-chromium (greffon jsonAlsModul commun dans _chromium.js, banc json-als-modul) | b8cee05d40 | RACCORD | base 712e099b4b ; harnais seulement |
| 114 | c2-audit12-gf (Arbeitsunfall/gesundheit → GF toujours, tout de suite ; terrain_alarm/nicht_verfuegbar avec chefin) | 9430a45e28 | compte 2 | base e19e77461b ; clé concept:v2_audit_12_1219 allumable après fusion ; alarm_vorrang a463b2d3c3 = DOUBLON, NE PAS fusionner |
| 115 | quellen-rollen-a35ter (wache 13/13 : rueckRecht classé tor via zwilling_buero_profile, audit12 LEITUNG_OBEN/MANUELL reclassés après GF) | 4eba6d959b | QUELLEN | APRÈS #114 9430a45e28 ; contient rollen-rueck 12efe52691 ; d83bebe6a0 (a35bis) REMPLACÉE, ne pas poser |
| 116 | dossier-lot6-bestaetigung (PUR_NAMENTLICH + hooks.js → quellen/bestaetigungVersion.js, contrôles étroits) | 663f9fb9b4 | DOSSIER | base 453bb89053 ; banc seul |
| 117 | raccord-heute-zuerst-paie (HeuteZuerst lit les profils par lib/akteurKarte, plus de fixProfileSicht1216) | fab3d265e3 | RACCORD | base f07082ce10 ; DÉBLOQUE #104 |
| 118 | raccord-rouges-base-n2 (zeit V2_HOSTS + app-kopplung base R7) | 17037b8945 | RACCORD | base e19e77461b ; bancs seuls |
| 119 | c-fermeture-2 (A49 4 groupes, A50, A46 Preis nicht gelesen, A48 préférences nicht gelesen) | 4c66524113 | C | base 712e099b4b ; clé fix:v2_fermeture_1219 |
| PROD 02:28 | reprise/pose-1219-wenn = cff1236f3d + PLANSPIEL-2 c9992ec3b3 (« Wenn? » 390) | c9992ec3b3 | COORD | build factice rc 0 (0 vrai hôte), staging puis prod, bundle index-BB3Y_N-V.js servi, smoke |
| 121 | quellen-a61 porte (kern/appTor.js + appFaul, filler supabase.js:581 / FaulerBildschirm:216, SignalMarken guéri, 6 hôtes faul) | ff1328994c | QUELLEN | sur #111 ; cliquet .jsx 50→49 |
| 122 | terrain-a59 (V2TerrainMa sans bestaetigung, porte depuis MaHeute ; garde kein-bestaetigung-import) | 5e374b0ee9 | TERRAIN | base 712e099b4b |
| 123 | raccord-a52 T08 (banc largeur bande premium) | c99ec46e67 | RACCORD | harnais seul (annoncé n°120 à B : même lot) |
| CLÉS 02:31 | fix:zeit_berlin_ma_1218, fix:planungspanel_1218, netz:app_config_wache → AN staging puis prod (C §16.1–16.3, code en prod) | — | COORD | smoke 8/8, logs 20 min sans erreur |
| 124 | c-fermeture (commentaire) | 9e12f6dad0 | C | LIVRAISON-COMPLETE A (ROUGES) |
| 125 | v2-mz-ba1-garde (banc) | 88ff55f7b8 | V2/MZ | banc seul |
| 126 | c9-v2 (banc kein-freies-identifiant) | d346e47ce4 | C | banc seul |
| 127 | planspiel3-e8 (1 ligne de banc) | 57c2dc7242 | PLANSPIEL-3 | banc seul |
| 128 | dossier-a63-garde-1219 (A63 : nichtBuero suit zwillingBuero sous fix:v2_dossier_garde_1219, F50 inchangée AUS) | df327dbc57 | DOSSIER | a63 9/9 + voisins verts |
| 129 | planspiel-v2-1218 lot ③ (intérieur d'Ablauf, planspiel:ablauf_innen_1218 AUS, lecture seule) | d7ee63beb5 | PLANSPIEL | 30/30 UTC+Berlin, sécu 9/9, build 0 hôte |
| 130 | quellen-a61-n-1219 (= #121 A61 résolu avec #107 sur SignalMarken:15 + zeit.test V2_HOSTS 4af95a1f8d) — REMPLACE #121 ff1328994c | 1eac85cb73 | QUELLEN | zeit 33/33, app-tor 4/4, keine-paie 422/423 (zweiterStand) |
| 131 | raccord-buero-listen-1219 n°25 A52(b) (Vertretungsplan + Fristen dans appStand/v2Lage, concept:v2_buero_listen_1219 AUS, sans migration) | a96ee906bb | RACCORD | 4/4 pglite UTC+Berlin, voisins verts, build 0 hôte |
| 132 | p-liste-1218 (bancs H6 Liste, câblage déjà dans l'essai) | d7b74cd00e | P | banc seul |
| 133 | motif-mz-bancs-1219 (5 harnais chromium : motif ?worker&url, faux « skipped » → verts) | 89aec5766a | ROUGES | harnais seul, UTC+Berlin verts |
| 134 | planspiel-vorladen-1219 (perf:planspiel_vorladen_1219 AUS : préchargement du code Planspiel pour BUERO_PROFILE, ville −1,3 s) | 1a8e72b93c | SELBST | 8/8 UTC+Berlin, build 0 hôte ; mz-1218 rouge App.jsx préexistant |
| 135 | v2-recette-an-c1-1218 (recette AN 33 clés, rapport + scripts ; 0 défaut hors terrain_1217/echte_daten) | 80e623b337 | V2 | docs/scripts seul ; 23 clés concept:v2_* allumées STAGING 02:45Z, prod après verdict CSS V2 |
| 136 | mz-baenke-basis-1219 (banc mz-1218 ⑥ base App.jsx = R7-FIX, 30/30) | 56f43a687a | MZ | banc seul |
| 137 | c-quellenband-a61-1219 (A61 : QuellenBand + V2Krise par la porte, keine-paie .jsx 49→17 ; contient #130) | 196bffae7b | C | zufuhr 5/5, zeit 33/33, keine-paie 422/423 (zweiterStand) |
| 138 | planspiel2-innen-ablauf-titel-1219 (InnenAnsicht : « nicht gelesen » au lieu de 0 ; liens Ablauf nommés) — base PROD, candidat hotfix avec PLANSPIEL-3 visuel | 199e8e25b0 (=8067cb0c6d + banc sans skip) — **EN PROD 03:20Z (d6362d262f)** | PLANSPIEL-2 | innen-ansicht 40/40, chromium 2/2 UTC+Berlin |
| 139 | c2-seul-zyklus-couche-1219 (I105 n°1) | 7d2cd7fc6b | COMPTE 2 | 1 commit sur 88ae62f970 |
| 140 | c2-seul-lookbehind-banc-1219 (I105 n°3) | 219e2dbe66 | COMPTE 2 | banc |
| 141 | c2-seul-garde-cycles-1219 (I109) | 7399d46a85 | COMPTE 2 | 1 commit sur 88ae62f970 |
| 142 | c2-seul-defauts-1219 (I106 n°3) | 3d3b1fbb41 | COMPTE 2 | 2 commits sur f07082ce10 |
| 143 | c2-seul-r33-1219 (I115, banc seul) | 2492304cde | COMPTE 2 | banc |
| 144 | c2-seul-a54-appelants-1219 (A54 final, remplace dc1bca2297/aae4a12beb) | ddd6faafd4 | COMPTE 2 | 4 commits + merge 436faa2846 |
| 145 | c2-seul-audit-10-4-1219 (I112) | bbe613d570 → **REMPLACÉE par 4cf7d4cb31** (compte 2 02:45 : NE PAS POSER bbe6, déjà posée vague 17 → B la REVERT puis pose 4cf7d4cb31) | COMPTE 2 | |
| 146 | c2-seul-reinheit-paie-1219 (I117 ① : Gegenprobe kern.test ne LIT plus 72 fichiers de paie → 0) | 7ff8148471 + **ff3983e6c1** (maLohnSicht, sur 5b7489ad20) | COMPTE 2 | PRIORITAIRE (garde paie) ; + maLohnSicht.js ajouté à PAIE (décision COORD 02:47) |
| 147 | c2-seul-zyklus-traeger-1219 (I99 ① fix:v2_zyklus_traeger_1219 AUS ; Projekte rien d'automatisé) | 668b3b989c | COMPTE 2 | 2 commits sur 436faa2846 |
| 148 | c2-seul-nutzen-bilanz-1219 (I99 ② V2Nutzen « Veränderungen im Zeitraum », lecture seule, sans montant) | cf08a6bb0d | COMPTE 2 | 1 commit sur 436faa2846 |
| 149 | PATCHS compte 2 à appliquer par P : besoins/lookbehind-gen/01 (PRIORITAIRE, régression nameSaeubern du n°78) puis régénérer fiche.gen.json par script ; besoins/choix-tor/01 (option 1 : anfrageTor seule entrée, liste FERMÉE) ; besoins/audit-final-reste/01 (après #147) et 02 | — | P | branches c2-patch-* à venir |
| 149a | c2-patch-lookbehind-gen-1219 (régression nameSaeubern corrigée ; vorErsatz dans src/lib/vorErsatz.js neuf ; fiche.gen.json régénéré c747ee2f…) | ffb50cc632 | P | lookbehind-gen-gleich 5/5, compat-ios 5/5, regex 16/16 |
| 149b | c2-patch-choix-tor-1219 (option 1 : anfrageTor seule entrée, liste fermée ; concept:v2_faisable_1219 AUS ; ajouts repliés sur lignes existantes) | aa0c92d489 | P | faisable 19/19, ecran-choix 15/15, chromium 5/5 |
| 150 | mz-schnell-an-1219 (build-schalter.json VITE_PERF_MZ_SCHNELL_1218 = an ; APRÈS #93) | a5000eea21 | MZ | build AN 161 assets, 0 hôte, Planspiel ouvert |
| 151 | c24-garde-f-essai-1219 (remplace c24-garde-f-1217 9d2b630041 : bancs ablaeufe-1216 réellement exécutés + dokumente-schirm, 3 listes régénérées par script ; altWeg déjà dans l'essai) | eb71a1a907 | C | bancs/docs seuls, verts UTC+Berlin |
| 152 | c-registre-read-from-1219 (read_from.json source : 3 clés AN prod 02:31Z, nachtrag) | dd4ff9a32e | C | docs ; REGISTRE-LIVRAISON régénéré à la pose |
| 153 | terrain-am-datum-1219 (maEcht lit schichtKey/snap de la vraie porte : jour + statut justes ; « (Datum nicht gelesen) » jamais « am — ») — base PROD, hotfix avec #138 + visuel P3 ; requis avant concept:v2_ecran_terrain_1217 | ffc01dad39 — **EN PROD 03:20Z (d6362d262f)** | TERRAIN | am-datum 9/9 chaîne réelle UTC+Berlin, voisins verts |
| 154 | c-d5-rouges-1219 (D5/D5bis ré-ancrés par script, docs générées ; après #151 : relancer katalog-bauen + vernetzung-bauen) | 93edc60ba5 + **780e346a5d** (c-d2-registre-1219 : d2 registre + d5bis ré-ancré après A53-2) | C | d2 10/10, d5 5/5, d5bis 11/11 |
| 155 | planspiel-v2-1218 lot ④ Südtor (planspiel:innen_ansicht_1218 + innen_baustelle_1218 AUS ; contient ③ #129) | f486560ad0 | PLANSPIEL | 24/24 UTC+Berlin, sécu 9/9, build 0 hôte |
| 156 | mz-a53-1219 A53-1 (fix:v2_a53_rueckweg_1219 AUS : lien v2fall:2 échéance+retour, tuile→dossier+période+retour) | 283cdf3072 → **426ab5a061** (A53 complet + NACH/SANS_AUCH/ohne ; c0b0b26225 ; A53-2 E-9 + migration 20261219540000 zwilling_fakten_lesen +fuer_mich, à appliquer par COORD) | MZ | 7/7 + e9 6/6 UTC+Berlin |
| 157 | v2-warum-essai-1219 (bancs warum remis au vert ; Lot C déjà dans l'essai via 46892ad945 → v2-warum-1218 16b3b8ec31 REMPLACÉE) | 3813b71b64 | C | bancs seuls, warum ×9 verts UTC+Berlin |
| 158 | planspiel-a5-spiegel-1219 (A5 planspiel:spiegel_1217 AUS, miroir lecture seule Leitung ; remplace planspiel-korrektur-1216 de39631b80) | 8c2abba295 | PLANSPIEL | 23/23 UTC+Berlin, sécu 9/9, AUS octet |
| 159 | raccord-zeit-doublon-1219 (zeit.test doublon useC2Quellen l.324 retiré ; revue #145 OK) | 357d51b842 | RACCORD | zeit 33/33, audit-10-4 26/26 |
| 160 | v2-visuel-1219 (CSS V2 : vergleich_tranche 390, ecran_vergleich 1280, selbst_faelle 390, V2E_ECHT_CSS) — **EN PROD 03:31Z (pose-1219-hotfix3 = a6dfc5b801)** ; **21 clés concept:v2_* ALLUMÉES en prod 03:33Z** (ecran_lage, lage_voll, lage_gesten, lage_kopf_details, ecran_wochenplan, ecran_dossier, warum, ecran_mz, ecran_stadt, ecran_selbst, selbst_faelle, ecran_steuerung, zwilling_suite, ergebnis, libellen, signale, quellen_zeit, assistent, modell, vergleich_tranche, krise_voll) ; vergleich/krise écrans : attente Geld copie (b) | a6dfc5b801 | V2 | 64 bancs, S23 0 relevé, smoke 8/8 |
| 161 | c2-seul-a06-6-1219 (A06-6 dans V2Tafel, = a54 + 1 commit) | 502ebd7a4f | COMPTE 2 | |
| 162 | c2-seul-zeitband-1219 (audit 13.1 Bezugszeit) | 940368998b | COMPTE 2 | sur d48aa44d08 |
| 163 | c2-seul-rang-1219 (6 cherry-pick : inverse-reel, abwaegung-rang, banc rang-schalter…) | 7b4ab60d2a | COMPTE 2 | sur 1127c6eda2 |
| 164 | c2-seul-signal-eintraege-1219 (banc speicher-r6/audit) | 983c63cddf | COMPTE 2 | banc |
| 165 | c2-seul-fiches-reste-1219 (3 fiches COMPTE2-1219 corrigées) | 43dace724e | COMPTE 2 | docs, sur 5b7489ad20 |
| 166 | PATCHS compte 2 (2e lot) : besoins/rouges-tete/01 (P) ; besoins/defauts-c1/01-paie-code-casse (QUELLEN, examen : ne JAMAIS affaiblir la garde paie) ; besoins/saut-m-n 01-02 (COORD, SQL) | — | P / QUELLEN / COORD | |
| 167 | quellen-a61-eg-pilot-1219 (A61 (2) : V2Pilot → appHatRecht/appMeineProfile par la porte ; 6 bancs c2 complétés) | cead9902aa | QUELLEN | 106 verts UTC+Berlin |
| 168 | dossier-lecteur-pur-1219 (freigabe1216 + zwillingRegler/stand → lib/schalterKarte, 0 paie) | 7384ec9742 → dans **15be4f2593** (dossier-a60-a63-essai-1219, sur f6173a5375 : A63+A60+lecteur pur, keine-paie 437/437) | DOSSIER | lecteur-pur 5/5, 329 bancs |
| 169 | dossier-a60-zweiter-1219 (A60 : zweiterStand + V2Zweiter à 0 paie, droit injecté ; **keine-paie .js plus aucun rouge**) | 8441930cb9 → dans **15be4f2593** | DOSSIER | a60 7/7, a32 17/17, 113 bancs |
| 170 | terrain-a4-exklusiv-1219 (A4 : trg_42_exklusiv_a4 lit + véhicule, fix:exklusiv_ressource_1219 AUS en base ; migration 20261219510000 + inverse, à appliquer par COORD) | 63f9eb339a | TERRAIN | a4 9/9, ~30 gardes UTC+Berlin ; AN = refus au lieu d'avertissement (annoncer à l'Unterkunft) ; matériel non couvert |
| 171 | quellen-kv-a10-nk-1219 (faux WARNING KV-DROITS A10 : {} → [] ; migration 20261219550000 greffe + inverse) | 2e4301ef04 | QUELLEN | kv-a10 4/4, balayage 8/8, g6 10/10 |
| 172 | raccord-z1-docs-bancs-1219 (docs + bancs des z1 c-reste / rouge-t6 / autopilot ; 0 fichier produit ; correction R1 concept-reste 14/14) — prime sur les verdicts « abandonnée/remplacée » de §A-z1 pour ces 3 | 80fd4872af | RACCORD | bancs UTC+Berlin verts |
| 173 | DOCS/BANCS du jour : raccord-verdicts-cles-1219 95265d8b45 (banc) + dossier-a61-analyse-1219 9b47774aa8 (doc) + recette-pose-n-1219 41ebcaa173 (doc) | 3 shas | RACCORD/DOSSIER/RECETTE | docs/bancs seuls |
| 174 | p-garde-chiffres-1219 (faux positif /lohn/i sur signalOhneAblauf.js : exception d'UN chemin exact KEIN_LOHN, motif inchangé, témoin signalOhneAblaufLohn.js reste rouge) — vérif QUELLEN requise | 4a92fcc8c1 | P | chiffres-einsatz 20/20, témoin 2/2 |
| 175 | terrain-recette-ruhig-1219 (recette AN attend un DOM stable avant capture ; faux Mängel animation levés) | 72d7c5fe06 | TERRAIN | scripts ; teamleiter+fuhrpark@1280 0 Mangel UTC+Berlin |
| 176 | z1-farbe-regler-1219 (seul LIVRER des 40 z1 ; zwilling:farbe_premium_1213 AUS) | c769b68155 | ROUGES | farbe 5/5, AUS octet |
| 177 | zeit-audit13-widerspruch-1219 (banc #162 : widerspruchLage.js importeur nommé) | 575491ec67 | ROUGES | zeit-audit13 10/10 |
| 178 | rollen-recht-1219 (droits par role_permissions, fix:rollen_recht_1219 AUS ; migration 20261219610000 + inverse, COORD) | b2872c8f52 | RECETTE | rollen-recht 28/28, 292 fichiers |
| 179 | raccord-anciens-docs-1219 (11 anciennes branches docs/outils ; outils offenbach : JAMAIS exécutés sans ordre du Chef) | 765d260e4b | RACCORD | 0 fichier produit |
| 180 | quellen-cliquet-pilot-1219 (V2Pilot + pilotHost retirés de ROUGE_JSX_19_12) | 576d7a2adf | QUELLEN | keine-paie |
| 181 | c2-patch-audit-final-01-1219 3f95ea3634 + c2-patch-audit-final-02-1219 7836f988ac (signale→audit12 ; QuellenBand Zuständig, fix:v2_quellen_zustaendig_1219 AUS) | 2 shas | P | verts UTC+Berlin |
| 182 | c-skips-1219 (design-browser ⑤ sans skip ; app-pruefung ④ constat) | dc2e6a4069 | C | 6/6 |
| 183 | c2-patch-rouges-tete-1219 (lot6-konvergenz : 4 importeurs appTor déclarés, vérification étroite) | 0463f7aa3d | P | lot6 10/10, zeit 33/33 ; rouges-tete/02 = déjà #177 |
| 184 | raccord-audit104-garde-1219 (garde audit-10-4 bornée au diff exact f172f69a52/fab3d265e3) | df12fd0f26 | RACCORD | audit-10-4 21/21 |
| 185 | v2-geld-kopie-1219 (b) : « Betrag nicht freigegeben » hors GELD_PROFILE sous fix:v2_geld_sicht_1218 | 0cf942c777 | V2 | EN PROD 1219 ~03:50Z = reprise/pose-1219-hotfix4 (base a6dfc5b801) ; geld-kopie 18/18, build faux 156/0 hôte, bundle index-D7GBWZjE.js, smoke 8/8 ; vergleich_1217/krise_1217 allumées après le visuel master/chefin de V2 |
| 186 | c-registre-revision-1219 (registre.mjs:153 sans HEAD ; read_from.json remis à add3bfd119) | a11159605b | C | REMPLACE #152 dd4ff9a32e (ne pas poser) ; registre-1217 6/6, registre-recette 8/8, c2registre 13/13, build 167/0 |
| 187 | planspiel-vorladen-2-1219 (premier geste → quellenVorziehen ; perf:planspiel_vorladen_1219) | b20a4ad94d | SELBST | sur #134 1a8e72b93c ; PlanspielTor intouché ; ville −3,0 à −3,3 s ; banc 20/20, keine-paie 345, garde-epingles 11, puls 17 ; build 161/0 |
| 188 | planspiel2-quelle-wort-1219 (mot lisible au lieu de la clé dans « nicht gelesen ») | 056ae1ff0f | PLANSPIEL-2 | base prod c9992ec3b3 ; candidat HOTFIX avec Klickzonen ; quelle-wort 6/6, 38 fichiers UTC+Berlin, build 187/0 |
| NOTE P1 V2 | a131179421 (lage-null) + 3d28389c20 (A25 Kennung) sont DANS l'essai → arrivent avec la pose n ; clé P1 V2 reste AUS jusque-là | — | COORD | 03:58 |
| 189 | REMPLACÉE par #203 — c-fermeture-repin-1219 (fermeture-1219 comparé à la prod a6dfc5b801 ; choixWelt +2 exactement) | e63cbda5bb | C | 12/12 UTC+Berlin, build 167/0 |
| 190 | p-liste-1218 H6 (couche Liste dans appDaten, 2 lignes complétées) | d7e363f706 | P | = #132 d7b74cd00e + P.md ; sécurité 9/9 ; montagen-1218 1 rouge réglé par #110 cdf3928281 |
| 191 | c2-int-403-c2-1219 (PROPOSÉ par V2-RACCORD, oublis 03:45Z) | f6f2f9ee3b | compte 2 | conflits : générés seuls (fichenIndex, schalterManifest) |
| 192 | c2-int-zwilling-graphe-1219-tete (PROPOSÉ par V2-RACCORD, oublis 03:45Z) | b71e1b07a4 | compte 2 | sur la tête n ; contient c2-int-zwilling-reel-1219-tete e691ecef34 ; générés seuls |
| 193 | c2-int-solveur-1219 (PROPOSÉ par V2-RACCORD, oublis 03:45Z) | b6513e478f | compte 2 | générés seuls |
| 194 | c2-int-solveur-schnell-1219 — LIVRABLE tel quel (revue P 04:03 : F13 dépend de c28d473a63 ; concept:v2_perf_1219 AUS ; p95 ×5,7) | 77b7c5352a | compte 2 | À CONFIRMER : porte c28d473a63 « WIP C2-PERF — pour le lot vitesse du compte 1, non livré » (personal/motor.js, suchenSchnell.js, szenario/gesamt.js) ; générés seuls |
| 195 | c2-seul-zugang-c1-1219b (PROPOSÉ par V2-RACCORD, oublis 03:45Z) | 00dde100b8 | compte 2 | générés seuls |
| 196 | c2-int-montages-1219 (PROPOSÉ par V2-RACCORD, oublis 03:45Z) | 7cd71a8bd9 | compte 2 | fusion propre |
| 197 | c2-int-pilot-branche-1219 (PROPOSÉ par V2-RACCORD, oublis 03:45Z) | b109e9b51e | compte 2 | rebase : conflit V2Pilot.jsx (même ligne que la suivante) ; REMPLACÉ PAR #207 (chaîne c2-int-pilot-plan) |
| 198 | c2-seul-keine-paie-jsx-1219 (PROPOSÉ par V2-RACCORD, oublis 03:45Z) | d5fd5ad957 | compte 2 | rebase : conflit V2Pilot.jsx ; à poser avec la précédente |
| 199 | c2-seul-rang-delai-1219 (PROPOSÉ par V2-RACCORD, oublis 03:45Z) | f1e05aba45 | compte 2 | fusion propre (délai 120 s d'un banc) |
| 200 | REFUSÉ (QUELLEN 04:04 : sans objet, #174 exclut déjà signalOhneAblauf.js ; digitalOhneDokument.js sans rouge) — c2-besoins-nicht-lohn-1219 | 3961227111 | compte 2 (patch C1) | fusion propre ; À VÉRIFIER : garde keine-paie, /lohn/i gardé mais 2 chemins exacts exclus (NICHT_LOHN) |
| 201 | v2-tranche-telefon-1219 — EN PROD 1219 ~03:58Z = reprise/pose-1219-hotfix5 3da90656fb (0cf942c777 + dd120b5d5f), bundle index-Dxk-Nar0.js, smoke 8/8, tranchevgl+geld-kopie 28/28, build 156/0 | dd120b5d5f | V2 | rebase : conflit TrancheVergleich.jsx |
| 202 | DOUBLON de #189 — c-fermeture-repin-1219 | e63cbda5bb | C | fusion propre (fermeture-1219 réépinglé sur la prod a6dfc5b801) |
| IGNORER | planspiel-vorladen-2-1219 @20cf838212 (inventaire codeVorladen) | 20cf838212 | SELBST | doublon de RECETTE rollen-recht2 ; poser b20a4ad94d (#187) seulement |
| 203 | c-fermeture-repin-2-1219 (réépinglé sur la prod hotfix4 0cf942c777 ; vergleich.js 65) | b7c2aaa57c | C | REMPLACE #189 e63cbda5bb ; 12/12 UTC+Berlin ; build 167/0 |
| 204 | mz-a53-zahl-1219 A53-4 (libellule « für mein Profil » compte seulement ma liste ; fix:v2_a53_rueckweg_1219 AUS) | 15f2d49321 | MZ | sur essai 8eb5d3e2ae ; mz-a53-zahl 5/5, mz-1218 30/30, audit-10-4-suite 13/13, zeit 33/33 ; build 167/0 |
| 205-bis | c2-seul-aus-octet-global-1219 (numéro pris en même temps par SELBST #205 ; PROPOSÉ par V2-RACCORD, oublis 04:00Z : banc Chromium global « toute clé c2 AUS = pose n à l'octet », docs + banc seuls) | 8d00abc3d1 | compte 2 | fusion propre ; 3 fichiers (fiche audit, json, banc) |
| 205 | selbst-zurueck-recht-1219 A44 (Rückgängig sans darf : aucun appel serveur ; texte de refus GF) | f56f5c1241 | SELBST | sur essai f5b5566928 ; a44 9/9, selbst-faelle 32/32, keine-paie 440/440, raccord-c1-aus 9/9 ; build 167/0 |
| 206 | c2-int-fristen-fragil-1219 (PROPOSÉ par V2-RACCORD, oublis 04:05Z : écran « Fristen und Fragilität », fristenHost par la porte A61 appFaul) | 8ec54390d1 | compte 2 | conflit : fichenIndex (généré) seul ; couvre le fristenHost de c2-seul-paie-porte ; REMPLACÉ PAR #222 (version b5) |
| 207 | c2-int-pilot-plan-1219 (PROPOSÉ par V2-RACCORD, oublis 04:05Z : tête de la chaîne pilot-branche ⊂ pilot-p3 ⊂ sens-essai-n ⊂ pilot-plan) | b271e51f76 | compte 2 | REMPLACE #197 (b109e9b51e en est un ancêtre) ; conflits : V2Pilot.jsx (avec #198 keine-paie-jsx : rebaser ensemble) et fichenIndex (généré) ; REMPLACÉ PAR #220 final (COORD 04:33Z) |
| 208 | mz-a53-du-1219 A53-5 + singulier « 1 Punkt » Heute zuerst (sha final a64337b9b8, remplace 2553d238ad) | a64337b9b8 | MZ | sur essai d471bc343b ; mz-a53-du 4/4, mz/ + audit-10-4 + keine-paie verts ; condition d'allumage de fix:v2_a53_rueckweg_1219 |
| CLÉS 1219 ~04:00Z | concept:v2_ecran_vergleich_1217 + concept:v2_ecran_krise_1217 AN staging puis prod (visuel V2 VERT sur 0cf942c777 + dd120b5d5f) | — | COORD | smoke staging 8/8, prod 8/8 |
| 209 | quellen-maquette-tor-1219 (bancs c2-maquette-pilot/nutzen : import nu perdu + faul dans la porte) | 01174acb04 | QUELLEN | base 8eb5d3e2ae ; pilot 6/6, nutzen 10/10 UTC+Berlin ; aucune assertion touchée |
| 210 | selbst-zahlen-a23-1219 A23 (661/104/765 n'étaient que des commentaires ; banc comptage) | 0fec36947a | SELBST | base f5b5566928 ; a23 9/9, keine-paie 440 ; aucune ligne d'écran changée |
| 211 | c2-int-zwei-tabs-c2-1219 (PROPOSÉ par V2-RACCORD, oublis 04:10Z, PROD 3da90656fb) | 953e4d347d | compte 2 | méthode deux onglets sur les écritures c2 (F44) ; conflits : générés seuls ; REMPLACÉ PAR #223 (version b5) |
| 212 | c2-int-zyklus-pur-1219 (PROPOSÉ par V2-RACCORD, oublis 04:10Z, PROD 3da90656fb) | 4de29a5164 | compte 2 | events-factures VERT sans relâcher la garde (nom en commentaire, pas d'import) ; fusion propre |
| 213 | c2-int-sicht-ma-c2-1219 (PROPOSÉ par V2-RACCORD, oublis 04:10Z, PROD 3da90656fb) | 6621d08f2a | compte 2 | banc vue Mitarbeiter sur les ajouts c2, banc seul ; fusion propre |
| 214 | c2-int-garde-hotes-1219 (PROPOSÉ par V2-RACCORD, oublis 04:10Z, PROD 3da90656fb) | 522377e158 | compte 2 | banc build factice 0 hôte réel ; fusion propre |
| 215 | c2-int-relecture-c2-moteurs-1219 (PROPOSÉ par V2-RACCORD, oublis 04:10Z, PROD 3da90656fb) | 88fec797d0 | compte 2 | 2 bugs corrigés sous concept:v2_audit_18_20_1219 (naechtePreis en centimes, bilanz) + rapport ; fusion propre |
| 216 | c2-int-relecture-sql-c2-1219 (PROPOSÉ par V2-RACCORD, oublis 04:10Z, PROD 3da90656fb) | 59e178f261 | compte 2 | relecture adverse du SQL compte 2 + banc (dernière migration de zwilling_ereignis_melden) ; fusion propre |
| 217 | c2-seul-pilot-fiches-1219 (PROPOSÉ par V2-RACCORD, oublis 04:12Z) | 65008aeed5 | compte 2 | fiches §2bis (audit-12, auftrag-ein-fakt, neuberechnen) + pilot/plan.js liste unifiée ; REBASE : conflits plan.js, 3 fiches, REGISTRE (généré) — plan.js aussi touché par #207 (chaîne pilot-plan) : poser après #207 ; REMPLACÉ PAR #220 final (via #231, COORD 04:41Z) |
| 229 | c2-int-pilot-plan-1219-f5 (ex-#218-bis, renuméroté par COORD 04:33Z ; PROPOSÉ par V2-RACCORD, oublis 04:15Z) | ae5ba1f405 | compte 2 | chaîne pilot-branche-f5 ⊂ pilot-p3-f5 ⊂ sens-essai-n-f5 ⊂ pilot-plan-f5, rebasée : seul conflit fichenIndex (généré) ; REMPLACE #207 ; REMPLACÉ PAR P-2 (c2-int-pilot-liste-1219-f5) ; à FUSIONNER dans #220 par QUELLEN (pas posé seul) ; REMPLACÉ PAR #220 final (COORD 04:41Z) |
| 218 | dossier-a61-porte-1219 A61 (EntscheidungAnlegen + V2Ausfuehrung par la porte ; 4 fichiers sortis de ROUGE_JSX_19_12 dont V2Pilot/pilotHost) | f7ce901c0b | DOSSIER | contient l'essai DOSSIER 15be4f2593 (#128 #168 #169) + #167 ; a61 10/10, keine-paie 437, lot6 10/10 ; build 0 hôte |
| 219 | selbst-vertretung-ende-a56-1219 A56 (a) : zwilling_vertretung_bis_lesen() lecture seule + inverse | ed6c93d741 | SELBST | migration 20261219620000 ; a56 6/6, g6 10/10 ; NACH complété (610000 vient de RECETTE rollen-recht3 → poser APRÈS lui) |
| 220 | quellen-pilot-plan-paie-jsx-1219 = #207 (7 commits) + #198 (2 commits) ensemble, porte V2Pilot gardée | 0a3c1508a6 | QUELLEN | base essai 99059646f0 ; REMPLACE la pose séparée de #197/#198/#207 ; keine-paie 459/459, keine-paie-jsx 78+7 xfail, pilot-* verts ; reste pilot-173-174 ① (compte 2) |
| 222 | c2-int-fristen-fragil-1219-b5 (PROPOSÉ par V2-RACCORD, oublis 04:22Z) | 36ef889534 | compte 2 | version b5 (fusion propre) ; REMPLACE #206 |
| 223 | c2-int-zwei-tabs-c2-1219-b5 (PROPOSÉ par V2-RACCORD, oublis 04:22Z) | 3a768c2466 | compte 2 | version b5 ; seul conflit fichenIndex ; REMPLACE #211 |
| 224 | c2-int-ecran-choix-1219-b5 (PROPOSÉ par V2-RACCORD, oublis 04:22Z) | 08656f3e77 | compte 2 | version b5 : fiches Rückweg faisable/ecran-choix, fusion propre (l'ancienne c2-int-ecran-choix restait REMPLACÉE par #149) |
| 225 | c2-int-audit-reste-1219-b5 (PROPOSÉ par V2-RACCORD, oublis 04:22Z) | a5ebd876d5 | compte 2 | 9 écarts d'audit corrigés sous concept:v2_audit_reste_1219 AUS ; seul conflit fichenIndex |
| 226 | c2-seul-population-porte-1219 (PROPOSÉ par V2-RACCORD, oublis 04:22Z) | cc102efa60 | compte 2 | v2SichtbarFuerIch consulte la population ; fusion propre |
| 227 | c2-seul-choixwelt-repli-1219 (PROPOSÉ par V2-RACCORD, oublis 04:22Z) | 518f694e9f | compte 2 | choixWelt.js au compte de la base (demande C fermeture-1219) ; fusion propre |
| 228 | c2-seul-recette-an-1219 (PROPOSÉ par V2-RACCORD, oublis 04:22Z) | b1a5d44730 | compte 2 | À REBASER : base ancienne (porte d6e8e83f61), ~50 conflits contre l'essai ; le compte 2 doit le refaire sur la tête |
| 221 | mz-a56-bis-1219 A56 (b) final (+ banc ⑦ minuit Berlin) : « Rückgabe am <Tag> » / « Rückkehrtag offen » ; repli texte d'hier si 620000 absente | 92fc31f05c (A53-6 : MA sans suppléance ; remplace 875f5d604c et 9778811686) | MZ | sur essai b5537e74a9 ; fix:v2_a53_rueckweg_1219 AUS ; mz-a56-bis 6/6, mz/ verts, keine-paie/zeit/audit-10-4 verts ; build 167/0 ; après #219 de préférence |
| 230 | planspiel-a5-rollen-1219 (appDaten.jsx:51 miroir A5 → rechtOderListe1219 sonder.vollzugriff) | a8c9a0ac77 | PLANSPIEL | sur f15064f31c, fusion 99059646f0 sans conflit ; spiegel-a5 4+3, rollen-recht 28/28, gardes H4 ; RECETTE rollen-recht3 se rebase dessus (même ligne) |
| 231 | c2-int-pilot-liste-f5 (chaîne pilot -f5 + pilot-fiches #217 rebasés) | 988456ad9d | compte 2 | INTÉGRÉ par QUELLEN dans #220 final (pas posé seul) ; #217 et #229 REMPLACÉS |
| 232 | c-chromium-iife-1219 D3 (6 assemblages de bancs passent par einSkript/buendeln ; prod inchangée) | b8cb133676 | C | base essai b5537e74a9 ; mz-1218-chromium 4/4 + 5 bancs repris verts, 25/25 iife/_buehne ; build 167/0 ; DOSSIER arrête son D3 |
| CORRECTION CLÉS 1219 ~04:50Z | vergleich_1217 + krise_1217 avaient été posées en booléen true ; la convention read_from est la chaîne "an" → réécrites "an" staging + prod (0 booléen restant), smoke 8/8 ×2 | — | COORD | RÈGLE : toujours 'an' |
| 233 | raccord-eventlog-lage-messung-1219 (lage-messung.mjs déclaré lecteur dans eventlog-direkt-garde) | b328994df6 | RACCORD | base c55125635a ; 16/16 UTC+Berlin |
| 234 | selbst-vertretung-ende-a56-1219 A56 n°29 (vue de suppléance jusqu'à 00:00 Berlin du retour ; fix:vertretung_ende_1219 AUS) | 4f711b8206 | SELBST | sur 492ef8c0d9 + ed6c93d741 (#219 inclus) ; a56 10/10, voisins sicht.js verts, keine-paie ; build 168/0 ; sicht.js 3 lignes complétées |
| 208-final | mz-a53-du-1219 @e138064bbd (retire le singulier d'audit104/erster.js, fichier voisin à l'octet ; garde mz-audit104 verte) | e138064bbd | MZ | à poser PAR-DESSUS a64337b9b8 déjà dans l'essai |
| P-3 | c2-seul-keine-paie-jsx-492 (PROPOSÉ par V2-RACCORD, oublis ~04:20Z, essai 5943522338) | 7077bda172 | compte 2 | banc keine-paie-jsx rétréci sur 492ef8c0d9 (C1_NEU/C1_OFFEN vidées) ; 3 lignes de banc, fusion propre |
| P-4 | c2-besoins-keine-paie-jsx-1219 (PROPOSÉ par V2-RACCORD) | 9216dfda83 | compte 2 | À REBASER : base 82b71f3272, conflits V2Pilot.jsx + keine-paie-jsx-1219.test.js (avec P-3) ; apporte meineProfileRein.js + patch besoins 01-rechteKarte (examen QUELLEN : rechte.js) |
| P-5 | c2-int-preuves-lignes-1219 (PROPOSÉ par V2-RACCORD) | 567d5a5245 | compte 2 | DOCS + banc preuves-lignes (audits recalés sur 492ef8c0d9) ; fusion propre |
| P-6 | planspiel2-quelle-wort-2-1219 (PROPOSÉ par V2-RACCORD) | c52c81a218 | PLANSPIEL-2 | 3 mots de source (ablaufStufen, auftraege, plan) ; corrige le rouge quelle-wort-1219 de la série ; fusion propre |
| P-7 | c-einzustand-a53-3-1219 (PROPOSÉ par V2-RACCORD) | 28243336d5 | C | DOCS d5bis (constat EinZustand après A53-3) ; fusion propre ; registre --check à refaire après pose |
| P-8 | c2-int-banc-croise-1219 (PROPOSÉ par V2-RACCORD) | 27a623fbb8 | compte 2 | banc croisé 8.1 + règle conducteur (suche.js fahrerDa, seulement si opt.fahrerRegel) sous concept:v2_banc_croise_1219 AUS ; conflit : fichenIndex.json seul (générer) |
| P-9 | c2-seul-rouges-tete-3-1219 (PROPOSÉ par V2-RACCORD) | 755c39bcbb | compte 2 | À REBASER : conflit choixWelt.js avec #227 (518f694e9f, déjà dans l'essai) ; gardes d'importeurs étroites ; **REMPLACÉ par P-9b** (870995f19e) |
| P-10 | v2-baenke-essai-1219 (PROPOSÉ par V2-RACCORD) | 7945fd0c6c | V2 | rahmen-audit08 + inverse-reel réépinglés sur prod 3da90656fb / essai 99059646f0, sans assouplir ; corrige rouge rahmen (RECETTE) ; fusion propre |
| P-11 | c2-int-rouges-base-b-1219 (PROPOSÉ par V2-RACCORD) | 9ef58bdac2 | compte 2 | bancs seuls (montages, ma-optionen, tafel) ; fusion propre |
| P-12 | c2-int-rouges-base-a-1219 (PROPOSÉ par V2-RACCORD) | 89098e31c3 | compte 2 | pilot/plan.js : 21 clés C2 ajoutées à SCHLUESSEL ; fusion propre |
| P-9b | c2-seul-rouges-tete-3-1219b (PROPOSÉ par V2-RACCORD, oublis ~04:25Z PROD 0cfa530676, essai 50e7fd7b83) | 870995f19e | compte 2 | REMPLACE P-9 : mêmes gardes d'importeurs sans toucher choixWelt.js ; fusion propre dans l'essai ; MAIS conflit rahmen-audit08-1219.test.js avec P-10 (v2-baenke-essai) → poser l'un puis rebaser l'autre |
| P-13 | c2-int-audit-revue-1219-59 (PROPOSÉ par V2-RACCORD) | a28a7b3fdb | compte 2 | DOCS + banc audit-revue (2e passe ; 6 it.fails refermés par la tête 5943522338, .fails retiré) ; fusion propre |
| P-14 | c2-int-solveur-reprise-1219 (PROPOSÉ par V2-RACCORD) | ac84b42b1b | compte 2 | À REBASER sur P-13 : conflit audit-revue-1219.test.js (version antérieure, encore en .fails) ; seul apport propre = docs/plan-1217/compte2/audit/SOLVEUR-REPRISE.md |
| P-15 | c2-seul-fiches-pruefen-1219 (PROPOSÉ par V2-RACCORD) | 43cda2aee6 | compte 2 | 2 fiches c2 (Rückweg « App identique ») + patch besoins I151 (14 fiches compte 1, examen REPRISE) ; fusion propre ; fichenIndex inchangé |
| P-16 | c2-int-paie-jsx-1219 (PROPOSÉ par V2-RACCORD) | 707a32b281 | compte 2 | DOCS seuls : PAIE-JSX.md + patchs besoins compte 1 (non appliqués ; examen QUELLEN, paie intouchable) ; fusion propre |
| P-17 | planspiel2-klickzonen-1219 (PROPOSÉ par V2-RACCORD, oublis ~04:40Z PROD 0cfa530676, essai 286ad596a3) | 8740364df7 | PLANSPIEL-2 | candidat HOTFIX sur la prod (41 commits au-dessus de 0cfa530676 : Klickzonen + quelle-wort #188 + c52c81a218 + PLANSPIEL-3 visuel 390) ; dans l'essai : 13 commits, conflits planspiel.gen.js (générer), plan-app.css, Einstellen.jsx, p4-blatt.js, baustelle.js, mitarbeiter.js → rebase propriétaire ; COORD tranche hotfix ou pose n |
| P-18 | c2-seul-sicht-ma-tete-1219 (PROPOSÉ par V2-RACCORD) | a6581158e4 | compte 2 | banc Chromium seul (scripts/c2-sicht-ma-tete : 4 règles du Chef pour le compte MA) ; fusion propre |
| P-19 | c2-int-signalplan-cles-1219-tete-0f (PROPOSÉ par V2-RACCORD) | 2e0c1e36ce | compte 2 | docs §2bis + banc c2-cles-2bis (60 clés) + 2 fiches ; fusion propre |
| P-20 | selbst-audit-1219 (PROPOSÉ par V2-RACCORD) | e20738a7a8 | SELBST | AUDIT-SELBST.md + banc pglite (5 constats) ; fusion propre |
| P-21 | c2-seul-403-relance-n2-1219b-tete (PROPOSÉ par V2-RACCORD) | 735326ab77 | compte 2 | scan 403 + bancs ; fusion propre ; **ATTENTION** : voreinstellung.js change un texte affiché (« zur Prüfung fällig » → « zur Revision fällig ») SANS clé → COORD : clé AUS ou correction admise |
| P-22 | c2-seul-zeit-hotes-1219-tete (PROPOSÉ par V2-RACCORD) | 9a4aa7a92e | compte 2 | À REBASER : conflit zeit.test.js (V2_HOSTS : ligne rechte/fixProfileSicht de l'essai a changé) ; 3 lignes (EinZustand.jsx → a53/schalter.js) |
| P-23 | recette-r33-import-1219 (PROPOSÉ par V2-RACCORD) | e3b00292fc | RECETTE | recette R33 : porte A61 kern/appTor.js à la liste exacte ; banc seul ; fusion propre |
| P-24 | c2-seul-aus-octet-global-1219-tete (PROPOSÉ par V2-RACCORD) | e43327a4f1 | compte 2 | complément de #205-bis (8d00abc3d1 déjà dans l'essai) : référence réécrite par son banc sur 99059646f0 ; fusion propre |
| P-25 | mz-audit-noms-1219-v1 (PROPOSÉ par V2-RACCORD, oublis ~04:58Z PROD 0cfa530676, essai d3a0217aac) | 647b45a826 | MZ | AUDIT-NOMS.md (relevé V2 + V1 ; N1 bloquant → hotfix P-26) + banc namen-releve ; fusion propre |
| P-26 | mz-namen-hotfix-1219 (PROPOSÉ par V2-RACCORD ; HOTFIX ordonné par COORD 05:27Z) | f6f69172af | MZ | 1 commit sur la prod 0cfa530676 : namenSicht.js + sicht.js sous fix:v2_namen_verdikt_1219 AUS ; dans l'essai : conflit sicht.js + générés (fichenIndex, schalterManifest) → rebase MZ pour la pose n |
| P-27 | planspiel3-cles-1219 (PROPOSÉ par V2-RACCORD) | 8a4cc6e2a3 | PLANSPIEL-3 | 9 de ses 10 commits sont déjà dans P-17 (klickzonen) ; seul neuf : visuel-390.mjs --an/--innen (scripts) ; À REBASER sur P-17 (conflit scripts/planspiel-1219/szene/visuel.jsx) |
| VERDICT MZ pose n | concept:v2_ecran_mz_1217 AN + fix:v2_a53_rueckweg_1219 AN si #204 + e138064bbd + #221 92fc31f05c + #232 posés ; relevé 64 rendus 0 défaut sans faux supabase | — | MZ | migrations 540000/620000 non bloquantes |
| 235 | v2-lage-null-1219 (ROUGES D1/D2 : Lage « nicht gemessen »/« nicht gelesen » au lieu de 0) | 0cfa530676 | ROUGES | EN PROD 1219 ~05:10Z = reprise/pose-1219-hotfix6 (sur 3da90656fb), bundle index-BSky24Qy.js ; lage 52/52, build 156/0 ; fix:v2_lage_null_1219 = "an" staging + prod, smoke 8/8 ×2 |
| 236 | (P-3) c2-seul-keine-paie-jsx-492 | 7077bda172 | compte 2 | fusion propre |
| 237 | (P-5) c2-int-preuves-lignes | 567d5a5245 | compte 2 | fusion propre |
| 238 | (P-6) planspiel2-quelle-wort-2 (3 mots ablaufStufen/auftraege/plan) | c52c81a218 | PLANSPIEL-2 | corrige quelle-wort 5/6 |
| 239 | (P-7) c-einzustand-a53-3 | 28243336d5 | C | fusion propre |
| 240 | (P-8) c2-int-banc-croise (fahrerDa sous concept:v2_banc_croise_1219 AUS) | 27a623fbb8 | compte 2 | fichenIndex seul |
| 241 | (P-10) v2-baenke-essai (rahmen-audit08 + inverse-reel réépinglés, 3 mutants rouges) | 7945fd0c6c | V2 | base 99059646f0 |
| 242 | (P-11) c2-int-rouges-base-b | 9ef58bdac2 | compte 2 | fusion propre |
| 243 | (P-12) c2-int-rouges-base-a (corrige probablement pilot-173-174) | 89098e31c3 | compte 2 | fusion propre |
| 244 | (P-4) c2-besoins-keine-paie-jsx | 9216dfda83 | compte 2 → QUELLEN | À REBASER après #236 (conflit V2Pilot.jsx) ; patch rechteKarte : revue QUELLEN |
| 245 | (P-9) c2-seul-rouges-tete-3 | 755c39bcbb | compte 2 | À REBASER (choixWelt.js vs #227) |
| 246 | selbst-audit12-garde-1219 (audit12 : seul importeur exact anschluss/signale.js) | 88e363ee80 | SELBST | base f6dfbfac68 ; 16/16 UTC+Berlin |
| 245b | (P-9b) c2-seul-rouges-tete-3-1219b (REMPLACE #245, ne touche plus choixWelt) | 870995f19e | compte 2 | conflit rahmen-audit08 avec #241 : à REBASER après #241 |
| 247 | (P-13) c2-int-audit-revue-1219-59 (docs + banc) | a28a7b3fdb | compte 2 | propre |
| 248 | (P-15) c2-seul-fiches-pruefen (2 fiches c2 + patch I151) | 43cda2aee6 | compte 2 | propre ; le patch 01-fiches-c1 est appliqué aux fiches compte 1 par ROUGES |
| ATTENTE | (P-14) c2-int-solveur-reprise ac84b42b1b → rebase sur #247 (compte 2) ; (P-16) c2-int-paie-jsx 707a32b281 docs → revue QUELLEN | — | — | — |
| 249 | planspiel2-innen-browser-skip-1219 (⑪ Südtor tourne toujours, 11/11 0 skipped) | 00b83b59ad | PLANSPIEL-2 | base essai d1aefc2cd5 |
| 250 | planspiel2-fil-1219 (rolleText DROLE_LABEL, aktionText mots de Verlauf) | 481fcbdc76 | PLANSPIEL-2 → intégré au FIL de PLANSPIEL | fil 30/30, seit-blick 12/12 ; posé avec le PRÊT FIL de PLANSPIEL |
| AUDIT-NOMS | MZ e4e7df06a9 (docs + banc namen-releve) : N1 BLOQUANT — UUID au lieu des noms pour 14/15 BUERO sur Wochenplan/Dossier/Krise (AN en prod) → HOTFIX confié à MZ ; N2 artefact du banc probable | e4e7df06a9 | MZ | 05:27 |
| 251 | c-v2krise-kommentar-1219 (commentaire V2Krise.jsx l.15 sans « supabase », 96 lignes) | a0dfb4b1a2 | C | base f6dfbfac68 ; ecrans-172 25/25, krise-voll 24/24 ; build 168/0 |
| 252 | mz-speicher-garde-1219 (speicher-r6 : importeur exact a53/rueckgabeLesen.js) | 450973daf1 | MZ | base 229fb3c467 ; 10/10 UTC+Berlin |
| 253 | c-fermeture-repin-3-1219 (référence = tête moins le lot, plus aucun sha de prod : fin des réépinglages) | d9c76b0f6f | C | REMPLACE #203 et #189 ; 12/12 UTC+Berlin ; build 168/0 |
| INCIDENT 1219 05:44Z | Le Chef voit la KOPIE de démonstration (Baustelle A/B, Team R + SA, Mo 14.12.) sur la Lage V2 en prod : concept:v2_echte_daten_1217 AUS → les écrans V2 lisent la copie. ÉTEINTS staging + prod : ecran_lage, lage_voll, wochenplan, dossier, krise, vergleich, mz, steuerung (smoke 8/8). HOTFIX7 confié à TERRAIN (prod + a131179421 + 3d28389c20 + echte_daten fonctionnel, jamais de Kopie) + MZ noms ; ROUGES cherche toute autre trace de démonstration. RÈGLE : aucun écran V2 AN en prod sans echte_daten AN et vérifié sur données réelles. | — | COORD | erreur de COORD (vérifs CSS faites sur la boot-bank, jamais sur données réelles) |
| 254 | rollen-recht3-1219 lot 2 droits (PLANSPIEL_LEITUNG → sonder.vollzugriff, aggregat, rahmen pur + porte darf, codeVorladen/branche.js classés) | 851bcfdac6 | RECETTE | base 492ef8c0d9 + #230 ; rollen-recht 36/36, wache 13/13, reinheit 24/24, rahmen-audit08 10/10, vertretung-pglite 24/24 ; build 168/0 |
| 255 | recette-r33-import-1219 (R33 : 5 hôtes appTorSetzen exacts) | e3b00292fc | RECETTE | base 286ad596a3 ; recette 23/23 UTC+Berlin |
| 256 | (P-18) c2-seul-sicht-ma-tete (banc Chromium) | a6581158e4 | compte 2 | propre |
| 257 | (P-19) c2-int-signalplan-cles-tete-0f (docs + banc + 2 fiches) | 2e0c1e36ce | compte 2 | propre |
| 258 | (P-20) selbst-audit-1219 (AUDIT-SELBST + banc pglite) | e20738a7a8 | SELBST | propre |
| 259 | (P-24) c2-seul-aus-octet-global-tete (complément #205-bis) | e43327a4f1 | compte 2 | propre |
| REFUSÉ TEL QUEL | (P-21) c2-seul-403-relance-n2-1219b-tete 735326ab77 : texte affiché changé SANS clé (« zur Prüfung » → « zur Revision ») → règle clé AUS = octet : à refaire sous une clé AUS (compte 2) | — | compte 2 | — |
| À REBASER | (P-22) c2-seul-zeit-hotes-tete 9a4aa7a92e (zeit.test V2_HOSTS) | — | compte 2 | — |
| HOTFIX | (P-17) planspiel2-klickzonen 8740364df7 : HOTFIX prod dès PRÊT unique PLANSPIEL-2 (base prod 0cfa530676) ; ensuite rebase dans l'essai par PLANSPIEL-2 | — | PLANSPIEL-2 | — |
| 260 | c-skips-1219 app-pruefung ④ (liste fermée 11 lignes « daten » lues dans la page ; attentes 4 s) | 7604ef2e22 | C | remplace dc2e6a4069 ; ④ 11/11 UTC (Chromium) ; build 167/0 |
| 261 | selbst-d5-ziele-soll-1219 (Ziele : Soll du serveur ou « nicht gelesen », plus de 90 client ; fix:ziele_soll_1219 AUS) | 66a1debb2b | SELBST | base 0f3c864504 ; d5 5/5, 27 voisins ReglerSeite verts ; build 168/0 |
| 262 | quellen-a61-kern-rein-1219 (kern.test appTor/appFaul purs, maquette-nachweis/tafel, keine-paie-jsx C1 vidées ; + R33) | 926377d969 | QUELLEN | base f6dfbfac68 ; R33 en DOUBLON avec #255 RECETTE (posé avant) → garder #255 pour recette.test ; kern 20/20, keine-paie 464 ; AUDIT-R01-R60.md @cfeca4094d |
| 263 | v2-inverse-reel-pin-1219 (inverse-reel-1219 attend la nouvelle empreinte de V2Vergleich.jsx après a5ebd876d5) | 2c46d0fcc3 | V2 | base d3a0217aac ; 20/20 UTC et Berlin ; l'empreinte casse volontairement à chaque changement de V2Vergleich.jsx |
| 264 | v2-a8-ergebnis-echt-1219 (Ergebnis sur vraies données : dossiers, mesures, Wochenkette ; concept:v2_ergebnis_echt_1219 AUS, exige ergebnis_1218 + echte_daten AN ; aucune Kopie) | 394ef0fdc4 | V2 | base d3a0217aac fusionnée ; 10/10 + 5/5 + keine-paie 468 ; rechte 19/19 ; build 168/0 ; clé à n'allumer qu'après hotfix7 |
| 220-final | quellen-pilot-final-1219 (fusion 988456ad9d sur essai ; plan.js union ; 2 fiches placées « à confirmer compte 2 » : fristen_fragil→vergleich/LEITUNG, zwei_tabs_c2→referenz/MOTOR) | 57ba54048d | QUELLEN | base d3a0217aac ; remplace 0a3c1508a6+988456ad9d (#220/#231) ; pilot-173-174 17/17, keine-paie 467 ; c2-fichen 1/7 rouge déjà présent sur l'essai |
| 265 | recette-kein-40001 (3 fonctions 40001→PT409, clients speicher.js/faelle.js acceptent les deux ; migration 20261219640000 + inverse ; g6 SANS_AUCH, NACH) | 4d05902706 | RECETTE | base 286ad596a3, contient #255 e3b00292fc ; lernen-pglite 16/16, vertretung 24/24, dossier-r6 6/6 ; rouges hérités g6-inverse ② (F55) et sicht-1218 |
| 266 | quellen-warum-teile-1219 (warum-1218 : les 2 complétions V2-VISUEL #160 défaites avant la comparaison à l'octet ; garde non assouplie, mutant rouge) | f593aed601 | QUELLEN | base d3a0217aac ; 15/15 UTC+Berlin. #244 REFUSÉ (sans objet + affaiblirait QUELLEN_C1) ; P-16 CLASSÉ (remplacé/refusé, raisons dans REPONSES) |
| 267 | selbst-d3-geld-zeile-1219 (D3 : Geld = ligne ordinaire avec Stopp/Wieder starten/Rückgängig ; Lexoffice en sous-texte ; Fälle « nicht gemessen » ; Lohn exclu ; fix:selbst_geld_zeile_1219 AUS ; geld_1214 reste aus) | a1cfa18c07 | SELBST | base 0f3c864504 ; selbst-geld-d3 5/5, faelle-chromium 6/6 ; build 168/0 ; rouge hérité c2-zugang 4 |
| 268 | quellen-c2fichen-titel-1219 (pruefen.mjs : « #149 » n'est plus pris pour un titre ; `#{1,6}\s`) | 0e1ad11578 | QUELLEN | base d3a0217aac ; pruefen.test 7/8, le rouge restant = classement compte1/compte2 des fiches -1219 (décision COORD : par auteur du commit de création, lot suivant) |
| 269 | mz-audit-noms-1219-v1 (P-25 : AUDIT-NOMS relevé V1 prod + banc ; E1-E3 confiés à MZ sous fix:namen_ohne_id_1219) | 647b45a826 | MZ | fusion propre sur essai |
| H7-N1 | mz-namen-hotfix-1219 (P-26 : noms dans V2, fix:v2_namen_verdikt_1219 AUS) | f6f69172af | MZ | part en prod DANS le hotfix7 (TERRAIN fusionne) ; pour la pose n, l'essai reprend le hotfix7 par merge (conflit sicht.js + générés → MZ) |
| P-27 | planspiel3-cles 8a4cc6e2a3 | — | PLANSPIEL-3 | WIP outil ; 9/10 commits dans P-17 ; à rebaser sur le PRÊT planspiel unique, puis à classer |
| P-28 | c2-seul-sicht-ma-hors-v2-korrektur-1219 (PROPOSÉ par V2-RACCORD, oublis ~05:15Z PROD 0cfa530676, essai 94624ae905) | a274156f9e | compte 2 | contient c2-seul-sicht-ma-hors-v2 4bfd589bbc (REMPLACÉE) ; banc Chromium MA hors V2 + correctif ma:sicht_nur_ich_1219 AUS (nurIch1219.js, DeinStand.jsx, quellen.js) ; conflits : générés seuls (fichenIndex, schalterManifest) |
| P-29 | selbst-d1-recht-1219 (PROPOSÉ par V2-RACCORD) | a295d2a157 | SELBST | migration 20261219630000_selbst_recht_1219 + inverse, clé serveur fix:selbst_recht_1219 AUS ; conflits : liste NACH (vertretung-pglite), g6-inverse-gardes, générés → rebase SELBST ; AVANT P-30 |
| P-30 | selbst-d4-eigene-1219 (PROPOSÉ par V2-RACCORD) | 6dc5a6266f | SELBST | migration 20261219640000_selbst_eigene_1219 + inverse, clé fix:selbst_eigene_1219 AUS ; mêmes conflits que P-29 (NACH, g6, générés) → rebase SELBST APRÈS P-29 |
| P-31 | v2-banc-kopie-1219 (PROPOSÉ par V2-RACCORD) | 3f83bf39ad | V2 | banc de revue du hotfix7 (incident Kopie), 1 fichier ; fusion propre (aussi sur la prod) |
| P-32 | c2-seul-ma-nur-id-1219 (PROPOSÉ par V2-RACCORD) | e9a847e3d3 | compte 2 | homonymes MA : maNurId1219.js + homonymRestMaId.js + assistent/wissen/gruppe-betrieb.js sous fix:ma_nur_id_1219 AUS ; patchs besoins I151c/I157 (examen compte 1) ; conflit : fichenIndex seul |
| P-33 | c2-seul-epingles-1219-tete (PROPOSÉ par V2-RACCORD) | cb60fced42 | compte 2 | générateur scripts/c2-montages-fremd.mjs + _montagesFremd.js régénéré par lui ; fusion propre |
| P-34 | c2-seul-sur-tete-1219b (PROPOSÉ par V2-RACCORD) | 1eb6792378 | compte 2 | DOCS I148-SEUL-SUR-TETE.md ; fusion propre |
| 270 | quellen-c2fichen-autor-1219 (c2-fichen classées par auteur du commit de création ; repli date annoncé hors git) | 92274a9a74 | QUELLEN | base #268 0e1ad11578 (le remplace en le contenant) ; 7/8, le rouge = 4 fiches COMPTE2 -1216 à compléter par le compte 2 (vrai, plus strict) |
| 271 | terrain-verdict-cles-1219 (VERDICTS-CLES-TERRAIN : ecran_terrain VERT, echte_daten VERT avec V2E_ECHT_CSS 44379aae8a — déjà dans prod et dans l'essai ce89534cd0 —, leitung_kennung VERT ; recette CSS étendue) | 48c991bb7d | TERRAIN | docs + outil ; 1 336 écrans 0 défaut ; les verdicts s'appliquent APRÈS hotfix7 seulement |
| 272 | recette-r33-domaenen-1219 (M12 : banc PGlite r33-domaenen, portes serveur plan/terrain/geld/res + ln prouvé sans exécuteur ; REGISTRE régénéré) | 5deb0799fd | RECETTE | base d3a0217aac ; 5/5 UTC+Berlin ; REGISTRE à régénérer par script si conflit ; réserve : cartes « heute » {an:false} quand clé AUS (voulu) |
| 273 | p-h6-recale-1219 (liste-h6 recalé : appDaten 148 lignes, verrou « exactement 2 lignes portent la Liste » ; garde renforcée) | 9b2d0aecfb | P | base 94624ae905 ; liste-h6-appdaten 4/4, chromium 5/5 UTC+Berlin ; appDaten et PlanspielTor non touchés |
| 274 | planspiel2-innen-krumel-1219 (intérieurs : fil d'Ariane sans ellipse, flèche « weiter » dans son bouton ; sous planspiel:ablauf_innen_1218) | 3af9ad53c7 | PLANSPIEL-2 | base d3a0217aac ; banc Chromium neuf (rouge sans correctif) + gardes UTC+Berlin |
| C2-A1 | c2-int-langue-1219 (A-POSER-TETE A1) | 9b2f94d255 | compte 2 | B : posé sans conflit (wt-n5, sur 94624ae905) |
| C2-A2 | c2-int-paie-garde-1219 (A2) | 8933ca7705 | compte 2 | posé sans conflit ; paie-garde-graphe 4/5 connu = BESOIN C1 woche.js |
| C2-A3 | c2-int-bancs-paie-coupe-1219 (A3, einmal-pur compris) | ef2659d5cc | compte 2 | posé sans conflit ; einmal-1219 reste hors série |
| C2-A4 | c2-seul-appelants-a-1219b (A4) + patch besoins/appelants-a/01-assistent-rahmen | e30ef5b986 | compte 2 | posé sans conflit ; patch apply --check OK (assistent.js) |
| C2-A5 | c2-seul-nach-vollstaendig-1219 (A5) | 7d164d1d18 | compte 2 | posé sans conflit |
| C2-A6 | c2-int-relecture-c2-ecrans-c-1219 (A6, a→b→c) | 3828a7a653 | compte 2 | posé sans conflit |
| C2-A7 | c2-int-paie-jsx-1219 (A7) | 707a32b281 | compte 2 | posé sans conflit |
| C2-A8 | c2-int-solveur-reprise-1219-tete2 (A8) | f6c803fcf1 | compte 2 | posé sans conflit |
| C2-A9 | c2-int-banc-croise-b-1219-tete (A9, ziel-haus compris) | b9b6b945b1 | compte 2 | posé ; conflit reelWelt.js : union suche (ziel-haus) + darf: betraegeDarf (#254) ; fichenIndex par script |
| C2-A10 | c2-seul-migrations-aller-retour-1219 (A10) | 9511036936 | compte 2 | posé sans conflit |
| C2-A11 | c2-seul-sicht-ma-tete-1219 (A11) | a6581158e4 | compte 2 | déjà dedans (#256) |
| C2-A12 | c2-int-signalplan-cles-1219-tete-0f (A12) + patchs besoins/I145c/00 puis 01 | 2e0c1e36ce | compte 2 | déjà dedans (#257) ; patchs 00 + 01 appliqués (c2-cles-2bis) |
| ÉCARTÉ | C2-A13 c2-seul-403-relance-n2-1219b-tete (P-21 : texte changé sans clé, « Lektion zur Prüfung » → « Revision ») | 735326ab77 | compte 2 | fusionné puis revert -m 1 avant push (COORD 05:08) |
| C2-P | patch besoins/integration/maxalter-band/01-tete-5943522338 (maxalter-band 84 → 100, réépinglé par compte 2) | — | compte 2 | appliqué |
| C2-R1 | c2-int-pilot-liste-1219-tete (remplace 988456ad9d, 6ead50f9bf, 5358a3c7c2) | 7036d07581 | compte 2 | posé ; conflit plan.js + pilot-173-174 : côté I149 ; perf, zwei_tabs, fristen_fragil, bestaetigung = 57ba54048d à l'octet (vérifié) |
| C2-R2 | c2-seul-aus-octet-global-1219-essai (remplace #259 e43327a4f1, a72ac32d28) | 3e8272d8cf | compte 2 | posé ; banc + référence pris du côté -essai (aucune régénération par B) |
| C2-R3 | c2-seul-recette-an-1219b | eb0ae112e9 | compte 2 | posé sans conflit |
| C2-R4 | c2-seul-ma-optionen-1219b | 17e2587fd4 | compte 2 | posé sans conflit |
| C2-R5 | c2-seul-paie-porte-1219b | 29bc1c7936 | compte 2 | posé sans conflit |
| C2-R6 | c2-seul-population-porte-1219 | a2a2e4370d | compte 2 | posé sans conflit |
| C2-R7 | c2-seul-rouges-anciens-1219 (I155) | eff6bcbc22 | compte 2 | posé ; conflit inverse-reel : côté I155 (sur-ensemble, garde l'épingle ac705d02… de #263) |
| ÉCARTÉ | patch besoins/I151/01-fiches-c1 | — | compte 2 | sans objet depuis #270 (fiches classées par auteur) |
| ÉCARTÉ | patch besoins/I151b/01-nach-506300-506301 | — | compte 2 | seulement avec les migrations 506300/506301, absentes de la pose |
| JAMAIS | sqln-01…07, sql-06 (5062xx, 506205), 755c39bcbb, ac84b42b1b | — | compte 2 | non posés (COORD) |
| 275 | c-d5-fin-vagues-1219 (d5bis ré-ancré sur la tête finale : 12 fichiers relus « Nachgelesen 19.12c », catalogues régénérés par script) | 884df560b8 | C | base 868bb73079 ; d5bis 11/11, ablaeufe-1216 vert sans skip, 13 bancs vernetzung/perf UTC+Berlin ; build 168/0 |
| 276 | c2-seul-sicht-ma-hors-v2-korrektur (P-28 : fuite homonyme, lecture par id sous ma:sicht_nur_ich_1219 AUS ; remplace 4bfd589bbc) | a274156f9e | COMPTE2 | générés seuls en conflit ; clé à ALLUMER juste après la pose n (prioritaire) |
| 277 | c2-seul-ma-nur-id (P-32 : fix:ma_nur_id_1219 AUS, assistant/maHeute/planung par id) | e9a847e3d3 | COMPTE2 | fichenIndex seul en conflit → script ; à allumer après la pose n |
| 278 | c2-seul-epingles-tete (P-33) | cb60fced42 | COMPTE2 | remplace epingles 63cd7c2ead / I150/03 ; à poser après A-liste |
| P-29/P-30 | selbst-d1 a295d2a157 / selbst-d4 6dc5a6266f | — | SELBST | REFUSÉS tels quels (collision 640000) → remplacés par la branche unique reprise/selbst-d124-1219 (650000/660000/670000) à venir |
| P-31 | v2-banc-kopie 3f83bf39ad | — | V2 | banc de revue : entre DANS le hotfix7 (TERRAIN) |
| P-34 | c2-seul-sur-tete-1219b 1eb6792378 | — | COMPTE2 | DOCS seuls : classé, pas de pose |
| RENVOYÉ | #277 c2 I157 homonymes (fix:ma_nur_id_1219, nurMeine/nurMitId) : doublon de fond avec #276 a274156f9e (ma:sicht_nur_ich_1219, eigeneEinsaetze) sur DeinStand.jsx, zwillingMa/quellen.js, raccord7/MaZwilling.jsx → une seule fonction, une seule clé, rebasée sur #276 | e9a847e3d3 | compte 2 | merge --abort par B (COORD 05:13) |
| 279 | planspiel2-signale-szene-1218 (§2d : sig.<type> prend son lecteur LESER_JE_TYP ; table identique 1412, gen par script) | 6daa38939e | PLANSPIEL-2 | base P ae2f463136 ; signale-szene 5/5, zuordnung 6/6, signale-innen 9/9, signal-ohne-ablauf 13/13 UTC+Berlin |
| 280 | lage-null-banc-borne-1219 (banc lage-null borné aux lignes du lot ; assertions de comportement inchangées) | 0f1fd1275f | ROUGES | base 50e7fd7b83 ; 14/14 UTC+Berlin sur essai ET prod |
| C2-I150 | patchs besoins/I150/3 (montages liste nommée), 4 (ergebnis hors bancs), 5 (tafel si rouge) — 1/ NON appliqué (kern déjà vert) | fb0bca13fe | COMPTE2 | appliqués par B ; règlent montages-c2 7/8 et ergebnis-1218 (le correctif MZ est annulé : doublon) |
| 281 | etat-cible-exklusiv-1219 (ETAT-CIBLE : fix:exklusiv_ressource_1219 pour migration 510000 ; avant = null, après = an staging puis prod après recette réelle) | 51f82f823d | RECETTE | base 94624ae905 ; règle le rouge t12-etat-cible (439≠440) ; 6/6 + 30 bancs ETAT-CIBLE verts UTC+Berlin |
| ÉCARTÉ | patch compte 2 besoins/I150/3/01-montages-liste-nommee (fb0bca13fe) : doublon de fond avec #278 (ohneFremd/_montagesFremd.js). montages-c2 8/8 sur la tête après régénération de _montagesFremd.js par son script (a040be3819) | — | compte 2 | non appliqué (COORD 05:22) |
| ÉCARTÉ | patch compte 2 besoins/I150/4/01-ergebnis-hors-bancs : supprimerait la garde A8 de #264 (liste nommée des bancs importeurs) → MZ ajoute namen-releve-1219 à la liste A8 | — | MZ | non appliqué (COORD 05:22) |
| ÉCARTÉ | patchs compte 2 besoins/I150/1 (01a, 01b, 02) : kern 20/20 par #262 ; I150/5 tafel : tafel-1219 15/15 sur la tête | — | compte 2 | non appliqués |
| 282 | quellen-t4-lage-1219 (T4 : la Lage reçoit le RÉSULTAT lageErgebnis déposé par l'hôte Leitstand via LEITSTAND_ERGAENZUNGEN ; V2LageKopf/Voll n'atteignent plus aucun fichier de paie ; cliquets rétrécis) | 207cc7629c (remplace dfb92faa45) | QUELLEN | base d3a0217aac ; égalité 30/30 à l'octet + banc 15 ; keine-paie 467 ; 0 banc d'autrui modifié. À POSER APRÈS le merge du hotfix7 dans l'essai (V2LageKopf touché des deux côtés) |
| 283 | mz-namen-ohne-id-1219 (E1 NotationFakten, E2 fahrgemeinschaftZwilling (+4e chemin), E3 StammEditor : nom manquant → « eine Person », jamais un id ; fix:namen_ohne_id_1219 AUS) | 63868e5513 | MZ | base d3a0217aac ; 3/3 + 32 bancs voisins UTC+Berlin ; build 168/0 ; à ALLUMER après la pose n |
| 284 | planspiel-fil-1219 (E3 « Seit deinem letzten Blick » : journal réel du Verlauf dans l'hôte, planspiel:seit_blick_1218 AUS ; droits par rechtOderListe1219 ; en-tête ville vérifié) | 540f99c46f | PLANSPIEL | contient d3a0217aac ; merge-tree propre sur 05c243159a ; 467 verts UTC / 466 Berlin + sécurité 9/9 ×2 ; build 169/0 ; remplace b7f2c648f8 ; va avec #250 481fcbdc76 |
| 285 | c-audit-cles-1219 (AUDIT-CLES.md + outil audit-cles.mjs --check, lecture seule, filtre paie) | 1e3fdd341d | C | base 05c243159a ; 1443 clés : OK 1244, paie 37, morte 11, fiche manquante 75, sans ETAT-CIBLE 2 (schreib_zeile.eventlog, verlauf:kv), sans Rückweg 2, sans banc AUS 72 ; build 168/0 |
| 286 | c-cles-corrections-1219 paquet 1 (colonne prod dans AUDIT-CLES ; section URGENT : 112 clés actives en prod avec fiche manquante 48 / sans Rückweg 2 / sans banc AUS 62) | 4fa282365b | C | contient #285 ; --check vert ; paquets suivants = fiches des 48 clés actives (docs seuls) |
| 287 | mz-garde-a8-1219 (ergebnis-1218 : namen-releve dans la liste nommée A8 ; speicher-r6 : V2Ergebniskontrolle.jsx (lecture seule, A8) dans la liste fermée des importeurs de speicher.js) | b4c4c88306 | MZ | base 05c243159a ; ergebnis-1218 5/5, ergebnis-echt 10/10, speicher-r6 10/10 + pglite 5/5 UTC+Berlin |
| 288 | quellen-r35-cron-1219 (M13 R35 : banc PGlite r35-ohne-browser, les 4 jobs pg_cron V2 rejoués tels quels sans client, idempotence ×3, relecture client sans doublon) | 5c2e60654f | QUELLEN | base 05c243159a ; 6/6 UTC+Berlin ; un fichier de test |
| 289 | p-h6-garde-1219 (liste-h6 : plus de total figé ; exactement 2 lignes d'avant H6 complétées portent la Liste ; contre-épreuves 3e ligne / ligne ajoutée) | 6a63c72da4 | P | base 813997e1de ; REMPLACE #273 9b2d0aecfb (caduque) ; liste-h6 4/4 + chromium 5/5 UTC+Berlin |
| P-35 | p-h6-garde-1219 (PROPOSÉ par V2-RACCORD, oublis ~05:45Z PROD 0cfa530676, essai 813997e1de) | 6a63c72da4 | P | garde H6 sans total figé (2 lignes complétées) ; bancs seuls ; fusion propre |
| P-36 | rouges-planspiel-null-hotfix-1219 (PROPOSÉ par V2-RACCORD) | e07bc4deec | ROUGES | candidat HOTFIX sur la prod 0cfa530676 (fix:planspiel_laufend_null_1219 + fix:planspiel_null_1218, AUS) ; dans l'essai : conflit InnenAnsicht.jsx + générés → rebase pour la pose n ; COORD tranche ; COORD : HOTFIX prod d'abord, puis essai |
| P-37 | c-cles-corrections-1219 (PROPOSÉ par V2-RACCORD) | 2ca81ed65c | C | AUDIT-CLÉS paquets 2a–2e (fiches rattrapées, audit-cles.mjs) ; fusion propre |
| P-38 | c2-index-besoins-1219d — CONTENU SEUL (PROPOSÉ par V2-RACCORD) | 4374afd38f | compte 2 | branche NON posable telle quelle (704 commits, base c2-integration) ; livrer seulement les fichiers docs/plan-1217/compte2/besoins/** + scripts/c2-besoins/{index,chaine}.mjs des commits I130c/I130d (4b8366e80a..4374afd38f) ; contenu REMPLACÉ par I130d e16bda726e |
| P-39 | c2-int-banc-croise-b-1219-tete2 (PROPOSÉ par V2-RACCORD) | 4675f9a9c0 | compte 2 | complément banc-croise (3/452 lignes absentes) ; À REBASER : conflit reelWelt.js (union suche + darf) + fichenIndex ; rebase compte 2 ; DÉJÀ DEDANS (C2 05:48Z) |
| P-40 | c2-seul-allumage-post-pose-1219 (PROPOSÉ par V2-RACCORD) | 85b6c95a49 | compte 2 | banc Chromium allumage post-pose (carte PROD 214 clés) ; fusion propre |
| P-41 | c2-seul-chromium-rendu-1219 (PROPOSÉ par V2-RACCORD) | 49fa1c7e93 | compte 2 | zwilling-suite-1218-chromium 0/4 → 5/5 (porte A61 dans l'iife) ; banc seul ; fusion propre |
| P-42 | c2-seul-gardes-derivees-1219 (PROPOSÉ par V2-RACCORD) | 980fb33f91 | compte 2 | WORTLAUT-ABDECKUNG régénéré + patchs besoins I158b ; fusion propre ; **ATTENTION** : patchs posés à la RACINE `besoins/I158b/` au lieu de docs/plan-1217/compte2/besoins/ → déplacer avant pose ; COORD : posé avec patchs déplacés sous docs/plan-1217/compte2/besoins/I158b |
| P-43 | dossier-d3-chromium-1219 (PROPOSÉ par V2-RACCORD) | 2f0e5ecf3c | DOSSIER | mz-1218-chromium assemblé par einSkript ; À REBASER : conflit mz-1218-chromium.test.js ; rebase DOSSIER ; ABANDONNÉ (doublon #232) |
| P-44 | c2-seul-ma-nur-id-quellen-1219 (PROPOSÉ par V2-RACCORD) | 79810f27f9 | compte 2 | suite de #277 (fix:ma_nur_id_1219 : bande Zwilling MA, MaPlan) ; À REBASER sur #277 : conflits DeinStand.jsx, quellen.js, MaZwilling.jsx + générés ; rebase après fusion I157→I156 ; REMPLACÉE par I157c c289c74294 |
| P-45 | c2-seul-rouges-anciens-1219-tete (PROPOSÉ par V2-RACCORD) | 80720db4fd | compte 2 | complément eff6bcbc22 : préfixe zweiTabs + banc c2-zugang ; fusion propre |
| P-46 | c2-seul-paie-garde-graphe-1219 (PROPOSÉ par V2-RACCORD) | 3b9d270484 | compte 2 | banc garde paie (4 bancs C1 en exception par chemin exact, contre-épreuves rouges) ; banc seul ; fusion propre ; examen QUELLEN (paie) ; COORD : attend le VERDICT de C |
| P-47 | c2-seul-rouges-tete-nue-1219 (PROPOSÉ par V2-RACCORD) | 1b1455a863 | compte 2 | g6-inverse-gardes 9/10 → 10/10 + patch besoins ; fusion propre |
| P-48 | planspiel2-ablauf-gesten-1219 (PROPOSÉ par V2-RACCORD) | c004a40634 | PLANSPIEL-2 | ablauf.js rend les gestes ; fusion propre ; **ATTENTION** : change l'affichage (« 0 Gesten » → liste ou « nicht gelesen ») SANS clé → COORD : clé AUS ou correction admise ; **REFUSÉE telle quelle** (COORD) : à remettre sous fix:planspiel_gesten_null_1219 AUS |
| 290 | DOSSIER rouges-n (signale-alle 29, sicht-1218 ①②, g6 BLEIBEN, speicher-r6, PT409) | reprise/dossier-rouges-n-1219 | 4ec271fec7 | base 94624ae905 ; bancs UTC+Berlin ; P-43 chromium rebase à suivre |
| 291 | QUELLEN audit-factice (rapport + banc permanent 57/57) | reprise/quellen-audit-factice-1219 | dd89cd582c (remplace 6bc2615bf9, 63666bf4e4) | décision COORD : Beispiel ACCEPTÉ ; banc ② à tenir avec le fix PLANSPIEL |
| 250 | planspiel2 FIL (absent de l'essai, posé juste avant #284) | 481fcbdc76 | PLANSPIEL-2 | B : sans conflit ; fil 30/30 |
| 284-pose | planspiel-fil-1219 | 540f99c46f | PLANSPIEL | B : sans conflit (813997e1de) ; ablauf-browser 6/6, seit-blick 12/12 ; ROUGES induits : liste-h6 (appDaten 155 ≠ 149) et praefixliste (clé ps1215:seit-blick: de seitHost.jsx hors ERLAUBTE_PREFIXE) → PLANSPIEL |
| 287-pose | mz-garde-a8-1219 | b4c4c88306 | MZ | B : sans conflit ; ergebnis-1218 5/5, speicher-r6 10/10 UTC+Berlin |
| C2-I155e(a) | c2-seul-rouges-anciens-1219-tete (PAS 36a8b16f39) | 80720db4fd | compte 2 | B : sans conflit ; c2-zugang-chromium 21/21 (+1 attendu) |
| C2-I155e(b) | c2-seul-ma-optionen-1219b-tete (suite de 17e2587fd4) | ee3c5031f0 | compte 2 | B : sans conflit ; ma-optionen 11/11 UTC+Berlin |
| C2-I158b | c2-seul-gardes-derivees-1219 (WORTLAUT-ABDECKUNG : régénéré par script = seul l'horodatage diffère, gardé tel que livré) | 980fb33f91 | compte 2 | B : sans conflit |
| C2-I158b-P1 | patch besoins/I158b/sprache-1219-hotfix-0cfa530676 (sprache-1219 krise rouge sur la tête, --check OK) | — | compte 2 | appliqué ; sprache-1219 10/10 UTC+Berlin |
| ÉCARTÉ | patch besoins/I158b/ergebnis-1218-namen-releve : doublon de MZ #287 | — | compte 2 | non appliqué |
| NON POSÉ | c2-seul-sicht-ma-nur-ich-tete-1219 (pas prêt, dit le compte 2) | — | compte 2 | — |
| 292 | QUELLEN pilot-173-174 (plan.js +2 lignes : ergebnis_echt, ziel_haus) | reprise/quellen-pilot-ergebnis-echt-1219 | ebec3619fc | base 813997e1de ; 17/17 UTC+Berlin ; ziel_haus « à confirmer compte 2 » |
| P-43 | DOSSIER d3-chromium 2f0e5ecf3c | — | ABANDONNÉ | doublon de #232 (C) déjà sur la tête ; mz-1218-chromium 4/4 sans lui ; ABANDONNÉ (doublon #232) |
| P-49 | c2-seul-bancs-froids-1219 (PROPOSÉ par V2-RACCORD, oublis ~05:58Z PROD 0cfa530676, essai 9cceb27ef3) | 826b06371e | compte 2 | c2-cles-2bis + audit-10-4-suite bornent leur git log (--since) : lents à froid → rapides ; fusion propre ; COORD : LIVRER |
| P-50 | recette-echt-r02-1219 (PROPOSÉ par V2-RACCORD) | 4b2f336b28 | RECETTE | VORBEHALT.R35 rejoué en PGlite (beweise.js) + registre régénéré par son script ; fusion propre ; COORD : LIVRER |
| P-51 | selbst-a23-garde-1219 (PROPOSÉ par V2-RACCORD) | 79de709738 | SELBST | banc A23 déplacé (src/__tests__/a23-1219 → v2/autonomie/__tests__), recette R33 ; renommage seul ; fusion propre ; COORD : LIVRER après d124, même passe |
| P-52 | c2-seul-referenzen20-1219 (PROPOSÉ par V2-RACCORD) | 5007ac108d | compte 2 | referenzen20 9/9 (referenzen20.js 2 lignes) + patch besoins anschluss-lesen ; fusion propre ; COORD : LIVRER |
| P-53 | planspiel3-innen-form-1219 (PROPOSÉ par V2-RACCORD) | e6c90d0126 | PLANSPIEL-3 | forme des intérieurs, stil.js seul (ordre COORD 05:31) + bancs visuels ; fusion propre ; COORD : LIVRER (intérieur sous planspiel:innen_ansicht_1218 éteinte) |
| P-54 | rouges-probe-fest-1219 (PROPOSÉ par V2-RACCORD) | 76c580d24f | ROUGES | fix:planspiel_probe_fest_1219 AUS : corrige app-pruefung ④ « Probe » (résiduel n° 8) ; conflits : générés seuls ; COORD : PRÊT de ROUGES attendu |
| P-55 | c2-seul-echt-2-7-1219 (PROPOSÉ par V2-RACCORD) | 7beeed01b9 | compte 2 | 10 bancs echt-i149e (vert sur Kopie, groupe 2-7) ; bancs seuls ; fusion propre ; COORD : LIVRER |
| P-56 | c2-seul-signale-anker-1219 (PROPOSÉ par V2-RACCORD) | 49f9aa4f70 | compte 2 | patchs besoins C1 prouvés pour signale-alle-1218 (quelle_veraltet, 29 types) → à appliquer par DOSSIER (résiduel n° 4) ; docs seuls ; fusion propre ; COORD : DOSSIER applique |
| P-57 | c2-aus-octet-global-1219-tete2 (PROPOSÉ par V2-RACCORD) | bbbcc89a33 | compte 2 | référence aus-octet réécrite sur 94624ae905 ; À REBASER : conflits sur ses 3 fichiers (AUS-OCTET-GLOBAL.md, json, banc) avec la version P-24 de l'essai ; remplace P-24 une fois posée ; COORD : rebase compte 2 |
| P-58 | c2-seul-referenzen20-cause-1219 (PROPOSÉ par V2-RACCORD, oublis ~06:05Z PROD 4827b151a4, essai 9cceb27ef3) | 9cc2db3e06 | compte 2 | referenzen20 9/9, cause de la dérive = deux commits de la tête ; même fichier que P-52 mais fusion propre avec P-52 et avec l'essai → poser avec P-52 ; COORD : LIVRER avec P-52 |
| P-59 | quellen-factice-g1-1219 (PROPOSÉ par V2-RACCORD) | 51ed7787b2 | QUELLEN | AUDIT-FACTICE + G1 (datenWahl ne rend jamais la copie sous echte_daten AN) ; « à poser APRÈS hotfix7 » : fusion propre sur la prod 4827b151a4 ET dans l'essai → COORD : hotfix8 ou pose n ; COORD : POSE N après hotfix7 (banc seul, pas de hotfix8) |
| P-60 | rouges-probe-fest-hotfix-1219 (PROPOSÉ par V2-RACCORD) | c61f517826 | ROUGES | forme HOTFIX de P-54 (même commit sur la prod 0cfa530676) ; sur la prod 4827b151a4 : conflits générés seuls (fichenIndex, schalterManifest → régénérer) ; COORD : hotfix Planspiel, rebasé sur 4827b151a4 |
| P-61 | c2-seul-sicht-1218-1219 (PROPOSÉ par V2-RACCORD) | 6a4fac93ea | compte 2 | sicht-1218 ④ : zwilling/reel.js karteEcht passe verdiktFuerLeser (même filtre que les Dienste) ; fusion propre ; **ATTENTION** : change ce qu'un lecteur voit SANS clé → COORD : clé AUS ou correction de droit admise ; **RENVOYÉE** (COORD) : clé AUS exigée |
| 290-n2 | DOSSIER rouges-n2 7d7fbcf291 | reprise/dossier-rouges-n2-1219 | NON POSÉ | équivalent de #290 (cherry-pick -x), #290 déjà posé par B à 1173fb4080 |
| 293 | MZ namen-rallumage R1+R2 (banc noms + PV) | reprise/mz-namen-rallumage-1219 | 09c132ff2f | 16 profils 0 relevé ; contre-épreuve rouge ; exige N1 |
| 294 | SELBST d124 (migrations 650000 D1, 660000 D4, 670000 D2) | reprise/selbst-d124-1219 | d45be45cf1 | fusion de 9cceb27ef3 ; puis M2 79de709738 dans la même passe |
| P-58 | c2 referenzen20-cause 9cc2db3e06 | — | LIVRER avec P-52 | ; COORD : LIVRER avec P-52 |
| P-59 | QUELLEN factice-g1 51ed7787b2 | reprise/quellen-factice-g1-1219 | POSE N (après hotfix7 dans l'essai) | banc seul, pas de hotfix8 ; COORD : POSE N après hotfix7 (banc seul, pas de hotfix8) |
| P-61 | c2 sicht-1218 reel.js 6a4fac93ea | — | RENVOYÉ | change la vue d'un lecteur sans clé → clé AUS exigée ; **RENVOYÉE** (COORD) : clé AUS exigée |
| P-62 | recette-echt-bancs2-1219 (PROPOSÉ par V2-RACCORD, oublis ~06:15Z PROD 4827b151a4, essai ca52029794) | 4f17863d3c | RECETTE | KOPIE-BANK : bancs qui affirment la copie figent concept:v2_echte_daten_1217 AUS + registre ; conflit REGISTRE-LIVRAISON.md seul (généré → régénérer) ; COORD : posé avec HOTFIX7b (645eac526f) |
| P-63 | dossier-m590-corps-1219 (PROPOSÉ par V2-RACCORD) | 7daccad7d1 | DOSSIER | inverse de 20261219640000_v2_kein_40001 : rend les deux RPC avec leur corps exact (audit.mjs ✗ corps) ; rollback seul ; fusion propre ; posé (tête DOSSIER 24f064ea05) |
| P-64 | p-planspiel-ouverture-1219 (PROPOSÉ par V2-RACCORD) | 6604788142 | P | perf:planspiel_ouverture_1219 AUS (ville SVG avant l'image, codeVorladen1219.js) ; conflits : générés seuls ; planspiel.gen.js à régénérer par app-bauen.mjs ; COORD : WIP de P, après hotfix Planspiel |
| P-65 | recette-echt-bancs-1219 (PROPOSÉ par V2-RACCORD) | 55c3f014de | RECETTE | banc rallumage R0–R2 (AN + lecteur réel, aucun €) sur hotfix7 ; banc seul ; fusion propre ; CADUC (remplacé par P-62) |
| P-66 | selbst-m11-vertretung-rls-1219 (PROPOSÉ par V2-RACCORD) | 49eda7b1b4 | SELBST | banc PGlite droits serveur d'une Vertretung (M11, R30/E-5) ; banc seul ; fusion propre ; POSÉ e948cc9f4a |
| P-67 | planspiel-keine-fakezahlen-1219 (PROPOSÉ par V2-RACCORD) | 831948eac6 | PLANSPIEL | candidat HOTFIX Planspiel fix:planspiel_keine_fakezahlen_1219 AUS (base prod 0cfa530676) ; dans l'essai : conflits planspiel.jsx, leser.js + générés → rebase ; à rebaser aussi sur 4827b151a4 avec P-60 ; ANNULÉ par PLANSPIEL |
| P-68 | terrain-modi-echt-1219 (PROPOSÉ par V2-RACCORD, oublis ~07:00Z PROD 1ec2cda549, essai 50d9ecb7db) | 75c863cee9 | TERRAIN | V2Zwilling.jsx : sous echte_daten AN (kopieGesperrt), seuls les modes réels (Unternehmen, Karte), Szenarien masqué ; ZielVier sur plan réel ; fusion propre dans l'essai ; (b) : pas de clé neuve — comportement gouverné par echte_daten (AN en prod) et v2ModiAn → à confirmer que l'écran Modi est AUS en prod |
| P-69 | rouges-planspiel-hotfix-4827-1219 (PROPOSÉ par V2-RACCORD) | 4ce58c5a4b | ROUGES | HOTFIX Planspiel rebasé sur 4827 (= P-36 + P-60 + probe_fest élargi), 4 commits ; fusion PROPRE sur la prod 1ec2cda549 ; dans l'essai : conflits InnenAnsicht.jsx + générés → REMPLACE les formes P-36/P-60 ; COORD : hotfix Planspiel |
| P-70 | c2-seul-sicht-ma-nur-ich-prod-1219 (PROPOSÉ par V2-RACCORD) | cd0879dc71 | compte 2 | I157c (ma:sicht_nur_ich_1219 AUS) posé sur la PROD (8 commits) : MaPlan, kraftstoff, gruppe-betrieb, homonymRestMaId ; sur 1ec2cda549 : conflits générés seuls ; dans l'essai : conflits fiche + 2 bancs Chromium + générés (l'essai a I157c c289c74294) → COORD : hotfix ou non |
| P-71 | c2-seul-datenwahl-repli-1219b (PROPOSÉ par V2-RACCORD) | 9e6d4fd638 | compte 2 | V2Tafel ne plante plus sur datenWahl null (echte_daten AN, lecture cassée) → Tafel vide « nicht gelesen » ; chemin non-null identique ; + patch besoin C1 datenwahl-ohne-leser ; fusion propre dans l'essai (conflit V2Ausfuehrung.jsx seulement sur la prod) |
| 295 | TERRAIN punkt (libellen/modell.js:70 Einzahl, sous concept:v2_libellen_1218) | reprise/terrain-punkt-1219 | 62b848f27e | base 9cceb27ef3 ; punkt-einzahl 8/8 ; AUS = octet |
| 296 | DOSSIER lage-aus (liste-karte-1219 : 2 écarts C1 nommés avec sha) | reprise/dossier-lage-aus-1219 | 3860bdfab2 | banc seul ; écarts 0f091c6ddc (C LANGUE) et a131179421 (NULL-STATT-0) ; contre-épreuve rouge |
| 297 | SELBST M11 banc RLS Vertretung (PGlite) | reprise/selbst-m11-vertretung-rls-1219 | e948cc9f4a | 7/7 UTC+Berlin |
| 298 | MZ mska skips → 0 skip | reprise/mz-mska-skip-1219 | 47c5fd605a | 21/21 ; MSK.A bloc non livré → lot ma:heute_block_1219 confié à MZ |
| 296b | DOSSIER m590-corps (inverse 640000) | reprise/dossier-m590-corps-1219 | 7daccad7d1+ | 2e commit zuruecknehmen attendu |
| — | RECETTE bancs R0-R2 + KOPIE-BANK | reprise/recette-echt-bancs2-1219 | 645eac526f | RETENU jusqu'à HOTFIX7b TERRAIN |
| 299 | MZ MSK.A bloc Heute/Nächste Schicht (ma:heute_block_1219 AUS) | reprise/mz-heute-block-1219 | e708acf35b | réponse QCM du Chef a) ; AUS = octet (6 cas) ; Chromium MA 0 relevé |
| MIGRATIONS DE LA POSE N (COORD, dans CET ordre, staging puis prod, après la série verte) | 20261219510000 (A4 #170) → 20261219540000 (A53 #156, NACH à corriger) → 20261219550000 (KV-A10 #171) → 20261219610000 (droits RECETTE) → 20261219620000 (SELBST A56a, lecture seule) → 20261219640000 (RECETTE kein-40001 #265) → 20261219650000/660000/670000 (SELBST D1/D4/D2, branche unique à venir) | — | COORD | ne PAS appliquer 550000 seule avant : les 510000/540000 trieraient avant une migration appliquée |
| À REBASER | v2-warum-1218 → REMPLACÉE par 46892ad945, bancs #157 ; planspiel-korrektur-1216 10b1daca95 (A5 planspiel:spiegel_1217, 9 conflits) → PLANSPIEL ; c24-garde-f-1217 → FAIT #151 eb71a1a907 | — | — | sur la tête de l'essai |
| ABANDONNÉE (confirmé) | c8-k5-tb-lohn-1217 (tagesbericht_erinnerung_vierzehn) : lot « tb-lohn », touche la paie → reste hors prod (règle paie intouchable) | — | COORD | 02:30 |
| P-72 | planspiel2-hotfix-final-1219 + planspiel-keine-fakezahlen-quelle-1219 (SIGNALÉ par V2-RACCORD 06:55Z) | 0fb6eacd32 / 6e190c571a | PLANSPIEL-2 / HOTFIX | hotfix-final (base prod 1ec2cda549) annonce un banc « clé fix:planspiel_keine_fakezahlen_1219 AN » mais NE CONTIENT PAS la source de la clé (host/leser.js FAKEZAHLEN_SCHALTER, seulement sur 6e190c571a, basé sur l'ancienne prod 4827b151a4). Fusion 6e190c571a → hotfix-final : 1 conflit, généré (schalterManifest.json → script). À trancher COORD avant de poser le HOTFIX |
| P-73 | c2-seul-echt-rouges-1219 (PROPOSÉ par V2-RACCORD) | cfe1c7ea32 | compte 2 (I158f) | bancs vraies données §9.5 Krise (8/8) et §10.6 Selbst chromium (6/6) + patchs besoins/I158f 01–03 (non appliqués) ; 0 fichier d'app ; fusion propre dans l'essai ad8ba85aea → tri (a) pour B, patchs I158f à répartir par COORD |
| P-74 | dossier-erfunden-1219 (SIGNALÉ) | b46fab2caa | DOSSIER | « (erfunden) » Lage complète / Experte (ordre COORD 06:42Z) ; V2LageVoll.jsx ; base prod, fusion propre essai a2b2f83018 ; PRÊT de DOSSIER attendu — HOTFIX ou pose n à trancher COORD |
| P-75 | planspiel2-gesten-fiche-1219 (SIGNALÉ) | 4d27a2a3ff | PLANSPIEL-2 | fiche de fix:planspiel_gesten_null_1219 (A17) ; conflits essai = 2 générés seulement (fichenIndex, schalterManifest → script) |
| P-76 | c-d5-final-1219 (SIGNALÉ) | e5cf0cac0f | C | réancrage final d5/d5bis (A3, A12) ; 13 fichiers, 0 app ; fusion propre essai |
| P-77 | mz-garde-a8-sanskopie-1219 (SIGNALÉ) | a774cc0da7 | MZ | ergebnis-1218 (A15) : sans-kopie-1219 ajouté à la liste ; 1 fichier ; fusion propre |
| P-78 | c2-aus-octet-global-1219-tete3 (SIGNALÉ) | aa9eac507e | compte 2 (I148d/e) | A8 rebase ; CONFLIT essai sur AUS-OCTET-GLOBAL.md et la référence .json → rebase sur la tête a2b2f83018 |
| P-79 | v2-r2-fix-1219 (SIGNALÉ) | c88bbb7330 | V2 | hotfix R2 R-2/R-3 sur prod 1ec2cda549 (EchtAnsicht.jsx, echt.js, stil.js) ; voie HOTFIX, fusion propre essai |
| P-80 | terrain-klick-r2-1219 (SIGNALÉ, WIP) | 7b01a6a932 | TERRAIN | outil klick-r2.mjs (Chromium) ; 217 fichiers dont app = fusion de la prod ; plusieurs bases → PRÊT attendu |
| P-81 | c-paie-scripts-1219 (SIGNALÉ) | 893299efa4 | C | garde de paie : demo/namen-ersetzen.mjs ne lit plus un banc de paie ; 0 app ; fusion propre essai a75a845981 → B en (a) quand C déclare |
| P-82 | c2-index-besoins-1219f (SIGNALÉ) | 54f672aa2c | compte 2 (I130e) | index des besoins sur la tête bb612c980c ; docs seul ; fusion propre |
| P-83 | terrain-aus-octet-banc-f17-1219 (SIGNALÉ) | b6e9605869 | TERRAIN | aus-octet 4/19 voie 2 (banc seul) ; 0 app ; fusion propre ; voie 1 9f027c75d4 déjà DANS l'essai |
| P-84 | terrain-aus-octet-zugang-1219 | 9f027c75d4 | TERRAIN | DÉJÀ DANS L'ESSAI (correctif F12/F17 CSS sans clé, COORD 07:11Z) |
| P-85 | c2-seul-datum-anzeige-1219 (SIGNALÉ) | 280afd9b8b | compte 2 (I146c / I158 renvoyé) | fix:datum_anzeige_1219 : V2Tafel, PilotBranche, zeit/anzeigeDatum.js ; CONFLIT essai sur c2-cles-2bis-1219.test.js (fichier de GARDE DE PAIE) → rebase sur la tête, diff de garde obligatoire ; recouvre-t-il I158c §19.3 (fix:ausfuehrung_anzeige_1219) ? écrans différents (Tafel/PilotBranche vs Ausführung) → pas un doublon, mais 2 clés de date : COORD tranche |
| P-86 | mz-faux-verts-1219 (SIGNALÉ) | 1dab563b81 | MZ | audit faux verts (sonde Chromium 18 écrans V2) ; 0 app ; fusion propre |
| P-87 | planspiel3-cles-essai-2-1219 (SIGNALÉ) | 9a442e6c0d | PLANSPIEL-3 | rebase de P-27 cles (VISUEL 1219 + A62 + §B jumeau_live + Pupitre « nicht gemessen ») ; fusion propre essai acc4708ade ; remplace planspiel3-cles-essai-1219 82b50fed20 ; PRÊT de PLANSPIEL-3 attendu (choix de design des 4 conflits ?) |
| P-88 | c2/i150i-fristen-echt (IGNORÉ) | 1dde3dd61e | compte 2 | ancienne variante, remplacée par reprise/c2-seul-fristen-echt-1219 aec40b7ccc ((a) B 07:45Z) |
| P-89 | mz-kette-bestaetigt-1219 (SIGNALÉ) | b4614f2e9c | MZ | F1 côté prod (ordre COORD) : NON — rapport ; fusion propre |
| P-90 | selbst-lage-voll-1219 (SIGNALÉ) | 99c851dbe1 | SELBST | référence aus-octet-global réécrite par referenz-schreiben.mjs ; CONFLIT essai ; recouvre compte 2 tete4 7cfe0a5415 (A8) → COORD choisit UNE référence |
| P-91 | c2-seul-i161g2-1219 | 6929cb0770 | compte 2 | trié (a) B 07:45Z (remplace i161f/i161g) |
