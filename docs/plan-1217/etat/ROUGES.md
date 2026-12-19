# ÉTAT — fenêtre ROUGES (plan 1217) · session_016ocQJaZeiNVPxK57X79wLu · branche reprise/rouges-1218 (depuis reprise/pose-1217-k 71cde215fe)

## PASSÉ (18.12)
| # | Rouge | Cause (une phrase) | Correction | Preuve UTC / Berlin |
|---|---|---|---|---|
| 1 | motor-id-1217 (③) | K8 (5300499f36) a ajouté une ligne d'import dans netzVorschlaege.js : les lignes citées par D2 (rassembler : appariement par fichier:ligne) ont glissé d'une ligne, le catalogue du code a gagné 2 doublons (tagesbericht_einstufungrepository#1 = d2_tagesbericht_netz_steuern#6 ; steuerungrepository#1 « Simulation Melden » = d2…#1) et diffère de 400000/prod | import replié sur la ligne 26 (déjà deux imports repliés) ; gen.json + CATALOGUE-RASSEMBLE.md régénérés par rassembler.mjs : 534 Abläufe / 1376 Schritte, à l'octet de 3e2ba4e058 (= la table prod). AUCUN delta, aucune migration touchée | 3/3 · 3/3 |
| 2 | jumeau-motor-ids-1217-pglite | même cause (steuerungrepository#1) | même correction | 5/5 · 5/5 |
| 3 | jumeau-katalog-waisen-1217-pglite | même cause (1376 vs 1377) | même correction | 5/5 · 5/5 |
| 4 | tagesbericht-erinnerung-buero-1217-pglite | même cause | même correction | 5/5 · 5/5 |
| 5 | hotfix-profil-1213-transversal-pglite | 3 fichiers des LOTS 47/48 (adminTuer.js, vernetzung/ich.js, wirkung/zugangTuer.js) lisent droles sans revue | revus : droit (setDroles, administration des Zugänge), identité de session, retour — aucune distribution ; ajoutés à l'instantané avec la raison | 21/21 · 21/21 |
| 7 | a16c-ausfuehren-marken-1204-pglite (HÉRITÉ, hors liste des 6 ; rouge aussi sur pose-1217-j, vérifié) | 20261216400100 (ADAPT-JUMEAU-2, en prod) réécrit exprès « v.nr < 8 » en « v.nr < jumeau_nr_max(…) » dans netz_motor_ausfuehren ; le banc 1204 attend le corps de 201950 | 400100 sort du monde de ce banc (précédent : netz-signal-kanal-1204, netz-ende-fakten-1208 ; 400100 couvert par jumeau-server-1216-pglite) ; aucune assertion changée | 4/4 · 4/4 |
| 8 | zwilling-katalog-1204-pglite (HÉRITÉ, rouge aussi sur pose-1217-j) | 20261216110200 (FIX-CHIFFRES, trigger de l'app sous hotfix:frist_eine_1216, écrit tagesbericht_ablaeufe) jamais inventoriée dans scripts/lib/netz-katalog-rejeu.mjs | ajoutée à INVENTAR, art « app » (la migration n'écrit aucune donnée ; l'instantané ④ était déjà vert, rien à régénérer) | 7/7 · 7/7 |
| 9 | v2/zeit/__tests__/zeit.test.js « AUS = l'app identique » (demandé par la coordination le 18.12, sur la tête de pose-k) | la garde cherchait le TEXTE « modules/v2/ » (design.klassen-existieren lit stil.js par chemin) et ne voyait pas les imports relatifs des hôtes | vraies instructions import/from/import() résolues, hors __tests__, liste EXPLICITE hôte → cibles (8 hôtes, dont tagesbericht/index.js pour V2-MZ) ; sonde non listée → rouge | 33/33 · 33/33 (tête et tête + v2-mz-1218) |
| 10 | audit2-f2 à nouveau, sur la tête de pose-k | src/modules/v2/ansicht/stadt/stadtHost.jsx (V2 Stadt) : React.lazy nu | faul(…, { still: true }) ; clé AUS : null, rien chargé | audit2 6/6, stadt-1217 10/10, zeit 33/33 · idem |
| 11 | garde-lecteurs (Planspiel H4 ④), tête pose-k | LOT 56 : leser.js (lecteur pur, C21) importait pontHoerer.js → pont.js → supabase, tiré par lesen/wasWaere.js | appel pontKarteGekommen déplacé dans backendFlag.konfigSetzen (couche d'I/O), même nombre de lignes | 6/6 ; pont 8/8, pont-pglite 14/14, schutz-v3 13/13 |
| 12 | g6-inverse-gardes-1204 (échec de suite masqué en « skipped ») | 202000/202100/202200 exigent zwilling_ablauf_kette (120300) ; 202300/202400 redéfinissent vernetzung_stufe / zwilling_ablauf_stufe_setzen (nées en 120200/120300) | ajoutées à SANS_AUCH (inverses présents), aucune assertion changée | 10/10 · 10/10 |
| 13 | v2 keine-paie | V2-TERRAIN maEcht.js → bestaetigung/logic.js → woche.js, lohn*.js | alleSchichtenVon / selbstAntwortErlaubt donnés par V2TerrainMa.jsx | 153/153 ; terrain 23/23 |
| 14 | 5 bancs Chromium V2 (terrain, r34, ecrans-echt, lot7, selbst-faelle ; échec de suite masqué) | depuis LOT 56, pont.js chargé à la demande tire tous les dépôts (jusqu'à seedPalette.js, attente de haut de module) : le bundle iife unique du banc échoue | _chromium.js buendeln : ./pont.js importé par pontHoerer.js = module vide (clé pont AN seulement), comme un actif ?worker | 6 bancs Chromium verts |
| 6 | audit2-f2-kein-nacktes-lazy | PlanspielVues.jsx (O6, 15.12) appelait React.lazy nu (pas de filet de chunk) | faul(…, { still: true }) (même fallback null) ; vues-1215 admet FaulerBildschirm.jsx (déjà dans l'entrée) | 6/6 · 6/6 ; vues-1215 16/16 · 16/16 |

Commits : d7db601e73 (1-4), (5), 6e53cc698e (6), 4a91a82c3b (7), 94a848ee8d (8). Build factice : rc 0, 139 assets, 0 hôte.

## Banc K7 (sur-ensemble, 154 fichiers : tests de signale1216 + planspiel1215 hors sicherheit + lib/zwilling + vertretung-pglite + hotfix-profil + audit2-f2 ; la liste 77 de V2 n'était pas conservée)
- UTC : 152/154 verts ; les 2 rouges (a16c-ausfuehren-marken, zwilling-katalog-1204) ont tourné AVANT leur correction → refaits seuls après correction : 4/4 et 7/7.
- Berlin (toutes corrections en place) : 154/154 verts (149 dans la série, 5 derniers relancés après la limite de 2 h de la tâche de fond).
- Contrôle : grep -E 'failed|:: *$' ; build factice rc 0, 139 assets, 0 hôte.
- Aucune migration delta : rien à poser en base.

## PRÉSENT (19.12 ~02:40 UTC)
- pose m en PROD (cff1236f3d), avec a1 : reprise/pose-m-a1-1218 @ 54d4da9dcc (pontHorsScene dans einSkript + MZ f93bf79dc8) ;
  101 bancs einSkript/buendeln : 202/202 verts (UTC + Berlin).
- 403 reprise/rouges-403-1218 @ b19a244ce1 : PRÊT (fix403.js sans import JSON ni rechte/verlauf ; diag-1119 6/6) ;
  35 bancs chromium : 64/70, les 6 rouges = pont, rouges aussi sur cea0b203ea, réglés par 54d4da9dcc. Vrai build : 139/139 morceaux OK.
- zugang-c1 : reprise/zugang-c1-motif-1219 @ d3cc25dafe (motif MZ dans son assembleur), n°103.
- R7-FIX @ b688ca6796 (pose n #25).
- rollen-inventar : reprise/rollen-inventar-ps3-1219 @ 2e7e0cf223 (base planspiel3-sicht-ma 65dd1c8023) : 51 classées,
  24 droits par nom de rôle listés à la coordination (non classés, wache rouge pour eux seuls).
- A57-bis : PRÊT — 133 bancs chromium de e19e77461b en Berlin : 130 verts, 3 « skipped » (= rouges, motif MZ) couverts par #133 89aec5766a
  (reprise/motif-mz-bancs-1219) et #103 d3cc25dafe (zugang-c1 ; reste F12 du compte 2).
- LIVRAISON-COMPLETE A : 53 branches non c2- classées (plan-1217 e772d00218) ; décisions COORD : a35ter OK, c8-k5 abandon.

## FUTUR
Attente de la coordination.

## 19.12 03:22Z — ZÉRO OUBLI (z1)
- 40 z1/* SANS-VERDICT classées par contenu vs essai 5b7489ad20 → LIVRAISON-COMPLETE §A-z1 (plan-1217 39928b4abb) : 1 LIVRER, 3 REMPLACÉE, 8 ABANDONNÉE, 28 DÉJÀ DEDANS.
- LIVRER : reprise/z1-farbe-regler-1219 c769b68155 PRÊT (farbe 5/5, AUS octet, 86/94 voisins = 4 bancs préexistants, build rc 0 / 167 / 0 hôte).
- F12 zugang-c1 : rien à faire (9/9 sur 1127c6eda2). Croisement §A × POSE-N et branches depuis 02:20Z : §A-bis/§A-ter, trous signalés.
- Rouges préexistants signalés : chiffres-einsatz-1215 (signalOhneAblauf.js), v2 ecrans-172 ⑤ (V2Krise), v2 ergebnis-1218 ① (rechte-v2-weitere).

## 19.12 04:20Z
- PRÊT zeit-audit13-widerspruch 575491ec67 (#177), z1-farbe-regler c769b68155 (#176).
- Surveillance 21 clés V2 (boot-bank, staging sans compte) : 0 défaut ; passes « 0 sources coupées » et « < 12 px » sur 0cf942c777 : D1/D2 Lage, < 12 px = var(--fs-xs).
- HOTFIX PRÊT reprise/v2-lage-null-1219 0cfa530676 (prod 3da90656fb, fix:v2_lage_null_1219 AUS) : banc 14/14 UTC+Berlin, 22 voisins verts, passe coupée clé AN = 0 défaut, build factice rc 0.

## 19.12 05:12Z
- Hotfix v2-lage-null EN PROD (0cfa530676), clé AN ; contrôle sources coupées après allumage : VERT.
- Planspiel « 0 vs nicht gelesen » (essai f6dfbfac68, 40 planspiel:* + fix:planspiel_null_1218 AN, 5 profils × 390/1280) : 1 défaut P1 (« 0 laufend » par Ablauf dans 7 intérieurs) ; sans fix:planspiel_null_1218 ~290 zéros d'en-tête (clé à poser avant les innen) ; « Krank gemeldet » = titre de Kette (faux positif probable). Rapport envoyé, P1 proposé.

## 19.12 05:52Z
- PRÊT banc lage-null borné : reprise/lage-null-banc-borne-1219 @ 0f1fd1275f (14/14 UTC+Berlin sur essai 50e7fd7b83 et prod 0cfa530676).
- Relevé traces démo (prod, carte 05:58) : VERT — ni Kopie, ni Baustelle A/B, ni Team R, ni v2·, ni erfunden ; « 14.12. » = données V1 du monde du banc.
- c2-zugang-1219-chromium et fiches I151 : RETIRÉS de la file (COORD 05:18Z).
- HOTFIX Planspiel PRÊT : reprise/rouges-planspiel-null-hotfix-1219 @ e07bc4deec (prod 0cfa530676 + cherry-pick 6675ca8379 + P1 fix:planspiel_laufend_null_1219) ; banc 6/6, passe Chromium « 0 laufend » = 0.
  P2 « Signale 0 » = FAUX POSITIF de ma regex (en-tête valeur puis libellé : « nicht gelesen | Signale », « 0 | Gesten ») ; h1 : « 0 Signale » = 0. Aucun commit P2. Question « 0 Gesten » (zwilling.js gesten: [] en dur) posée à COORD.
- Probe ④ : reprise/rouges-probe-fest-1219 @ 76c580d24f (essai 4fc617b767), fix:planspiel_probe_fest_1219 AUS : les 4 lignes netz.signal.* de org.sinne sont fermées au catalogue (2 signaux de paie zu:true, 2 sperre) → grises. Banc 6/6 UTC+Berlin (seules ces 4 clés changent sur 1166 lignes), 16 voisins verts, build factice rc 0 / 169 / 0 hôte. app-pruefen 1440 clé AN en cours.

## 19.12 07:02Z
- HOTFIX PLANSPIEL PRÊT (une branche, base PROD 4827b151a4) : reprise/rouges-planspiel-hotfix-4827-1219 @ 4ce58c5a4b
  = fix:planspiel_null_1218 + fix:planspiel_laufend_null_1219 + fix:planspiel_probe_fest_1219 (toutes AUS).
- ④ probe_fest élargi (1450609dfc) : toute ligne « geste » fermée au catalogue (zu ou sperre) → grise ; sur la prod, exactement 11 lignes (4 netz.signal + 7 autonomie.*).
- app-pruefen 1440 : clé AUS ohneProbe = 11 ; clés AN (sha final) ohneProbe = 0 (193 essayés). Reste dans ④ : 1-2 « sans fiche/sans phrase » de timing, ligne différente à chaque passe, présents aussi clé AUS.
- Branches remplacées : rouges-probe-fest-1219 76c580d24f (essai, étroite), rouges-probe-fest-hotfix-1219 (base 0cfa).

## 19.12 08:01Z (heure réelle date -u)
- HOTFIX Planspiel 4ce58c5a4b enregistré par COORD (fusion par PLANSPIEL dans reprise/hotfix-planspiel-1219).
- ④ « sans fiche » = CLICS PERDUS, pas de lenteur (ouvrir 56 ms, revenir 65 ms, médianes 207 lignes) : la fiche de la ville refait son
  innerHTML à chaque redessin, einstellenMontieren démontait la racine React (ligne ouverte, valeur, Grund perdus).
  PRÊT reprise/rouges-einstellen-tempo-1219 @ 18936d092c (essai 1872d2782d), fix:planspiel_einstellen_erhalten_1219 AUS : même élément → même racine.
  Banc Chromium 4/4 UTC+Berlin, 16 voisins verts, build rc 0 / 170 / 0 hôte ; app-pruefen 1440 clé AN : VERT (rc 0), 0 clic perdu.
- Rouge préexistant essai 1872d2782d : rollen-recht-1219 ⑤ (22 appels rechtOderListe1219 au lieu de 21), hors de mon diff.
- Lenteur réelle restante : ouverture des lieux prof.lohn et g6 ≈ 2,3 s (layouts forcés einsatz/frei + zeichnen, planspiel.gen.js → source docs/planspiel-1215).
  → CORRIGÉ 08:1xZ : ces 2,3 s étaient mon propre délai d'attente (bloc Einstellen jamais monté sur les lieux de paie). Vraies ouvertures : médiane ≈ 245 ms, max 334 ; prof.lohn/g6 160–198 ms. Mises en page forcées = lot de P (perf:planspiel_blatt_layout_1219), pas le mien.

## 19.12 08:26Z (heure réelle date -u)
- PRÊT ④ strict : reprise/rouges-probe-streng-1219 @ b3633885a8 (essai 9deee3f0dd) — app-pruefen : « nicht geladen|konnte nicht » dans une Probe = sans commande (ohneBlock). Test probe-streng-1219 3/3 UTC+Berlin, contre-épreuve. Monde démo : rouge honnête pour les Probes netz.signal tant que netzVerlauf manque (tâche suivante).
- Clé erhalten inscrite dans docs/plan-1217/CLES-APRES-POSE-N.md (plan-1217 a1f41404a2).
- HOTFIX (C) lisible : reprise/rouges-einstellen-lesbar-1219 @ 97f0d08590 (base reprise/hotfix-planspiel-1219 0dcde1d995), fix:planspiel_einstellen_lesbar_1219 AUS.
  Lignes netz.signal.*.zuordnung : libellé allemand de la règle (texte officiel entscheidungen.js), noms de fonctions lus dans le Stamm (tagesbericht_stamm_lesen, archivées exclues),
  Probe = vraie différence (« ginge an B statt an A ») ou « keine Änderung » ; « Übernehmen » fermé : aucun geste n'existe, la GF règle ça dans Tagesbericht › Signale.
  Banc einstellen-lesbar-1219 7/7 UTC+Berlin (dont source à l'octet hors fragments), probe-fest ④ borné à son lot, 14 voisins verts, build rc 0 / 156 / 0 hôte.
  Vérif monde réel Chromium (boot-bank) en cours.

## 19.12 09:41Z (heure réelle date -u)
- PRÊT (C) lisible v2 : reprise/rouges-einstellen-lesbar-1219 @ 742efa43ac. Vérif monde réel (boot-bank, Chefin) : titres OK ; 2 défauts trouvés et
  corrigés : archivées = drapeau « archiviert » du RPC (règle aktiveFunktionen) ; Stamm de la boot-bank VIDE → un seul choix fermé « Name nicht gelesen ».
- PRÊT ④ strict vert honnêtement : reprise/rouges-demo-netzverlauf-1219 @ baaa381171 (essai 7f29601cca), fix:planspiel_demo_netzverlauf_1219 AUS :
  Verlauf inventé et marqué, démo seulement, porte netz de l'onglet Einstellen seulement ; Probe marquée « Demo-Daten ». Avant : 92 Probes kaputt.
  app-pruefen 1440 (demo + erhalten + probe_fest AN) VERT rc 0 ; banc 4/4 UTC+Berlin ; gardes probe-fest ④ / erhalten ② bornées à leur lot.
- Rouge préexistant essai 7f29601cca : rollen-recht-1219 « droit mesuré = liste » (prognoseEcht.js PROFILE), hors de mon diff.
